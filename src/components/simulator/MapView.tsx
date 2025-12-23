import { useEffect, useRef, useMemo, useState, useCallback } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { School, Student, RouteData, PlanType } from "@/types/simulator";
import { useMapboxToken } from "@/hooks/useMapboxToken";

interface MapViewProps {
  schools: School[];
  students: Student[];
  routes: RouteData[];
  planType: PlanType;
  animationTrigger?: number; // External trigger to sync animation start
}

// Phoenix/Tempe area default bounds
const DEFAULT_CENTER: [number, number] = [-111.94, 33.42];
const DEFAULT_ZOOM = 10;

// Animation duration in ms
const ANIMATION_DURATION = 6000;

const MapView = ({ schools, students, routes, planType, animationTrigger = 0 }: MapViewProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const animationRef = useRef<number | null>(null);
  const [animationProgress, setAnimationProgress] = useState(1); // 0-1, 1 = fully visible
  const lastAnimationTrigger = useRef(animationTrigger);
  const { token: mapboxToken, loading: tokenLoading, error: tokenError } = useMapboxToken();

  // School color palette (hex) — MUST match backend (run-plan) so school markers == baseline routes
  const SCHOOL_COLORS = useMemo(
    () => [
      "#ef4444",
      "#f97316",
      "#eab308",
      "#22c55e",
      "#14b8a6",
      "#06b6d4",
      "#3b82f6",
      "#6366f1",
      "#8b5cf6",
      "#a855f7",
      "#d946ef",
      "#ec4899",
      "#f43f5e",
      "#84cc16",
      "#10b981",
    ],
    []
  );

  const schoolToColorIndex = (schoolId: string) => {
    let hash = 0;
    for (let i = 0; i < schoolId.length; i++) {
      hash = (hash << 5) - hash + schoolId.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash) % SCHOOL_COLORS.length;
  };

  // Create GeoJSON for schools
  const schoolsGeoJson = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: schools.map((school) => {
        const color = SCHOOL_COLORS[schoolToColorIndex(school.id)];
        return {
          type: "Feature" as const,
          geometry: {
            type: "Point" as const,
            coordinates: [school.lng, school.lat],
          },
          properties: {
            id: school.id,
            name: school.name,
            color,
          },
        };
      }),
    }),
    [schools, SCHOOL_COLORS]
  );

  // Create GeoJSON for students (clustered)
  const studentsGeoJson = useMemo(() => ({
    type: "FeatureCollection" as const,
    features: students.map(student => ({
      type: "Feature" as const,
      geometry: {
        type: "Point" as const,
        coordinates: [student.home_lng, student.home_lat]
      },
      properties: {
        id: student.id,
        tier: student.tier
      }
    }))
  }), [students]);

  // Create animated GeoJSON for routes - show only portion based on animation progress
  const getAnimatedRoutes = useCallback((progress: number) => {
    return {
      type: "FeatureCollection" as const,
      features: routes
        .filter((r) => r.geojson?.type === "LineString")
        .map((route, routeIndex) => {
          const coords = route.geojson.coordinates as [number, number][];
          
          // Stagger animation: baseline is more chaotic (random delays), spool is coordinated
          let routeProgress: number;
          if (planType === "baseline") {
            // Chaotic stagger - random-ish delay based on bus index
            const delay = (routeIndex % 7) * 0.08; // 0-0.56 delay
            routeProgress = Math.max(0, Math.min(1, (progress - delay) / (1 - delay)));
          } else {
            // Spool: coordinated, smooth progression with smaller stagger
            const delay = (routeIndex % 4) * 0.03; // 0-0.09 delay
            routeProgress = Math.max(0, Math.min(1, (progress - delay) / (1 - delay)));
          }
          
          // Get subset of coordinates based on progress
          const numPoints = Math.max(2, Math.ceil(coords.length * routeProgress));
          const animatedCoords = coords.slice(0, numPoints);
          
          return {
            type: "Feature" as const,
            geometry: {
              type: "LineString" as const,
              coordinates: animatedCoords,
            },
            properties: {
              busId: route.busId,
              busIndex: route.busIndex,
              color: route.color,
              progress: routeProgress,
            },
          };
        }),
    };
  }, [routes, planType]);

  // Start animation when trigger changes (synchronized with other map)
  useEffect(() => {
    if (routes.length === 0) {
      setAnimationProgress(1);
      return;
    }
    
    // Only animate when trigger changes (not on initial mount with 0)
    if (animationTrigger === lastAnimationTrigger.current && animationTrigger === 0) {
      return;
    }
    
    lastAnimationTrigger.current = animationTrigger;
    
    // Reset and start animation
    setAnimationProgress(0);
    
    const startTime = performance.now();
    
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(1, elapsed / ANIMATION_DURATION);
      
      // Ease out cubic for smooth deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimationProgress(eased);
      
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };
    
    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [routes, animationTrigger]);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || !mapboxToken || tokenLoading) return;

    mapboxgl.accessToken = mapboxToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      pitch: 0
    });

    map.current.addControl(new mapboxgl.NavigationControl(), "top-right");

    map.current.on("load", () => {
      if (!map.current) return;

      // Add empty sources first - we'll update them with data later
      map.current.addSource("students", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 50
      });

      map.current.addSource("schools", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] }
      });

      map.current.addSource("routes", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] }
      });

      // Route lines - styled for road-following appearance with glow effect
      map.current.addLayer({
        id: "route-lines-glow",
        type: "line",
        source: "routes",
        paint: {
          "line-color": ["get", "color"],
          "line-width": 10,
          "line-opacity": 0.25,
          "line-blur": 3
        },
        layout: {
          "line-cap": "round",
          "line-join": "round"
        }
      });

      map.current.addLayer({
        id: "route-lines",
        type: "line",
        source: "routes",
        paint: {
          "line-color": ["get", "color"],
          "line-width": 4,
          "line-opacity": 0.85,
          "line-blur": 0
        },
        layout: {
          "line-cap": "round",
          "line-join": "round"
        }
      });

      // Cluster circles
      map.current.addLayer({
        id: "student-clusters",
        type: "circle",
        source: "students",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": planType === "baseline" 
            ? "hsl(0, 72%, 51%)"
            : "hsl(173, 80%, 40%)",
          "circle-radius": [
            "step",
            ["get", "point_count"],
            15, 100, 20, 500, 25, 1000, 30
          ],
          "circle-opacity": 0.6
        }
      });

      // Cluster count labels
      map.current.addLayer({
        id: "student-cluster-count",
        type: "symbol",
        source: "students",
        filter: ["has", "point_count"],
        layout: {
          "text-field": "{point_count_abbreviated}",
          "text-font": ["DIN Offc Pro Medium", "Arial Unicode MS Bold"],
          "text-size": 12
        },
        paint: {
          "text-color": "hsl(0, 0%, 100%)",
        },
      });

      // Unclustered student points
      map.current.addLayer({
        id: "student-points",
        type: "circle",
        source: "students",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": planType === "baseline"
            ? "hsl(0, 72%, 51%)"
            : "hsl(173, 80%, 40%)",
          "circle-radius": 4,
          "circle-opacity": 0.8
        }
      });

      // School glow/pulse effect (outer ring) - on top of everything
      map.current.addLayer({
        id: "school-glow",
        type: "circle",
        source: "schools",
        paint: {
          "circle-color": ["get", "color"],
          "circle-radius": 24,
          "circle-opacity": 0.35,
          "circle-blur": 0.6,
        },
      });

      // School markers (main icon - larger and more prominent)
      map.current.addLayer({
        id: "school-points",
        type: "circle",
        source: "schools",
        paint: {
          "circle-color": ["get", "color"],
          "circle-radius": 14,
          "circle-stroke-width": 4,
          "circle-stroke-color": "hsl(0, 0%, 100%)",
        },
      });

      // School labels
      map.current.addLayer({
        id: "school-labels",
        type: "symbol",
        source: "schools",
        layout: {
          "text-field": ["get", "name"],
          "text-font": ["DIN Offc Pro Bold", "Arial Unicode MS Bold"],
          "text-size": 12,
          "text-offset": [0, 2.5],
          "text-anchor": "top",
          "text-allow-overlap": true,
        },
        paint: {
          "text-color": "hsl(0, 0%, 100%)",
          "text-halo-color": "rgba(0,0,0,0.8)",
          "text-halo-width": 2,
        },
      });
      
      // Mark map as ready after all layers are added
      setMapReady(true);
    });

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      map.current?.remove();
      setMapReady(false);
    };
  }, [mapboxToken, tokenLoading, planType]);

  // Update sources when data changes
  useEffect(() => {
    if (!mapReady || !map.current) return;
    
    const source = map.current.getSource("students") as mapboxgl.GeoJSONSource;
    if (source) {
      source.setData(studentsGeoJson);
    }
  }, [mapReady, studentsGeoJson]);

  useEffect(() => {
    if (!mapReady || !map.current) return;
    
    const source = map.current.getSource("schools") as mapboxgl.GeoJSONSource;
    if (source) {
      source.setData(schoolsGeoJson);
    }
  }, [mapReady, schoolsGeoJson]);

  // Update routes with animation
  useEffect(() => {
    if (!mapReady || !map.current) return;
    
    const source = map.current.getSource("routes") as mapboxgl.GeoJSONSource;
    if (source) {
      source.setData(getAnimatedRoutes(animationProgress));
    }
  }, [mapReady, animationProgress, getAnimatedRoutes]);

  // Fit bounds when schools change
  useEffect(() => {
    if (!mapReady || !map.current || schools.length === 0) return;

    const bounds = new mapboxgl.LngLatBounds();
    schools.forEach(school => {
      bounds.extend([school.lng, school.lat]);
    });
    students.slice(0, 100).forEach(student => {
      bounds.extend([student.home_lng, student.home_lat]);
    });

    map.current.fitBounds(bounds, { padding: 50, maxZoom: 12 });
  }, [mapReady, schools, students]);

  if (tokenLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-muted/20">
        <div className="text-center text-muted-foreground p-8">
          <p className="text-sm">Loading map...</p>
        </div>
      </div>
    );
  }

  if (!mapboxToken || tokenError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-muted/20">
        <div className="text-center text-muted-foreground p-8">
          <p className="text-sm">Mapbox token not configured.</p>
          <p className="text-xs mt-2">{tokenError || "Add MAPBOX_PUBLIC_TOKEN to your secrets."}</p>
        </div>
      </div>
    );
  }

  return <div ref={mapContainer} className="w-full h-full" />;
};

export default MapView;
