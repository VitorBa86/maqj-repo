import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  farm: string;
  city: string;
  memberSince: string;
}

interface Account extends User {
  /** Demo only — there is no backend. Never store plaintext passwords in production. */
  password: string;
}

interface AuthState {
  user: User | null;
  accounts: Account[];
  login: (email: string, password: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  register: (data: { name: string; email: string; password: string; phone: string }) => Promise<{ ok: true } | { ok: false; error: string }>;
  updateProfile: (data: Partial<Omit<User, 'id' | 'email' | 'memberSince'>>) => void;
  logout: () => void;
}

const sanitize = (v: string) => v.replace(/[<>]/g, '').replace(/javascript:/gi, '').trim();
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const DEMO_CREDENTIALS = { email: 'admin@gmail.com', password: 'admin123' };

const demoAccount: Account = {
  id: 'usr-001',
  name: 'Filipe Andrade',
  email: DEMO_CREDENTIALS.email,
  password: DEMO_CREDENTIALS.password,
  phone: '(87) 99999-1234',
  farm: 'Fazenda Boa Esperança',
  city: 'Petrolina, PE',
  memberSince: '2024-03-01',
};

const strip = ({ password: _pw, ...u }: Account): User => u;

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null, // Always starts null on fresh page, handled by clear effect if needed. But to force it, we can just clear it on load.
      accounts: [demoAccount],

      login: async (email, password) => {
        await wait(700);
        const e = sanitize(email).toLowerCase();
        const acc = get().accounts.find((a) => a.email.toLowerCase() === e);
        if (!acc || acc.password !== password) {
          return { ok: false, error: 'E-mail ou senha incorretos.' };
        }
        set({ user: strip(acc) });
        return { ok: true };
      },

      register: async ({ name, email, password, phone }) => {
        await wait(800);
        const e = sanitize(email).toLowerCase();
        if (get().accounts.some((a) => a.email.toLowerCase() === e)) {
          return { ok: false, error: 'Já existe uma conta com este e-mail.' };
        }
        const acc: Account = {
          id: `usr-${Date.now().toString(36)}`,
          name: sanitize(name),
          email: e,
          password,
          phone: sanitize(phone),
          farm: '',
          city: 'Petrolina, PE',
          memberSince: new Date().toISOString().slice(0, 10),
        };
        set((s) => ({ accounts: [...s.accounts, acc], user: strip(acc) }));
        return { ok: true };
      },

      updateProfile: (data) => {
        const user = get().user;
        if (!user) return;
        const clean = Object.fromEntries(
          Object.entries(data).map(([k, v]) => [k, typeof v === 'string' ? sanitize(v) : v]),
        ) as Partial<User>;
        const updated = { ...user, ...clean };
        set((s) => ({
          user: updated,
          accounts: s.accounts.map((a) => (a.id === user.id ? { ...a, ...clean } : a)),
        }));
      },

      logout: () => set({ user: null }),
    }),
    {
      name: 'maqja-auth',
      version: 2,
      partialize: (s) => ({ user: s.user, accounts: s.accounts }),
      migrate: () => ({ user: null, accounts: [demoAccount] }),
    },
  ),
);
