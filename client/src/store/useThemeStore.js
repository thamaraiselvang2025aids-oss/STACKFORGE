import { create } from 'zustand';

export const useThemeStore = create((set) => ({
  dark: false,
  toggle: () =>
    set((state) => {
      const next = !state.dark;
      localStorage.setItem('sf_theme', next ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', next);
      return { dark: next };
    }),
}));
