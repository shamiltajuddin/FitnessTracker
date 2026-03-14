"use client";

import { motion } from "framer-motion";
import { useAppStore } from "@/stores/useAppStore";
import type { NavTab } from "@/types";

const tabTitles: Record<NavTab, string> = {
  dashboard: "Dashboard",
  nutrition: "Nutrition",
  workout: "Workout",
  water: "Water Tracker",
  goals: "Goals",
  insights: "Insights",
};

const tabDescriptions: Record<NavTab, string> = {
  dashboard: "Your daily overview",
  nutrition: "Track meals & macros",
  workout: "Log exercises & routines",
  water: "Stay hydrated",
  goals: "Set & manage targets",
  insights: "Trends & analytics",
};

function formatDate(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function Header() {
  const { activeTab, toggleSidebar } = useAppStore();

  return (
    <header className="sticky top-0 z-30 flex items-center h-16 px-4 sm:px-6 bg-dark-900/80 backdrop-blur-xl border-b border-dark-700/50">
      {/* Mobile hamburger */}
      <button
        onClick={toggleSidebar}
        className="lg:hidden flex items-center justify-center w-9 h-9 mr-3 rounded-lg text-dark-300 hover:text-white hover:bg-dark-800 transition-colors"
        aria-label="Toggle sidebar"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path
            d="M3 5H17M3 10H17M3 15H17"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Page title */}
      <div className="flex-1 min-w-0">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <h2 className="text-lg font-semibold text-white truncate">
            {tabTitles[activeTab]}
          </h2>
          <p className="text-xs text-dark-400 hidden sm:block">
            {tabDescriptions[activeTab]}
          </p>
        </motion.div>
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Date display */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-800/60 border border-dark-700/40">
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            className="text-dark-400"
          >
            <rect
              x="2"
              y="3"
              width="12"
              height="11"
              rx="1.5"
              stroke="currentColor"
              strokeWidth="1.25"
            />
            <path d="M2 6.5H14" stroke="currentColor" strokeWidth="1.25" />
            <path
              d="M5.5 1.5V4"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <path
              d="M10.5 1.5V4"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </svg>
          <span className="text-xs font-medium text-dark-300">
            {formatDate()}
          </span>
        </div>

        {/* Quick add button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium transition-colors shadow-lg shadow-brand-600/20"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M8 3V13M3 8H13"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <span className="hidden sm:inline">Quick Add</span>
        </motion.button>

        {/* Notifications bell */}
        <button className="relative flex items-center justify-center w-9 h-9 rounded-lg text-dark-300 hover:text-white hover:bg-dark-800 transition-colors">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path
              d="M13.5 6.75C13.5 5.5576 13.0259 4.41403 12.1820 3.56802C11.3381 2.72201 10.1935 2.25 9 2.25C7.80653 2.25 6.66193 2.72201 5.81802 3.56802C4.97411 4.41403 4.5 5.5576 4.5 6.75C4.5 11.25 2.75 12.75 2.75 12.75H15.25C15.25 12.75 13.5 11.25 13.5 6.75Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M10.3 15.25C10.1708 15.4722 9.98362 15.6564 9.7576 15.7832C9.53158 15.91 9.2755 15.9746 9.01525 15.9746C8.755 15.9746 8.49892 15.91 8.2729 15.7832C8.04688 15.6564 7.85973 15.4722 7.73047 15.25"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger border-2 border-dark-900" />
        </button>
      </div>
    </header>
  );
}
