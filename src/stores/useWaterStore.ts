import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { WaterEntry } from "@/types";

const genId = () => Math.random().toString(36).slice(2, 11);
const today = () => new Date().toISOString().split("T")[0];

interface WaterState {
  entries: WaterEntry[];
  dailyGoal: number;
  streakDays: number;

  addWater: (amount: number) => void;
  removeWaterEntry: (id: string) => void;
  setDailyGoal: (goal: number) => void;
  getTodayTotal: () => number;
  getEntriesForDate: (date: string) => WaterEntry[];
  updateStreak: () => void;
}

export const useWaterStore = create<WaterState>()(
  persist(
    (set, get) => ({
      entries: [],
      dailyGoal: 2500,
      streakDays: 0,

      addWater: (amount) => {
        const entry: WaterEntry = {
          id: genId(),
          amount,
          timestamp: new Date().toISOString(),
        };
        set((state) => ({
          entries: [...state.entries, entry],
        }));
        get().updateStreak();
      },

      removeWaterEntry: (id) =>
        set((state) => ({
          entries: state.entries.filter((e) => e.id !== id),
        })),

      setDailyGoal: (goal) => set({ dailyGoal: goal }),

      getTodayTotal: () => {
        const todayStr = today();
        return get()
          .entries.filter((e) => e.timestamp.startsWith(todayStr))
          .reduce((sum, e) => sum + e.amount, 0);
      },

      getEntriesForDate: (date) => {
        return get().entries.filter((e) => e.timestamp.startsWith(date));
      },

      updateStreak: () => {
        const { entries, dailyGoal } = get();
        let streak = 0;
        const now = new Date();

        // Check consecutive days going backwards from today
        for (let i = 0; i < 365; i++) {
          const checkDate = new Date(now);
          checkDate.setDate(checkDate.getDate() - i);
          const dateStr = checkDate.toISOString().split("T")[0];

          const dayTotal = entries
            .filter((e) => e.timestamp.startsWith(dateStr))
            .reduce((sum, e) => sum + e.amount, 0);

          if (dayTotal >= dailyGoal) {
            streak++;
          } else {
            // For today, allow not yet reaching the goal
            if (i === 0) continue;
            break;
          }
        }

        set({ streakDays: streak });
      },
    }),
    {
      name: "nutripulse-water",
    }
  )
);
