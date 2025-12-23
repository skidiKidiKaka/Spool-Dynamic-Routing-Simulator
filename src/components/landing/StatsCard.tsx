import { LucideIcon } from "lucide-react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useState } from "react";

interface StatsCardProps {
  value: string;
  label: string;
  icon: LucideIcon;
  delay?: number;
}

const StatsCard = ({ value, label, icon: Icon, delay = 0 }: StatsCardProps) => {
  const [displayValue, setDisplayValue] = useState(0);
  const numericValue = parseInt(value.replace(/[^0-9]/g, ""), 10);
  
  useEffect(() => {
    const controls = animate(0, numericValue, {
      duration: 2,
      delay: delay,
      ease: "easeOut",
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });
    return () => controls.stop();
  }, [numericValue, delay]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="text-center"
    >
      <div className="flex items-center justify-center gap-2 mb-1">
        <Icon className="w-4 h-4 text-bus-yellow" />
        <span className="text-2xl font-bold text-bus-yellow">{displayValue}%</span>
      </div>
      <span className="text-sm text-muted-foreground">{label}</span>
    </motion.div>
  );
};

export default StatsCard;
