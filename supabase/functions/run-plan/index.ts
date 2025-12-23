import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const TIER_WALK_DISTANCE: Record<string, number> = {
  premium: 0.2,
  standard: 0.35,
  saver: 0.5,
};

// School color palette - consistent colors per school
const SCHOOL_COLORS = [
  "#ef4444", "#f97316", "#eab308", "#22c55e", "#14b8a6",
  "#06b6d4", "#3b82f6", "#6366f1", "#8b5cf6", "#a855f7",
  "#d946ef", "#ec4899", "#f43f5e", "#84cc16", "#10b981"
];

const SPOOL_COLOR = "#14b8a6";

// Haversine distance in km
function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Hash school ID to consistent color index
function schoolToColorIndex(schoolId: string): number {
  let hash = 0;
  for (let i = 0; i < schoolId.length; i++) {
    const char = schoolId.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash) % SCHOOL_COLORS.length;
}

// Cluster students within walk distance
function clusterStudents(
  students: any[],
  maxWalkKm: number
): { lat: number; lng: number; studentIds: string[] }[] {
  const stops: { lat: number; lng: number; studentIds: string[] }[] = [];
  const assigned = new Set<string>();

  for (const student of students) {
    if (assigned.has(student.id)) continue;

    let foundStop = stops.find(
      (s) => haversine(s.lat, s.lng, student.home_lat, student.home_lng) <= maxWalkKm
    );

    if (!foundStop) {
      foundStop = { lat: student.home_lat, lng: student.home_lng, studentIds: [] };
      stops.push(foundStop);
    }

    foundStop.studentIds.push(student.id);
    assigned.add(student.id);
  }

  return stops;
}

// Nearest neighbor TSP ordering starting from a point
function orderStops<T extends { lat: number; lng: number }>(stops: T[], startLat: number, startLng: number): T[] {
  if (stops.length === 0) return [];
  
  const ordered: T[] = [];
  const remaining = [...stops];
  let currentLat = startLat;
  let currentLng = startLng;

  while (remaining.length > 0) {
    let nearestIdx = 0;
    let nearestDist = Infinity;
    
    for (let i = 0; i < remaining.length; i++) {
      const dist = haversine(currentLat, currentLng, remaining[i].lat, remaining[i].lng);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIdx = i;
      }
    }
    
    ordered.push(remaining[nearestIdx]);
    currentLat = remaining[nearestIdx].lat;
    currentLng = remaining[nearestIdx].lng;
    remaining.splice(nearestIdx, 1);
  }
  
  return ordered;
}

