import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SettingsState {
  text: string;
  velocity: number;
  setText: (text: string) => void;
  setVelocity: (velocity: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      text: '',
      velocity: 300,
      setText: (text) => set({ text }),
      setVelocity: (velocity) => set({ velocity }),
    }),
    {
      name: 'feadrast-settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);