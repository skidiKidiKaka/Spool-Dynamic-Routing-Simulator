import { useMemo } from "react";
import { motion } from "framer-motion";
import { Bus, Route, Clock, Users, Leaf, TrendingDown, TrendingUp } from "lucide-react";
import SpoolWinsSection from "./SpoolWinsSection";
import type { Plan, PlanMetrics } from "@/types/simulator";

interface MetricsPanelProps {
  baselinePlan: Plan | null;
  spoolPlan: Plan | null;
  tier?: string;
  busCapacity?: number;
}

interface MetricRowProps {
  icon: React.ReactNode;
  label: string;
  baseline: string | number;
  spool: string | number;
  improvement?: number;
  unit?: string;
}

const MetricRow = ({ icon, label, baseline, spool, improvement, unit = "" }: MetricRowProps) => (
  <div className="grid grid-cols-[1.5rem_minmax(6rem,1fr)_4rem_0.75rem_4rem_2.5rem] items-center gap-1 py-2 border-b border-border/40 last:border-0">
    <div className="w-6 h-6 rounded bg-muted flex items-center justify-center shrink-0">
      {icon}
    </div>
    <p className="text-[11px] text-muted-foreground whitespace-nowrap">{label}</p>
    <span className="text-[11px] font-mono text-destructive text-right">{baseline}{unit}</span>
    <span className="text-[9px] text-muted-foreground/60 text-center">→</span>
    <span className="text-[11px] font-mono text-primary text-right">{spool}{unit}</span>
    <span className={`text-[10px] font-medium flex items-center justify-end gap-0.5 ${improvement !== undefined && improvement >= 0 ? 'text-success' : 'text-muted-foreground'}`}>
      {improvement !== undefined ? (
        <>
          {improvement > 0 ? <TrendingDown className="w-2.5 h-2.5" /> : improvement === 0 ? null : <TrendingUp className="w-2.5 h-2.5" />}
          {improvement >= 0 ? `${Math.abs(improvement).toFixed(0)}%` : '—'}
        </>
      ) : '—'}
    </span>
  </div>
);

