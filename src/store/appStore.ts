import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Address, Category, QuickFilterId, Review } from '../data/mockData';
import { defaultAddresses, getMachine, mockNotifications } from '../data/mockData';
import { rangesOverlap, todayISO, uid } from '../lib/format';

/* ─────────────────────────── Routing (hash based) ─────────────────────────── */

export type CheckoutStep = 'periodo' | 'recebimento' | 'pagamento';
export type ProfileSection = 'pagamentos' | 'enderecos' | 'ajuda' | 'configuracoes' | 'editar';

export type OwnerTab = 'equipamentos' | 'organizacao' | 'financas';

export type Route =
  | { name: 'map' }
  | { name: 'search' }
  | { name: 'machine'; id: string }
  | { name: 'checkout'; id: string; step: CheckoutStep }
  | { name: 'confirmed'; rentalId: string }
  | { name: 'reservations' }
  | { name: 'reservation'; id: string }
  | { name: 'favorites' }
  | { name: 'messages' }
  | { name: 'qr' }
  | { name: 'owner'; tab: OwnerTab }
  | { name: 'profile' }
  | { name: 'profile-section'; section: ProfileSection };

export const routeToHash = (r: Route): string => {
  switch (r.name) {
    case 'map':
      return '#/inicio';
    case 'search':
      return '#/buscar';
    case 'machine':
      return `#/maquina/${r.id}`;
    case 'checkout':
      return `#/reservar/${r.id}/${r.step}`;
    case 'confirmed':
      return `#/confirmada/${r.rentalId}`;
    case 'reservations':
      return '#/reservas';
    case 'reservation':
      return `#/reserva/${r.id}`;
    case 'favorites':
      return '#/favoritos';
    case 'messages':
      return '#/mensagens';
    case 'qr':
      return '#/qr';
    case 'owner':
      return `#/proprietario/${r.tab}`;
    case 'profile':
      return '#/perfil';
    case 'profile-section':
      return `#/perfil/${r.section}`;
  }
};

const steps: CheckoutStep[] = ['periodo', 'recebimento', 'pagamento'];
const sections: ProfileSection[] = ['pagamentos', 'enderecos', 'ajuda', 'configuracoes', 'editar'];

export const parseHash = (hash: string): Route => {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  switch (parts[0]) {
    case 'maquina':
      return parts[1] && getMachine(parts[1]) ? { name: 'machine', id: parts[1] } : { name: 'map' };
    case 'reservar': {
      const step = steps.includes(parts[2] as CheckoutStep) ? (parts[2] as CheckoutStep) : 'periodo';
      return parts[1] && getMachine(parts[1]) ? { name: 'checkout', id: parts[1], step } : { name: 'map' };
    }
    case 'confirmada':
      return parts[1] ? { name: 'confirmed', rentalId: parts[1] } : { name: 'reservations' };
    case 'reserva':
      return parts[1] ? { name: 'reservation', id: parts[1] } : { name: 'reservations' };
    case 'buscar':
      return { name: 'search' };
    case 'reservas':
    case 'reservations':
      return { name: 'reservations' };
    case 'favoritos':
    case 'favorites':
      return { name: 'favorites' };
    case 'mensagens':
    case 'messages':
      return { name: 'messages' };
    case 'qr':
      return { name: 'qr' };
    case 'proprietario':
      return { name: 'owner', tab: parts[1] === 'organizacao' || parts[1] === 'financas' ? parts[1] : 'equipamentos' };
    case 'perfil':
    case 'profile':
      return parts[1] && sections.includes(parts[1] as ProfileSection) ? { name: 'profile-section', section: parts[1] as ProfileSection } : { name: 'profile' };
    default:
      return { name: 'map' };
  }
};

export const navigate = (r: Route) => {
  const h = routeToHash(r);
  if (window.location.hash !== h) window.location.hash = h;
};

export const goBack = (fallback: Route) => {
  if (window.history.length > 1) window.history.back();
  else navigate(fallback);
};

/* ─────────────────────────────── Domain types ─────────────────────────────── */

