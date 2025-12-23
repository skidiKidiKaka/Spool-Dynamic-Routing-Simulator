import { useEffect, useState } from "react";
import { Loader2, Bus } from "lucide-react";

interface LoadingOverlayProps {
  isVisible: boolean;
  baselineRunning: boolean;
  spoolRunning: boolean;
}

const LoadingOverlay = ({ isVisible, baselineRunning, spoolRunning }: LoadingOverlayProps) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isVisible) {
      setElapsed(0);
      return;
    }

    const interval = setInterval(() => {
      setElapsed(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isVisible]);

  if (!isVisible) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-6 p-8 rounded-xl bg-card border border-border shadow-2xl max-w-md text-center">
        {/* Animated bus icon */}
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
          <div className="relative flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 border border-primary/30">
            <Bus className="w-10 h-10 text-primary animate-pulse" />
          </div>
        </div>

        {/* Main text */}
        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-foreground">
            Optimizing city-wide school routes…
          </h3>
          <p className="text-sm text-muted-foreground">
            Computing efficient bus routes for all students
          </p>
        </div>

        {/* Status indicators */}
        <div className="flex flex-col gap-3 w-full">
          <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-muted/50">
            {baselineRunning ? (
              <Loader2 className="w-4 h-4 animate-spin text-destructive" />
            ) : (
              <div className="w-4 h-4 rounded-full bg-destructive" />
            )}
            <span className="text-sm text-muted-foreground">
              {baselineRunning ? "Running baseline simulation…" : "Baseline ready"}
            </span>
          </div>
          <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-muted/50">
            {spoolRunning ? (
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
            ) : (
              <div className="w-4 h-4 rounded-full bg-primary" />
            )}
            <span className="text-sm text-muted-foreground">
              {spoolRunning ? "Running pooled routing simulation…" : "Spool ready"}
            </span>
          </div>
        </div>

        {/* Timer */}
        <div className="text-xs text-muted-foreground font-mono">
          {formatTime(elapsed)}
        </div>
      </div>
    </div>
  );
};

export default LoadingOverlay;
