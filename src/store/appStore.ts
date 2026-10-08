import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Category, Review } from '../data/mockData';
import { getMachine } from '../data/mockData';
import { rangesOverlap, todayISO, uid } from '../lib/format';

/* ─────────────────────────── Routing (hash based) ─────────────────────────── */

export type Route =
  | { name: 'map' }
  | { name: 'explore' }
  | { name: 'machine'; id: string }
  | { name: 'dashboard' }
  | { name: 'reservations' }
  | { name: 'favorites' }
  | { name: 'messages' }
  | { name: 'profile' };

export const routeToHash = (r: Route) => (r.name === 'machine' ? `#/maquina/${r.id}` : `#/${r.name}`);

export const parseHash = (hash: string): Route => {
  const parts = hash.replace(/^#\/?/, '').split('/');
  switch (parts[0]) {
    case 'maquina':
      return parts[1] && getMachine(parts[1]) ? { name: 'machine', id: parts[1] } : { name: 'map' };
    case 'dashboard':
    case 'reservations':
    case 'favorites':
    case 'messages':
    case 'profile':
      return { name: parts[0] };
    case 'explore':
    case 'map':
      return { name: 'map' };
    default:
      return { name: 'map' };
  }
};

export const navigate = (r: Route) => {
  const h = routeToHash(r);
  if (window.location.hash !== h) window.location.hash = h;
};

/* ─────────────────────────────── Domain types ─────────────────────────────── */

export type PaymentMethod = 'pix' | 'card';
export type RentalStatus = 'confirmed' | 'active' | 'completed' | 'cancelled';

export interface Rental {
  id: string;
  code: string;
  machineId: string;
  startDate: string;
  endDate: string;
  days: number;
  withOperator: boolean;
  subtotal: number;
  operatorFee: number;
  deliveryFee: number;
  serviceFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: RentalStatus;
  createdAt: number;
}

export type SortOption = 'relevance' | 'price-asc' | 'price-desc' | 'rating' | 'distance';

export interface Toast {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'error';
}

export interface CheckoutDraft {
  machineId: string;
  startDate: string;
  endDate: string;
  withOperator: boolean;
}

/* ─────────────────────────────────── Store ────────────────────────────────── */

interface AppState {
  route: Route;
  setRoute: (r: Route) => void;

  showMachinesList: boolean;
  setShowMachinesList: (b: boolean) => void;

  // Explore filters
  searchQuery: string;
  selectedCategory: 'Todos' | Category;
  sort: SortOption;
  maxPrice: number;
  onlyAvailable: boolean;
  selectedMachineId: string | null;
  hoveredMachineId: string | null;
  setSearchQuery: (q: string) => void;
  setSelectedCategory: (c: 'Todos' | Category) => void;
  setSort: (s: SortOption) => void;
  setMaxPrice: (n: number) => void;
  setOnlyAvailable: (b: boolean) => void;
  resetFilters: () => void;
  setSelectedMachineId: (id: string | null) => void;
  setHoveredMachineId: (id: string | null) => void;

  // Favorites
  favorites: string[];
  toggleFavorite: (id: string) => boolean;

  // Reviews written by the user
  userReviews: Review[];
  addReview: (r: Omit<Review, 'id' | 'date'>) => void;

  // Rentals
  rentals: Rental[];
  createRental: (r: Omit<Rental, 'id' | 'code' | 'status' | 'createdAt'>) => Rental;
  cancelRental: (id: string) => void;
  isRangeAvailable: (machineId: string, start: string, end: string) => boolean;

  // Checkout modal (global so other layers can react to it)
  checkout: CheckoutDraft | null;
  openCheckout: (d: CheckoutDraft) => void;
  closeCheckout: () => void;

  // Toasts
  toasts: Toast[];
  pushToast: (t: Omit<Toast, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const DEFAULT_MAX_PRICE = 4000;

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      route: parseHash(window.location.hash),
      setRoute: (route) => set({ route }),

      showMachinesList: true,
      setShowMachinesList: (showMachinesList) => set({ showMachinesList }),

      searchQuery: '',
      selectedCategory: 'Todos',
      sort: 'relevance',
      maxPrice: DEFAULT_MAX_PRICE,
      onlyAvailable: false,
      selectedMachineId: null,
      hoveredMachineId: null,
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setSelectedCategory: (selectedCategory) => set({ selectedCategory, selectedMachineId: null }),
      setSort: (sort) => set({ sort }),
      setMaxPrice: (maxPrice) => set({ maxPrice }),
      setOnlyAvailable: (onlyAvailable) => set({ onlyAvailable }),
      resetFilters: () =>
        set({ searchQuery: '', selectedCategory: 'Todos', sort: 'relevance', maxPrice: DEFAULT_MAX_PRICE, onlyAvailable: false }),
      setSelectedMachineId: (selectedMachineId) => set({ selectedMachineId }),
      setHoveredMachineId: (hoveredMachineId) => set({ hoveredMachineId }),

      favorites: [],
      toggleFavorite: (id) => {
        const isFav = get().favorites.includes(id);
        set((s) => ({ favorites: isFav ? s.favorites.filter((f) => f !== id) : [...s.favorites, id] }));
        get().pushToast({
          tone: isFav ? 'info' : 'success',
          title: isFav ? 'Removido dos favoritos' : 'Adicionado aos favoritos',
          description: getMachine(id)?.name,
        });
        return !isFav;
      },

      userReviews: [],
      addReview: (r) => {
        set((s) => ({ userReviews: [{ ...r, id: uid('rev'), date: todayISO() }, ...s.userReviews] }));
        get().pushToast({ tone: 'success', title: 'Avaliação publicada', description: 'Obrigado por ajudar a comunidade!' });
      },

      rentals: [],
      createRental: (data) => {
        const rental: Rental = {
          ...data,
          id: uid('rnt'),
          code: `MQJ-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
          status: data.startDate <= todayISO() ? 'active' : 'confirmed',
          createdAt: Date.now(),
        };
        set((s) => ({ rentals: [rental, ...s.rentals] }));
        return rental;
      },
      cancelRental: (id) => {
        set((s) => ({ rentals: s.rentals.map((r) => (r.id === id ? { ...r, status: 'cancelled' } : r)) }));
        get().pushToast({ tone: 'info', title: 'Reserva cancelada', description: 'O reembolso será processado em até 2 dias úteis.' });
      },
      isRangeAvailable: (machineId, start, end) =>
        !get().rentals.some(
          (r) => r.machineId === machineId && r.status !== 'cancelled' && r.status !== 'completed' && rangesOverlap(start, end, r.startDate, r.endDate),
        ),

      checkout: null,
      openCheckout: (checkout) => set({ checkout }),
      closeCheckout: () => set({ checkout: null }),

      toasts: [],
      pushToast: (t) => {
        const id = uid('toast');
        set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }));
        setTimeout(() => get().dismissToast(id), 3800);
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    }),
    {
      name: 'maqja-app',
      version: 1,
      partialize: (s) => ({ favorites: s.favorites, rentals: s.rentals, userReviews: s.userReviews }),
    },
  ),
);

/** Effective status considering the user's current rentals. */
export const useEffectiveStatus = (machineId: string) =>
  useAppStore((s) => {
    const m = getMachine(machineId);
    if (!m) return 'maintenance' as const;
    if (m.status !== 'available') return m.status;
    const today = todayISO();
    const busy = s.rentals.some(
      (r) => r.machineId === machineId && r.status !== 'cancelled' && r.startDate <= today && r.endDate >= today,
    );
    return busy ? ('rented' as const) : m.status;
  });
