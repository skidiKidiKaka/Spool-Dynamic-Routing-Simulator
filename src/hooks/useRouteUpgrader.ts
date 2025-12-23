import { useState, useCallback, useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { RouteData } from "@/types/simulator";

// In-memory cache for current session
const routeCache = new Map<string, [number, number][]>();

function generateCacheKey(
  scenarioId: string, 
  planType: string, 
  waypoints: [number, number][]
): string {
  const waypointStr = waypoints.map(w => `${w[0].toFixed(5)},${w[1].toFixed(5)}`).join('|');
  let hash = 0;
  for (let i = 0; i < waypointStr.length; i++) {
    const char = waypointStr.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return `${scenarioId}_${planType}_${hash.toString(36)}`;
}

export interface RouteWithWaypoints extends RouteData {
  waypoints?: [number, number][];
  isPreview?: boolean;
}

export function useRouteUpgrader() {
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [upgradedCount, setUpgradedCount] = useState(0);
  const [totalToUpgrade, setTotalToUpgrade] = useState(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Cancel any ongoing upgrades
  const cancelUpgrade = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsUpgrading(false);
    setUpgradedCount(0);
    setTotalToUpgrade(0);
  }, []);

  // Upgrade routes progressively in the background
  const upgradeRoutes = useCallback(async (
    routes: RouteWithWaypoints[],
    scenarioId: string,
    planType: string,
    onRouteUpgraded: (busId: string, newCoordinates: [number, number][]) => void
  ) => {
    // Filter routes that need upgrading
    const routesToUpgrade = routes.filter(r => r.isPreview && r.waypoints && r.waypoints.length >= 2);
    
    if (routesToUpgrade.length === 0) {
      return;
    }

    // Cancel any previous upgrade
    cancelUpgrade();

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setIsUpgrading(true);
    setTotalToUpgrade(routesToUpgrade.length);
    setUpgradedCount(0);

    // Process routes in batches for efficiency
    const BATCH_SIZE = 4; // Parallel requests per batch
    let completed = 0;

    for (let i = 0; i < routesToUpgrade.length; i += BATCH_SIZE) {
      if (abortController.signal.aborted) break;

      const batch = routesToUpgrade.slice(i, i + BATCH_SIZE);
      
      const promises = batch.map(async (route) => {
        const cacheKey = generateCacheKey(scenarioId, planType, route.waypoints!);
        
        // Check in-memory cache first
        const cached = routeCache.get(cacheKey);
        if (cached) {
          onRouteUpgraded(route.busId, cached);
          return true;
        }

        try {
          const { data, error } = await supabase.functions.invoke("get-road-route", {
            body: {
              waypoints: route.waypoints,
              busId: route.busId,
              scenarioId,
              planType
            }
          });

          if (error) {
            console.error(`Failed to upgrade route ${route.busId}:`, error);
            return false;
          }

          if (data?.coordinates) {
            // Store in memory cache
            routeCache.set(cacheKey, data.coordinates);
            onRouteUpgraded(route.busId, data.coordinates);
            return true;
          }

          return false;
        } catch (err) {
          if ((err as Error).name !== 'AbortError') {
            console.error(`Route upgrade error for ${route.busId}:`, err);
          }
          return false;
        }
      });

      await Promise.all(promises);
      
      completed += batch.length;
      if (!abortController.signal.aborted) {
        setUpgradedCount(completed);
      }
    }

    if (!abortController.signal.aborted) {
      setIsUpgrading(false);
    }
  }, [cancelUpgrade]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cancelUpgrade();
    };
  }, [cancelUpgrade]);

  return {
    isUpgrading,
    upgradedCount,
    totalToUpgrade,
    upgradeRoutes,
    cancelUpgrade
  };
}
