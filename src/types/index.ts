// ---- Nutrition Types ----
export interface NutrientInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sodium: number;
  sugar: number;
  vitaminA?: number;
  vitaminC?: number;
  vitaminD?: number;
  calcium?: number;
  iron?: number;
}

export interface FoodEntry {
  id: string;
  name: string;
  description?: string;
  nutrients: NutrientInfo;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  timestamp: string;
  date: string;
  imageUrl?: string;
  aiAnalyzed?: boolean;
}

export interface DailyLog {
  date: string;
  entries: FoodEntry[];
  waterIntake: number; // ml
  waterGoal: number; // ml
}

// ---- Workout Types ----
export type ExerciseType = "cardio" | "strength";

export interface ExerciseSet {
  id: string;
  reps?: number;
  weight?: number; // kg
  duration?: number; // seconds
  distance?: number; // km
  completed: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  type: ExerciseType;
  muscleGroup?: string;
  sets: ExerciseSet[];
}

export interface Workout {
  id: string;
  name: string;
  date: string;
  timestamp: string;
  exercises: Exercise[];
  duration: number; // seconds
  caloriesBurned?: number;
  notes?: string;
  completed: boolean;
}

// ---- Goal Types ----
export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "very_active";
export type FitnessGoal = "lose" | "maintain" | "gain";
export type Sex = "male" | "female";

export interface UserProfile {
  name: string;
  age: number;
  sex: Sex;
  height: number; // cm
  weight: number; // kg
  activityLevel: ActivityLevel;
  fitnessGoal: FitnessGoal;
}

export interface GoalTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  water: number; // ml
  steps?: number;
}

// ---- Water Types ----
export interface WaterEntry {
  id: string;
  amount: number; // ml
  timestamp: string;
}

// ---- Insights Types ----
export interface DaySummary {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  water: number;
  workoutMinutes: number;
  weight?: number;
}

// ---- Wearable Types ----
export interface WearableDevice {
  id: string;
  name: string;
  type: "garmin" | "fitbit" | "apple_watch";
  connected: boolean;
  lastSync?: string;
}

export interface WearableData {
  steps: number;
  heartRate: number;
  caloriesBurned: number;
  activeMinutes: number;
  sleepHours?: number;
}

// ---- Navigation ----
export type NavTab =
  | "dashboard"
  | "nutrition"
  | "workout"
  | "water"
  | "goals"
  | "insights";
