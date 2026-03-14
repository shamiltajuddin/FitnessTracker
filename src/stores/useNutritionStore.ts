import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { FoodEntry, NutrientInfo } from "@/types";

const genId = () => Math.random().toString(36).slice(2, 11);
const today = () => new Date().toISOString().split("T")[0];

interface NutritionState {
  entries: FoodEntry[];
  selectedDate: string;

  addEntry: (entry: Omit<FoodEntry, "id">) => void;
  removeEntry: (id: string) => void;
  updateEntry: (id: string, updates: Partial<FoodEntry>) => void;
  setSelectedDate: (date: string) => void;

  getEntriesForDate: (date: string) => FoodEntry[];
  getDailyTotals: (date: string) => NutrientInfo;
  getEntriesByMeal: (
    date: string
  ) => Record<FoodEntry["mealType"], FoodEntry[]>;
}

export const useNutritionStore = create<NutritionState>()(
  persist(
    (set, get) => ({
      entries: [],
      selectedDate: today(),

      addEntry: (entry) =>
        set((state) => ({
          entries: [...state.entries, { ...entry, id: genId() }],
        })),

      removeEntry: (id) =>
        set((state) => ({
          entries: state.entries.filter((e) => e.id !== id),
        })),

      updateEntry: (id, updates) =>
        set((state) => ({
          entries: state.entries.map((e) =>
            e.id === id ? { ...e, ...updates } : e
          ),
        })),

      setSelectedDate: (date) => set({ selectedDate: date }),

      getEntriesForDate: (date) => {
        return get().entries.filter((e) => e.date === date);
      },

      getDailyTotals: (date) => {
        const entries = get().entries.filter((e) => e.date === date);
        const totals: NutrientInfo = {
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
          fiber: 0,
          sodium: 0,
          sugar: 0,
        };
        for (const entry of entries) {
          totals.calories += entry.nutrients.calories;
          totals.protein += entry.nutrients.protein;
          totals.carbs += entry.nutrients.carbs;
          totals.fat += entry.nutrients.fat;
          totals.fiber += entry.nutrients.fiber;
          totals.sodium += entry.nutrients.sodium;
          totals.sugar += entry.nutrients.sugar;
          if (entry.nutrients.vitaminA)
            totals.vitaminA = (totals.vitaminA ?? 0) + entry.nutrients.vitaminA;
          if (entry.nutrients.vitaminC)
            totals.vitaminC = (totals.vitaminC ?? 0) + entry.nutrients.vitaminC;
          if (entry.nutrients.vitaminD)
            totals.vitaminD = (totals.vitaminD ?? 0) + entry.nutrients.vitaminD;
          if (entry.nutrients.calcium)
            totals.calcium = (totals.calcium ?? 0) + entry.nutrients.calcium;
          if (entry.nutrients.iron)
            totals.iron = (totals.iron ?? 0) + entry.nutrients.iron;
        }
        return totals;
      },

      getEntriesByMeal: (date) => {
        const entries = get().entries.filter((e) => e.date === date);
        const grouped: Record<FoodEntry["mealType"], FoodEntry[]> = {
          breakfast: [],
          lunch: [],
          dinner: [],
          snack: [],
        };
        for (const entry of entries) {
          grouped[entry.mealType].push(entry);
        }
        return grouped;
      },
    }),
    {
      name: "nutripulse-nutrition",
    }
  )
);
