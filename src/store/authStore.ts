import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  setLoading: (loading: boolean) => void;
}

// Mock JWT token
const MOCK_JWT = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c3ItMDAxIiwibmFtZSI6IkpvYW8gU2lsdmEiLCJlbWFpbCI6ImpvYW9AZmF6ZW5kYS5jb20uYnIiLCJpYXQiOjE3MzAwMDAwMDAsImV4cCI6MTczMDA4NjQwMH0.mock_signature';

const MOCK_USER: User = {
  id: 'usr-001',
  name: 'João Silva',
  email: 'joao@fazenda.com.br',
  phone: '(81) 99999-1234',
  avatar: undefined,
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: true,

      login: async (email: string, _password: string) => {
        // Simulate API call delay
        await new Promise((resolve) => setTimeout(resolve, 800));

        // Sanitize input (XSS prevention mock)
        const sanitizedEmail = email
          .replace(/[<>]/g, '')
          .replace(/javascript:/gi, '')
          .replace(/on\w+=/gi, '')
          .trim();

        // Mock auth validation: Admin only
        if (sanitizedEmail === 'admin@gmail.com' && _password === 'admin123') {
          set({
            user: { ...MOCK_USER, email: sanitizedEmail },
            token: MOCK_JWT,
            isAuthenticated: true,
            isLoading: false,
          });
          return true;
        }
        return false;
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      setLoading: (loading: boolean) => set({ isLoading: loading }),
    }),
    {
      name: 'maqja-auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
