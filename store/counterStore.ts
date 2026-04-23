import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { persist, createJSONStorage } from "zustand/middleware";

interface CounterState {
  count: number;
  savedValues: number[];
  triggerWord: string; // ← جديد

  increment: () => void;
  decrement: () => void;
  reset: () => void;
  saveToStorage: () => Promise<void>;
  setTriggerWord: (word: string) => void; // ← جديد
  clearHistory: () => Promise<void>;
}

export const useCounterStore = create<CounterState>()(
  persist(
    (set, get) => ({
      count: 0,
      savedValues: [],
      triggerWord: "", // ← default

      increment: () => set((state) => ({ count: state.count + 1 })),

      decrement: () =>
        set((state) => ({ count: state.count > 0 ? state.count - 1 : 0 })),

      reset: () => set({ count: 0 }),

      saveToStorage: async () => {
        const { count, savedValues } = get();
        const updated = [...savedValues, count];
        set({ savedValues: updated });
      },

      setTriggerWord: (word) => set({ triggerWord: word }), // ← جديد

      clearHistory: async () => {
        set({ savedValues: [] });
      },
    }),
    {
      name: "counter-storage",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
