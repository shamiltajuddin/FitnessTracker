"use client";

import { useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWorkoutStore } from "@/stores/useWorkoutStore";

const PRESETS = [30, 60, 90, 120] as const;
const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function RestTimer() {
  const { restTimer, startRestTimer, stopRestTimer, tickRestTimer } =
    useWorkoutStore();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const initialSecondsRef = useRef<number>(0);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playBeep = useCallback(() => {
    try {
      const ctx = audioCtxRef.current ?? new AudioContext();
      audioCtxRef.current = ctx;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.5);
    } catch {
      // Audio not available
    }
  }, []);

  useEffect(() => {
    if (restTimer?.isRunning) {
      intervalRef.current = setInterval(() => {
        const state = useWorkoutStore.getState();
        if (state.restTimer && state.restTimer.seconds <= 1) {
          playBeep();
        }
        tickRestTimer();
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [restTimer?.isRunning, tickRestTimer, playBeep]);

  const handleStart = (seconds: number) => {
    initialSecondsRef.current = seconds;
    startRestTimer("global", seconds);
  };

  const progress = restTimer
    ? restTimer.seconds / (initialSecondsRef.current || restTimer.seconds)
    : 0;
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-2xl bg-dark-850 border border-dark-700 p-5"
    >
      <h3 className="text-sm font-semibold text-dark-200 uppercase tracking-wider mb-4">
        Rest Timer
      </h3>

      {/* Circular Timer */}
      <div className="flex justify-center mb-4">
        <div className="relative w-32 h-32">
          <svg
            className="w-full h-full -rotate-90"
            viewBox="0 0 120 120"
          >
            {/* Background circle */}
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              stroke="currentColor"
              className="text-dark-700"
              strokeWidth="6"
            />
            {/* Progress circle */}
            <motion.circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              stroke="currentColor"
              className="text-brand-500"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.3, ease: "linear" }}
            />
          </svg>
          {/* Center text */}
          <div className="absolute inset-0 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.span
                key={restTimer?.seconds ?? "idle"}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15 }}
                className={`text-2xl font-mono font-bold ${
                  restTimer && restTimer.seconds <= 5
                    ? "text-danger"
                    : "text-dark-100"
                }`}
              >
                {restTimer ? formatTime(restTimer.seconds) : "0:00"}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Preset buttons */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        {PRESETS.map((seconds) => (
          <motion.button
            key={seconds}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleStart(seconds)}
            disabled={restTimer?.isRunning}
            className={`py-2 rounded-lg text-sm font-medium transition-colors ${
              restTimer?.isRunning
                ? "bg-dark-700 text-dark-400 cursor-not-allowed"
                : "bg-dark-700 text-dark-200 hover:bg-brand-600 hover:text-white"
            }`}
          >
            {seconds}s
          </motion.button>
        ))}
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        {restTimer?.isRunning ? (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={stopRestTimer}
            className="flex-1 py-2.5 rounded-lg bg-danger/20 text-danger font-medium text-sm hover:bg-danger/30 transition-colors"
          >
            Stop
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={stopRestTimer}
            className="flex-1 py-2.5 rounded-lg bg-dark-700 text-dark-300 font-medium text-sm hover:bg-dark-600 transition-colors"
          >
            Reset
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
