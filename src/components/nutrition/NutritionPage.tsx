"use client";

import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNutritionStore } from "@/stores/useNutritionStore";
import { useGoalStore } from "@/stores/useGoalStore";
import { NutrientBar } from "./NutrientBar";
import { FoodEntryModal } from "./FoodEntryModal";
import type { FoodEntry } from "@/types";

type MealType = FoodEntry["mealType"];

const MEALS: { type: MealType; label: string; icon: React.ReactNode }[] = [
  {
    type: "breakfast",
    label: "Breakfast",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="11" r="5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M6 6C6.5 4 7.5 3 9 3C10.5 3 11.5 4 12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    type: "lunch",
    label: "Lunch",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M3 9H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M4 9C4 12 6 14 9 14C12 14 14 12 14 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M5 7C5 5 7 4 9 4C11 4 13 5 13 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    type: "dinner",
    label: "Dinner",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M9 3V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M6 3V7C6 8.7 7.3 10 9 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M12 3V7C12 8.7 10.7 10 9 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    type: "snack",
    label: "Snack",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M5 8L9 4L13 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 10H14V13C14 14.1 13.1 15 12 15H6C4.9 15 4 14.1 4 13V10Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
];

const fadeIn = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.45, ease: "easeOut" },
  }),
};

function formatDisplayDate(dateStr: string): string {
  const date = new Date(dateStr + "T12:00:00");
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  if (dateStr === todayStr) return "Today";
  if (dateStr === yesterdayStr) return "Yesterday";

  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function shiftDate(dateStr: string, days: number): string {
  const date = new Date(dateStr + "T12:00:00");
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
}

// Icons
const ChevronLeftIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path d="M12 5L7 10L12 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path d="M8 5L13 10L8 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M8 3V13M3 8H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const DeleteIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M3 3L11 11M11 3L3 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// ---------------------------------------------------------------------------
// Meal Section
// ---------------------------------------------------------------------------
function MealSection({
  type,
  label,
  icon,
  entries,
  onAddFood,
  onDeleteEntry,
}: {
  type: MealType;
  label: string;
  icon: React.ReactNode;
  entries: FoodEntry[];
  onAddFood: (mealType: MealType) => void;
  onDeleteEntry: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const totalCalories = entries.reduce((sum, e) => sum + e.nutrients.calories, 0);

  return (
    <motion.div
      layout
      className="bg-dark-850 rounded-2xl overflow-hidden"
    >
      {/* Section Header */}
      <button
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-dark-800/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-600/15 flex items-center justify-center text-brand-500">
            {icon}
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-white">{label}</p>
            <p className="text-xs text-gray-500">
              {entries.length} {entries.length === 1 ? "item" : "items"} &middot; {totalCalories} kcal
            </p>
          </div>
        </div>
        <motion.div
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-gray-500"
        >
          <ChevronDownIcon />
        </motion.div>
      </button>

      {/* Entries */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-4 space-y-2">
              {entries.length === 0 ? (
                <p className="text-xs text-gray-600 py-2 text-center">
                  No food logged yet
                </p>
              ) : (
                entries.map((entry) => (
                  <motion.div
                    key={entry.id}
                    layout
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center justify-between bg-dark-900 rounded-xl px-4 py-3 group"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {entry.name}
                        {entry.aiAnalyzed && (
                          <span className="ml-1.5 text-[10px] text-purple-400 bg-purple-400/10 px-1.5 py-0.5 rounded-full">
                            AI
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        P: {entry.nutrients.protein}g &middot; C: {entry.nutrients.carbs}g &middot; F: {entry.nutrients.fat}g
                      </p>
                    </div>
                    <div className="flex items-center gap-3 ml-3">
                      <span className="text-sm font-semibold text-gray-300 whitespace-nowrap">
                        {entry.nutrients.calories} kcal
                      </span>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onDeleteEntry(entry.id)}
                        className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-1"
                      >
                        <DeleteIcon />
                      </motion.button>
                    </div>
                  </motion.div>
                ))
              )}

              {/* Add Food Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onAddFood(type)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-dark-700/50 text-dark-400 hover:text-brand-500 hover:border-brand-600/50 transition-colors text-sm"
              >
                <PlusIcon />
                Add Food
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// NutritionPage
// ---------------------------------------------------------------------------
export default function NutritionPage() {
  const selectedDate = useNutritionStore((s) => s.selectedDate);
  const setSelectedDate = useNutritionStore((s) => s.setSelectedDate);
  const getDailyTotals = useNutritionStore((s) => s.getDailyTotals);
  const getEntriesByMeal = useNutritionStore((s) => s.getEntriesByMeal);
  const removeEntry = useNutritionStore((s) => s.removeEntry);
  const entries = useNutritionStore((s) => s.entries);

  const targets = useGoalStore((s) => s.targets);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMealType, setModalMealType] = useState<MealType>("breakfast");

  const calGoal = targets?.calories ?? 2000;
  const proteinGoal = targets?.protein ?? 150;
  const carbsGoal = targets?.carbs ?? 250;
  const fatGoal = targets?.fat ?? 65;

  // Derive data reactively from entries
  const totals = useMemo(
    () => getDailyTotals(selectedDate),
    [getDailyTotals, selectedDate, entries]
  );

  const mealEntries = useMemo(
    () => getEntriesByMeal(selectedDate),
    [getEntriesByMeal, selectedDate, entries]
  );

  const handlePrevDay = useCallback(() => {
    setSelectedDate(shiftDate(selectedDate, -1));
  }, [selectedDate, setSelectedDate]);

  const handleNextDay = useCallback(() => {
    setSelectedDate(shiftDate(selectedDate, 1));
  }, [selectedDate, setSelectedDate]);

  const handleAddFood = useCallback((mealType: MealType) => {
    setModalMealType(mealType);
    setModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const caloriePercent = calGoal > 0 ? Math.min((totals.calories / calGoal) * 100, 100) : 0;
  const remaining = Math.max(calGoal - totals.calories, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        custom={0}
      >
        <h1 className="text-2xl font-bold text-white">Nutrition</h1>
        <p className="text-sm text-gray-400 mt-1">Track your meals and macros</p>
      </motion.div>

      {/* Date Selector */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        custom={1}
        className="flex items-center justify-between bg-dark-850 rounded-2xl px-4 py-3"
      >
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handlePrevDay}
          className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-dark-800 transition-colors"
        >
          <ChevronLeftIcon />
        </motion.button>
        <div className="text-center">
          <p className="text-white font-semibold">{formatDisplayDate(selectedDate)}</p>
          <p className="text-xs text-gray-500">{selectedDate}</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleNextDay}
          className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-dark-800 transition-colors"
        >
          <ChevronRightIcon />
        </motion.button>
      </motion.div>

      {/* Daily Summary */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        custom={2}
        className="bg-dark-850 rounded-2xl p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Daily Summary</h2>
          <div className="text-right">
            <p className="text-2xl font-bold text-white">
              {Math.round(totals.calories)}
              <span className="text-sm font-normal text-gray-500 ml-1">kcal</span>
            </p>
            <p className="text-xs text-gray-500">
              <span className="text-brand-500 font-medium">{remaining}</span> remaining
            </p>
          </div>
        </div>

        {/* Calorie Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
            <span>Calories</span>
            <span>{Math.round(totals.calories)} / {calGoal} kcal</span>
          </div>
          <div className="h-3 rounded-full bg-dark-800 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-brand-600 to-purple-500"
              initial={{ width: 0 }}
              animate={{ width: `${caloriePercent}%` }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Macro Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <NutrientBar
            label="Protein"
            current={totals.protein}
            target={proteinGoal}
            unit="g"
            color="#8b5cf6"
          />
          <NutrientBar
            label="Carbs"
            current={totals.carbs}
            target={carbsGoal}
            unit="g"
            color="#6366f1"
          />
          <NutrientBar
            label="Fat"
            current={totals.fat}
            target={fatGoal}
            unit="g"
            color="#a78bfa"
          />
        </div>
      </motion.div>

      {/* Meal Sections */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        custom={3}
        className="space-y-3"
      >
        {MEALS.map((meal) => (
          <MealSection
            key={meal.type}
            type={meal.type}
            label={meal.label}
            icon={meal.icon}
            entries={mealEntries[meal.type]}
            onAddFood={handleAddFood}
            onDeleteEntry={removeEntry}
          />
        ))}
      </motion.div>

      {/* Food Entry Modal */}
      <FoodEntryModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        defaultMealType={modalMealType}
      />
    </div>
  );
}
