import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bus, Clock, Leaf, MapPin, ArrowRight, ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface LearnMoreModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Animation durations for each slide (in seconds)
const SLIDE_ANIMATION_DURATIONS = [5, 4.5, 5, 3.5];

const LearnMoreModal = ({ isOpen, onClose }: LearnMoreModalProps) => {
  const [currentSection, setCurrentSection] = useState(0);
  const [animationComplete, setAnimationComplete] = useState(false);
  const totalSections = 4;

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setCurrentSection(0);
      setAnimationComplete(false);
    }
  }, [isOpen]);

  // Track animation completion for current slide
  useEffect(() => {
    setAnimationComplete(false);
    const duration = SLIDE_ANIMATION_DURATIONS[currentSection] * 1000;
    const timer = setTimeout(() => {
      setAnimationComplete(true);
    }, duration);
    return () => clearTimeout(timer);
  }, [currentSection]);

  const goNext = () => {
    if (currentSection < totalSections - 1) {
      setCurrentSection((prev) => prev + 1);
    }
  };

  const goPrev = () => {
    if (currentSection > 0) {
      setCurrentSection((prev) => prev - 1);
    }
  };

  const schools = [
    { x: 25, y: 25, color: "hsl(0, 70%, 50%)" },
    { x: 75, y: 30, color: "hsl(120, 70%, 40%)" },
    { x: 50, y: 70, color: "hsl(240, 70%, 50%)" },
  ];

  const stops = [
    { x: 15, y: 40 }, { x: 35, y: 50 }, { x: 20, y: 65 },
    { x: 55, y: 45 }, { x: 70, y: 55 }, { x: 80, y: 70 },
    { x: 40, y: 35 }, { x: 60, y: 25 }, { x: 85, y: 40 },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-background/90 backdrop-blur-xl"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative w-full max-w-4xl glass rounded-3xl overflow-hidden"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-secondary hover:bg-secondary/80 transition-colors"
            >
              <X className="w-5 h-5 text-foreground" />
            </button>

            {/* Progress indicator */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3">
              <span className="text-xs text-muted-foreground font-medium">
                {currentSection + 1} / {totalSections}
              </span>
              <div className="flex gap-2">
                {Array.from({ length: totalSections }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentSection(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === currentSection 
                        ? "bg-bus-yellow w-8" 
                        : i < currentSection 
                          ? "bg-bus-yellow/50 w-4" 
                          : "bg-border w-4 hover:bg-muted-foreground"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="p-8 pt-16 min-h-[520px]">
              <AnimatePresence mode="wait">
                {/* Section 1: The Problem */}
                {currentSection === 0 && (
                  <motion.div
                    key="problem"
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="flex flex-col lg:flex-row gap-8 items-center"
                  >
                    {/* Animation: Chaotic routes */}
                    <div className="flex-1 relative aspect-square max-w-md">
                      <div className="absolute inset-0 rounded-2xl bg-card/50 border border-border overflow-hidden">
                        <svg className="absolute inset-0 w-full h-full">
                          {/* Draw chaotic overlapping routes */}
                          {schools.map((school, si) =>
                            stops.slice(si * 3, si * 3 + 3).map((stop, i) => (
                              <motion.line
                                key={`chaos-${si}-${i}`}
                                x1={`${stop.x}%`}
                                y1={`${stop.y}%`}
                                x2={`${school.x}%`}
                                y2={`${school.y}%`}
                                stroke={school.color}
                                strokeWidth="3"
                                strokeOpacity="0.6"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 1.2, delay: i * 0.25 + si * 0.5, ease: "easeOut" }}
                              />
                            ))
                          )}
                          {/* Draw overlapping section with multiple colors */}
                          <motion.line
                            x1="35%" y1="50%" x2="55%" y2="45%"
                            stroke={schools[0].color}
                            strokeWidth="4"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.6, delay: 2.8 }}
                          />
                          <motion.line
                            x1="36%" y1="48%" x2="56%" y2="43%"
                            stroke={schools[1].color}
                            strokeWidth="4"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.6, delay: 3.2 }}
                          />
                          <motion.line
                            x1="34%" y1="52%" x2="54%" y2="47%"
                            stroke={schools[2].color}
                            strokeWidth="4"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.6, delay: 3.6 }}
                          />
                        </svg>
                        
                        {/* School markers */}
                        {schools.map((school, i) => (
                          <motion.div
                            key={i}
                            className="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 rounded-lg flex items-center justify-center"
                            style={{ 
                              left: `${school.x}%`, 
                              top: `${school.y}%`,
                              backgroundColor: `${school.color}33`,
                              border: `2px solid ${school.color}`
                            }}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.3 + i * 0.1, type: "spring" }}
                          >
                            <Bus className="w-4 h-4" style={{ color: school.color }} />
                          </motion.div>
                        ))}

                        {/* Animation complete indicator */}
                        <motion.div
                          className="absolute bottom-3 right-3 text-xs text-muted-foreground/60"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 4.5 }}
                        >
                          ✓ Complete
                        </motion.div>
                      </div>
                    </div>
                    
                    <div className="flex-1 space-y-4">
                      <motion.h2 
                        className="text-3xl font-bold text-foreground"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        The Problem
                      </motion.h2>
                      <motion.p 
                        className="text-lg text-muted-foreground"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                      >
                        Every school runs its own buses. Cities end up with overlapping routes and wasted capacity.
                      </motion.p>
                      <motion.div 
                        className="flex gap-4"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                      >
                        <div className="glass rounded-lg px-4 py-2">
                          <span className="text-destructive font-semibold">3 separate fleets</span>
                        </div>
                        <div className="glass rounded-lg px-4 py-2">
                          <span className="text-destructive font-semibold">Duplicated routes</span>
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>
                )}

                {/* Section 2: The Insight */}
                {currentSection === 1 && (
                  <motion.div
                    key="insight"
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="flex flex-col lg:flex-row gap-8 items-center"
                  >
                    <div className="flex-1 relative aspect-square max-w-md">
                      <div className="absolute inset-0 rounded-2xl bg-card/50 border border-border overflow-hidden">
                        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
                          {/* Draw separate routes fading into one unified route */}
                          {/* Red school routes */}
                          <motion.path
                            d="M 15 40 L 25 25 M 35 50 L 25 25 M 20 65 L 25 25"
                            fill="none"
                            stroke="hsl(0, 70%, 50%)"
                            strokeWidth="2"
                            strokeLinecap="round"
                            initial={{ opacity: 0.7, pathLength: 1 }}
                            animate={{ opacity: 0 }}
                            transition={{ duration: 1.5, delay: 0.5 }}
                          />
                          {/* Green school routes */}
                          <motion.path
                            d="M 55 45 L 75 30 M 70 55 L 75 30 M 60 25 L 75 30"
                            fill="none"
                            stroke="hsl(120, 70%, 40%)"
                            strokeWidth="2"
                            strokeLinecap="round"
                            initial={{ opacity: 0.7, pathLength: 1 }}
                            animate={{ opacity: 0 }}
                            transition={{ duration: 1.5, delay: 0.8 }}
                          />
                          {/* Blue school routes */}
                          <motion.path
                            d="M 40 35 L 50 70 M 80 70 L 50 70 M 85 40 L 50 70"
                            fill="none"
                            stroke="hsl(240, 70%, 50%)"
                            strokeWidth="2"
                            strokeLinecap="round"
                            initial={{ opacity: 0.7, pathLength: 1 }}
                            animate={{ opacity: 0 }}
                            transition={{ duration: 1.5, delay: 1.1 }}
                          />
                          {/* Unified route emerging */}
                          <motion.path
                            d="M 15 40 Q 25 42 35 50 T 55 45 Q 65 40 75 30 M 55 45 Q 60 55 70 55 Q 78 60 80 70 M 40 35 Q 50 45 50 70"
                            fill="none"
                            stroke="hsl(var(--primary))"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ duration: 2, delay: 2 }}
                          />
                        </svg>

                        {/* School markers */}
                        {schools.map((school, i) => (
                          <motion.div
                            key={i}
                            className="absolute w-7 h-7 -translate-x-1/2 -translate-y-1/2 rounded-lg flex items-center justify-center"
                            style={{ 
                              left: `${school.x}%`, 
                              top: `${school.y}%`,
                              backgroundColor: `${school.color}33`,
                              border: `2px solid ${school.color}`
                            }}
                            initial={{ opacity: 1 }}
                            animate={{ opacity: [1, 1, 0.3] }}
                            transition={{ duration: 3, times: [0, 0.5, 1], delay: 0.5 }}
                          >
                            <Bus className="w-3.5 h-3.5" style={{ color: school.color }} />
                          </motion.div>
                        ))}

                        {/* Unified school marker appearing */}
                        <motion.div
                          className="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-primary/20 border-2 border-primary flex items-center justify-center"
                          style={{ left: "50%", top: "50%" }}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: 2.5, type: "spring" }}
                        >
                          <Bus className="w-4 h-4 text-primary" />
                        </motion.div>

                        {/* Animation complete indicator */}
                        <motion.div
                          className="absolute bottom-3 right-3 text-xs text-muted-foreground/60"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 4 }}
                        >
                          ✓ Complete
                        </motion.div>
                      </div>
                    </div>
                    
                    <div className="flex-1 space-y-4">
                      <motion.h2 
                        className="text-3xl font-bold text-foreground"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        The Insight
                      </motion.h2>
                      <motion.p 
                        className="text-lg text-muted-foreground"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                      >
                        What if schools shared one intelligent routing system?
                      </motion.p>
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 2 }}
                        className="glass rounded-lg px-4 py-3 border-primary/50"
                      >
                        <span className="text-primary font-semibold">
                          Pool resources → Optimize globally → Everyone wins
                        </span>
                      </motion.div>
                    </div>
                  </motion.div>
                )}

                {/* Section 3: The Solution */}
                {currentSection === 2 && (
                  <motion.div
                    key="solution"
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="flex flex-col lg:flex-row gap-8 items-center"
                  >
                    <div className="flex-1 relative aspect-square max-w-md">
                      <div className="absolute inset-0 rounded-2xl bg-card/50 border border-border overflow-hidden">
                        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
                          {/* Route 1 - fades and morphs */}
                          <motion.path
                            d="M 10 50 C 20 40, 30 35, 40 40 S 60 50, 75 30"
                            fill="none"
                            stroke="hsl(var(--primary))"
                            strokeWidth="3"
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ 
                              pathLength: [0, 1, 1, 0],
                              opacity: [0, 1, 1, 0.3],
                              d: [
                                "M 10 50 C 20 40, 30 35, 40 40 S 60 50, 75 30",
                                "M 10 50 C 20 40, 30 35, 40 40 S 60 50, 75 30",
                                "M 12 48 C 22 38, 32 40, 42 45 S 58 48, 73 32",
                                "M 12 48 C 22 38, 32 40, 42 45 S 58 48, 73 32"
                              ]
                            }}
                            transition={{ 
                              duration: 4,
                              repeat: Infinity,
                              repeatDelay: 0.5,
                              ease: "easeInOut"
                            }}
                          />
                          {/* Route 2 - morphs differently */}
                          <motion.path
                            d="M 10 50 C 25 55, 35 60, 50 70 S 70 75, 85 65"
                            fill="none"
                            stroke="hsl(var(--primary))"
                            strokeWidth="3"
                            strokeOpacity="0.7"
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ 
                              pathLength: [0, 1, 1, 0],
                              opacity: [0, 0.7, 0.7, 0.2],
                              d: [
                                "M 10 50 C 25 55, 35 60, 50 70 S 70 75, 85 65",
                                "M 10 50 C 25 55, 35 60, 50 70 S 70 75, 85 65",
                                "M 14 52 C 28 58, 38 55, 52 68 S 68 72, 82 62",
                                "M 14 52 C 28 58, 38 55, 52 68 S 68 72, 82 62"
                              ]
                            }}
                            transition={{ 
                              duration: 4,
                              delay: 0.3,
                              repeat: Infinity,
                              repeatDelay: 0.5,
                              ease: "easeInOut"
                            }}
                          />
                        </svg>

                        {/* Stop points that gently pulse */}
                        {[
                          { x: 20, y: 42 }, { x: 40, y: 40 }, { x: 60, y: 45 },
                          { x: 30, y: 58 }, { x: 50, y: 70 }, { x: 75, y: 68 }
                        ].map((stop, i) => (
                          <motion.div
                            key={i}
                            className="absolute w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/30 border border-primary"
                            style={{ left: `${stop.x}%`, top: `${stop.y}%` }}
                            initial={{ scale: 0 }}
                            animate={{ 
                              scale: [0, 1.2, 1, 1, 0.9, 1],
                              opacity: [0, 1, 1, 0.6, 0.8, 1]
                            }}
                            transition={{ 
                              delay: 0.8 + i * 0.15, 
                              duration: 4,
                              repeat: Infinity,
                              repeatDelay: 0.5
                            }}
                          />
                        ))}

                        {/* Schools with unified color */}
                        {[{ x: 75, y: 30 }, { x: 85, y: 65 }].map((school, i) => (
                          <motion.div
                            key={i}
                            className="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-success/20 border-2 border-success flex items-center justify-center"
                            style={{ left: `${school.x}%`, top: `${school.y}%` }}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 2 + i * 0.2, type: "spring" }}
                          >
                            <Bus className="w-4 h-4 text-success" />
                          </motion.div>
                        ))}

                        {/* Animated bus moving along route */}
                        <motion.div
                          className="absolute w-5 h-4 rounded bg-bus-yellow flex items-center justify-center shadow-lg"
                          style={{ left: "10%", top: "50%" }}
                          initial={{ x: 0, y: 0 }}
                          animate={{ 
                            x: ["0%", "100%", "200%", "280%"],
                            y: ["0%", "-40%", "-20%", "-80%"]
                          }}
                          transition={{ duration: 3, delay: 1.5, ease: "easeInOut" }}
                        >
                          <Bus className="w-3 h-3 text-background" />
                        </motion.div>

                        {/* Caption: Routes adapt */}
                        <motion.div
                          className="absolute bottom-3 left-3 right-3 text-center"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 3 }}
                        >
                          <span className="text-xs text-muted-foreground/80 italic">
                            Routes adapt to who's riding today
                          </span>
                        </motion.div>
                      </div>
                    </div>
                    
                    <div className="flex-1 space-y-4">
                      <motion.h2 
                        className="text-3xl font-bold text-foreground"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        The Solution: Spool
                      </motion.h2>
                      <motion.p 
                        className="text-lg text-muted-foreground"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                      >
                        Clean pooled routes. Buses filling efficiently. City-scale optimization.
                      </motion.p>
                      <motion.p 
                        className="text-sm text-muted-foreground/70"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                      >
                        Today's demand shapes today's routes.
                      </motion.p>
                      <div className="flex flex-wrap gap-3">
                        {[
                          { icon: Bus, label: "Fewer buses", color: "text-bus-yellow" },
                          { icon: Clock, label: "Less time", color: "text-primary" },
                          { icon: Leaf, label: "Lower emissions", color: "text-success" },
                        ].map((item, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 3 + i * 0.25, duration: 0.4 }}
                            className="flex items-center gap-2 glass rounded-lg px-3 py-2"
                          >
                            <item.icon className={`w-4 h-4 ${item.color}`} />
                            <span className={`${item.color} font-medium`}>{item.label}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Section 4: Why It Matters */}
                {currentSection === 3 && (
                  <motion.div
                    key="impact"
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="flex flex-col items-center text-center"
                  >
                    <motion.h2 
                      className="text-3xl font-bold text-foreground mb-8"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      Why It Matters
                    </motion.h2>
                    
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                      {[
                        { icon: Bus, label: "Fewer buses on roads", value: "40%" },
                        { icon: Clock, label: "Shorter commutes", value: "25%" },
                        { icon: Leaf, label: "Lower emissions", value: "25%" },
                        { icon: MapPin, label: "Optimized routes", value: "30%" },
                      ].map((item, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, scale: 0.8, y: 20 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          transition={{ delay: 0.3 + i * 0.2, duration: 0.5, type: "spring" }}
                          className="glass rounded-xl p-6 space-y-3"
                        >
                          <div className="w-12 h-12 mx-auto rounded-xl bg-bus-yellow/20 flex items-center justify-center">
                            <item.icon className="w-6 h-6 text-bus-yellow" />
                          </div>
                          <div className="text-2xl font-bold text-bus-yellow">{item.value}</div>
                          <div className="text-sm text-muted-foreground">{item.label}</div>
                        </motion.div>
                      ))}
                    </div>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.5, duration: 0.5 }}
                    >
                      <Link to="/simulator" onClick={onClose}>
                        <Button size="lg" className="bg-bus-yellow hover:bg-bus-yellow/90 text-background font-semibold">
                          Try it yourself
                          <ArrowRight className="ml-2 w-5 h-5" />
                        </Button>
                      </Link>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Navigation controls - always visible */}
            <div className="absolute bottom-6 inset-x-6 flex items-center justify-between">
              {/* Back button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={goPrev}
                disabled={currentSection === 0}
                className={`flex items-center gap-2 transition-opacity ${
                  currentSection === 0 ? "opacity-0 pointer-events-none" : "opacity-100"
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                Back
              </Button>

              {/* Next button */}
              {currentSection < totalSections - 1 ? (
                <Button
                  size="sm"
                  onClick={goNext}
                  className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              ) : (
                <div /> // Empty div to maintain layout
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LearnMoreModal;
