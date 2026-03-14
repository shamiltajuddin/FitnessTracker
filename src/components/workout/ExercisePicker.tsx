"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ExerciseType } from "@/types";

interface ExercisePickerProps {
  isOpen: boolean;
  onSelect: (name: string, type: ExerciseType, muscleGroup: string) => void;
  onClose: () => void;
}

interface ExerciseOption {
  name: string;
  type: ExerciseType;
  muscleGroup: string;
}

const EXERCISES: ExerciseOption[] = [
  // Cardio
  { name: "Running", type: "cardio", muscleGroup: "Cardio" },
  { name: "Cycling", type: "cardio", muscleGroup: "Cardio" },
  { name: "Swimming", type: "cardio", muscleGroup: "Cardio" },
  { name: "Jump Rope", type: "cardio", muscleGroup: "Cardio" },
  { name: "Rowing", type: "cardio", muscleGroup: "Cardio" },
  { name: "Elliptical", type: "cardio", muscleGroup: "Cardio" },
  // Chest
  { name: "Bench Press", type: "strength", muscleGroup: "Chest" },
  { name: "Push-ups", type: "strength", muscleGroup: "Chest" },
  { name: "Chest Fly", type: "strength", muscleGroup: "Chest" },
  // Back
  { name: "Pull-ups", type: "strength", muscleGroup: "Back" },
  { name: "Rows", type: "strength", muscleGroup: "Back" },
  { name: "Lat Pulldown", type: "strength", muscleGroup: "Back" },
  // Legs
  { name: "Squats", type: "strength", muscleGroup: "Legs" },
  { name: "Lunges", type: "strength", muscleGroup: "Legs" },
  { name: "Leg Press", type: "strength", muscleGroup: "Legs" },
  { name: "Deadlift", type: "strength", muscleGroup: "Legs" },
  // Shoulders
  { name: "OHP", type: "strength", muscleGroup: "Shoulders" },
  { name: "Lateral Raise", type: "strength", muscleGroup: "Shoulders" },
  // Arms
  { name: "Bicep Curl", type: "strength", muscleGroup: "Arms" },
  { name: "Tricep Extension", type: "strength", muscleGroup: "Arms" },
  // Core
  { name: "Plank", type: "strength", muscleGroup: "Core" },
  { name: "Crunches", type: "strength", muscleGroup: "Core" },
  { name: "Russian Twist", type: "strength", muscleGroup: "Core" },
];

const MUSCLE_GROUPS = [
  "All",
  "Cardio",
  "Chest",
  "Back",
  "Legs",
  "Shoulders",
  "Arms",
  "Core",
];

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const panelVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.96 },
  visible: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 40, scale: 0.96 },
};

export function ExercisePicker({
  isOpen,
  onSelect,
  onClose,
}: ExercisePickerProps) {
  const [search, setSearch] = useState("");
  const [activeGroup, setActiveGroup] = useState("All");

  const filtered = useMemo(() => {
    return EXERCISES.filter((ex) => {
      const matchesSearch = ex.name
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesGroup =
        activeGroup === "All" || ex.muscleGroup === activeGroup;
      return matchesSearch && matchesGroup;
    });
  }, [search, activeGroup]);

  const grouped = useMemo(() => {
    const map = new Map<string, ExerciseOption[]>();
    for (const ex of filtered) {
      const group = map.get(ex.muscleGroup) ?? [];
      group.push(ex);
      map.set(ex.muscleGroup, group);
    }
    return map;
  }, [filtered]);

  const handleSelect = (ex: ExerciseOption) => {
    onSelect(ex.name, ex.type, ex.muscleGroup);
    setSearch("");
    setActiveGroup("All");
  };

  const handleClose = () => {
    setSearch("");
    setActiveGroup("All");
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={handleClose}
        >
          <motion.div
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[80vh] flex flex-col rounded-2xl bg-dark-850 border border-dark-700 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b border-dark-700">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-dark-100">
                  Add Exercise
                </h2>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleClose}
                  className="w-8 h-8 rounded-full bg-dark-700 flex items-center justify-center text-dark-300 hover:text-dark-100 transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </motion.button>
              </div>

              {/* Search */}
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search exercises..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-dark-800 border border-dark-600 text-dark-100 text-sm placeholder:text-dark-400 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors"
                />
              </div>

              {/* Filter tabs */}
              <div className="flex gap-1.5 mt-3 overflow-x-auto pb-1 scrollbar-hide">
                {MUSCLE_GROUPS.map((group) => (
                  <button
                    key={group}
                    onClick={() => setActiveGroup(group)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                      activeGroup === group
                        ? "bg-brand-600 text-white"
                        : "bg-dark-700 text-dark-300 hover:text-dark-100 hover:bg-dark-600"
                    }`}
                  >
                    {group}
                  </button>
                ))}
              </div>
            </div>

            {/* Exercise list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {grouped.size === 0 && (
                <p className="text-dark-400 text-sm text-center py-8">
                  No exercises found
                </p>
              )}
              {Array.from(grouped.entries()).map(([groupName, exercises]) => (
                <div key={groupName}>
                  <h3 className="text-xs font-semibold text-dark-400 uppercase tracking-wider mb-2">
                    {groupName}
                  </h3>
                  <div className="space-y-1">
                    {exercises.map((ex) => (
                      <motion.button
                        key={ex.name}
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleSelect(ex)}
                        className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-dark-800 hover:bg-dark-700 transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                              ex.type === "cardio"
                                ? "bg-success/20 text-success"
                                : "bg-brand-500/20 text-brand-400"
                            }`}
                          >
                            {ex.type === "cardio" ? (
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M13 10V3L4 14h7v7l9-11h-7z"
                                />
                              </svg>
                            ) : (
                              <svg
                                className="w-4 h-4"
                                fill="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path d="M20.57 14.86L22 13.43 20.57 12 17 15.57 8.43 7 12 3.43 10.57 2 9.14 3.43 7.71 2 5.57 4.14 4.14 2.71 2.71 4.14l1.43 1.43L2 7.71l1.43 1.43L2 10.57 3.43 12 7 8.43 15.57 17 12 20.57 13.43 22l1.43-1.43L16.29 22l2.14-2.14 1.43 1.43 1.43-1.43-1.43-1.43L22 16.29z" />
                              </svg>
                            )}
                          </div>
                          <span className="text-sm text-dark-200 group-hover:text-dark-50 transition-colors">
                            {ex.name}
                          </span>
                        </div>
                        <svg
                          className="w-4 h-4 text-dark-500 group-hover:text-brand-400 transition-colors"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 4v16m8-8H4"
                          />
                        </svg>
                      </motion.button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
