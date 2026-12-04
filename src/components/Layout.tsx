import { lazy, Suspense, useEffect } from 'react';
import { CalendarCheck, Home, MessageSquare, ScanLine, Search, User } from 'lucide-react';
import type { ComponentType } from 'react';
import type { LucideProps } from 'lucide-react';
import { navigate, parseHash, useAppStore } from '../store/appStore';
import type { Route } from '../store/appStore';
import { useUnreadTotal } from '../store/chatStore';
import { useIsDesktop } from '../lib/hooks';
import { cn } from '../lib/format';
import FloatingChat from './FloatingChat';
import { LogoMark, Toaster } from './ui';
import HomePage from '../pages/HomePage';
import SearchPage from '../pages/SearchPage';
import MachinePage from '../pages/MachinePage';
import CheckoutPage from '../pages/CheckoutPage';
import ConfirmedPage from '../pages/ConfirmedPage';
import ReservationsPage from '../pages/ReservationsPage';
import ReservationDetailPage from '../pages/ReservationDetailPage';
import FavoritesPage from '../pages/FavoritesPage';
import MessagesPage from '../pages/MessagesPage';
import QrScannerPage from '../pages/QrScannerPage';
import ProfilePage from '../pages/ProfilePage';
import ProfileSectionPage from '../pages/ProfileSectionPage';

const OwnerPanel = lazy(() => import('./OwnerPanel'));

interface NavItem {
  id: Route['name'];
  label: string;
  icon: ComponentType<LucideProps>;
  badge?: number;
}

/** Rotas em que a nav inferior aparece (as demais têm barra de ação própria). */
const NAV_ROUTES: Route['name'][] = ['map', 'search', 'reservations', 'profile'];

export default function Layout() {
  const route = useAppStore((s) => s.route);
  const unread = useUnreadTotal();
  const isDesktop = useIsDesktop();

  useEffect(() => {
    const sync = () => useAppStore.getState().setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', sync);
    sync();
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  // Scroll to top on route change (each page owns its scroll container)
  useEffect(() => {
    document.querySelector('.page-scroll')?.scrollTo({ top: 0 });
  }, [route]);

  if (route.name === 'owner') return (
    <Suspense fallback={<p role="status" className="p-6">Carregando painel…</p>}>
      <OwnerPanel tab={route.tab} />
    </Suspense>
  );

  const navItems: NavItem[] = [
    { id: 'map', label: 'Início', icon: Home },
    { id: 'search', label: 'Buscar', icon: Search },
    { id: 'reservations', label: 'Reservas', icon: CalendarCheck },
    { id: 'profile', label: 'Perfil', icon: User },
  ];
  const desktopItems: NavItem[] = [...navItems.slice(0, 3), { id: 'messages', label: 'Mensagens', icon: MessageSquare, badge: unread }, navItems[3]];

  const showBottomNav = NAV_ROUTES.includes(route.name);
  const isActive = (id: Route['name']) => route.name === id || (id === 'profile' && route.name === 'profile-section');

  const page = (() => {
    switch (route.name) {
      case 'map':
        return <HomePage />;
      case 'search':
        return <SearchPage />;
      case 'machine':
        return <MachinePage id={route.id} />;
      case 'checkout':
        return <CheckoutPage id={route.id} step={route.step} />;
      case 'confirmed':
        return <ConfirmedPage rentalId={route.rentalId} />;
      case 'reservations':
        return <ReservationsPage />;
      case 'reservation':
        return <ReservationDetailPage id={route.id} />;
      case 'favorites':
        return <FavoritesPage />;
      case 'messages':
        return <MessagesPage />;
      case 'qr':
        return <QrScannerPage />;
      case 'profile':
        return <ProfilePage />;
      case 'profile-section':
        return <ProfileSectionPage section={route.section} />;
    }
  })();

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-n-50">
      {/* SIDEBAR (desktop) */}
      <aside className="z-[600] hidden w-[88px] shrink-0 flex-col items-center border-r border-n-200 bg-white py-5 lg:flex">
        <button type="button" onClick={() => navigate({ name: 'map' })} className="mb-6" aria-label="Início">
          <LogoMark className="size-11" />
        </button>
        <nav className="flex flex-1 flex-col gap-2">
          {desktopItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate({ name: item.id } as Route)}
                className={cn(
                  'relative flex w-16 flex-col items-center justify-center gap-1 rounded-2xl py-2.5 text-[10px] font-semibold transition-colors',
                  active ? 'bg-green-50 text-green-700' : 'text-n-600 hover:bg-n-50 hover:text-n-900',
                )}
              >
                <Icon className="size-5" />
                {item.label}
                {item.badge ? <span className="absolute right-3 top-1.5 grid size-4 place-items-center rounded-full bg-orange-500 text-[9px] font-bold text-white ring-2 ring-white">{item.badge}</span> : null}
              </button>
            );
          })}
        </nav>
        <button type="button" onClick={() => navigate({ name: 'qr' })} className="fab size-12" aria-label="Ler QR Code" title="Ler QR Code">
          <ScanLine className="size-5" />
        </button>
      </aside>

      {/* PAGE */}
      <main className="relative min-w-0 flex-1 overflow-hidden">{page}</main>

      {/* BOTTOM NAV (mobile) */}
      {showBottomNav && (
        <nav className="bottom-nav" aria-label="Navegação principal">
          {navItems.slice(0, 2).map((item) => (
            <NavButton key={item.id} item={item} active={isActive(item.id)} />
          ))}
          <div className="relative flex h-[68px] flex-col items-center justify-end pb-2 text-[11px] font-medium text-n-600">
            <button type="button" onClick={() => navigate({ name: 'qr' })} className="bottom-nav-fab" aria-label="Ler QR Code">
              <ScanLine className="size-6" />
            </button>
            <span>QR Code</span>
          </div>
          {navItems.slice(2).map((item) => (
            <NavButton key={item.id} item={item} active={isActive(item.id)} />
          ))}
        </nav>
      )}

      {isDesktop && route.name !== 'messages' && <FloatingChat />}
      <Toaster />
    </div>
  );
}

function NavButton({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <button type="button" onClick={() => navigate({ name: item.id } as Route)} className={cn('bottom-nav-item', active && 'is-active')} aria-current={active ? 'page' : undefined}>
      <Icon className="size-[22px]" strokeWidth={active ? 2.2 : 1.8} />
      <span>{item.label}</span>
      {item.badge ? <span className="absolute right-[22%] top-3 size-2 rounded-full bg-orange-500 ring-2 ring-white" /> : null}
    </button>
  );
}
