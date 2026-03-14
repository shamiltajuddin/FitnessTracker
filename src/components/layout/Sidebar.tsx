"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/stores/useAppStore";
import type { NavTab } from "@/types";

interface NavItem {
  id: NavTab;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="2" y="2" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="11" y="2" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="2" y="11" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="11" y="11" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    id: "nutrition",
    label: "Nutrition",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 2C10 2 7 5 7 8.5C7 10.5 8 12 10 12C12 12 13 10.5 13 8.5C13 5 10 2 10 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10 12V18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M7 15H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "workout",
    label: "Workout",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 8V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M16 8V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="5.5" y="6" width="3" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" />
        <rect x="11.5" y="6" width="3" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8.5 10H11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M2 10H4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M16 10H18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "water",
    label: "Water",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 2L5 10C5 14 7 18 10 18C13 18 15 14 15 10L10 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M7 13C7.5 14 8.5 15 10 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "goals",
    label: "Goals",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="10" cy="10" r="5" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="10" cy="10" r="2" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: "insights",
    label: "Insights",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 17V11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M7 17V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M11 17V9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M15 17V4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M3 11L7 7L11 9L15 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

const sidebarVariants = {
  open: {
    x: 0,
    transition: { type: "spring", stiffness: 300, damping: 30 },
  },
  closed: {
    x: "-100%",
    transition: { type: "spring", stiffness: 300, damping: 30 },
  },
};

const itemVariants = {
  initial: { opacity: 0, x: -12 },
  animate: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.05, duration: 0.3 },
  }),
};

export default function Sidebar() {
  const { activeTab, setActiveTab, sidebarOpen, setSidebarOpen } = useAppStore();

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar - always visible on desktop, togglable on mobile */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:z-50 lg:w-64 bg-dark-900 border-r border-dark-700/50">
        <SidebarContent activeTab={activeTab} setActiveTab={setActiveTab} />
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            variants={sidebarVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className="fixed inset-y-0 left-0 z-50 w-64 bg-dark-900 border-r border-dark-700/50 lg:hidden flex flex-col"
          >
            <SidebarContent
              activeTab={activeTab}
              setActiveTab={(tab) => {
                setActiveTab(tab);
                setSidebarOpen(false);
              }}
            />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

function SidebarContent({
  activeTab,
  setActiveTab,
}: {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
}) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-6 border-b border-dark-700/50">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-brand-600/15">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-brand-500"
          >
            <path
              d="M3 12H7L9 6L12 18L15 9L17 12H21"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">
            Nutri<span className="text-brand-500">Pulse</span>
          </h1>
          <p className="text-[10px] uppercase tracking-widest text-dark-400 font-medium">
            Fitness Tracker
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-3 mb-3 text-[10px] font-semibold uppercase tracking-widest text-dark-500">
          Menu
        </p>
        {navItems.map((item, i) => {
          const isActive = activeTab === item.id;
          return (
            <motion.button
              key={item.id}
              variants={itemVariants}
              initial="initial"
              animate="animate"
              custom={i}
              onClick={() => setActiveTab(item.id)}
              className={`
                group relative flex items-center gap-3 w-full px-3 py-2.5 rounded-lg
                text-sm font-medium transition-colors duration-150
                ${
                  isActive
                    ? "text-white bg-brand-600/15"
                    : "text-dark-300 hover:text-white hover:bg-dark-800"
                }
              `}
            >
              {/* Active indicator bar */}
              {isActive && (
                <motion.div
                  layoutId="sidebar-active-indicator"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-brand-600"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}

              <span
                className={`flex-shrink-0 transition-colors duration-150 ${
                  isActive
                    ? "text-brand-500"
                    : "text-dark-400 group-hover:text-dark-200"
                }`}
              >
                {item.icon}
              </span>
              <span>{item.label}</span>

              {isActive && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-500"
                />
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-dark-700/50">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-xs font-bold text-white">
            NP
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">My Profile</p>
            <p className="text-xs text-dark-400 truncate">Free Plan</p>
          </div>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className="text-dark-400 flex-shrink-0"
          >
            <path
              d="M6 4L10 8L6 12"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
