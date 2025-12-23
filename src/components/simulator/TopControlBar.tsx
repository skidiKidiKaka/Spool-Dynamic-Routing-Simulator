import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Loader2, Shuffle, Footprints, Info, Play } from "lucide-react";
import CitySearch from "./CitySearch";
import type { TierType } from "@/types/simulator";
import type { SelectedCity } from "@/hooks/useCity";

interface TopControlBarProps {
  numSchools: number;
  setNumSchools: (v: number) => void;
  numStudents: number;
  setNumStudents: (v: number) => void;
  seed: number;
  setSeed: (v: number) => void;
  runType: string;
  setRunType: (v: any) => void;
  tier: TierType;
  setTier: (v: TierType) => void;
  busCapacity: number;
  setBusCapacity: (v: number) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  selectedCity: SelectedCity;
  onSelectCity: (city: SelectedCity) => void;
}

const TopControlBar = ({
  numSchools,
  setNumSchools,
  numStudents,
  setNumStudents,
  seed,
  setSeed,
  tier,
  setTier,
  busCapacity,
  setBusCapacity,
  onGenerate,
  isGenerating,
  selectedCity,
  onSelectCity
}: TopControlBarProps) => {
  return (
    <div className="border-b border-border bg-card/50 px-5 py-3 shrink-0">
      <div className="flex flex-wrap items-center justify-between gap-y-3 gap-x-4">
        <div className="flex flex-wrap items-center gap-y-3 gap-x-4">
        {/* Group 1: Scenario */}
        <div className="flex items-center gap-4 px-4 py-2 rounded-lg bg-muted/30 border border-border/50">
          
          {/* Schools */}
          <div className="flex items-center gap-2.5">
            <Label className="text-xs text-muted-foreground whitespace-nowrap">Schools</Label>
            <Slider
              value={[numSchools]}
              onValueChange={([v]) => setNumSchools(v)}
              min={5}
              max={100}
              step={5}
              className="w-32 h-5"
            />
            <span className="text-xs font-mono text-primary w-6 text-right">{numSchools}</span>
          </div>

          {/* Students */}
          <div className="flex items-center gap-2.5">
            <Label className="text-xs text-muted-foreground whitespace-nowrap">Students</Label>
            <Slider
              value={[numStudents]}
              onValueChange={([v]) => setNumStudents(v)}
              min={100}
              max={10000}
              step={100}
              className="w-36 h-5"
            />
            <span className="text-xs font-mono text-primary w-10 text-right">{numStudents.toLocaleString()}</span>
          </div>

          {/* Seed */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <Label className="text-xs text-muted-foreground whitespace-nowrap">Seed</Label>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="w-3 h-3 text-muted-foreground/60 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="max-w-[200px]">
                    <p className="text-xs">Same seed + same parameters = same scenario</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <Slider
              value={[seed]}
              onValueChange={([v]) => setSeed(v)}
              min={1}
              max={999}
              step={1}
              className="w-24 h-5"
            />
            <span className="text-xs font-mono text-primary w-6 text-right">{seed}</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSeed(Math.floor(Math.random() * 999) + 1)}
              className="h-6 w-6"
            >
              <Shuffle className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {/* Group 2: Generate button */}
        <div className="px-2">
          <Button
            onClick={onGenerate}
            disabled={isGenerating}
            size="sm"
            className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-md"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Play className="w-3 h-3 mr-1.5" />
                Generate Scenario
              </>
            )}
          </Button>
        </div>

        {/* Group 3: Routing Constraints */}
        <div className="flex items-center gap-4 px-4 py-2 rounded-lg bg-muted/30 border border-border/50">
          
          {/* Walk to Bus Stop */}
          <div className="flex items-center gap-2">
            <Label className="text-xs text-muted-foreground whitespace-nowrap">Walk to Bus Stop</Label>
            <ToggleGroup
              type="single"
              value={tier}
              onValueChange={(v) => v && setTier(v as TierType)}
              className="h-7"
            >
              <ToggleGroupItem value="premium" className="h-7 px-2.5 text-xs gap-1">
                <Footprints className="w-3 h-3" />
                200 yd
              </ToggleGroupItem>
              <ToggleGroupItem value="standard" className="h-7 px-2.5 text-xs gap-1">
                <Footprints className="w-3 h-3" />
                350 yd
              </ToggleGroupItem>
              <ToggleGroupItem value="saver" className="h-7 px-2.5 text-xs gap-1">
                <Footprints className="w-3 h-3" />
                500 yd
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          {/* Bus Seats */}
          <div className="flex items-center gap-2">
            <Label className="text-xs text-muted-foreground whitespace-nowrap">Bus Seats</Label>
            <ToggleGroup
              type="single"
              value={busCapacity.toString()}
              onValueChange={(v) => v && setBusCapacity(parseInt(v))}
              className="h-7"
            >
              <ToggleGroupItem value="20" className="h-7 px-2.5 text-xs">20</ToggleGroupItem>
              <ToggleGroupItem value="45" className="h-7 px-2.5 text-xs">45</ToggleGroupItem>
              <ToggleGroupItem value="60" className="h-7 px-2.5 text-xs">60</ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
        </div>

        {/* City Selector - Right aligned */}
        <CitySearch selectedCity={selectedCity} onSelectCity={onSelectCity} />
      </div>
    </div>
  );
};

export default TopControlBar;
