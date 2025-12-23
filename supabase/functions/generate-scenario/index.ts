import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Default Phoenix/Tempe bounding box (fallback)
const DEFAULT_BBOX = {
  minLng: -112.1,
  maxLng: -111.7,
  minLat: 33.3,
  maxLat: 33.55,
};

// Seeded random number generator
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

// Generate gaussian distributed point around center
function gaussianPoint(
  rand: () => number,
  centerLat: number,
  centerLng: number,
  stdDev: number
): [number, number] {
  const u1 = rand();
  const u2 = rand();
  const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  const z1 = Math.sqrt(-2 * Math.log(u1)) * Math.sin(2 * Math.PI * u2);
  return [centerLat + z0 * stdDev, centerLng + z1 * stdDev];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { region, numSchools, numStudents, seed, bbox: customBbox } = await req.json();
    
    // Use custom bbox if provided, otherwise use default
    const bbox = customBbox && 
      typeof customBbox.minLng === 'number' && 
      typeof customBbox.maxLng === 'number' && 
      typeof customBbox.minLat === 'number' && 
      typeof customBbox.maxLat === 'number'
        ? customBbox
        : DEFAULT_BBOX;
    
    console.log(`Generating scenario: ${numSchools} schools, ${numStudents} students, seed ${seed}, region: ${region || 'default'}`);
    console.log(`Using bbox: [${bbox.minLng}, ${bbox.minLat}] to [${bbox.maxLng}, ${bbox.maxLat}]`);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const rand = seededRandom(seed);
    const depotLat = (bbox.minLat + bbox.maxLat) / 2;
    const depotLng = bbox.minLng + (bbox.maxLng - bbox.minLng) * 0.1;

    // Create scenario
    const { data: scenario, error: scenarioError } = await supabase
      .from("scenarios")
      .insert({
        region: region || "custom",
        seed,
        num_schools: numSchools,
        num_students: numStudents,
        depot_lat: depotLat,
        depot_lng: depotLng,
        bbox_json: bbox,
      })
      .select()
      .single();

    if (scenarioError) throw scenarioError;
    console.log(`Created scenario: ${scenario.id}`);

    // Generate schools uniformly across bbox
    const schools = [];
    for (let i = 0; i < numSchools; i++) {
      const lat = bbox.minLat + rand() * (bbox.maxLat - bbox.minLat);
      const lng = bbox.minLng + rand() * (bbox.maxLng - bbox.minLng);
      const startHour = 7 + Math.floor(rand() * 2);
      const startMinute = rand() > 0.5 ? 0 : 30;
      schools.push({
        scenario_id: scenario.id,
        name: `School ${i + 1}`,
        lat,
        lng,
        start_time: `${startHour.toString().padStart(2, "0")}:${startMinute.toString().padStart(2, "0")}:00`,
        end_time: `${(startHour + 7).toString().padStart(2, "0")}:${startMinute.toString().padStart(2, "0")}:00`,
      });
    }

    const { data: insertedSchools, error: schoolsError } = await supabase
      .from("schools")
      .insert(schools)
      .select();

    if (schoolsError) throw schoolsError;
    console.log(`Created ${insertedSchools.length} schools`);

    // Generate students with gaussian clustering around neighborhood centers
    const numClusters = Math.max(5, Math.floor(numStudents / 100));
    const clusterCenters: [number, number][] = [];
    for (let i = 0; i < numClusters; i++) {
      clusterCenters.push([
        bbox.minLat + rand() * (bbox.maxLat - bbox.minLat),
        bbox.minLng + rand() * (bbox.maxLng - bbox.minLng),
      ]);
    }

    const tiers: ("premium" | "standard" | "saver")[] = ["premium", "standard", "saver"];
    const tierWeights = [0.25, 0.5, 0.25];

    const students = [];
    for (let i = 0; i < numStudents; i++) {
      const clusterIdx = Math.floor(rand() * numClusters);
      const [centerLat, centerLng] = clusterCenters[clusterIdx];
      const [lat, lng] = gaussianPoint(rand, centerLat, centerLng, 0.02);

      // Clamp to bbox
      const clampedLat = Math.max(bbox.minLat, Math.min(bbox.maxLat, lat));
      const clampedLng = Math.max(bbox.minLng, Math.min(bbox.maxLng, lng));

      // Assign tier based on weights
      const tierRand = rand();
      let tier: "premium" | "standard" | "saver" = "standard";
      if (tierRand < tierWeights[0]) tier = "premium";
      else if (tierRand < tierWeights[0] + tierWeights[1]) tier = "standard";
      else tier = "saver";

      // Assign random school
      const schoolIdx = Math.floor(rand() * insertedSchools.length);

      students.push({
        scenario_id: scenario.id,
        school_id: insertedSchools[schoolIdx].id,
        home_lat: clampedLat,
        home_lng: clampedLng,
        tier,
        active_today: rand() < 0.92,
      });
    }

    // Insert in batches
    const batchSize = 500;
    const insertedStudents = [];
    for (let i = 0; i < students.length; i += batchSize) {
      const batch = students.slice(i, i + batchSize);
      const { data, error } = await supabase.from("students").insert(batch).select();
      if (error) throw error;
      insertedStudents.push(...data);
    }
    console.log(`Created ${insertedStudents.length} students`);

    return new Response(
      JSON.stringify({
        scenario,
        schools: insertedSchools,
        students: insertedStudents,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error generating scenario:", error);
    const message = error instanceof Error ? error.message : String(error);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