export type PaymentMethod = 'pix' | 'card' | 'boleto';
export type DeliveryMode = 'pickup' | 'delivery';
export type RentalStatus = 'confirmed' | 'active' | 'completed' | 'cancelled';

export interface Rental {
  id: string;
  code: string;
  machineId: string;
  startDate: string;
  endDate: string;
  days: number;
  delivery: DeliveryMode;
  addressId: string | null;
  withOperator: boolean;
  subtotal: number;
  operatorFee: number;
  deliveryFee: number;
  serviceFee: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  installments: number;
  status: RentalStatus;
  createdAt: number;
}

export interface SavedCard {
  id: string;
  brand: 'visa' | 'mastercard' | 'elo';
  last4: string;
  holder: string;
  expiry: string;
  isDefault: boolean;
}

export type SortOption = 'relevance' | 'distance' | 'price-asc' | 'price-desc' | 'rating';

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
  delivery: DeliveryMode | null;
  addressId: string | null;
  withOperator: boolean;
  paymentMethod: PaymentMethod;
  installments: number;
  coupon: string | null;
}

export interface Settings {
  pushNotifications: boolean;
  emailOffers: boolean;
  locationSharing: boolean;
  biometricLogin: boolean;
}

/* ─────────────────────────────────── Store ────────────────────────────────── */

interface AppState {
  route: Route;
  setRoute: (r: Route) => void;

  // Explore filters
  searchQuery: string;
  selectedCategory: 'Todos' | Category;
  quickFilters: QuickFilterId[];
  sort: SortOption;
  maxPrice: number;
  maxDistance: number;
  selectedMachineId: string | null;
  hoveredMachineId: string | null;
  setSearchQuery: (q: string) => void;
  setSelectedCategory: (c: 'Todos' | Category) => void;
  toggleQuickFilter: (id: QuickFilterId) => void;
  setSort: (s: SortOption) => void;
  setMaxPrice: (n: number) => void;
  setMaxDistance: (n: number) => void;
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
  completeRental: (id: string) => void;
  isRangeAvailable: (machineId: string, start: string, end: string) => boolean;

  // Checkout (multi-step)
  checkout: CheckoutDraft | null;
  startCheckout: (machineId: string, preset?: Partial<CheckoutDraft>) => void;
  updateCheckout: (patch: Partial<CheckoutDraft>) => void;
  clearCheckout: () => void;

  // Addresses & payment methods
  addresses: Address[];
  addAddress: (a: Omit<Address, 'id' | 'isDefault'>) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  cards: SavedCard[];
  addCard: (c: Omit<SavedCard, 'id' | 'isDefault'>) => void;
  removeCard: (id: string) => void;

  // Notifications
  readNotifications: string[];
  markNotificationsRead: () => void;

  // Settings
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;

  // Toasts
  toasts: Toast[];
  pushToast: (t: Omit<Toast, 'id'>) => void;
  dismissToast: (id: string) => void;
}

