"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWorkoutStore } from "@/stores/useWorkoutStore";
import { ExercisePicker } from "./ExercisePicker";
import { RestTimer } from "./RestTimer";
import type { ExerciseType, Exercise, ExerciseSet } from "@/types";

const fadeIn = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
};

function formatDuration(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

// ---------------------------------------------------------------------------
// Set Row
// ---------------------------------------------------------------------------
function SetRow({
  set,
  index,
  exerciseType,
  workoutId,
  exerciseId,
}: {
  set: ExerciseSet;
  index: number;
  exerciseType: ExerciseType;
  workoutId: string;
  exerciseId: string;
}) {
  const { updateSet, toggleSetComplete } = useWorkoutStore();

  const handleWeightChange = (value: string) => {
    const weight = value === "" ? undefined : parseFloat(value);
    updateSet(workoutId, exerciseId, set.id, { weight });
  };

  const handleRepsChange = (value: string) => {
    const reps = value === "" ? undefined : parseInt(value, 10);
    updateSet(workoutId, exerciseId, set.id, { reps });
  };

  const handleDurationChange = (value: string) => {
    const duration = value === "" ? undefined : parseInt(value, 10);
    updateSet(workoutId, exerciseId, set.id, { duration });
  };

  const handleDistanceChange = (value: string) => {
    const distance = value === "" ? undefined : parseFloat(value);
    updateSet(workoutId, exerciseId, set.id, { distance });
  };

  return (
    <motion.tr
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={{ duration: 0.2 }}
      className={`border-b border-dark-700/50 last:border-0 ${
        set.completed ? "bg-success/5" : ""
      }`}
    >
      <td className="py-2 px-2 text-center text-dark-400 text-sm font-mono">
        {index + 1}
      </td>
      {exerciseType === "strength" ? (
        <>
          <td className="py-2 px-2">
            <input
              type="number"
              value={set.weight ?? ""}
              onChange={(e) => handleWeightChange(e.target.value)}
              placeholder="0"
              className="w-full bg-dark-800 border border-dark-600 rounded-lg px-2 py-1.5 text-sm text-dark-100 text-center focus:outline-none focus:border-brand-500 transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </td>
          <td className="py-2 px-2">
            <input
              type="number"
              value={set.reps ?? ""}
              onChange={(e) => handleRepsChange(e.target.value)}
              placeholder="0"
              className="w-full bg-dark-800 border border-dark-600 rounded-lg px-2 py-1.5 text-sm text-dark-100 text-center focus:outline-none focus:border-brand-500 transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </td>
        </>
      ) : (
        <>
          <td className="py-2 px-2">
            <input
              type="number"
              value={set.duration ?? ""}
              onChange={(e) => handleDurationChange(e.target.value)}
              placeholder="0"
              className="w-full bg-dark-800 border border-dark-600 rounded-lg px-2 py-1.5 text-sm text-dark-100 text-center focus:outline-none focus:border-brand-500 transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </td>
          <td className="py-2 px-2">
            <input
              type="number"
              value={set.distance ?? ""}
              onChange={(e) => handleDistanceChange(e.target.value)}
              placeholder="0"
              step="0.1"
              className="w-full bg-dark-800 border border-dark-600 rounded-lg px-2 py-1.5 text-sm text-dark-100 text-center focus:outline-none focus:border-brand-500 transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </td>
        </>
      )}
      <td className="py-2 px-2 text-center">
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => toggleSetComplete(workoutId, exerciseId, set.id)}
          className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-colors ${
            set.completed
              ? "bg-success border-success text-white"
              : "border-dark-600 text-transparent hover:border-dark-400"
          }`}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </motion.button>
      </td>
    </motion.tr>
  );
}

// ---------------------------------------------------------------------------
// Exercise Card
// ---------------------------------------------------------------------------
function ExerciseCard({
  exercise,
  workoutId,
}: {
  exercise: Exercise;
  workoutId: string;
}) {
  const { addSet, removeExercise } = useWorkoutStore();

  const handleAddSet = () => {
    if (exercise.type === "strength") {
      addSet(workoutId, exercise.id, {
        reps: undefined,
        weight: undefined,
        completed: false,
      });
    } else {
      addSet(workoutId, exercise.id, {
        duration: undefined,
        distance: undefined,
        completed: false,
      });
    }
  };

  const completedSets = exercise.sets.filter((s) => s.completed).length;

  return (
    <motion.div
      layout
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={{ duration: 0.25 }}
      className="rounded-2xl bg-dark-850 border border-dark-700 overflow-hidden"
    >
      {/* Exercise header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-dark-700">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold ${
              exercise.type === "cardio"
                ? "bg-success/20 text-success"
                : "bg-brand-500/20 text-brand-400"
            }`}
          >
            {exercise.type === "cardio" ? (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.57 14.86L22 13.43 20.57 12 17 15.57 8.43 7 12 3.43 10.57 2 9.14 3.43 7.71 2 5.57 4.14 4.14 2.71 2.71 4.14l1.43 1.43L2 7.71l1.43 1.43L2 10.57 3.43 12 7 8.43 15.57 17 12 20.57 13.43 22l1.43-1.43L16.29 22l2.14-2.14 1.43 1.43 1.43-1.43-1.43-1.43L22 16.29z" />
              </svg>
            )}
          </div>
          <div>
            <h4 className="text-sm font-semibold text-dark-100">{exercise.name}</h4>
            <p className="text-xs text-dark-400">
              {exercise.muscleGroup ?? exercise.type}{" "}
              {exercise.sets.length > 0 && (
                <span className="text-dark-500">
                  &middot; {completedSets}/{exercise.sets.length} sets
                </span>
              )}
            </p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => removeExercise(workoutId, exercise.id)}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-dark-500 hover:text-danger hover:bg-danger/10 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </motion.button>
      </div>

      {/* Sets table */}
      {exercise.sets.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-dark-400 text-xs uppercase tracking-wider">
                <th className="py-2 px-2 text-center w-12">Set</th>
                {exercise.type === "strength" ? (
                  <>
                    <th className="py-2 px-2 text-center">Weight (kg)</th>
                    <th className="py-2 px-2 text-center">Reps</th>
                  </>
                ) : (
                  <>
                    <th className="py-2 px-2 text-center">Duration (s)</th>
                    <th className="py-2 px-2 text-center">Distance (km)</th>
                  </>
                )}
                <th className="py-2 px-2 text-center w-14">
                  <svg className="w-4 h-4 mx-auto text-dark-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {exercise.sets.map((set, idx) => (
                  <SetRow
                    key={set.id}
                    set={set}
                    index={idx}
                    exerciseType={exercise.type}
                    workoutId={workoutId}
                    exerciseId={exercise.id}
                  />
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}

      {/* Add set button */}
      <div className="px-4 py-3 border-t border-dark-700/50">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleAddSet}
          className="w-full py-2 rounded-xl bg-dark-800 hover:bg-dark-700 border border-dark-600 border-dashed text-dark-300 text-sm font-medium transition-colors flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add Set
        </motion.button>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Active Workout
