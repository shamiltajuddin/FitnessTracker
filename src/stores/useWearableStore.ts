import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { WearableDevice, WearableData } from "@/types";

const genId = () => Math.random().toString(36).slice(2, 11);

interface WearableState {
  devices: WearableDevice[];
  currentData: WearableData | null;

  connectDevice: (device: Omit<WearableDevice, "id" | "connected">) => void;
  disconnectDevice: (id: string) => void;
  syncDevice: (id: string) => void;
  getMockData: () => WearableData;
}

export const useWearableStore = create<WearableState>()(
  persist(
    (set, get) => ({
      devices: [],
      currentData: null,

      connectDevice: (device) =>
        set((state) => ({
          devices: [
            ...state.devices,
            {
              ...device,
              id: genId(),
              connected: true,
              lastSync: new Date().toISOString(),
            },
          ],
        })),

      disconnectDevice: (id) =>
        set((state) => ({
          devices: state.devices.map((d) =>
            d.id === id ? { ...d, connected: false } : d
          ),
        })),

      syncDevice: (id) => {
        const mockData = get().getMockData();
        set((state) => ({
          devices: state.devices.map((d) =>
            d.id === id
              ? { ...d, lastSync: new Date().toISOString(), connected: true }
              : d
          ),
          currentData: mockData,
        }));
      },

      getMockData: () => {
        const randomBetween = (min: number, max: number) =>
          Math.floor(Math.random() * (max - min + 1)) + min;

        return {
          steps: randomBetween(3000, 15000),
          heartRate: randomBetween(58, 95),
          caloriesBurned: randomBetween(1500, 3200),
          activeMinutes: randomBetween(15, 120),
          sleepHours: parseFloat((Math.random() * 3 + 5).toFixed(1)), // 5.0 - 8.0
        };
      },
    }),
    {
      name: "nutripulse-wearable",
      partialize: (state) => ({
        devices: state.devices,
        currentData: state.currentData,
      }),
    }
  )
);