export const DEFAULT_MAX_PRICE = 4000;
export const DEFAULT_MAX_DISTANCE = 50;

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      route: parseHash(window.location.hash),
      setRoute: (route) => set({ route }),

      searchQuery: '',
      selectedCategory: 'Todos',
      quickFilters: [],
      sort: 'distance',
      maxPrice: DEFAULT_MAX_PRICE,
      maxDistance: DEFAULT_MAX_DISTANCE,
      selectedMachineId: null,
      hoveredMachineId: null,
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setSelectedCategory: (selectedCategory) => set({ selectedCategory, selectedMachineId: null }),
      toggleQuickFilter: (id) =>
        set((s) => ({ quickFilters: s.quickFilters.includes(id) ? s.quickFilters.filter((f) => f !== id) : [...s.quickFilters, id] })),
      setSort: (sort) => set({ sort }),
      setMaxPrice: (maxPrice) => set({ maxPrice }),
      setMaxDistance: (maxDistance) => set({ maxDistance }),
      resetFilters: () =>
        set({ searchQuery: '', selectedCategory: 'Todos', quickFilters: [], sort: 'distance', maxPrice: DEFAULT_MAX_PRICE, maxDistance: DEFAULT_MAX_DISTANCE }),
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
          code: `MJ-${Math.floor(10000 + Math.random() * 89999)}`,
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
      completeRental: (id) => {
        set((s) => ({ rentals: s.rentals.map((r) => (r.id === id ? { ...r, status: 'completed' } : r)) }));
        get().pushToast({ tone: 'success', title: 'Devolução registrada', description: 'Obrigado! Avalie a máquina quando puder.' });
      },
      isRangeAvailable: (machineId, start, end) => {
        const m = getMachine(machineId);
        if (!m) return false;
        if (m.busyDates.some((d) => d >= start && d <= end)) return false;
        return !get().rentals.some(
          (r) => r.machineId === machineId && r.status !== 'cancelled' && r.status !== 'completed' && rangesOverlap(start, end, r.startDate, r.endDate),
        );
      },

      checkout: null,
      startCheckout: (machineId, preset) => {
        const current = get().checkout;
        const base: CheckoutDraft =
          current && current.machineId === machineId
            ? current
            : {
                machineId,
                startDate: '',
                endDate: '',
                delivery: null,
                addressId: get().addresses.find((a) => a.isDefault)?.id ?? get().addresses[0]?.id ?? null,
                withOperator: false,
                paymentMethod: 'pix',
                installments: 1,
                coupon: null,
              };
        set({ checkout: { ...base, ...preset } });
      },
      updateCheckout: (patch) => set((s) => (s.checkout ? { checkout: { ...s.checkout, ...patch } } : {})),
      clearCheckout: () => set({ checkout: null }),

      addresses: defaultAddresses,
      addAddress: (a) => set((s) => ({ addresses: [...s.addresses, { ...a, id: uid('addr'), isDefault: s.addresses.length === 0 }] })),
      removeAddress: (id) => set((s) => ({ addresses: s.addresses.filter((a) => a.id !== id) })),
      setDefaultAddress: (id) => set((s) => ({ addresses: s.addresses.map((a) => ({ ...a, isDefault: a.id === id })) })),
      cards: [{ id: 'card-1', brand: 'visa', last4: '4821', holder: 'FILIPE ANDRADE', expiry: '09/29', isDefault: true }],
      addCard: (c) => {
        set((s) => ({ cards: [...s.cards, { ...c, id: uid('card'), isDefault: s.cards.length === 0 }] }));
        get().pushToast({ tone: 'success', title: 'Cartão salvo', description: `Final ${c.last4} pronto para uso.` });
      },
      removeCard: (id) => set((s) => ({ cards: s.cards.filter((c) => c.id !== id) })),

      readNotifications: mockNotifications.filter((n) => n.read).map((n) => n.id),
      markNotificationsRead: () => set({ readNotifications: mockNotifications.map((n) => n.id) }),

      settings: { pushNotifications: true, emailOffers: false, locationSharing: true, biometricLogin: false },
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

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
      version: 2,
      partialize: (s): Partial<AppState> => ({
        favorites: s.favorites,
        rentals: s.rentals,
        userReviews: s.userReviews,
        addresses: s.addresses,
        cards: s.cards,
        readNotifications: s.readNotifications,
        settings: s.settings,
        checkout: s.checkout,
      }),
      migrate: (persisted: unknown, version) => {
        const p = (persisted ?? {}) as Partial<AppState>;
        if (version < 2) return { favorites: p.favorites ?? [], userReviews: p.userReviews ?? [] } as Partial<AppState>;
        return p as Partial<AppState>;
      },
    },
  ),
);

/** Effective status considering the user's current rentals. */
export const useEffectiveStatus = (machineId: string) =>
  useAppStore((s) => {
    const m = getMachine(machineId);
    if (!m) return 'maintenance' as const;
    if (m.status !== 'available' && m.status !== 'scheduled') return m.status;
    const today = todayISO();
    const busy = s.rentals.some((r) => r.machineId === machineId && r.status !== 'cancelled' && r.startDate <= today && r.endDate >= today);
    return busy ? ('rented' as const) : m.status;
  });

export const useUnreadNotifications = () => useAppStore((s) => mockNotifications.filter((n) => !s.readNotifications.includes(n.id)).length);