// ---------------------------------------------------------------------------
export function ActiveWorkout() {
  const {
    workouts,
    activeWorkoutId,
    addExercise,
    completeWorkout,
    updateWorkout,
  } = useWorkoutStore();

  const [pickerOpen, setPickerOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startTimeRef = useRef<number>(Date.now());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const activeWorkout = useMemo(
    () => workouts.find((w) => w.id === activeWorkoutId),
    [workouts, activeWorkoutId]
  );

  // Workout timer - count up from start
  useEffect(() => {
    if (!activeWorkout || activeWorkout.completed) return;

    startTimeRef.current = Date.now();
    intervalRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000) + (activeWorkout.duration || 0));
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [activeWorkout?.id, activeWorkout?.completed]);

  const handleAddExercise = useCallback(
    (name: string, type: ExerciseType, muscleGroup: string) => {
      if (!activeWorkoutId) return;
      addExercise(activeWorkoutId, {
        name,
        type,
        muscleGroup,
        sets: [],
      });
      setPickerOpen(false);
    },
    [activeWorkoutId, addExercise]
  );

  const handleFinish = useCallback(() => {
    if (!activeWorkoutId) return;
    updateWorkout(activeWorkoutId, { duration: elapsed });
    completeWorkout(activeWorkoutId);
  }, [activeWorkoutId, elapsed, updateWorkout, completeWorkout]);

  if (!activeWorkout) return null;

  const totalSets = activeWorkout.exercises.reduce(
    (sum, ex) => sum + ex.sets.length,
    0
  );
  const completedSets = activeWorkout.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
    0
  );

  return (
    <div className="space-y-5">
      {/* Workout header / timer */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-dark-850 border border-dark-700 p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-dark-50">
              {activeWorkout.name}
            </h2>
            <p className="text-xs text-dark-400 mt-0.5">
              {activeWorkout.exercises.length} exercise{activeWorkout.exercises.length !== 1 ? "s" : ""}{" "}
              &middot; {completedSets}/{totalSets} sets completed
            </p>
          </div>
          {/* Timer display */}
          <div className="flex items-center gap-2 bg-dark-800 rounded-xl px-4 py-2">
            <svg className="w-4 h-4 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-mono text-lg font-bold text-dark-100">
              {formatDuration(elapsed)}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-2 rounded-full bg-dark-700 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-400"
            initial={{ width: 0 }}
            animate={{
              width: `${totalSets > 0 ? (completedSets / totalSets) * 100 : 0}%`,
            }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
      </motion.div>

      {/* Two-column layout: exercises + rest timer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Exercises list */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence mode="popLayout">
            {activeWorkout.exercises.map((exercise) => (
              <ExerciseCard
                key={exercise.id}
                exercise={exercise}
                workoutId={activeWorkout.id}
              />
            ))}
          </AnimatePresence>

          {activeWorkout.exercises.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-2xl bg-dark-850 border border-dark-700 border-dashed p-10 text-center"
            >
              <div className="w-14 h-14 mx-auto rounded-2xl bg-dark-800 flex items-center justify-center text-dark-500 mb-3">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <p className="text-dark-400 text-sm">
                No exercises yet. Add your first exercise to get started.
              </p>
            </motion.div>
          )}

          {/* Add Exercise button */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setPickerOpen(true)}
            className="w-full py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add Exercise
          </motion.button>

          {/* Finish Workout button */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={handleFinish}
            className="w-full py-3.5 rounded-2xl bg-success/20 hover:bg-success/30 border border-success/40 text-success font-semibold text-sm transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            Finish Workout
          </motion.button>
        </div>

        {/* Rest timer sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-4">
            <RestTimer />
          </div>
        </div>
      </div>

      {/* Exercise Picker Modal */}
      <ExercisePicker
        isOpen={pickerOpen}
        onSelect={handleAddExercise}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
}