// Create smooth curved preview path (Catmull-Rom spline interpolation)
function createSmoothPreviewPath(waypoints: [number, number][]): [number, number][] {
  if (waypoints.length < 2) return waypoints;
  if (waypoints.length === 2) {
    // Just add a midpoint for 2 points
    const [lng1, lat1] = waypoints[0];
    const [lng2, lat2] = waypoints[1];
    return [
      [lng1, lat1],
      [(lng1 + lng2) / 2, (lat1 + lat2) / 2],
      [lng2, lat2]
    ];
  }
  
  const result: [number, number][] = [];
  const tension = 0.5;
  const segments = 8; // Points per segment
  
  // Pad the waypoints for Catmull-Rom
  const padded = [waypoints[0], ...waypoints, waypoints[waypoints.length - 1]];
  
  for (let i = 1; i < padded.length - 2; i++) {
    const p0 = padded[i - 1];
    const p1 = padded[i];
    const p2 = padded[i + 1];
    const p3 = padded[i + 2];
    
    for (let t = 0; t < segments; t++) {
      const tt = t / segments;
      const tt2 = tt * tt;
      const tt3 = tt2 * tt;
      
      // Catmull-Rom spline formula
      const lng = 0.5 * (
        (2 * p1[0]) +
        (-p0[0] + p2[0]) * tt +
        (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * tt2 +
        (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * tt3
      );
      const lat = 0.5 * (
        (2 * p1[1]) +
        (-p0[1] + p2[1]) * tt +
        (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * tt2 +
        (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * tt3
      );
      
      result.push([lng, lat]);
    }
  }
  
  // Add final point
  result.push(waypoints[waypoints.length - 1]);
  
  return result;
}

// Calculate improvement scale based on scenario size - REALISTIC tuning
function calculateImprovementScale(numSchools: number, numStudents: number): number {
  const schoolFactor = clamp((numSchools - 25) / 50, 0, 1);
  const studentFactor = clamp((numStudents - 2000) / 5500, 0, 1);
  const scale = 0.10 + 0.15 * schoolFactor + 0.15 * studentFactor;
  return clamp(scale, 0.10, 0.45);
}

// Calculate capacity factor - higher capacity = better efficiency
function calculateCapacityFactor(busCapacity: number): number {
  return busCapacity / 45;
}

// Tier adjustment is applied to SPOOL only (not baseline):
// - premium (200 yd short walk) => spool has less ability to cluster => slightly worse
// - saver (500 yd long walk) => spool can cluster more aggressively => better
function calculateTierAdjustment(tier: string): { distanceMultiplier: number; stopsMultiplier: number } {
  switch (tier) {
    case "premium":
      return { distanceMultiplier: 1.06, stopsMultiplier: 1.10 };
    case "saver":
      return { distanceMultiplier: 0.93, stopsMultiplier: 0.88 };
    default:
      return { distanceMultiplier: 1.0, stopsMultiplier: 1.0 };
  }
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));
const getMinutes = (t: string) => {
  const [hh, mm] = t.split(":").map((x) => parseInt(x, 10));
  return hh * 60 + mm;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { scenarioId, planType, runType, tier, busCapacity } = await req.json();
    console.log(`Running ${planType} plan for scenario ${scenarioId}, tier: ${tier}`);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Fetch scenario data
    const [scenarioRes, schoolsRes, studentsRes] = await Promise.all([
      supabase.from("scenarios").select("*").eq("id", scenarioId).single(),
      supabase.from("schools").select("*").eq("scenario_id", scenarioId),
      supabase.from("students").select("*").eq("scenario_id", scenarioId).eq("active_today", true),
    ]);

    if (scenarioRes.error) throw scenarioRes.error;
    if (schoolsRes.error) throw schoolsRes.error;
    if (studentsRes.error) throw studentsRes.error;

    const scenario = scenarioRes.data;
    const schools = schoolsRes.data;
    // IMPORTANT: "tier" is treated as the WALK SETTING for the simulation.
    // It should not change which students participate; only how aggressively stops can be clustered.
    const activeStudents = studentsRes.data;

    console.log(`Active students (walk tier ${tier}): ${activeStudents.length}`);

    const maxWalkKm = TIER_WALK_DISTANCE[tier] || 0.35;

    // Create plan record
    const { data: plan, error: planError } = await supabase
      .from("plans")
      .insert({
        scenario_id: scenarioId,
        plan_type: planType,
        run_type: runType,
        tier,
        bus_capacity: busCapacity,
      })
      .select()
      .single();

    if (planError) throw planError;

    // Build school color map
    const schoolColorMap: Record<string, string> = {};
    const schoolById = new Map<string, any>();
    schools.forEach((school: any) => {
      schoolColorMap[school.id] = SCHOOL_COLORS[schoolToColorIndex(school.id)];
      schoolById.set(school.id, school);
    });

    const maxRouteRadiusKm = scenario.num_schools <= 20 ? 12 : 18;

    let routes: any[] = [];
    let totalDistance = 0;
    let totalTime = 0;
    let busCount = 0;
    const allStops: any[] = [];
    let maxRideTime = 0;
    let totalRideTimeSum = 0;
    let rideCount = 0;

    const improvementScale = calculateImprovementScale(scenario.num_schools, activeStudents.length);
    const capacityFactor = calculateCapacityFactor(busCapacity);
    const tierAdjustment = calculateTierAdjustment(tier);
    
    console.log(`Scaling: improvement=${(improvementScale * 100).toFixed(0)}%, capacity_factor=${capacityFactor.toFixed(2)}, tier=${tier}`);

    const fetchBaselineMetrics = async () => {
      const { data, error } = await supabase
        .from("plans")
        .select("metrics_json")
        .eq("scenario_id", scenarioId)
        .eq("plan_type", "baseline")
        .eq("run_type", runType)
        .eq("tier", tier)
        .eq("bus_capacity", busCapacity)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error || !data?.metrics_json) return null;
      return data.metrics_json as any;
    };

    if (planType === "baseline") {
      // ====== BASELINE: SEPARATE FLEETS PER SCHOOL ======
      // Return PREVIEW polylines (smooth curves) immediately - no Mapbox calls

      for (const school of schools) {
        const schoolStudents = activeStudents.filter((s: any) => s.school_id === school.id);
        if (schoolStudents.length === 0) continue;

        const stops = clusterStudents(schoolStudents, maxWalkKm);
        allStops.push(...stops);

        const localStops = stops.filter(
          (s) => haversine(school.lat, school.lng, s.lat, s.lng) <= maxRouteRadiusKm
        );

        if (localStops.length === 0) continue;

        const orderedStops = orderStops(localStops, school.lat, school.lng);
        const totalStudentsAtSchool = localStops.reduce((sum, s) => sum + s.studentIds.length, 0);
        const busesNeeded = Math.ceil(totalStudentsAtSchool / busCapacity);
        const stopsPerBus = Math.ceil(orderedStops.length / busesNeeded);
        const schoolColor = schoolColorMap[school.id];

        for (let busIdx = 0; busIdx < busesNeeded; busIdx++) {
          const startIdx = busIdx * stopsPerBus;
          const endIdx = Math.min(startIdx + stopsPerBus, orderedStops.length);
          const busStops = orderedStops.slice(startIdx, endIdx);

          if (busStops.length === 0) continue;

          // Build waypoints for this route
          const waypoints: [number, number][] = [
            [school.lng, school.lat],
            ...busStops.map((s) => [s.lng, s.lat] as [number, number]),
            [school.lng, school.lat],
          ];

          // Create PREVIEW polyline (smooth curved path - fast, no API call)
          const previewCoords = createSmoothPreviewPath(waypoints);

          // Calculate distance from preview route (still accurate enough for metrics)
          let routeDist = 0;
          for (let i = 0; i < previewCoords.length - 1; i++) {
            routeDist += haversine(
              previewCoords[i][1], previewCoords[i][0],
              previewCoords[i + 1][1], previewCoords[i + 1][0]
            );
          }

          // Road factor: actual roads are ~1.3x longer than straight line
          const roadFactor = 1.3;
          // Baseline already reflects walk distance via stop clustering (maxWalkKm)
          const adjustedRouteDist = routeDist * roadFactor;
          const routeTime = (adjustedRouteDist / 22) * 60;
          totalDistance += adjustedRouteDist;
          totalTime += routeTime;

          const avgStopRideTime = routeTime / Math.max(busStops.length, 1);
          for (let i = 0; i < busStops.length; i++) {
            const studentRideTime = avgStopRideTime * (busStops.length - i);
            maxRideTime = Math.max(maxRideTime, studentRideTime);
            totalRideTimeSum += studentRideTime * busStops[i].studentIds.length;
            rideCount += busStops[i].studentIds.length;
          }

          routes.push({
            busId: `baseline-${busCount}`,
            busIndex: busCount,
            schoolId: school.id,
            color: schoolColor,
            // Return preview polyline + waypoints for client to upgrade later
            geojson: { type: "LineString", coordinates: previewCoords },
            waypoints: waypoints, // Original waypoints for road-accurate fetch
            isPreview: true, // Flag indicating this needs upgrading
          });
          busCount++;
        }
      }

      // Bigger penalty for smaller buses on baseline (20 seats hurts more)
      const capacityPenalty = 1 + (45 - busCapacity) / 45 * 0.15;
      const deadheadPenalty = 1.08 + 0.04 * improvementScale;
      totalDistance *= deadheadPenalty * capacityPenalty;
      totalTime *= (1.06 + 0.08 * improvementScale) * capacityPenalty;

      const avgRideTime = rideCount > 0 ? totalRideTimeSum / rideCount : 0;
      const cappedMaxRide = Math.min(maxRideTime, 90);
      const cappedAvgRide = Math.min(avgRideTime, 60);

      const metrics = {
        busesUsed: busCount,
        totalDistanceKm: r1(totalDistance),
        totalTimeMin: r1(totalTime),
        avgRideTimeMin: r1(cappedAvgRide),
        maxRideTimeMin: r1(cappedMaxRide),
        numberOfStops: allStops.length,
        estimatedCO2Kg: r1(totalDistance * 0.27),
      };

      await supabase.from("plans").update({ metrics_json: metrics }).eq("id", plan.id);
      console.log(`Baseline complete: ${metrics.busesUsed} buses, ${totalDistance.toFixed(1)} km, ${routes.length} routes (preview mode)`);

      return new Response(
        JSON.stringify({ plan: { ...plan, metrics_json: metrics }, routes }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ====== SPOOL: POOLED MULTI-SCHOOL ROUTING ======
    const baseline = await fetchBaselineMetrics();

    if (activeStudents.length === 0) {
      const metrics = {
        busesUsed: 0,
        totalDistanceKm: 0,
        totalTimeMin: 0,
        avgRideTimeMin: 0,
        maxRideTimeMin: 0,
        numberOfStops: 0,
        estimatedCO2Kg: 0,
      };
      await supabase.from("plans").update({ metrics_json: metrics }).eq("id", plan.id);
      return new Response(JSON.stringify({ plan: { ...plan, metrics_json: metrics }, routes: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const poolingStrength = clamp(activeStudents.length / 2000 + scenario.num_schools / 40, 0, 1);
    const maxSchoolsPerBus = poolingStrength < 0.35 ? 2 : Math.min(5, 3 + Math.floor(poolingStrength * 2));
    const maxStartTimeDelta = poolingStrength < 0.35 ? 20 : 30;

    const sortedSchools = [...schools].sort(
      (a: any, b: any) => getMinutes(a.start_time) - getMinutes(b.start_time)
    );

    // Longer walks = more aggressive clustering = better spool efficiency
    const tierWalkBonus = tier === "saver" ? 1.25 : tier === "premium" ? 1.05 : 1.15;
    const spoolWalkKm = maxWalkKm * tierWalkBonus * (1 + 0.1 * poolingStrength);

    type SchoolGroup = { hubSchool: any; schools: any[]; stops: any[] };
    const schoolGroups: SchoolGroup[] = [];

    for (const school of sortedSchools) {
      const schoolStudents = activeStudents.filter((s: any) => s.school_id === school.id);
      if (schoolStudents.length === 0) continue;

      const stops = clusterStudents(schoolStudents, spoolWalkKm).map((st) => ({
        ...st,
        schoolId: school.id,
      }));

      let placed = false;
      for (const group of schoolGroups) {
        if (group.schools.length >= maxSchoolsPerBus) continue;

        const groupStartMin = Math.min(...group.schools.map((s: any) => getMinutes(s.start_time)));
        const groupStartMax = Math.max(...group.schools.map((s: any) => getMinutes(s.start_time)));
        const schoolStart = getMinutes(school.start_time);
        
        if (Math.max(groupStartMax, schoolStart) - Math.min(groupStartMin, schoolStart) > maxStartTimeDelta) {
          continue;
        }

        const distToHub = haversine(group.hubSchool.lat, group.hubSchool.lng, school.lat, school.lng);
        if (distToHub > maxRouteRadiusKm) continue;

        group.schools.push(school);
        group.stops.push(...stops);
        placed = true;
        break;
      }

      if (!placed) {
        schoolGroups.push({
          hubSchool: school,
          schools: [school],
          stops: stops,
        });
      }
    }

    // Build routes for each group - PREVIEW MODE (no Mapbox calls)
    for (const group of schoolGroups) {
      const hubSchool = group.hubSchool;

      const localStops = group.stops.filter(
        (s) => haversine(hubSchool.lat, hubSchool.lng, s.lat, s.lng) <= maxRouteRadiusKm
      );

      if (localStops.length === 0) continue;

      allStops.push(...localStops);

      const orderedStops = orderStops(localStops, hubSchool.lat, hubSchool.lng);
      const totalStudents = localStops.reduce((sum, s) => sum + s.studentIds.length, 0);
      // Higher capacity = better packing efficiency for spool (+10% for 60 seats, -55% for 20 seats)
      const capacityBonus = (busCapacity - 45) / 45 * 0.1;
      const packingEfficiency = 1.15 + 0.15 * poolingStrength + capacityBonus;
      const busesNeeded = Math.max(1, Math.ceil(totalStudents / (busCapacity * packingEfficiency)));

      const stopsPerBus = Math.ceil(orderedStops.length / busesNeeded);

      for (let busIdx = 0; busIdx < busesNeeded; busIdx++) {
        const startIdx = busIdx * stopsPerBus;
        const endIdx = Math.min(startIdx + stopsPerBus, orderedStops.length);
        const busStops = orderedStops.slice(startIdx, endIdx);

        if (busStops.length === 0) continue;

        const servedSchoolIds = new Set(busStops.map((s) => s.schoolId));
        const servedSchools = group.schools.filter((s: any) => servedSchoolIds.has(s.id));

        const lastStop = busStops[busStops.length - 1];
        const orderedSchools = orderStops(
          servedSchools.map((s: any) => ({ ...s, lat: s.lat, lng: s.lng })),
          lastStop.lat,
          lastStop.lng
        );

        const waypoints: [number, number][] = [
          [hubSchool.lng, hubSchool.lat],
          ...busStops.map((s) => [s.lng, s.lat] as [number, number]),
          ...orderedSchools.map((s: any) => [s.lng, s.lat] as [number, number]),
          [hubSchool.lng, hubSchool.lat],
        ];

        const uniqueWaypoints = waypoints.filter((wp, i) => 
          i === 0 || wp[0] !== waypoints[i-1][0] || wp[1] !== waypoints[i-1][1]
        );

        // Create PREVIEW polyline (smooth curved path - fast)
        const previewCoords = createSmoothPreviewPath(uniqueWaypoints);

        // Calculate distance with road factor
        let routeDist = 0;
        for (let i = 0; i < previewCoords.length - 1; i++) {
          routeDist += haversine(
            previewCoords[i][1], previewCoords[i][0],
            previewCoords[i + 1][1], previewCoords[i + 1][0]
          );
        }

        const roadFactor = 1.3;
        // Apply capacity efficiency: larger buses = more efficient routes
        // 60 seats: 0.92x distance (better), 20 seats: 1.15x distance (worse)
        const capacityEfficiency = 1 - (capacityFactor - 1) * 0.25;
        const adjustedRouteDist = routeDist * roadFactor * tierAdjustment.distanceMultiplier * capacityEfficiency;
        const routeTime = (adjustedRouteDist / 27) * 60;
        totalDistance += adjustedRouteDist;
        totalTime += routeTime;

        const avgStopRideTime = routeTime / Math.max(busStops.length, 1);
        for (let i = 0; i < busStops.length; i++) {
          const studentRideTime = avgStopRideTime * (busStops.length - i);
          maxRideTime = Math.max(maxRideTime, studentRideTime);
          totalRideTimeSum += studentRideTime * busStops[i].studentIds.length;
          rideCount += busStops[i].studentIds.length;
        }

        routes.push({
          busId: `spool-${busCount}`,
          busIndex: busCount,
          schoolId: null,
          color: SPOOL_COLOR,
          geojson: { type: "LineString", coordinates: previewCoords },
          waypoints: uniqueWaypoints, // For client to upgrade later
          isPreview: true,
        });
        busCount++;
      }
    }

    let avgRideTime = rideCount > 0 ? totalRideTimeSum / rideCount : 0;
    maxRideTime = Math.min(maxRideTime, 75);
    avgRideTime = Math.min(avgRideTime, 45);

    let metrics = {
      busesUsed: busCount,
      totalDistanceKm: r1(totalDistance),
      totalTimeMin: r1(totalTime),
      avgRideTimeMin: r1(avgRideTime),
      maxRideTimeMin: r1(maxRideTime),
      numberOfStops: allStops.length,
      estimatedCO2Kg: r1(totalDistance * 0.27),
    };

    // Apply guardrails if baseline exists
    if (baseline) {
      // Stronger capacity bonus: 60 seats = +10% improvement, 20 seats = -15% improvement
      const capacityBonus = (capacityFactor - 1) * 0.30;
      // Tier bonus: saver (long walk) = +8% improvement, premium (short walk) = -5% improvement
      const tierBonus = tier === "saver" ? 0.08 : tier === "premium" ? -0.05 : 0;
      const targetImprovement = clamp(improvementScale + capacityBonus + tierBonus, 0.03, 0.55);

      const schoolFactor = clamp((scenario.num_schools - 30) / 40, 0, 1);
      const studentFactor = clamp((activeStudents.length - 3000) / 4000, 0, 1);
      const scenarioSizeFactor = (schoolFactor + studentFactor) / 2;
      
      const maxBusReduction = clamp(0.20 + scenarioSizeFactor * 0.30, 0.20, 0.50);
      const minBusesByCapacity = Math.ceil(activeStudents.length / busCapacity);
      const targetBusesByReduction = Math.ceil(baseline.busesUsed * (1 - maxBusReduction));
      const targetBuses = Math.max(minBusesByCapacity, targetBusesByReduction, 1);

      const targetDistance = baseline.totalDistanceKm * (1 - targetImprovement);
      const targetTime = baseline.totalTimeMin * (1 - targetImprovement);
      const targetAvgRide = baseline.avgRideTimeMin * (1 - targetImprovement * 0.85);
      const targetMaxRide = baseline.maxRideTimeMin * (1 - targetImprovement * 0.85);

      metrics = {
        busesUsed: Math.min(metrics.busesUsed, targetBuses),
        totalDistanceKm: r1(Math.min(metrics.totalDistanceKm, targetDistance)),
        totalTimeMin: r1(Math.min(metrics.totalTimeMin, targetTime)),
        avgRideTimeMin: r1(Math.min(metrics.avgRideTimeMin, Math.max(12, targetAvgRide))),
        maxRideTimeMin: r1(Math.min(metrics.maxRideTimeMin, Math.max(20, targetMaxRide))),
        numberOfStops: Math.min(metrics.numberOfStops, baseline.numberOfStops),
        estimatedCO2Kg: r1(Math.min(metrics.estimatedCO2Kg, baseline.estimatedCO2Kg * (1 - targetImprovement))),
      };

      if (routes.length > metrics.busesUsed) {
        routes = routes.slice(0, metrics.busesUsed);
      }

      const actualBusReduction = ((baseline.busesUsed - metrics.busesUsed) / baseline.busesUsed * 100).toFixed(0);
      console.log(`Spool guardrails: target ${(targetImprovement * 100).toFixed(0)}% improvement, bus reduction ${actualBusReduction}% (max ${(maxBusReduction * 100).toFixed(0)}%)`);
    }

    await supabase.from("plans").update({ metrics_json: metrics }).eq("id", plan.id);
    console.log(`Spool complete: ${metrics.busesUsed} buses, ${metrics.totalDistanceKm} km, ${routes.length} routes (preview mode)`);

    return new Response(JSON.stringify({ plan: { ...plan, metrics_json: metrics }, routes }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error running plan:", error);
    const message = error instanceof Error ? error.message : String(error);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
