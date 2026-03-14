"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNutritionStore } from "@/stores/useNutritionStore";
import type { FoodEntry } from "@/types";

type MealType = FoodEntry["mealType"];
type Tab = "manual" | "ai";

interface FoodEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMealType: MealType;
}

interface FormState {
  name: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  fiber: string;
  sodium: string;
  sugar: string;
  mealType: MealType;
}

const emptyForm = (mealType: MealType): FormState => ({
  name: "",
  calories: "",
  protein: "",
  carbs: "",
  fat: "",
  fiber: "",
  sodium: "",
  sugar: "",
  mealType,
});

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", stiffness: 350, damping: 30 },
  },
  exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.15 } },
};

const MEAL_OPTIONS: { value: MealType; label: string }[] = [
  { value: "breakfast", label: "Breakfast" },
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
  { value: "snack", label: "Snack" },
];

export function FoodEntryModal({ isOpen, onClose, defaultMealType }: FoodEntryModalProps) {
  const addEntry = useNutritionStore((s) => s.addEntry);
  const selectedDate = useNutritionStore((s) => s.selectedDate);

  const [activeTab, setActiveTab] = useState<Tab>("manual");
  const [form, setForm] = useState<FormState>(() => emptyForm(defaultMealType));
  const [aiDescription, setAiDescription] = useState("");
  const [aiImage, setAiImage] = useState<string | null>(null);
  const [aiImageName, setAiImageName] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetState = useCallback(() => {
    setForm(emptyForm(defaultMealType));
    setActiveTab("manual");
    setAiDescription("");
    setAiImage(null);
    setAiImageName(null);
    setAnalyzing(false);
    setAiError(null);
  }, [defaultMealType]);

  const handleClose = () => {
    resetState();
    onClose();
  };

  const updateField = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAiImageName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(",")[1];
      setAiImage(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleAiAnalyze = async () => {
    if (!aiDescription && !aiImage) return;

    setAnalyzing(true);
    setAiError(null);

    try {
      const body: Record<string, string> = {};
      if (aiDescription) body.description = aiDescription;
      if (aiImage) body.image = aiImage;

      const res = await fetch("/api/analyze-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error("Analysis failed");

      const data = await res.json();

      setForm((prev) => ({
        ...prev,
        name: data.name || prev.name,
        calories: String(data.calories ?? ""),
        protein: String(data.protein ?? ""),
        carbs: String(data.carbs ?? ""),
        fat: String(data.fat ?? ""),
        fiber: String(data.fiber ?? ""),
        sodium: String(data.sodium ?? ""),
        sugar: String(data.sugar ?? ""),
      }));

      setActiveTab("manual");
    } catch {
      setAiError("Failed to analyze food. Please try again or enter manually.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.calories) return;

    addEntry({
      name: form.name.trim(),
      nutrients: {
        calories: Number(form.calories) || 0,
        protein: Number(form.protein) || 0,
        carbs: Number(form.carbs) || 0,
        fat: Number(form.fat) || 0,
        fiber: Number(form.fiber) || 0,
        sodium: Number(form.sodium) || 0,
        sugar: Number(form.sugar) || 0,
      },
      mealType: form.mealType,
      timestamp: new Date().toISOString(),
      date: selectedDate,
      aiAnalyzed: activeTab === "ai" || !!aiImage,
    });

    handleClose();
  };

  const numericFields: { key: keyof FormState; label: string; unit: string }[] = [
    { key: "calories", label: "Calories", unit: "kcal" },
    { key: "protein", label: "Protein", unit: "g" },
    { key: "carbs", label: "Carbs", unit: "g" },
    { key: "fat", label: "Fat", unit: "g" },
    { key: "fiber", label: "Fiber", unit: "g" },
    { key: "sodium", label: "Sodium", unit: "mg" },
    { key: "sugar", label: "Sugar", unit: "g" },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={handleClose}
        >
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-dark-850 border border-dark-700/50 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-dark-700/50">
              <h2 className="text-lg font-semibold text-white">Add Food</h2>
              <button
                onClick={handleClose}
                className="p-1.5 rounded-lg text-dark-400 hover:text-white hover:bg-dark-800 transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M4 4L14 14M14 4L4 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Tabs */}
            <div className="flex px-6 pt-4 gap-1">
              {(["manual", "ai"] as Tab[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`relative px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    activeTab === tab
                      ? "text-white bg-brand-600/15"
                      : "text-dark-400 hover:text-white hover:bg-dark-800"
                  }`}
                >
                  {tab === "manual" ? "Manual Entry" : "AI Analysis"}
                  {activeTab === tab && (
                    <motion.div
                      layoutId="food-modal-tab"
                      className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-brand-600"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                </button>
              ))}
            </div>

            <div className="px-6 py-4 space-y-4">
              {activeTab === "manual" ? (
                <>
                  {/* Food Name */}
                  <div>
                    <label className="block text-sm font-medium text-dark-300 mb-1.5">
                      Food Name
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      placeholder="e.g. Grilled Chicken Breast"
                      className="w-full px-3 py-2.5 rounded-lg bg-dark-900 border border-dark-700/50 text-white placeholder-dark-500 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600/50 focus:border-brand-600 transition-colors"
                    />
                  </div>

                  {/* Meal Type Selector */}
                  <div>
                    <label className="block text-sm font-medium text-dark-300 mb-1.5">
                      Meal
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {MEAL_OPTIONS.map(({ value, label }) => (
                        <button
                          key={value}
                          onClick={() => updateField("mealType", value)}
                          className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                            form.mealType === value
                              ? "bg-brand-600 text-white"
                              : "bg-dark-900 text-dark-400 border border-dark-700/50 hover:text-white hover:border-dark-600"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Nutrient Fields */}
                  <div className="grid grid-cols-2 gap-3">
                    {numericFields.map(({ key, label, unit }) => (
                      <div key={key} className={key === "calories" ? "col-span-2" : ""}>
                        <label className="block text-xs font-medium text-dark-400 mb-1">
                          {label} ({unit})
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={form[key]}
                          onChange={(e) => updateField(key, e.target.value)}
                          placeholder="0"
                          className="w-full px-3 py-2 rounded-lg bg-dark-900 border border-dark-700/50 text-white placeholder-dark-500 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600/50 focus:border-brand-600 transition-colors"
                        />
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  {/* AI Analysis Tab */}
                  <div>
                    <label className="block text-sm font-medium text-dark-300 mb-1.5">
                      Describe the food
                    </label>
                    <textarea
                      value={aiDescription}
                      onChange={(e) => setAiDescription(e.target.value)}
                      placeholder="e.g. A bowl of oatmeal with blueberries and honey, about 300g..."
                      rows={3}
                      className="w-full px-3 py-2.5 rounded-lg bg-dark-900 border border-dark-700/50 text-white placeholder-dark-500 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600/50 focus:border-brand-600 transition-colors resize-none"
                    />
                  </div>

                  {/* File Upload */}
                  <div>
                    <label className="block text-sm font-medium text-dark-300 mb-1.5">
                      Upload a photo (optional)
                    </label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-2 w-full px-4 py-3 rounded-lg border-2 border-dashed border-dark-700/50 text-dark-400 hover:text-white hover:border-brand-600/50 transition-colors"
                    >
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <rect x="2" y="4" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
                        <circle cx="7" cy="9" r="1.5" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M4 14L8 10L11 13L14 10L16 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span className="text-sm">
                        {aiImageName ? aiImageName : "Choose photo..."}
                      </span>
                    </button>
                  </div>

                  {aiError && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-sm text-red-400 bg-red-400/10 px-3 py-2 rounded-lg"
                    >
                      {aiError}
                    </motion.p>
                  )}

                  {/* Analyze Button */}
                  <button
                    onClick={handleAiAnalyze}
                    disabled={analyzing || (!aiDescription && !aiImage)}
                    className="w-full py-2.5 rounded-lg bg-gradient-to-r from-purple-600 to-brand-600 text-white text-sm font-medium hover:from-purple-500 hover:to-brand-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    {analyzing ? (
                      <span className="flex items-center justify-center gap-2">
                        <motion.span
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                          className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                        />
                        Analyzing...
                      </span>
                    ) : (
                      "Analyze with AI"
                    )}
                  </button>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-dark-700/50">
              <button
                onClick={handleClose}
                className="px-4 py-2 rounded-lg text-sm font-medium text-dark-300 hover:text-white hover:bg-dark-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!form.name.trim() || !form.calories}
                className="px-5 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Save
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
