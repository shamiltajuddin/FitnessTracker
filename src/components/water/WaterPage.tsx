"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWaterStore } from "@/stores/useWaterStore";

const today = () => new Date().toISOString().split("T")[0];

function formatTime(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

const quickAddButtons = [
  { label: "+100ml", amount: 100 },
  { label: "+250ml", amount: 250 },
  { label: "+500ml", amount: 500 },
  { label: "Glass", amount: 250, icon: "glass" },
  { label: "Bottle", amount: 500, icon: "bottle" },
] as const;

function GlassIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 2H12L11 14H5L4 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 6H11" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

function BottleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 1H10V3H6V1Z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 5H11C11 5 12 6 12 7V14C12 14.5 11.5 15 11 15H5C4.5 15 4 14.5 4 14V7C4 6 5 5 5 5Z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 3V5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M10 3V5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function FireIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M10 2C10 2 6 6.5 6 10.5C6 13 7.8 15 10 15C12.2 15 14 13 14 10.5C14 6.5 10 2 10 2Z"
        fill="#F59E0B"
        stroke="#F59E0B"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 8C10 8 8.5 10 8.5 11.5C8.5 12.5 9.2 13.5 10 13.5C10.8 13.5 11.5 12.5 11.5 11.5C11.5 10 10 8 10 8Z"
        fill="#FDE68A"
        stroke="#FDE68A"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WaterDropIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12 3C12 3 6 10 6 14C6 17.3 8.7 20 12 20C15.3 20 18 17.3 18 14C18 10 12 3 12 3Z"
        fill="currentColor"
        opacity="0.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 4L12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12 4L4 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export default function WaterPage() {
  const {
    entries,
    dailyGoal,
    streakDays,
    addWater,
    removeWaterEntry,
    getTodayTotal,
    getEntriesForDate,
  } = useWaterStore();

  const [customAmount, setCustomAmount] = useState("");

  const todayTotal = useMemo(() => {
    // Re-derive from entries so it updates reactively
    const todayStr = today();
    return entries
      .filter((e) => e.timestamp.startsWith(todayStr))
      .reduce((sum, e) => sum + e.amount, 0);
  }, [entries]);

  const todayEntries = useMemo(() => {
    const todayStr = today();
    return entries
      .filter((e) => e.timestamp.startsWith(todayStr))
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [entries]);

  const percentage = Math.min((todayTotal / dailyGoal) * 100, 100);

  const handleCustomAdd = () => {
    const amount = parseInt(customAmount, 10);
    if (amount > 0 && amount <= 5000) {
      addWater(amount);
      setCustomAmount("");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Water Tracker</h1>
          <p className="text-sm text-gray-400 mt-1">Stay hydrated throughout the day</p>
        </div>
        <div className="flex items-center gap-2 bg-dark-850 px-4 py-2 rounded-xl">
          <FireIcon />
          <span className="text-amber-400 font-semibold text-lg">{streakDays}</span>
          <span className="text-gray-400 text-sm">day streak</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Water Tank Visualization */}
        <div className="lg:col-span-1 bg-dark-850 rounded-2xl p-6 flex flex-col items-center">
          <h2 className="text-lg font-semibold text-white mb-4">Today&apos;s Progress</h2>

          {/* Tank */}
          <div className="relative w-32 h-64 rounded-3xl border-2 border-blue-500/30 bg-dark-900 overflow-hidden mb-4">
            {/* Water Fill */}
            <motion.div
              className="absolute bottom-0 left-0 right-0 rounded-b-[22px]"
              style={{
                background: "linear-gradient(to top, #2563EB, #3B82F6, #60A5FA)",
              }}
              initial={{ height: 0 }}
              animate={{ height: `${percentage}%` }}
              transition={{ type: "spring", stiffness: 50, damping: 15 }}
            >
              {/* Wave effect */}
              <motion.div
                className="absolute top-0 left-0 right-0 h-3"
                style={{
                  background:
                    "radial-gradient(ellipse at 50% 100%, rgba(96,165,250,0.6) 0%, transparent 70%)",
                }}
                animate={{ y: [-2, 2, -2] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              />
            </motion.div>

            {/* Percentage label in center */}
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <motion.span
                className="text-2xl font-bold text-white drop-shadow-lg"
                key={Math.round(percentage)}
                initial={{ scale: 1.3, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                {Math.round(percentage)}%
              </motion.span>
            </div>

            {/* Graduation marks */}
            {[25, 50, 75].map((mark) => (
              <div
                key={mark}
                className="absolute left-0 right-0 flex items-center"
                style={{ bottom: `${mark}%` }}
              >
                <div className="w-3 h-px bg-blue-400/30" />
              </div>
            ))}
          </div>

          {/* Current / Goal */}
          <div className="text-center">
            <motion.p
              className="text-3xl font-bold text-white"
              key={todayTotal}
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              {todayTotal}
              <span className="text-lg text-gray-400 font-normal ml-1">ml</span>
            </motion.p>
            <p className="text-gray-400 text-sm mt-1">
              of {dailyGoal} ml goal
            </p>
          </div>

          {todayTotal >= dailyGoal && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 px-4 py-2 bg-green-500/20 rounded-xl border border-green-500/30"
            >
              <p className="text-green-400 text-sm font-medium text-center">
                Goal reached! Great job!
              </p>
            </motion.div>
          )}
        </div>

        {/* Quick Add & Custom Input */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Add Buttons */}
          <div className="bg-dark-850 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Quick Add</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {quickAddButtons.map((btn) => (
                <motion.button
                  key={btn.label}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => addWater(btn.amount)}
                  className="flex flex-col items-center gap-1.5 px-4 py-3 bg-dark-900 hover:bg-blue-600/20 border border-dark-700 hover:border-blue-500/40 rounded-xl transition-colors"
                >
                  <span className="text-blue-400">
                    {btn.icon === "glass" ? (
                      <GlassIcon />
                    ) : btn.icon === "bottle" ? (
                      <BottleIcon />
                    ) : (
                      <WaterDropIcon />
                    )}
                  </span>
                  <span className="text-white text-sm font-medium">{btn.label}</span>
                  <span className="text-gray-500 text-xs">{btn.amount}ml</span>
                </motion.button>
              ))}
            </div>

            {/* Custom Amount */}
            <div className="mt-4 flex gap-3">
              <div className="flex-1 relative">
                <input
                  type="number"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCustomAdd()}
                  placeholder="Custom amount"
                  min={1}
                  max={5000}
                  className="w-full bg-dark-900 border border-dark-700 text-white rounded-xl px-4 py-3 pr-12 focus:outline-none focus:border-blue-500 placeholder-gray-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                  ml
                </span>
              </div>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleCustomAdd}
                disabled={!customAmount || parseInt(customAmount) <= 0}
                className="px-6 py-3 bg-brand-600 hover:bg-brand-500 disabled:bg-dark-700 disabled:text-gray-500 text-white rounded-xl font-medium transition-colors"
              >
                Add
              </motion.button>
            </div>
          </div>

          {/* Today's Log */}
          <div className="bg-dark-850 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Today&apos;s Log</h2>
              <span className="text-sm text-gray-400">
                {todayEntries.length} {todayEntries.length === 1 ? "entry" : "entries"}
              </span>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              <AnimatePresence mode="popLayout">
                {todayEntries.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-8"
                  >
                    <div className="text-gray-500 mb-2">
                      <WaterDropIcon />
                    </div>
                    <p className="text-gray-500 text-sm">
                      No water logged yet today. Start by adding some!
                    </p>
                  </motion.div>
                ) : (
                  todayEntries.map((entry) => (
                    <motion.div
                      key={entry.id}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20, height: 0, marginBottom: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center justify-between bg-dark-900 rounded-xl px-4 py-3 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400">
                          <WaterDropIcon />
                        </div>
                        <div>
                          <p className="text-white font-medium">{entry.amount} ml</p>
                          <p className="text-gray-500 text-xs">{formatTime(entry.timestamp)}</p>
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => removeWaterEntry(entry.id)}
                        className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-1"
                      >
                        <DeleteIcon />
                      </motion.button>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
