import { useState } from 'react';
import { Map, QrCode, CalendarCheck, User, Tractor, Search, SlidersHorizontal } from 'lucide-react';
import MapPage from '../pages/MapPage';
import ReservationsPage from '../pages/ReservationsPage';
import ProfilePage from '../pages/ProfilePage';
import MachinePage from '../pages/MachinePage';
import FloatingChat from './FloatingChat';
import { useMachineStore } from '../store/machineStore';

type ViewState = 'map' | 'reservations' | 'profile';

export default function MainAppLayout() {
  const [activeView, setActiveView] = useState<ViewState>('map');
  const { searchQuery, setSearchQuery, detailMachineId } = useMachineStore();
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const navItems = [
    { id: 'map', label: 'Mapa', icon: Map },
    { id: 'qrcode', label: 'QR Code', icon: QrCode },
    { id: 'reservations', label: 'Reservas', icon: CalendarCheck },
    { id: 'profile', label: 'Perfil', icon: User },
  ] as const;

  const handleNavClick = (id: string) => {
    if (id === 'qrcode') {
      // Implement QR code logic if needed or just ignore for now as per instructions
      return;
    }
    setActiveView(id as ViewState);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-50">
      {/* SIDEBAR - Fixa, largura definida, não encolhe */}
      <aside className="w-20 flex-shrink-0 h-full bg-white border-r border-gray-200 z-50 flex flex-col items-center py-6 gap-6">
        <div 
          className="cursor-pointer flex flex-col items-center gap-1"
          onClick={() => setActiveView('map')}
          title="MaqJá"
        >
          <Tractor size={32} className="text-[#2d8c3c]" />
          <span className="font-extrabold text-[#2d8c3c] text-xs">MaqJá</span>
        </div>

        <div className="flex-1 flex flex-col items-center gap-4 w-full px-2">
          {navItems.map((item) => {
            const isActive = item.id === activeView;
            const Icon = item.icon;

            if (item.id === 'qrcode') {
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className="group relative flex flex-col items-center justify-center gap-1 py-3 w-full transition-all hover:bg-gray-50 rounded-xl my-2"
                  title={item.label}
                >
                  <div className="w-10 h-10 rounded-full flex items-center justify-center shadow-md bg-gradient-to-br from-[#2d8c3c] to-[#34a145] group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[10px] font-medium text-[#2d8c3c]">{item.label}</span>
                </button>
              );
            }

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                title={item.label}
                className={`group relative flex flex-col items-center justify-center gap-1 py-3 w-full rounded-xl transition-all ${
                  isActive ? 'bg-[#e8f5e9] text-[#2d8c3c]' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Icon className={`w-5 h-5 transition-colors`} />
                <span className={`text-[10px] font-medium transition-colors`}>{item.label}</span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* ÁREA PRINCIPAL - Ocupa o resto da tela */}
      <div className="flex-1 flex flex-col h-full relative">
        {/* TOPBAR - Fixo no topo da área principal */}
        <header className="h-16 flex-shrink-0 bg-white border-b border-gray-200 z-40 px-6 flex items-center relative shadow-sm">
          {/* Barra de pesquisa aqui */}
          <div className="relative w-full max-w-md ml-auto mr-auto z-50">
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none z-10">
              <Search className="w-5 h-5 text-gray-400" />
            </div>
            <input
              id="global-search"
              type="text"
              placeholder="O que você precisa hoje em Petrolina?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              style={{ paddingLeft: '2.75rem' }}
              className={`w-full h-11 pr-10 text-sm font-medium rounded-xl border bg-gray-50/90 backdrop-blur-sm outline-none transition-all duration-200 placeholder:text-gray-400 ${
                isSearchFocused ? 'border-[#2d8c3c] ring-2 ring-[#2d8c3c]/15 bg-white' : 'border-gray-200'
              }`}
            />
            <button className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-[#2d8c3c] transition-colors z-10">
              <SlidersHorizontal className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* CONTEÚDO DINÂMICO (Mapa, Reservas, Perfil) */}
        <main className="flex-1 relative overflow-hidden bg-gray-50">
          {detailMachineId ? (
            <MachinePage />
          ) : (
            <>
              {activeView === 'map' && <MapPage />}
              {activeView === 'reservations' && <ReservationsPage />}
              {activeView === 'profile' && <ProfilePage />}
            </>
          )}
        </main>
        <FloatingChat />
      </div>
    </div>
  );
}
