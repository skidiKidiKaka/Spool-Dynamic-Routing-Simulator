import { useState, useCallback, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Bus, ArrowLeft } from "lucide-react";
import TopControlBar from "@/components/simulator/TopControlBar";
import MapView from "@/components/simulator/MapView";
import MetricsPanel from "@/components/simulator/MetricsPanel";
import LoadingOverlay from "@/components/simulator/LoadingOverlay";
import { useScenario } from "@/hooks/useScenario";
import { usePlanRunner } from "@/hooks/usePlanRunner";
import { useCity, type SelectedCity } from "@/hooks/useCity";
import type { TierType, RunType } from "@/types/simulator";

const Simulator = () => {
  const [runType] = useState<RunType>("morning");
  const [tier, setTier] = useState<TierType>("standard");
  const [busCapacity, setBusCapacity] = useState(45);
  const [numSchools, setNumSchools] = useState(15);
  const [numStudents, setNumStudents] = useState(3000);
  const [seed, setSeed] = useState(42);

  const { selectedCity, selectCity } = useCity();
  const prevCityRef = useRef<SelectedCity>(selectedCity);

  const { 
    scenario, 
    schools, 
    students,
    isGenerating, 
    generateScenario 
  } = useScenario();

  const {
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
    runBothPlans,
    clearResults
  } = usePlanRunner();

  const isRunningAny = isGenerating || isRunningBaseline || isRunningSpool;

  // Generate scenario AND auto-run both plans in parallel
  const handleGenerate = useCallback(async () => {
    // Clear previous results first
    clearResults();
    
    // Generate the scenario with selected city's bbox
    const generatedScenario = await generateScenario({
      region: selectedCity.name,
      numSchools,
      numStudents,
      seed,
      bbox: selectedCity.bbox
    });

    // If scenario generation succeeded, run both plans in parallel
    if (generatedScenario) {
      await runBothPlans({
        scenarioId: generatedScenario.id,
        runType,
        tier,
        busCapacity
      });
    }
  }, [generateScenario, numSchools, numStudents, seed, selectedCity, clearResults, runBothPlans, runType, tier, busCapacity]);

  // Auto-generate when city changes (but not on initial mount)
  useEffect(() => {
    if (prevCityRef.current.name !== selectedCity.name) {
      prevCityRef.current = selectedCity;
      // Auto-generate after city change
      handleGenerate();
    }
  }, [selectedCity, handleGenerate]);

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Global loading overlay - only during planning, not during route refinement */}
      <LoadingOverlay 
        isVisible={isRunningAny}
        baselineRunning={isRunningBaseline}
        spoolRunning={isRunningSpool}
      />
      
      {/* Route refinement indicator */}
      {isUpgrading && !isRunningAny && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-primary/90 text-primary-foreground text-sm font-medium shadow-lg flex items-center gap-2 animate-pulse">
          <div className="w-2 h-2 rounded-full bg-primary-foreground animate-ping" />
          Refining routes… {upgradedCount}/{totalToUpgrade}
        </div>
      )}

      {/* Header */}
      <header className="h-12 border-b border-border glass flex items-center px-4 shrink-0">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back</span>
          </Link>
          <div className="h-5 w-px bg-border" />
          <div className="flex items-center gap-2">
            <Bus className="w-5 h-5 text-primary" />
            <span className="font-semibold">Spool Simulator</span>
          </div>
        </div>
      </header>

      {/* Top control bar */}
      <TopControlBar
        numSchools={numSchools}
        setNumSchools={setNumSchools}
        numStudents={numStudents}
        setNumStudents={setNumStudents}
        seed={seed}
        setSeed={setSeed}
        runType={runType}
        setRunType={() => {}}
        tier={tier}
        setTier={setTier}
        busCapacity={busCapacity}
        setBusCapacity={setBusCapacity}
        onGenerate={handleGenerate}
        isGenerating={isRunningAny}
        selectedCity={selectedCity}
        onSelectCity={selectCity}
      />

      {/* Main content: 3-column layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Baseline map */}
        <div className="flex-1 relative border-r border-border min-w-0">
          <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-md bg-destructive/20 border border-destructive/50 text-xs font-medium text-destructive">
            Baseline
          </div>
          <MapView
            schools={schools}
            students={students}
            routes={baselineRoutes}
            planType="baseline"
            animationTrigger={animationTrigger}
          />
        </div>

        {/* Spool map */}
        <div className="flex-1 relative border-r border-border min-w-0">
          <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-md bg-primary/20 border border-primary/50 text-xs font-medium text-primary">
            Spool
          </div>
          <MapView
            schools={schools}
            students={students}
            routes={spoolRoutes}
            planType="spool"
            animationTrigger={animationTrigger}
          />
        </div>

        {/* Comparison panel - wider now */}
        <MetricsPanel
          baselinePlan={baselinePlan}
          spoolPlan={spoolPlan}
          tier={tier}
          busCapacity={busCapacity}
        />
      </div>
    </div>
  );
};

export default Simulator;
