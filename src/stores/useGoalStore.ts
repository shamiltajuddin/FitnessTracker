import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserProfile, GoalTargets, ActivityLevel, FitnessGoal } from "@/types";

interface WeightEntry {
  date: string;
  weight: number;
}

interface GoalState {
  profile: UserProfile | null;
  targets: GoalTargets | null;
  weightHistory: WeightEntry[];

  setProfile: (profile: UserProfile) => void;
  setTargets: (targets: GoalTargets) => void;
  calculateTDEE: () => void;
  addWeightEntry: (entry: WeightEntry) => void;
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_CALORIE_ADJUSTMENTS: Record<FitnessGoal, number> = {
  lose: -500,
  maintain: 0,
  gain: 500,
};

export const useGoalStore = create<GoalState>()(
  persist(
    (set, get) => ({
      profile: null,
      targets: null,
      weightHistory: [],

      setProfile: (profile) => {
        set({ profile });
        get().calculateTDEE();
      },

      setTargets: (targets) => set({ targets }),

      calculateTDEE: () => {
        const { profile } = get();
        if (!profile) return;

        // Mifflin-St Jeor equation
        let bmr: number;
        if (profile.sex === "male") {
          bmr = 10 * profile.weight + 6.25 * profile.height - 5 * profile.age + 5;
        } else {
          bmr = 10 * profile.weight + 6.25 * profile.height - 5 * profile.age - 161;
        }

        const tdee = bmr * ACTIVITY_MULTIPLIERS[profile.activityLevel];
        const adjustedCalories = Math.round(
          tdee + GOAL_CALORIE_ADJUSTMENTS[profile.fitnessGoal]
        );

        // Macro split based on goal
        let proteinRatio: number;
        let fatRatio: number;
        let carbRatio: number;

        switch (profile.fitnessGoal) {
          case "lose":
            proteinRatio = 0.35;
            fatRatio = 0.3;
            carbRatio = 0.35;
            break;
          case "gain":
            proteinRatio = 0.3;
            fatRatio = 0.25;
            carbRatio = 0.45;
            break;
          default: // maintain
            proteinRatio = 0.3;
            fatRatio = 0.25;
            carbRatio = 0.45;
        }

        const targets: GoalTargets = {
          calories: adjustedCalories,
          protein: Math.round((adjustedCalories * proteinRatio) / 4), // 4 cal/g
          carbs: Math.round((adjustedCalories * carbRatio) / 4), // 4 cal/g
          fat: Math.round((adjustedCalories * fatRatio) / 9), // 9 cal/g
          water: 2500,
          steps: 10000,
        };

        set({ targets });
      },

      addWeightEntry: (entry) =>
        set((state) => {
          const existing = state.weightHistory.findIndex(
            (w) => w.date === entry.date
          );
          if (existing >= 0) {
            const updated = [...state.weightHistory];
            updated[existing] = entry;
            return { weightHistory: updated };
          }
          return {
            weightHistory: [...state.weightHistory, entry].sort(
              (a, b) => a.date.localeCompare(b.date)
            ),
          };
        }),
    }),
    {
      name: "nutripulse-goals",
    }
  )
);
