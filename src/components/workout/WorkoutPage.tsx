"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWorkoutStore } from "@/stores/useWorkoutStore";
import { ActiveWorkout } from "./ActiveWorkout";
import type { Workout } from "@/types";

const fadeIn = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.4, ease: "easeOut" },
  }),
};

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const remainMins = mins % 60;
  return `${hrs}h ${remainMins}m`;
}

function formatDateLabel(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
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

// ---------------------------------------------------------------------------
// Workout Card
// ---------------------------------------------------------------------------
function WorkoutCard({
  workout,
  index,
}: {
  workout: Workout;
  index: number;
}) {
  const { removeWorkout } = useWorkoutStore();
  const totalSets = workout.exercises.reduce(
    (sum, ex) => sum + ex.sets.length,
    0
  );
  const completedSets = workout.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
    0
  );

  return (
    <motion.div
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      custom={index}
      whileHover={{ y: -2 }}
      className="rounded-2xl bg-dark-850 border border-dark-700 p-5 group transition-colors hover:border-dark-600"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-base font-semibold text-dark-100">
              {workout.name}
            </h3>
            {workout.completed ? (
              <span className="px-2 py-0.5 rounded-full bg-success/15 text-success text-xs font-medium">
                Completed
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-warning/15 text-warning text-xs font-medium">
                In Progress
              </span>
            )}
          </div>
          <p className="text-xs text-dark-400">
            {formatDateLabel(workout.date)}
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => removeWorkout(workout.id)}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-dark-600 hover:text-danger hover:bg-danger/10 opacity-0 group-hover:opacity-100 transition-all"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </motion.button>
      </div>

      {/* Stats row */}
      <div className="flex items-center gap-4">
        {/* Exercises */}
        <div className="flex items-center gap-1.5 text-dark-300">
          <svg className="w-4 h-4 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <span className="text-sm">
            {workout.exercises.length} exercise{workout.exercises.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Duration */}
        <div className="flex items-center gap-1.5 text-dark-300">
          <svg className="w-4 h-4 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm">{formatDuration(workout.duration)}</span>
        </div>

        {/* Sets */}
        {totalSets > 0 && (
          <div className="flex items-center gap-1.5 text-dark-300">
            <svg className="w-4 h-4 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <span className="text-sm">
              {completedSets}/{totalSets} sets
            </span>
          </div>
        )}

        {/* Calories */}
        {workout.caloriesBurned != null && workout.caloriesBurned > 0 && (
          <div className="flex items-center gap-1.5 text-dark-300">
            <svg className="w-4 h-4 text-warning" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
            </svg>
            <span className="text-sm">{workout.caloriesBurned} kcal</span>
          </div>
        )}
      </div>

      {/* Exercise pills */}
      {workout.exercises.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {workout.exercises.slice(0, 5).map((ex) => (
            <span
              key={ex.id}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                ex.type === "cardio"
                  ? "bg-success/10 text-success"
                  : "bg-brand-500/10 text-brand-400"
              }`}
            >
              {ex.name}
            </span>
          ))}
          {workout.exercises.length > 5 && (
            <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-dark-700 text-dark-400">
              +{workout.exercises.length - 5} more
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Workout Page
// ---------------------------------------------------------------------------
export default function WorkoutPage() {
  const { workouts, activeWorkoutId, startWorkout } = useWorkoutStore();
  const [workoutName, setWorkoutName] = useState("");
  const [showNameInput, setShowNameInput] = useState(false);
  const [dateFilter, setDateFilter] = useState<"all" | "today" | "week" | "month">("all");

  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);

  const activeWorkout = useMemo(
    () => workouts.find((w) => w.id === activeWorkoutId),
    [workouts, activeWorkoutId]
  );

  const filteredWorkouts = useMemo(() => {
    const now = new Date();
    const completed = workouts.filter((w) => w.completed || w.id !== activeWorkoutId);

    return completed
      .filter((w) => {
        if (dateFilter === "all") return true;
        const wDate = new Date(w.date + "T00:00:00");
        if (dateFilter === "today") return w.date === todayStr;
        if (dateFilter === "week") {
          const weekAgo = new Date(now);
          weekAgo.setDate(weekAgo.getDate() - 7);
          return wDate >= weekAgo;
        }
        if (dateFilter === "month") {
          const monthAgo = new Date(now);
          monthAgo.setMonth(monthAgo.getMonth() - 1);
          return wDate >= monthAgo;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.timestamp.localeCompare(a.timestamp));
  }, [workouts, dateFilter, activeWorkoutId, todayStr]);

  const handleStartWorkout = () => {
    const name = workoutName.trim() || "Workout";
    startWorkout(name);
    setWorkoutName("");
    setShowNameInput(false);
  };

  const stats = useMemo(() => {
    const completed = workouts.filter((w) => w.completed);
    const thisWeek = completed.filter((w) => {
      const wDate = new Date(w.date + "T00:00:00");
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return wDate >= weekAgo;
    });
    const totalMinutes = Math.round(
      completed.reduce((sum, w) => sum + w.duration, 0) / 60
    );
    return {
      total: completed.length,
      thisWeek: thisWeek.length,
      totalMinutes,
    };
  }, [workouts]);

  // If there is an active workout, show the ActiveWorkout view
  if (activeWorkout && !activeWorkout.completed) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Active Workout</h1>
            <p className="text-sm text-dark-400 mt-1">
              Keep pushing! You&apos;re doing great.
            </p>
          </div>
        </div>
        <ActiveWorkout />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Workouts</h1>
          <p className="text-sm text-dark-400 mt-1">
            Track and manage your training sessions
          </p>
        </div>
      </div>

      {/* Stats bar */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-3 gap-3"
      >
        <div className="bg-dark-850 rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{stats.total}</p>
          <p className="text-xs text-dark-400 mt-0.5">Total Workouts</p>
        </div>
        <div className="bg-dark-850 rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-brand-400">{stats.thisWeek}</p>
          <p className="text-xs text-dark-400 mt-0.5">This Week</p>
        </div>
        <div className="bg-dark-850 rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-success">{stats.totalMinutes}</p>
          <p className="text-xs text-dark-400 mt-0.5">Total Minutes</p>
        </div>
      </motion.div>

      {/* Start New Workout */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="rounded-2xl bg-dark-850 border border-dark-700 p-5"
      >
        <AnimatePresence mode="wait">
          {showNameInput ? (
            <motion.div
              key="input"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="flex gap-3"
            >
              <input
                type="text"
                value={workoutName}
                onChange={(e) => setWorkoutName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleStartWorkout()}
                placeholder="Workout name (e.g. Push Day)"
                autoFocus
                className="flex-1 bg-dark-800 border border-dark-600 text-dark-100 rounded-xl px-4 py-3 text-sm placeholder:text-dark-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors"
              />
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleStartWorkout}
                className="px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-semibold text-sm transition-colors"
              >
                Start
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setShowNameInput(false);
                  setWorkoutName("");
                }}
                className="px-4 py-3 bg-dark-700 hover:bg-dark-600 text-dark-300 rounded-xl text-sm transition-colors"
              >
                Cancel
              </motion.button>
            </motion.div>
          ) : (
            <motion.button
              key="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => setShowNameInput(true)}
              className="w-full py-4 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Start New Workout
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Date filter */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="flex items-center justify-between"
      >
        <h2 className="text-sm font-semibold text-dark-200 uppercase tracking-wider">
          Past Workouts
        </h2>
        <div className="flex gap-1.5">
          {(["all", "today", "week", "month"] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setDateFilter(filter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                dateFilter === filter
                  ? "bg-brand-600 text-white"
                  : "bg-dark-800 text-dark-400 hover:text-dark-200 hover:bg-dark-700"
              }`}
            >
              {filter === "all" ? "All" : filter === "week" ? "This Week" : filter === "month" ? "This Month" : "Today"}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Workout list */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredWorkouts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-2xl bg-dark-850 border border-dark-700 border-dashed p-10 text-center"
            >
              <div className="w-14 h-14 mx-auto rounded-2xl bg-dark-800 flex items-center justify-center text-dark-500 mb-3">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M20.57 14.86L22 13.43 20.57 12 17 15.57 8.43 7 12 3.43 10.57 2 9.14 3.43 7.71 2 5.57 4.14 4.14 2.71 2.71 4.14l1.43 1.43L2 7.71l1.43 1.43L2 10.57 3.43 12 7 8.43 15.57 17 12 20.57 13.43 22l1.43-1.43L16.29 22l2.14-2.14 1.43 1.43 1.43-1.43-1.43-1.43L22 16.29z"
                  />
                </svg>
              </div>
              <p className="text-dark-400 text-sm">
                {dateFilter === "all"
                  ? "No workouts yet. Start your first workout above!"
                  : "No workouts found for this time period."}
              </p>
            </motion.div>
          ) : (
            filteredWorkouts.map((workout, i) => (
              <WorkoutCard key={workout.id} workout={workout} index={i} />
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
