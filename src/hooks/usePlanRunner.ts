import { useState, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Plan, RouteData, PlanRunParams } from "@/types/simulator";
import { useRouteUpgrader, type RouteWithWaypoints } from "./useRouteUpgrader";

// Spool unified color (teal)
const SPOOL_COLOR = "#14b8a6";

export interface PlanResult {
  plan: Plan;
  routes: RouteWithWaypoints[];
}

export function usePlanRunner() {
  const [baselinePlan, setBaselinePlan] = useState<Plan | null>(null);
  const [spoolPlan, setSpoolPlan] = useState<Plan | null>(null);
  const [baselineRoutes, setBaselineRoutes] = useState<RouteWithWaypoints[]>([]);
  const [spoolRoutes, setSpoolRoutes] = useState<RouteWithWaypoints[]>([]);
  const [isRunningBaseline, setIsRunningBaseline] = useState(false);
  const [isRunningSpool, setIsRunningSpool] = useState(false);
  
  // Animation trigger - incremented when both plans complete to sync animations
  const [animationTrigger, setAnimationTrigger] = useState(0);
  
  // Route upgrader for progressive road-accurate routes
  const baselineUpgrader = useRouteUpgrader();
  const spoolUpgrader = useRouteUpgrader();

  // Combined upgrading state
  const isUpgrading = baselineUpgrader.isUpgrading || spoolUpgrader.isUpgrading;
  const upgradedCount = baselineUpgrader.upgradedCount + spoolUpgrader.upgradedCount;
  const totalToUpgrade = baselineUpgrader.totalToUpgrade + spoolUpgrader.totalToUpgrade;

  // Clear all results
  const clearResults = useCallback(() => {
    baselineUpgrader.cancelUpgrade();
    spoolUpgrader.cancelUpgrade();
    setBaselinePlan(null);
    setSpoolPlan(null);
    setBaselineRoutes([]);
    setSpoolRoutes([]);
  }, [baselineUpgrader, spoolUpgrader]);

  // Update a single route with upgraded coordinates
  const updateBaselineRoute = useCallback((busId: string, newCoordinates: [number, number][]) => {
    setBaselineRoutes(prev => prev.map(route => 
      route.busId === busId 
        ? { ...route, geojson: { type: "LineString" as const, coordinates: newCoordinates }, isPreview: false }
        : route
    ));
  }, []);

  const updateSpoolRoute = useCallback((busId: string, newCoordinates: [number, number][]) => {
    setSpoolRoutes(prev => prev.map(route => 
      route.busId === busId 
        ? { ...route, geojson: { type: "LineString" as const, coordinates: newCoordinates }, isPreview: false }
        : route
    ));
  }, []);

  // Internal function to run a single plan without setting routes
  const runPlanInternal = useCallback(async (params: PlanRunParams): Promise<PlanResult | null> => {
    try {
      const { data, error } = await supabase.functions.invoke("run-plan", {
        body: params
      });

      if (error) throw error;

      const { plan, routes } = data;
      const isBaseline = params.planType === "baseline";

      // Map routes - colors come from server now
      const coloredRoutes: RouteWithWaypoints[] = routes.map((route: any) => ({
        busId: route.busId,
        busIndex: route.busIndex,
        schoolId: route.schoolId || null,
        geojson: route.geojson,
        color: route.color || (isBaseline ? "#ef4444" : SPOOL_COLOR),
        waypoints: route.waypoints,
        isPreview: route.isPreview
      }));

      return { plan, routes: coloredRoutes };
    } catch (err) {
      console.error(`Failed to run ${params.planType} plan:`, err);
      toast.error(`Failed to run ${params.planType} plan`);
      return null;
    }
  }, []);

  // Run a single plan with immediate state updates (for manual runs)
  const runPlan = useCallback(async (params: PlanRunParams): Promise<PlanResult | null> => {
    const isBaseline = params.planType === "baseline";
    
    if (isBaseline) {
      baselineUpgrader.cancelUpgrade();
      setIsRunningBaseline(true);
    } else {
      spoolUpgrader.cancelUpgrade();
      setIsRunningSpool(true);
    }

    try {
      const result = await runPlanInternal(params);
      
      if (result) {
        if (isBaseline) {
          setBaselinePlan(result.plan);
          setBaselineRoutes(result.routes);
          // Start background upgrade after animation begins
          setTimeout(() => {
            baselineUpgrader.upgradeRoutes(
              result.routes,
              params.scenarioId,
              params.planType,
              updateBaselineRoute
            );
          }, 500);
        } else {
          setSpoolPlan(result.plan);
          setSpoolRoutes(result.routes);
          setTimeout(() => {
            spoolUpgrader.upgradeRoutes(
              result.routes,
              params.scenarioId,
              params.planType,
              updateSpoolRoute
            );
          }, 500);
        }
        // Trigger animation for single plan
        setAnimationTrigger(prev => prev + 1);
      }

      return result;
    } finally {
      if (isBaseline) {
        setIsRunningBaseline(false);
      } else {
        setIsRunningSpool(false);
      }
    }
  }, [runPlanInternal, baselineUpgrader, spoolUpgrader, updateBaselineRoute, updateSpoolRoute]);

  // Run BOTH plans in PARALLEL - wait for both to complete before updating state
  const runBothPlans = useCallback(async (params: Omit<PlanRunParams, 'planType'>): Promise<boolean> => {
    clearResults();
    setIsRunningBaseline(true);
    setIsRunningSpool(true);

    try {
      // Run baseline and spool IN PARALLEL
      const [baselineResult, spoolResult] = await Promise.all([
        runPlanInternal({ ...params, planType: "baseline" }),
        runPlanInternal({ ...params, planType: "spool" })
      ]);

      // Only update state AFTER both complete
      if (!baselineResult || !spoolResult) {
        return false;
      }

      // Set all state at once - routes will animate together
      setBaselinePlan(baselineResult.plan);
      setSpoolPlan(spoolResult.plan);
      setBaselineRoutes(baselineResult.routes);
      setSpoolRoutes(spoolResult.routes);
      
      // Trigger synchronized animation for both maps
      setAnimationTrigger(prev => prev + 1);

      // Start background upgrades after animation begins
      setTimeout(() => {
        baselineUpgrader.upgradeRoutes(
          baselineResult.routes,
          params.scenarioId,
          "baseline",
          updateBaselineRoute
        );
        spoolUpgrader.upgradeRoutes(
          spoolResult.routes,
          params.scenarioId,
          "spool",
          updateSpoolRoute
        );
      }, 500);

      const baselineMetrics = baselineResult.plan.metrics_json as { busesUsed?: number } | null;
      const spoolMetrics = spoolResult.plan.metrics_json as { busesUsed?: number } | null;
      toast.success(`Comparison ready: Baseline ${baselineMetrics?.busesUsed || 0} buses vs Spool ${spoolMetrics?.busesUsed || 0} buses`);
      
      return true;
    } finally {
      setIsRunningBaseline(false);
      setIsRunningSpool(false);
    }
  }, [runPlanInternal, clearResults, baselineUpgrader, spoolUpgrader, updateBaselineRoute, updateSpoolRoute]);

  return {
    baselinePlan,
    spoolPlan,
    baselineRoutes,
    spoolRoutes,
    isRunningBaseline,
    isRunningSpool,
    isUpgrading,
    upgradedCount,
    totalToUpgrade,
    animationTrigger,
    runPlan,
    runBothPlans,
    clearResults
  };
}