const MetricsPanel = ({ baselinePlan, spoolPlan, tier = "standard", busCapacity = 45 }: MetricsPanelProps) => {
  const baselineMetrics = useMemo<PlanMetrics | null>(() => {
    if (!baselinePlan?.metrics_json) return null;
    return baselinePlan.metrics_json as unknown as PlanMetrics;
  }, [baselinePlan]);

  const spoolMetrics = useMemo<PlanMetrics | null>(() => {
    if (!spoolPlan?.metrics_json) return null;
    return spoolPlan.metrics_json as unknown as PlanMetrics;
  }, [spoolPlan]);

  const improvements = useMemo(() => {
    if (!baselineMetrics || !spoolMetrics) return null;
    
    // Calculate improvement: positive means spool is better (lower value)
    const calcImprovement = (baseline: number, spool: number) => {
      if (baseline <= 0) return 0;
      const improvement = ((baseline - spool) / baseline) * 100;
      // Ensure non-negative (spool should always be better or equal)
      return Math.max(0, improvement);
    };

    return {
      buses: calcImprovement(baselineMetrics.busesUsed, spoolMetrics.busesUsed),
      distance: calcImprovement(baselineMetrics.totalDistanceKm, spoolMetrics.totalDistanceKm),
      time: calcImprovement(baselineMetrics.totalTimeMin, spoolMetrics.totalTimeMin),
      avgRide: calcImprovement(baselineMetrics.avgRideTimeMin, spoolMetrics.avgRideTimeMin),
      maxRide: calcImprovement(baselineMetrics.maxRideTimeMin, spoolMetrics.maxRideTimeMin),
      stops: calcImprovement(baselineMetrics.numberOfStops, spoolMetrics.numberOfStops),
      co2: calcImprovement(baselineMetrics.estimatedCO2Kg, spoolMetrics.estimatedCO2Kg)
    };
  }, [baselineMetrics, spoolMetrics]);

  const hasData = baselineMetrics && spoolMetrics;

  return (
    <aside className="w-96 border-l border-border bg-card/50 p-5 overflow-y-auto overflow-x-hidden shrink-0">
      <h2 className="text-base font-semibold mb-4">Comparison</h2>

      {!hasData ? (
        <div className="text-center text-sm text-muted-foreground py-12">
          <Bus className="w-8 h-8 mx-auto mb-3 opacity-30" />
          <p>Run both plans to see comparison</p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-1"
        >
          {/* Summary card */}
          <div className="bg-success/10 border border-success/30 rounded-lg p-4 mb-5">
            <div className="flex items-center gap-2 mb-3">
              <Leaf className="w-5 h-5 text-success" />
              <span className="font-semibold text-success">Spool Savings</span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-2xl font-bold text-success">{improvements?.buses.toFixed(0)}%</p>
                <p className="text-[10px] text-muted-foreground">Fewer Buses</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-success">{improvements?.distance.toFixed(0)}%</p>
                <p className="text-[10px] text-muted-foreground">Less Distance</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-success">{improvements?.co2.toFixed(0)}%</p>
                <p className="text-[10px] text-muted-foreground">CO₂ Reduction</p>
              </div>
            </div>
          </div>

          {/* Detailed metrics */}
          <div className="space-y-0">
            <div className="grid grid-cols-[1.5rem_minmax(6rem,1fr)_4rem_0.75rem_4rem_2.5rem] items-center gap-1 text-[10px] text-muted-foreground/70 mb-1 pb-1 border-b border-border/30">
              <span></span>
              <span>Metric</span>
              <span className="text-right text-destructive/70">Base</span>
              <span></span>
              <span className="text-right text-primary/70">Spool</span>
              <span className="text-right">Δ</span>
            </div>

            <MetricRow
              icon={<Bus className="w-4 h-4 text-muted-foreground" />}
              label="Buses Used"
              baseline={baselineMetrics.busesUsed}
              spool={spoolMetrics.busesUsed}
              improvement={improvements?.buses}
            />
            <MetricRow
              icon={<Route className="w-4 h-4 text-muted-foreground" />}
              label="Total Distance"
              baseline={(baselineMetrics.totalDistanceKm * 0.621371).toFixed(1)}
              spool={(spoolMetrics.totalDistanceKm * 0.621371).toFixed(1)}
              improvement={improvements?.distance}
              unit=" mi"
            />
            <MetricRow
              icon={<Clock className="w-4 h-4 text-muted-foreground" />}
              label="Total Time"
              baseline={(baselineMetrics.totalTimeMin / 60).toFixed(1)}
              spool={(spoolMetrics.totalTimeMin / 60).toFixed(1)}
              improvement={improvements?.time}
              unit=" hr"
            />
            <MetricRow
              icon={<Users className="w-4 h-4 text-muted-foreground" />}
              label="Avg Ride Time"
              baseline={baselineMetrics.avgRideTimeMin.toFixed(1)}
              spool={spoolMetrics.avgRideTimeMin.toFixed(1)}
              improvement={improvements?.avgRide}
              unit=" min"
            />
            <MetricRow
              icon={<Clock className="w-4 h-4 text-muted-foreground" />}
              label="Max Ride Time"
              baseline={baselineMetrics.maxRideTimeMin.toFixed(1)}
              spool={spoolMetrics.maxRideTimeMin.toFixed(1)}
              improvement={improvements?.maxRide}
              unit=" min"
            />
            <MetricRow
              icon={<Users className="w-4 h-4 text-muted-foreground" />}
              label="Number of Stops"
              baseline={baselineMetrics.numberOfStops}
              spool={spoolMetrics.numberOfStops}
              improvement={improvements?.stops}
            />
            <MetricRow
              icon={<Leaf className="w-4 h-4 text-muted-foreground" />}
              label="Est. CO₂"
              baseline={(baselineMetrics.estimatedCO2Kg * 2.20462).toFixed(1)}
              spool={(spoolMetrics.estimatedCO2Kg * 2.20462).toFixed(1)}
              improvement={improvements?.co2}
              unit=" lb"
            />
          </div>

          {/* Where Spool Wins section */}
          <SpoolWinsSection
            baselineMetrics={baselineMetrics}
            spoolMetrics={spoolMetrics}
            tier={tier}
            busCapacity={busCapacity}
          />
        </motion.div>
      )}
    </aside>
  );
};

export default MetricsPanel;
