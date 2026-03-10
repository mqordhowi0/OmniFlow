import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Middleware 'persist' akan otomatis menyimpan sesi user di Local Storage HP/Laptop
const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      login: (userData) => set({ user: userData }),
      logout: () => set({ user: null }),
    }),
    {
      name: 'omniflow-session', // Nama file penyimpanan di browser
    }
  )
);

export default useAuthStore;