import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Workout, Exercise, ExerciseSet } from "@/types";

const genId = () => Math.random().toString(36).slice(2, 11);
const today = () => new Date().toISOString().split("T")[0];

interface RestTimer {
  exerciseId: string;
  seconds: number;
  isRunning: boolean;
}

interface WorkoutState {
  workouts: Workout[];
  activeWorkoutId: string | null;
  restTimer: RestTimer | null;

  addWorkout: (workout: Omit<Workout, "id">) => void;
  removeWorkout: (id: string) => void;
  updateWorkout: (id: string, updates: Partial<Workout>) => void;
  startWorkout: (name: string) => string;
  completeWorkout: (id: string) => void;
  addExercise: (workoutId: string, exercise: Omit<Exercise, "id">) => void;
  removeExercise: (workoutId: string, exerciseId: string) => void;
  addSet: (workoutId: string, exerciseId: string, set: Omit<ExerciseSet, "id">) => void;
  updateSet: (
    workoutId: string,
    exerciseId: string,
    setId: string,
    updates: Partial<ExerciseSet>
  ) => void;
  toggleSetComplete: (
    workoutId: string,
    exerciseId: string,
    setId: string
  ) => void;
  startRestTimer: (exerciseId: string, seconds: number) => void;
  stopRestTimer: () => void;
  tickRestTimer: () => void;
}

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set, get) => ({
      workouts: [],
      activeWorkoutId: null,
      restTimer: null,

      addWorkout: (workout) => {
        const id = genId();
        set((state) => ({
          workouts: [...state.workouts, { ...workout, id }],
        }));
      },

      removeWorkout: (id) =>
        set((state) => ({
          workouts: state.workouts.filter((w) => w.id !== id),
          activeWorkoutId:
            state.activeWorkoutId === id ? null : state.activeWorkoutId,
        })),

      updateWorkout: (id, updates) =>
        set((state) => ({
          workouts: state.workouts.map((w) =>
            w.id === id ? { ...w, ...updates } : w
          ),
        })),

      startWorkout: (name) => {
        const id = genId();
        const now = new Date();
        const workout: Workout = {
          id,
          name,
          date: today(),
          timestamp: now.toISOString(),
          exercises: [],
          duration: 0,
          completed: false,
        };
        set((state) => ({
          workouts: [...state.workouts, workout],
          activeWorkoutId: id,
        }));
        return id;
      },

      completeWorkout: (id) =>
        set((state) => ({
          workouts: state.workouts.map((w) =>
            w.id === id ? { ...w, completed: true } : w
          ),
          activeWorkoutId:
            state.activeWorkoutId === id ? null : state.activeWorkoutId,
          restTimer: null,
        })),

      addExercise: (workoutId, exercise) =>
        set((state) => ({
          workouts: state.workouts.map((w) =>
            w.id === workoutId
              ? {
                  ...w,
                  exercises: [...w.exercises, { ...exercise, id: genId() }],
                }
              : w
          ),
        })),

      removeExercise: (workoutId, exerciseId) =>
        set((state) => ({
          workouts: state.workouts.map((w) =>
            w.id === workoutId
              ? {
                  ...w,
                  exercises: w.exercises.filter((e) => e.id !== exerciseId),
                }
              : w
          ),
        })),

      addSet: (workoutId, exerciseId, newSet) =>
        set((state) => ({
          workouts: state.workouts.map((w) =>
            w.id === workoutId
              ? {
                  ...w,
                  exercises: w.exercises.map((e) =>
                    e.id === exerciseId
                      ? {
                          ...e,
                          sets: [...e.sets, { ...newSet, id: genId() }],
                        }
                      : e
                  ),
                }
              : w
          ),
        })),

      updateSet: (workoutId, exerciseId, setId, updates) =>
        set((state) => ({
          workouts: state.workouts.map((w) =>
            w.id === workoutId
              ? {
                  ...w,
                  exercises: w.exercises.map((e) =>
                    e.id === exerciseId
                      ? {
                          ...e,
                          sets: e.sets.map((s) =>
                            s.id === setId ? { ...s, ...updates } : s
                          ),
                        }
                      : e
                  ),
                }
              : w
          ),
        })),

      toggleSetComplete: (workoutId, exerciseId, setId) =>
        set((state) => ({
          workouts: state.workouts.map((w) =>
            w.id === workoutId
              ? {
                  ...w,
                  exercises: w.exercises.map((e) =>
                    e.id === exerciseId
                      ? {
                          ...e,
                          sets: e.sets.map((s) =>
                            s.id === setId
                              ? { ...s, completed: !s.completed }
                              : s
                          ),
                        }
                      : e
                  ),
                }
              : w
          ),
        })),

      startRestTimer: (exerciseId, seconds) =>
        set({
          restTimer: { exerciseId, seconds, isRunning: true },
        }),

      stopRestTimer: () => set({ restTimer: null }),

      tickRestTimer: () =>
        set((state) => {
          if (!state.restTimer || !state.restTimer.isRunning) return state;
          const next = state.restTimer.seconds - 1;
          if (next <= 0) {
            return { restTimer: null };
          }
          return {
            restTimer: { ...state.restTimer, seconds: next },
          };
        }),
    }),
    {
      name: "nutripulse-workouts",
      partialize: (state) => ({
        workouts: state.workouts,
        activeWorkoutId: state.activeWorkoutId,
      }),
    }
  )
);
