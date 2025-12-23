import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Fetch road-accurate route from Mapbox Directions API
async function getMapboxRoute(
  coordinates: [number, number][],
  mapboxToken: string
): Promise<[number, number][] | null> {
  if (coordinates.length < 2) return null;
  
  const maxWaypoints = 25;
  
  if (coordinates.length <= maxWaypoints) {
    return await fetchSingleRoute(coordinates, mapboxToken);
  }
  
  // For longer routes, chunk and stitch
  const allCoords: [number, number][] = [];
  
  for (let i = 0; i < coordinates.length - 1; i += maxWaypoints - 1) {
    const chunk = coordinates.slice(i, Math.min(i + maxWaypoints, coordinates.length));
    if (chunk.length < 2) continue;
    
    const routeCoords = await fetchSingleRoute(chunk, mapboxToken);
    if (routeCoords) {
      if (allCoords.length > 0 && routeCoords.length > 0) {
        allCoords.push(...routeCoords.slice(1));
      } else {
        allCoords.push(...routeCoords);
      }
    }
  }
  
  return allCoords.length > 0 ? allCoords : null;
}

async function fetchSingleRoute(
  coordinates: [number, number][],
  mapboxToken: string
): Promise<[number, number][] | null> {
  try {
    const coordString = coordinates.map(c => `${c[0]},${c[1]}`).join(';');
    const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${coordString}?geometries=geojson&overview=full&access_token=${mapboxToken}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`Mapbox API error: ${response.status}`);
      return null;
    }
    
    const data = await response.json();
    if (data.routes && data.routes.length > 0) {
      return data.routes[0].geometry.coordinates as [number, number][];
    }
    return null;
  } catch (err) {
    console.error("Mapbox routing error:", err);
    return null;
  }
}

// Simple hash for cache key
function hashWaypoints(waypoints: [number, number][]): string {
  const str = waypoints.map(w => `${w[0].toFixed(5)},${w[1].toFixed(5)}`).join('|');
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(36);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { waypoints, busId, scenarioId, planType } = await req.json();
    
    if (!waypoints || waypoints.length < 2) {
      return new Response(
        JSON.stringify({ error: "Invalid waypoints" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const mapboxToken = Deno.env.get("MAPBOX_PUBLIC_TOKEN");
    if (!mapboxToken) {
      return new Response(
        JSON.stringify({ error: "Mapbox token not configured", coordinates: null }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Generate cache key
    const waypointHash = hashWaypoints(waypoints);
    const cacheKey = `${scenarioId}_${planType}_${waypointHash}`;

    // Check cache first
    const { data: cached } = await supabase
      .from("route_cache")
      .select("coordinates")
      .eq("cache_key", cacheKey)
      .maybeSingle();

    if (cached?.coordinates) {
      console.log(`Cache hit for ${busId}`);
      return new Response(
        JSON.stringify({ busId, coordinates: cached.coordinates, cached: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch from Mapbox
    console.log(`Fetching road route for ${busId} (${waypoints.length} waypoints)`);
    const coordinates = await getMapboxRoute(waypoints, mapboxToken);

    if (coordinates) {
      // Cache the result (fire and forget)
      supabase
        .from("route_cache")
        .upsert({ 
          cache_key: cacheKey, 
          coordinates,
          created_at: new Date().toISOString()
        })
        .then(() => console.log(`Cached route for ${busId}`));
    }

    return new Response(
      JSON.stringify({ busId, coordinates, cached: false }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error getting road route:", error);
    const message = error instanceof Error ? error.message : String(error);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
