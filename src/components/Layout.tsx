import { Map, CalendarCheck, User, Search, Tractor, MessageSquare } from 'lucide-react';
import { useAppStore, navigate } from '../store/appStore';
import { useUnreadTotal } from '../store/chatStore';
import FloatingChat from './FloatingChat';
import ExplorePage from '../pages/ExplorePage';
import MachinePage from '../pages/MachinePage';
import ProfilePage from '../pages/ProfilePage';
import ReservationsPage from '../pages/ReservationsPage';
import MessagesPage from '../pages/MessagesPage';
import { useEffect } from 'react';

export default function Layout() {
  const route = useAppStore(s => s.route);
  const searchQuery = useAppStore(s => s.searchQuery);
  const setSearchQuery = useAppStore(s => s.setSearchQuery);
  const unread = useUnreadTotal();

  const navItems: Array<{ id: string, label: string, icon: any, badge?: number }> = [
    { id: 'map', label: 'Explorar', icon: Map },
    { id: 'reservations', label: 'Reservas', icon: CalendarCheck },
    { id: 'messages', label: 'Mensagens', icon: MessageSquare, badge: unread },
    { id: 'profile', label: 'Perfil', icon: User },
  ];

  // Listener to sync hash with global route state
  useEffect(() => {
    const handleHashChange = () => {
      const setRoute = useAppStore.getState().setRoute;
      const parseHash = (hash: string) => {
        const parts = hash.replace(/^#\/?/, '').split('/');
        switch (parts[0]) {
          case 'maquina':
            return parts[1] ? { name: 'machine' as const, id: parts[1] } : { name: 'map' as const };
          case 'dashboard':
          case 'reservations':
          case 'favorites':
          case 'messages':
          case 'profile':
            return { name: parts[0] as any };
          case 'map':
            return { name: 'map' as const };
          default:
            return { name: 'map' as const };
        }
      };
      setRoute(parseHash(window.location.hash));
    };

    window.addEventListener('hashchange', handleHashChange);
    // Call once on mount to handle initial load
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50">
      {/* SIDEBAR (Desktop) */}
      <aside className="hidden lg:flex w-20 flex-col items-center border-r border-slate-200 bg-white py-6 z-[600]">
        <button onClick={() => { navigate({ name: 'map' as any }); useAppStore.getState().setShowMachinesList(false); }} className="mb-8 flex flex-col items-center gap-1">
          <Tractor className="size-8 text-brand-600" />
          <span className="text-[10px] font-extrabold text-brand-700">MaqJá</span>
        </button>
        <nav className="flex flex-1 flex-col gap-4">
          {navItems.map(item => {
            const active = route.name === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  navigate({ name: item.id as any });
                  if (item.id === 'map') useAppStore.getState().setShowMachinesList(true);
                }}
                className={`group relative flex w-14 flex-col items-center justify-center gap-1 rounded-2xl py-3 transition-colors ${
                  active ? 'bg-brand-50 text-brand-700' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="relative">
                  <Icon className="size-5" />
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -right-2 -top-2 flex size-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-white">
                      {item.badge}
                    </span>
                  ) : null}
                </div>
                <span className="text-[9px] font-medium">{item.label}</span>
              </button>
            )
          })}
        </nav>
      </aside>

      {/* BOTTOM NAV (Mobile) */}
      <nav className="fixed inset-x-0 bottom-0 z-[500] flex h-16 items-center justify-around border-t border-slate-200 bg-white/80 pb-safe backdrop-blur-md lg:hidden">
         {navItems.map(item => {
            const active = route.name === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => navigate({ name: item.id as any })}
                className={`group relative flex flex-col items-center justify-center gap-1 p-2 ${
                  active ? 'text-brand-700' : 'text-slate-500'
                }`}
              >
                <div className="relative">
                  <Icon className="size-5" />
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -right-2 -top-1 flex size-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-white">
                      {item.badge}
                    </span>
                  ) : null}
                </div>
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            )
          })}
      </nav>

      {/* MAIN CONTENT AREA */}
      <div className="flex flex-1 flex-col relative min-w-0">
        {/* TOPBAR */}
        <header className="flex h-16 shrink-0 items-center border-b border-slate-200 bg-white px-4 lg:px-8">
          <div className="relative flex-1 max-w-xl mx-auto">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
             <input
               type="text"
               placeholder="Buscar máquinas ou localidades..."
               value={searchQuery}
               onChange={e => setSearchQuery(e.target.value)}
               className="h-10 w-full rounded-full border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition-all focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/20"
             />
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 overflow-hidden relative">
           {(route.name === 'explore' || route.name === 'map') && <ExplorePage />}
           {route.name === 'machine' && <MachinePage />}
           {route.name === 'profile' && <ProfilePage />}
           {route.name === 'reservations' && <ReservationsPage />}
           {route.name === 'messages' && <MessagesPage />}
           {(route.name === 'dashboard' || route.name === 'favorites') && (
             <div className="flex h-full items-center justify-center bg-slate-50">
               <p className="text-slate-400 font-medium">Página em construção</p>
             </div>
           )}
        </main>
      </div>

      {route.name !== 'messages' && <FloatingChat />}
    </div>
  )
}
