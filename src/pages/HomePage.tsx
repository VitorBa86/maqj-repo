import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Bell, ChevronRight, SearchX } from 'lucide-react';
import type { Machine } from '../data/mockData';
import { navigate, useAppStore, useUnreadNotifications } from '../store/appStore';
import { getMachine } from '../data/mockData';
import { useAuthStore } from '../store/authStore';
import { useFilteredMachines, useIsDesktop, useStatusOf } from '../lib/hooks';
import { cn, formatKm } from '../lib/format';
import MachineCard from '../components/MachineCard';
import MachineSheet from '../components/MachineSheet';
import MapView from '../components/MapView';
import NotificationsSheet from '../components/NotificationsSheet';
import PromoBanner from '../components/PromoBanner';
import { CategoryChips, FilterSheet, SearchBar } from '../components/Filters';
import { EmptyState, Logo, UserAvatar } from '../components/ui';

/** Altura da nav inferior (68) + respiro, usada para posicionar overlays do mapa. */
const NAV_H = 68;

export default function HomePage() {
  const machines = useFilteredMachines();
  const statusOf = useStatusOf();
  const isDesktop = useIsDesktop();
  const user = useAuthStore((s) => s.user);
  const unread = useUnreadNotifications();

  const searchQuery = useAppStore((s) => s.searchQuery);
  const setSearchQuery = useAppStore((s) => s.setSearchQuery);
  const category = useAppStore((s) => s.selectedCategory);
  const quick = useAppStore((s) => s.quickFilters);
  const maxPrice = useAppStore((s) => s.maxPrice);
  const maxDistance = useAppStore((s) => s.maxDistance);
  const selectedId = useAppStore((s) => s.selectedMachineId);
  const setSelectedId = useAppStore((s) => s.setSelectedMachineId);
  const hoveredId = useAppStore((s) => s.hoveredMachineId);
  const resetFilters = useAppStore((s) => s.resetFilters);

  const [showFilters, setShowFilters] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);

  const selected = useMemo(() => machines.find((m) => m.id === selectedId), [machines, selectedId]);
  const fitKey = `${category}|${searchQuery}|${quick.join(',')}|${maxPrice}|${maxDistance}|${machines.length}`;

  // Mantém o card selecionado visível no carrossel
  useEffect(() => {
    if (!selectedId) return;
    carouselRef.current?.querySelector<HTMLElement>(`[data-machine-id="${selectedId}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [selectedId]);

  useEffect(() => {
    if (selectedId && !selected) setSelectedId(null);
  }, [selectedId, selected, setSelectedId]);

  // Limpa a seleção ao sair da tela
  useEffect(() => () => setSelectedId(null), [setSelectedId]);

  const handleSelect = (m: Machine) => setSelectedId(m.id === selectedId ? null : m.id);

  /** "Ver no mapa": abre a rota no app de mapas do celular. */
  const openRoute = (id: string) => {
    const m = getMachine(id);
    if (!m) return;
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${m.location.lat},${m.location.lng}`, '_blank', 'noopener');
    useAppStore.getState().pushToast({ tone: 'info', title: 'Abrindo rota', description: `${m.name} · ${formatKm(m.location.distanceKm)}` });
  };

  const header = (
    <div className="pointer-events-auto bg-white/95 px-4 pb-3 backdrop-blur-md" style={{ paddingTop: 'max(env(safe-area-inset-top), 10px)' }}>
      <div className="flex h-12 items-center justify-between">
        <Logo className="h-9 w-auto" />
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setShowNotifications(true)} className="icon-btn relative" aria-label="Notificações">
            <Bell className="size-[22px]" />
            {unread > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-orange-500 ring-2 ring-white" />}
          </button>
          <button type="button" onClick={() => navigate({ name: 'profile' })} aria-label="Perfil">
            <UserAvatar name={user?.name ?? 'Você'} size="size-9" className="from-[#5b3f8f] to-[#3c2a66]" />
          </button>
        </div>
      </div>
    </div>
  );

  const mapEl = (
    <MapView
      machines={machines}
      statusOf={statusOf}
      selectedId={selectedId}
      hoveredId={hoveredId}
      onSelect={handleSelect}
      fitKey={fitKey}
      compact={!isDesktop}
      padding={isDesktop ? [40, 40, 40, 40] : [230, 24, NAV_H + 150, 24]}
    />
  );

  /* ═══════════════ Desktop: vitrine + mapa lateral ═══════════════ */
  if (isDesktop) {
    return (
      <div className="flex h-full">
        <section className="page-scroll scroll-thin min-w-0 flex-1">
          <div className="mx-auto w-full max-w-[1100px] px-8 py-6">
            <div className="flex items-center justify-between gap-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-n-900">Máquinas perto de você</h1>
                <p className="mt-1 text-sm text-n-600">
                  <b className="text-n-900">{machines.length}</b> {machines.length === 1 ? 'resultado' : 'resultados'} em Petrolina e região
                </p>
              </div>
              <button type="button" onClick={() => setShowNotifications(true)} className="icon-btn relative border border-n-200 bg-white" aria-label="Notificações">
                <Bell className="size-5" />
                {unread > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-orange-500 ring-2 ring-white" />}
              </button>
            </div>
            <div className="mt-5 max-w-xl">
              <SearchBar value={searchQuery} onChange={setSearchQuery} onFilters={() => setShowFilters(true)} />
            </div>
            <CategoryChips className="-mx-8 mt-3 px-8" />
            <div className="mt-4">
              <PromoBanner />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-5 2xl:grid-cols-3">
              {machines.length === 0 ? (
                <EmptyState className="col-span-full" icon={<SearchX className="size-7" />} title="Nenhuma máquina encontrada" description="Ajuste a busca, a categoria ou os filtros." action={<button type="button" onClick={resetFilters} className="btn btn-secondary">Limpar filtros</button>} />
              ) : (
                machines.map((m) => <MachineCard key={m.id} machine={m} variant="grid" isSelected={m.id === selectedId} />)
              )}
            </div>
          </div>
        </section>
        <aside className="relative w-[42%] min-w-[380px] max-w-[620px] shrink-0 border-l border-n-200">
          <div className="absolute inset-0">{mapEl}</div>
          <AnimatePresence>{selected && <MachineSheet key={selected.id} machine={selected} status={statusOf(selected)} onClose={() => setSelectedId(null)} onRoute={() => openRoute(selected.id)} />}</AnimatePresence>
        </aside>
        <FilterSheet open={showFilters} onClose={() => setShowFilters(false)} resultCount={machines.length} />
        <NotificationsSheet open={showNotifications} onClose={() => setShowNotifications(false)} />
      </div>
    );
  }

  /* ═══════════════ Mobile (Figma 6:521 / 27:6580) ═══════════════ */
  return (
    <div className="relative h-full overflow-hidden">
      <div className="absolute inset-0 z-0">{mapEl}</div>

      {/* Overlay superior: header + busca + categorias */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[600]">
        {header}
        <div className="pointer-events-auto px-4 pt-3">
          <SearchBar value={searchQuery} onChange={setSearchQuery} onFilters={() => setShowFilters(true)} readOnly onClick={() => navigate({ name: 'search' })} />
        </div>
        <div className="pointer-events-auto mt-2.5">
          <CategoryChips />
        </div>
      </div>

      {/* Overlay inferior: contagem + carrossel */}
      <AnimatePresence>
        {!selected && (
          <div className="pointer-events-none absolute inset-x-0 z-[600]" style={{ bottom: `calc(${NAV_H}px + env(safe-area-inset-bottom))` }}>
            <div className="pointer-events-auto flex items-center justify-between px-4 pb-2">
              <p className="rounded-full bg-white/90 px-3 py-1 text-[14px] text-n-800 shadow-[var(--shadow-ds-2)] backdrop-blur">
                <b className="text-green-700">{machines.length}</b> {machines.length === 1 ? 'máquina perto de você' : 'máquinas perto de você'}
              </p>
              <button type="button" onClick={() => navigate({ name: 'search' })} className="flex items-center gap-0.5 rounded-full bg-white/90 px-3 py-1 text-[13.5px] font-semibold text-n-800 shadow-[var(--shadow-ds-2)] backdrop-blur">
                Ver lista
                <ChevronRight className="size-4" />
              </button>
            </div>
            {machines.length > 0 ? (
              <div ref={carouselRef} className="pointer-events-auto flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 pt-1 scrollbar-hide">
                {machines.map((m) => (
                  <div key={m.id} className="snap-center">
                    <MachineCard machine={m} variant="mini" onSelect={handleSelect} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="pointer-events-auto mx-4 mb-3 rounded-2xl bg-white p-4 text-center shadow-[var(--shadow-ds-3)]">
                <p className="text-sm font-semibold text-n-900">Nenhuma máquina com esses filtros</p>
                <button type="button" onClick={resetFilters} className="btn btn-ghost btn-sm mt-1">
                  Limpar filtros
                </button>
              </div>
            )}
          </div>
        )}
      </AnimatePresence>

      {/* Sheet de preview do pin */}
      <AnimatePresence>
        {selected && (
          <>
            <div className={cn('absolute inset-0 z-[640] bg-green-700/35')} onClick={() => setSelectedId(null)} />
            <MachineSheet key={selected.id} machine={selected} status={statusOf(selected)} onClose={() => setSelectedId(null)} onRoute={() => openRoute(selected.id)} />
          </>
        )}
      </AnimatePresence>

      <FilterSheet open={showFilters} onClose={() => setShowFilters(false)} resultCount={machines.length} />
      <NotificationsSheet open={showNotifications} onClose={() => setShowNotifications(false)} />
    </div>
  );
}
