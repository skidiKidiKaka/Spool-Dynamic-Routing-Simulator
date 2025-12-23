import { motion } from "framer-motion";
import { School, Bus } from "lucide-react";

const HeroAnimation = () => {
  // Schools positioned on the right side
  const schools = [
    { x: 78, y: 18, label: "A" },
    { x: 88, y: 42, label: "B" },
    { x: 82, y: 68, label: "C" },
    { x: 68, y: 88, label: "D" },
  ];

  // Stops spread across the area
  const stops = [
    { x: 15, y: 20 }, { x: 25, y: 35 }, { x: 12, y: 50 },
    { x: 22, y: 68 }, { x: 32, y: 82 }, { x: 38, y: 28 },
    { x: 48, y: 48 }, { x: 42, y: 62 }, { x: 52, y: 78 },
    { x: 58, y: 32 }, { x: 62, y: 52 }, { x: 52, y: 18 },
  ];

  const depot = { x: 8, y: 50 };

  // Looped bus routes - start from depot, go to stops, reach school, then return
  const busRoutes = [
    {
      // Route to School A - loops through northern stops
      path: `M ${depot.x} ${depot.y} 
             C 15 35, 25 25, 38 28 
             C 50 20, 60 18, 78 18 
             C 60 22, 50 28, 38 32 
             C 25 38, 15 42, ${depot.x} ${depot.y}`,
      schoolIndex: 0,
      duration: 12,
      delay: 0,
    },
    {
      // Route to School B - loops through middle stops
      path: `M ${depot.x} ${depot.y} 
             C 20 48, 35 45, 48 48 
             C 65 50, 78 45, 88 42 
             C 78 48, 65 52, 48 52 
             C 35 54, 20 52, ${depot.x} ${depot.y}`,
      schoolIndex: 1,
      duration: 13,
      delay: 2,
    },
    {
      // Route to School C - loops through lower-middle stops  
      path: `M ${depot.x} ${depot.y} 
             C 18 55, 30 60, 42 62 
             C 58 65, 72 68, 82 68 
             C 72 72, 58 70, 42 68 
             C 30 66, 18 60, ${depot.x} ${depot.y}`,
      schoolIndex: 2,
      duration: 11,
      delay: 1,
    },
    {
      // Route to School D - loops through southern stops
      path: `M ${depot.x} ${depot.y} 
             C 18 62, 28 75, 32 82 
             C 45 85, 58 88, 68 88 
             C 58 85, 45 82, 32 78 
             C 22 72, 15 60, ${depot.x} ${depot.y}`,
      schoolIndex: 3,
      duration: 12.5,
      delay: 3,
    },
  ];

  return (
    <div className="relative w-full aspect-square max-w-lg mx-auto">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-bus-yellow/10 rounded-3xl" />
      
      {/* Glass container */}
      <div className="absolute inset-4 glass rounded-2xl overflow-hidden">
        {/* Animated grid pattern */}
        <svg className="absolute inset-0 w-full h-full opacity-20">
          <defs>
            <pattern id="heroGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-border" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#heroGrid)" />
        </svg>

        {/* Animated looped route lines */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {busRoutes.map((route, i) => (
            <motion.path
              key={i}
              d={route.path}
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="0.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ 
                pathLength: [0, 0.5, 1, 1],
                opacity: [0.3, 0.7, 0.7, 0.3]
              }}
              transition={{ 
                duration: route.duration,
                delay: route.delay,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          ))}
        </svg>

        {/* Moving buses along looped routes */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {busRoutes.map((route, i) => (
            <g key={`bus-group-${i}`}>
              {/* Bus icon moving along path */}
              <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 1, 0] }}
                transition={{
                  duration: route.duration,
                  delay: route.delay,
                  repeat: Infinity,
                  ease: "linear"
                }}
              >
                <motion.rect
                  width="4"
                  height="3"
                  rx="0.5"
                  fill="hsl(var(--bus-yellow))"
                  style={{ filter: "drop-shadow(0 0 2px hsl(var(--bus-yellow) / 0.5))" }}
                >
                  <animateMotion
                    dur={`${route.duration}s`}
                    repeatCount="indefinite"
                    begin={`${route.delay}s`}
                    path={route.path}
                    rotate="auto"
                  />
                </motion.rect>
              </motion.g>
            </g>
          ))}
        </svg>

        {/* Depot */}
        <motion.div
          className="absolute w-10 h-10 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-accent/20 border border-accent flex items-center justify-center"
          style={{ left: `${depot.x}%`, top: `${depot.y}%` }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Bus className="w-5 h-5 text-accent" />
        </motion.div>

        {/* Schools with pulsing effect */}
        {schools.map((school, i) => (
          <motion.div
            key={school.label}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${school.x}%`, top: `${school.y}%` }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5 + i * 0.1 }}
          >
            {/* Pulse ring */}
            <motion.div
              className="absolute inset-0 w-10 h-10 -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 border-success"
              style={{ left: '50%', top: '50%' }}
              animate={{ 
                scale: [1, 1.5, 1],
                opacity: [0.5, 0, 0.5]
              }}
              transition={{ 
                duration: 2,
                delay: i * 0.5,
                repeat: Infinity,
                ease: "easeOut"
              }}
            />
            <div className="w-10 h-10 rounded-lg bg-success/20 border border-success flex items-center justify-center relative z-10">
              <School className="w-5 h-5 text-success" />
            </div>
          </motion.div>
        ))}

        {/* Stops with subtle pulse */}
        {stops.map((stop, i) => (
          <motion.div
            key={i}
            className="absolute w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 border border-primary/50 flex items-center justify-center"
            style={{ left: `${stop.x}%`, top: `${stop.y}%` }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ 
              scale: 1, 
              opacity: 1,
            }}
            transition={{ delay: 0.8 + i * 0.05 }}
          >
            <motion.div
              className="w-1.5 h-1.5 rounded-full bg-primary"
              animate={{ 
                scale: [1, 1.3, 1],
                opacity: [1, 0.6, 1]
              }}
              transition={{ 
                duration: 2,
                delay: i * 0.2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          </motion.div>
        ))}

        {/* Large Bus Count Labels */}
        <div className="absolute bottom-3 left-3 flex flex-col items-start">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70 font-medium mb-0.5">Baseline</span>
          <motion.span 
            className="text-2xl font-bold text-destructive tabular-nums"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
          >
            118
          </motion.span>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground/50">buses</span>
        </div>
        
        <div className="absolute bottom-3 right-3 flex flex-col items-end">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70 font-medium mb-0.5">Spool</span>
          <motion.span 
            className="text-2xl font-bold text-bus-yellow tabular-nums"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            style={{ textShadow: "0 0 20px hsl(var(--bus-yellow) / 0.4)" }}
          >
            072
          </motion.span>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground/50">buses</span>
        </div>
      </div>
    </div>
  );
};

export default HeroAnimation;
