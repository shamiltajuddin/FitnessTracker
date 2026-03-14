"use client";

import { motion } from "framer-motion";

interface NutrientBarProps {
  label: string;
  current: number;
  target: number;
  unit: string;
  color: string;
}

export function NutrientBar({ label, current, target, unit, color }: NutrientBarProps) {
  const percentage = target > 0 ? Math.min((current / target) * 100, 100) : 0;
  const isOver = current > target;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-dark-200">{label}</span>
        <span className={`text-xs ${isOver ? "text-red-400" : "text-dark-400"}`}>
          {Math.round(current)}/{target} {unit}
        </span>
      </div>
      <div className="h-2 rounded-full bg-dark-800 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className={`h-full rounded-full ${isOver ? "bg-red-500" : ""}`}
          style={!isOver ? { backgroundColor: color } : undefined}
        />
      </div>
    </div>
  );
}
