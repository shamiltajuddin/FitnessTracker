"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { useNutritionStore } from "@/stores/useNutritionStore";
import { useGoalStore } from "@/stores/useGoalStore";
import { useWaterStore } from "@/stores/useWaterStore";
import { useWorkoutStore } from "@/stores/useWorkoutStore";
import { useWearableStore } from "@/stores/useWearableStore";
import { useAppStore } from "@/stores/useAppStore";
import type { FoodEntry } from "@/types";

const fadeIn = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.45, ease: "easeOut" },
  }),
};

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function formatDate(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function formatTime(timestamp: string): string {
  return new Date(timestamp).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

// ---------------------------------------------------------------------------
// Calorie Ring
// ---------------------------------------------------------------------------
function CalorieRing({
  consumed,
  goal,
}: {
  consumed: number;
  goal: number;
}) {
  const radius = 80;
  const stroke = 12;
  const normalizedRadius = radius - stroke / 2;
  const circumference = 2 * Math.PI * normalizedRadius;
  const progress = Math.min(consumed / (goal || 1), 1);
  const offset = circumference - progress * circumference;
  const remaining = Math.max(goal - consumed, 0);

  return (
    <div className="flex flex-col items-center justify-center">
      <svg
        width={radius * 2}
        height={radius * 2}
        className="transform -rotate-90"
      >
        {/* Background ring */}
        <circle
          cx={radius}
          cy={radius}
          r={normalizedRadius}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
          fill="none"
        />
        {/* Progress arc */}
        <circle
          cx={radius}
          cy={radius}
          r={normalizedRadius}
          stroke="url(#calorieGradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
        <defs>
          <linearGradient id="calorieGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
      </svg>
      {/* Center label */}
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold text-white">
          {consumed.toLocaleString()}
        </span>
        <span className="text-xs text-gray-400 uppercase tracking-wider mt-0.5">
          kcal consumed
        </span>
      </div>
      <p className="mt-3 text-sm text-gray-400">
        <span className="text-brand-500 font-semibold">
          {remaining.toLocaleString()}
        </span>{" "}
        kcal remaining
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Macro Card
// ---------------------------------------------------------------------------
function MacroCard({
  label,
  consumed,
  goal,
  color,
}: {
  label: string;
  consumed: number;
  goal: number;
  color: string;
}) {
  const pct = Math.min((consumed / (goal || 1)) * 100, 100);

  return (
    <div className="bg-dark-850 rounded-2xl p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-300">{label}</span>
        <span className="text-xs text-gray-500">
          {Math.round(consumed)}g / {goal}g
        </span>
      </div>
      <div className="w-full h-2 rounded-full bg-dark-700 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Summary Stat Card
// ---------------------------------------------------------------------------
function SummaryCard({
  icon,
  label,
  value,
  unit,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  unit: string;
}) {
  return (
    <div className="bg-dark-850 rounded-2xl p-4 flex items-center gap-4">
      <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-dark-700 flex items-center justify-center text-brand-500">
        {icon}
      </div>
      <div>
        <p className="text-lg font-bold text-white">
          {value}
          <span className="text-xs font-normal text-gray-500 ml-1">{unit}</span>
        </p>
        <p className="text-xs text-gray-400">{label}</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Icons (inline SVG to avoid external deps)
// ---------------------------------------------------------------------------
const WaterIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className="w-5 h-5"
  >
    <path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0L12 2.69z" />
  </svg>
);

const DumbbellIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-5 h-5"
  >
    <path d="M6.5 6.5h11M6 12h12M17.5 17.5h-11" />
    <rect x="3" y="8" width="3" height="8" rx="1" />
    <rect x="18" y="8" width="3" height="8" rx="1" />
    <rect x="1" y="10" width="2" height="4" rx="0.5" />
    <rect x="21" y="10" width="2" height="4" rx="0.5" />
  </svg>
);

const StepsIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className="w-5 h-5"
  >
    <path d="M13.5 5.5a2 2 0 10-4 0 2 2 0 004 0zM9.8 8.9A2 2 0 008 10.7v3.8a1 1 0 001 1h.5l.5 5a1 1 0 001 1h2a1 1 0 001-1l.5-5h.5a1 1 0 001-1v-3.8a2 2 0 00-1.8-1.8H9.8z" />
  </svg>
);

const FoodIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-4 h-4"
  >
    <path d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z" />
    <line x1="6" y1="1" x2="6" y2="4" />
    <line x1="10" y1="1" x2="10" y2="4" />
    <line x1="14" y1="1" x2="14" y2="4" />
  </svg>
);

const PlusIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 20 20"
    fill="currentColor"
    className="w-4 h-4"
  >
    <path d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" />
  </svg>
);

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------
export default function Dashboard() {
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);

  // Stores
  const getDailyTotals = useNutritionStore((s) => s.getDailyTotals);
  const getEntriesForDate = useNutritionStore((s) => s.getEntriesForDate);
  const profile = useGoalStore((s) => s.profile);
  const targets = useGoalStore((s) => s.targets);
  const getTodayWater = useWaterStore((s) => s.getTodayTotal);
  const dailyWaterGoal = useWaterStore((s) => s.dailyGoal);
  const workouts = useWorkoutStore((s) => s.workouts);
  const currentData = useWearableStore((s) => s.currentData);
  const setActiveTab = useAppStore((s) => s.setActiveTab);

  // Derived data
  const totals = useMemo(() => getDailyTotals(todayStr), [getDailyTotals, todayStr]);
  const todayEntries = useMemo(
    () => getEntriesForDate(todayStr),
    [getEntriesForDate, todayStr]
  );
  const recentMeals: FoodEntry[] = useMemo(
    () =>
      [...todayEntries]
        .sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        )
        .slice(0, 4),
    [todayEntries]
  );

  const todayWorkouts = useMemo(
    () => workouts.filter((w) => w.date === todayStr),
    [workouts, todayStr]
  );
  const workoutMinutes = useMemo(
    () =>
      Math.round(
        todayWorkouts.reduce((sum, w) => sum + w.duration, 0) / 60
      ),
    [todayWorkouts]
  );

  const waterMl = getTodayWater();

  const calGoal = targets?.calories ?? 2000;
  const proteinGoal = targets?.protein ?? 150;
  const carbsGoal = targets?.carbs ?? 250;
  const fatGoal = targets?.fat ?? 65;
  const stepsGoal = targets?.steps ?? 10000;
  const userName = profile?.name ?? "there";
  const steps = currentData?.steps ?? 0;

  return (
    <div className="min-h-screen bg-dark-900 text-white px-4 py-6 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-6">
      {/* ---- Top Greeting ---- */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        custom={0}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold">
            {getGreeting()},{" "}
            <span className="text-brand-500">{userName}</span>
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">{formatDate()}</p>
        </div>
      </motion.div>

      {/* ---- Calorie Ring ---- */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        custom={1}
        className="bg-dark-850 rounded-3xl p-6 flex items-center justify-center relative"
      >
        <CalorieRing consumed={Math.round(totals.calories)} goal={calGoal} />
      </motion.div>

      {/* ---- Macro Cards ---- */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        custom={2}
        className="grid grid-cols-3 gap-3"
      >
        <MacroCard
          label="Protein"
          consumed={totals.protein}
          goal={proteinGoal}
          color="#8b5cf6"
        />
        <MacroCard
          label="Carbs"
          consumed={totals.carbs}
          goal={carbsGoal}
          color="#6366f1"
        />
        <MacroCard
          label="Fat"
          consumed={totals.fat}
          goal={fatGoal}
          color="#a78bfa"
        />
      </motion.div>

      {/* ---- Today's Summary ---- */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        custom={3}
        className="grid grid-cols-3 gap-3"
      >
        <SummaryCard
          icon={<WaterIcon />}
          label="Water"
          value={waterMl >= 1000 ? `${(waterMl / 1000).toFixed(1)}` : waterMl}
          unit={waterMl >= 1000 ? `L / ${(dailyWaterGoal / 1000).toFixed(1)}L` : `ml / ${dailyWaterGoal}ml`}
        />
        <SummaryCard
          icon={<DumbbellIcon />}
          label="Workout"
          value={workoutMinutes}
          unit="min"
        />
        <SummaryCard
          icon={<StepsIcon />}
          label="Steps"
          value={steps.toLocaleString()}
          unit={`/ ${(stepsGoal / 1000).toFixed(0)}k`}
        />
      </motion.div>

      {/* ---- Recent Meals ---- */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        custom={4}
        className="bg-dark-850 rounded-2xl p-5"
      >
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">
          Recent Meals
        </h2>
        {recentMeals.length === 0 ? (
          <p className="text-sm text-gray-500">
            No food entries today. Tap &quot;Log Food&quot; to add one.
          </p>
        ) : (
          <ul className="space-y-3">
            {recentMeals.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between py-2 border-b border-dark-700 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-dark-700 flex items-center justify-center text-brand-500">
                    <FoodIcon />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">
                      {entry.name}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">
                      {entry.mealType} &middot; {formatTime(entry.timestamp)}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-300">
                  {entry.nutrients.calories} kcal
                </span>
              </li>
            ))}
          </ul>
        )}
      </motion.div>

      {/* ---- Quick Actions ---- */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        custom={5}
        className="grid grid-cols-3 gap-3"
      >
        <button
          onClick={() => setActiveTab("nutrition")}
          className="flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-medium py-3 rounded-2xl transition-colors"
        >
          <PlusIcon />
          Log Food
        </button>
        <button
          onClick={() => setActiveTab("workout")}
          className="flex items-center justify-center gap-2 bg-dark-700 hover:bg-dark-850 text-white font-medium py-3 rounded-2xl transition-colors border border-dark-700"
        >
          <DumbbellIcon />
          <span className="text-sm">Workout</span>
        </button>
        <button
          onClick={() => setActiveTab("water")}
          className="flex items-center justify-center gap-2 bg-dark-700 hover:bg-dark-850 text-white font-medium py-3 rounded-2xl transition-colors border border-dark-700"
        >
          <WaterIcon />
          <span className="text-sm">Add Water</span>
        </button>
      </motion.div>
    </div>
  );
}
