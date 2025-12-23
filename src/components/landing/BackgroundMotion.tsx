import { motion } from "framer-motion";
import { Bus } from "lucide-react";

const BackgroundMotion = () => {
  // Generate random route paths
  const routes = [
    "M -50 100 Q 200 50, 400 150 T 800 100 T 1200 200",
    "M -50 300 Q 150 250, 350 350 T 700 280 T 1100 350",
    "M -50 500 Q 250 450, 450 550 T 850 480 T 1250 550",
    "M -50 700 Q 100 650, 300 750 T 600 680 T 1000 750",
  ];

  const buses = [
    { startX: -50, endX: 1400, y: 150, duration: 45, delay: 0 },
    { startX: -50, endX: 1400, y: 350, duration: 55, delay: 10 },
    { startX: -50, endX: 1400, y: 550, duration: 50, delay: 5 },
    { startX: 1400, endX: -50, y: 250, duration: 48, delay: 15 },
    { startX: 1400, endX: -50, y: 450, duration: 52, delay: 8 },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Faint route lines */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.03]">
        {routes.map((path, i) => (
          <motion.path
            key={i}
            d={path}
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ 
              pathLength: [0, 1, 1, 0],
              opacity: [0, 1, 1, 0]
            }}
            transition={{ 
              duration: 20,
              delay: i * 5,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        ))}
      </svg>

      {/* Soft grid hint */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.02]">
        <defs>
          <pattern id="bgGrid" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M 80 0 L 0 0 0 80" fill="none" stroke="hsl(var(--primary))" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#bgGrid)" />
      </svg>

      {/* Floating bus icons */}
      {buses.map((bus, i) => (
        <motion.div
          key={i}
          className="absolute opacity-[0.06]"
          style={{ top: bus.y }}
          initial={{ x: bus.startX }}
          animate={{ x: bus.endX }}
          transition={{
            duration: bus.duration,
            delay: bus.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <Bus className="w-6 h-6 text-bus-yellow" />
        </motion.div>
      ))}

      {/* Ambient glow spots */}
      <motion.div
        className="absolute w-96 h-96 rounded-full bg-primary/5 blur-3xl"
        animate={{
          x: [100, 300, 100],
          y: [100, 200, 100],
        }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-0 w-96 h-96 rounded-full bg-bus-yellow/3 blur-3xl"
        animate={{
          x: [-100, -200, -100],
          y: [300, 400, 300],
        }}
        transition={{ duration: 35, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
};

export default BackgroundMotion;
