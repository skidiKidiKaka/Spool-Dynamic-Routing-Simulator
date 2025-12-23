import { useMemo } from "react";
import { motion } from "framer-motion";
import { BarChart3, Lightbulb, Bus, Route, Clock, Leaf } from "lucide-react";
import type { PlanMetrics } from "@/types/simulator";

interface SpoolWinsSectionProps {
  baselineMetrics: PlanMetrics | null;
  spoolMetrics: PlanMetrics | null;
  tier: string;
  busCapacity: number;
}

interface SavingsBarProps {
  label: string;
  value: number;
  maxValue: number;
  color: string;
  icon: React.ReactNode;
}

const SavingsBar = ({ label, value, maxValue, color, icon }: SavingsBarProps) => {
  const percentage = maxValue > 0 ? Math.min((value / maxValue) * 100, 100) : 0;
  
  return (
    <div className="flex items-center gap-2">
      <div className="w-4 h-4 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center mb-0.5">
          <span className="text-[10px] text-muted-foreground truncate">{label}</span>
          <span className="text-[10px] font-mono text-success">{value.toFixed(0)}%</span>
        </div>
        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className={`h-full rounded-full ${color}`}
          />
        </div>
      </div>
    </div>
  );
};

interface InsightCardProps {
  icon: React.ReactNode;
  text: string;
}

const InsightCard = ({ icon, text }: InsightCardProps) => (
  <div className="flex items-start gap-2 p-2 rounded-md bg-muted/50 border border-border/30">
    <div className="w-4 h-4 mt-0.5 shrink-0 text-primary/70">
      {icon}
    </div>
    <p className="text-[10px] text-muted-foreground leading-relaxed">{text}</p>
  </div>
);

const SpoolWinsSection = ({ baselineMetrics, spoolMetrics, tier, busCapacity }: SpoolWinsSectionProps) => {
  const savings = useMemo(() => {
    if (!baselineMetrics || !spoolMetrics) return null;
    
    const calcSaving = (baseline: number, spool: number) => {
      if (baseline <= 0) return 0;
      return Math.max(0, ((baseline - spool) / baseline) * 100);
    };

    return {
      buses: calcSaving(baselineMetrics.busesUsed, spoolMetrics.busesUsed),
      distance: calcSaving(baselineMetrics.totalDistanceKm, spoolMetrics.totalDistanceKm),
      time: calcSaving(baselineMetrics.totalTimeMin, spoolMetrics.totalTimeMin),
      co2: calcSaving(baselineMetrics.estimatedCO2Kg, spoolMetrics.estimatedCO2Kg),
      stops: calcSaving(baselineMetrics.numberOfStops, spoolMetrics.numberOfStops),
      avgRide: calcSaving(baselineMetrics.avgRideTimeMin, spoolMetrics.avgRideTimeMin),
      maxRide: calcSaving(baselineMetrics.maxRideTimeMin, spoolMetrics.maxRideTimeMin),
    };
  }, [baselineMetrics, spoolMetrics]);

  const insights = useMemo(() => {
    if (!savings || !baselineMetrics || !spoolMetrics) return [];
    
    const insightList: { icon: React.ReactNode; text: string }[] = [];
    
    // Tier-based insight
    const tierName = tier === "saver" ? "Saver (500m)" : tier === "premium" ? "Premium (200m)" : "Standard (350m)";
    if (savings.stops > 20) {
      insightList.push({
        icon: <Route className="w-3 h-3" />,
        text: `${tierName} walking tier consolidates ${savings.stops.toFixed(0)}% of stops, maximizing route efficiency.`
      });
    }
    
    // Capacity insight
    if (busCapacity < 60 && savings.buses > 15) {
      const potentialExtra = Math.round(savings.buses * 0.15);
      insightList.push({
        icon: <Bus className="w-3 h-3" />,
        text: `Upgrading to 60-seat buses could reduce fleet by an additional ~${potentialExtra}%.`
      });
    }
    
    // Ride time insight
    if (savings.maxRide > 10) {
      insightList.push({
        icon: <Clock className="w-3 h-3" />,
        text: `Max ride time improved by ${savings.maxRide.toFixed(0)}%, reducing peak congestion risk.`
      });
    }
    
    // CO2 insight
    if (savings.co2 > 25) {
      insightList.push({
        icon: <Leaf className="w-3 h-3" />,
        text: `Estimated ${savings.co2.toFixed(0)}% reduction in CO₂ emissions per run cycle.`
      });
    }
    
    return insightList.slice(0, 3);
  }, [savings, baselineMetrics, spoolMetrics, tier, busCapacity]);

  if (!savings) return null;

  const maxSaving = Math.max(savings.buses, savings.distance, savings.time, savings.co2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="mt-4 pt-4 border-t border-border/50"
    >
      {/* Section header */}
      <div className="flex items-center gap-2 mb-3">
        <BarChart3 className="w-4 h-4 text-primary" />
        <h3 className="text-xs font-semibold text-foreground">Where Spool Wins</h3>
      </div>

      {/* Savings breakdown chart */}
      <div className="space-y-2 mb-4">
        <SavingsBar
          label="Buses Saved"
          value={savings.buses}
          maxValue={maxSaving}
          color="bg-primary"
          icon={<Bus className="w-3 h-3 text-primary" />}
        />
        <SavingsBar
          label="Distance Saved"
          value={savings.distance}
          maxValue={maxSaving}
          color="bg-success"
          icon={<Route className="w-3 h-3 text-success" />}
        />
        <SavingsBar
          label="Time Saved"
          value={savings.time}
          maxValue={maxSaving}
          color="bg-accent"
          icon={<Clock className="w-3 h-3 text-accent" />}
        />
        <SavingsBar
          label="CO₂ Reduced"
          value={savings.co2}
          maxValue={maxSaving}
          color="bg-green-500"
          icon={<Leaf className="w-3 h-3 text-green-500" />}
        />
      </div>

      {/* Key insights */}
      {insights.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 mb-2">
            <Lightbulb className="w-3 h-3 text-accent" />
            <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Key Insights</span>
          </div>
          <div className="space-y-1.5">
            {insights.map((insight, i) => (
              <InsightCard key={i} icon={insight.icon} text={insight.text} />
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default SpoolWinsSection;
