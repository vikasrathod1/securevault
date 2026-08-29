import { create } from 'zustand';

interface UIState {
  colorScheme: 'light' | 'dark';
  sidebarCollapsed: boolean;
  toggleColorScheme: () => void;
  setColorScheme: (scheme: 'light' | 'dark') => void;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  colorScheme: 'dark',
  sidebarCollapsed: false,
  toggleColorScheme: () => set({ colorScheme: get().colorScheme === 'dark' ? 'light' : 'dark' }),
  setColorScheme: (scheme) => set({ colorScheme: scheme }),
  toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),
}));
