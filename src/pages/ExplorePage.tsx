import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, LayoutGrid, List, Map as MapIcon, MapPin, MessageCircle, SearchX, SlidersHorizontal, Star, X } from 'lucide-react';
import type { Machine, MachineStatus } from '../data/mockData';
import { categories, getOwner } from '../data/mockData';
import { navigate, useAppStore } from '../store/appStore';
import type { SortOption } from '../store/appStore';
import { useChatStore } from '../store/chatStore';
import { useFilteredMachines, useMachineRating, useMediaQuery } from '../lib/hooks';
import { cn, formatBRL, todayISO } from '../lib/format';
import MachineCard from '../components/MachineCard';
import MapView from '../components/MapView';
import PromoBanner from '../components/PromoBanner';
import { categoryIcon, EmptyState, FavoriteButton, MachineImage, StatusBadge } from '../components/ui';

const sortLabels: Record<SortOption, string> = {
  relevance: 'Relevância',
  'price-asc': 'Menor preço',
  'price-desc': 'Maior preço',
  rating: 'Melhor avaliadas',
  distance: 'Mais próximas',
};

function useStatusOf() {
  const rentals = useAppStore((s) => s.rentals);
  return useCallback(
    (m: Machine): MachineStatus => {
      if (m.status !== 'available') return m.status;
      const t = todayISO();
      return rentals.some((r) => r.machineId === m.id && r.status !== 'cancelled' && r.startDate <= t && r.endDate >= t) ? 'rented' : 'available';
    },
    [rentals],
  );
}

/* ───────────────────────────── Filters ───────────────────────────── */

function CategoryChips({ className }: { className?: string }) {
  const selected = useAppStore((s) => s.selectedCategory);
  const setSelected = useAppStore((s) => s.setSelectedCategory);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.pageX - (scrollRef.current?.offsetLeft || 0));
    setScrollLeft(scrollRef.current?.scrollLeft || 0);
  };

  const handleMouseUp = () => setIsDragging(false);
  const handleMouseLeave = () => setIsDragging(false);
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  const scrollLeftBtn = () => {
    if (scrollRef.current) scrollRef.current.scrollBy({ left: -200, behavior: 'smooth' });
  };
  const scrollRightBtn = () => {
    if (scrollRef.current) scrollRef.current.scrollBy({ left: 200, behavior: 'smooth' });
  };

  return (
    <div className={cn('relative group flex items-center', className)}>
      <button onClick={scrollLeftBtn} className="hidden lg:flex absolute left-0 z-10 w-8 h-8 items-center justify-center bg-white/80 backdrop-blur shadow-sm border border-n-100 rounded-full text-n-400 hover:text-green-600 -ml-4 transition-opacity opacity-0 group-hover:opacity-100">
        &lt;
      </button>
      <div
        ref={scrollRef}
        onMouseDown={handleMouseDown}
        onMouseLeave={handleMouseLeave}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        className="flex gap-2 overflow-x-auto scrollbar-none pb-2 pt-2 px-1 select-none cursor-grab active:cursor-grabbing w-full"
      >
        {categories.map((cat) => {
          const Icon = categoryIcon[cat];
          const active = selected === cat;
          return (
            <button key={cat} type="button" onClick={() => setSelected(cat)} className={cn('chip shrink-0 pointer-events-auto', active && 'chip-active')}>
              <Icon className="size-4" />
              {cat}
            </button>
          );
        })}
      </div>
      <button onClick={scrollRightBtn} className="hidden lg:flex absolute right-0 z-10 w-8 h-8 items-center justify-center bg-white/80 backdrop-blur shadow-sm border border-n-100 rounded-full text-n-400 hover:text-green-600 -mr-4 transition-opacity opacity-0 group-hover:opacity-100">
        &gt;
      </button>
    </div>
  );
}

function FilterPanel() {
  const maxPrice = useAppStore((s) => s.maxPrice);
  const setMaxPrice = useAppStore((s) => s.setMaxPrice);
  const onlyAvailable = useAppStore((s) => s.quickFilters.includes('available'));
  const setOnlyAvailable = useAppStore((s) => (_value: boolean) => s.toggleQuickFilter('available'));
  const sort = useAppStore((s) => s.sort);
  const setSort = useAppStore((s) => s.setSort);
  const reset = useAppStore((s) => s.resetFilters);

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="sort-select" className="label">
          Ordenar por
        </label>
        <select id="sort-select" value={sort} onChange={(e) => setSort(e.target.value as SortOption)} className="input cursor-pointer">
          {Object.entries(sortLabels).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>
      <div>
        <div className="mb-3 flex items-center justify-between">
          <label htmlFor="price-range" className="label mb-0">
            Diária máxima
          </label>
          <span className="text-sm font-bold text-n-900">{formatBRL(maxPrice)}</span>
        </div>
        <input
          id="price-range"
          type="range"
          min={200}
          max={4000}
          step={50}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full cursor-pointer accent-green-600"
        />
        <div className="mt-1 flex justify-between text-xs text-n-400">
          <span>R$ 200</span>
          <span>R$ 4.000</span>
        </div>
      </div>
      <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-n-200 p-4 transition-colors hover:bg-n-50">
        <div>
          <p className="text-sm font-semibold text-n-900">Somente disponíveis</p>
          <p className="mt-0.5 text-xs text-n-500">Oculta máquinas alugadas ou em manutenção</p>
        </div>
        <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} className="peer sr-only" />
        <span className="relative h-6 w-11 shrink-0 rounded-full bg-n-200 transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-green-500 peer-checked:after:translate-x-5" />
      </label>
      <button type="button" onClick={reset} className="btn btn-ghost w-full">
        Limpar filtros
      </button>
    </div>
  );
}

/* ──────────────────────── Selected preview card ──────────────────────── */

function PreviewCard({ machine, status, onClose }: { machine: Machine; status: MachineStatus; onClose: () => void }) {
  const owner = getOwner(machine.ownerId);
  const { rating, count } = useMachineRating(machine);
  const openChat = useChatStore((s) => s.openChat);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 24, scale: 0.97 }}
      transition={{ type: 'spring', damping: 26, stiffness: 320 }}
      className="glass pointer-events-auto absolute bottom-4 left-1/2 z-[600] flex w-[min(600px,calc(100%-2rem))] -translate-x-1/2 flex-col overflow-hidden rounded-3xl sm:bottom-6 sm:flex-row"
    >
      <div className="relative sm:w-56 sm:shrink-0">
        <MachineImage src={machine.images[0].src} alt={machine.name} category={machine.category} className="aspect-[16/9] sm:aspect-auto sm:h-full" />
        <StatusBadge status={status} className="absolute left-3 top-3 bg-white/95 shadow-sm" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-n-500">
              {machine.category} · {machine.year} · {machine.power}
            </p>
            <h3 className="mt-1 truncate text-lg font-bold">{machine.name}</h3>
          </div>
          <div className="-mr-2 -mt-2 flex shrink-0 items-center gap-1">
            <FavoriteButton machineId={machine.id} variant="plain" className="size-9 border-0 [&_svg]:size-[18px]" />
            <button type="button" onClick={onClose} className="icon-btn size-9" aria-label="Fechar">
              <X className="size-[18px]" />
            </button>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-n-500">
          <span className="flex items-center gap-1">
            <Star className="size-4 fill-orange-500 text-orange-500" />
            <b className="text-n-800">{rating.toFixed(1)}</b> ({count})
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="size-4" />
            {machine.location.distanceKm.toLocaleString('pt-BR')} km
          </span>
          <span className="truncate">{owner.company}</span>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <p className="price">
            {formatBRL(machine.dailyRate)} <span className="font-sans text-sm font-medium tracking-normal text-n-500">/dia</span>
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={() => openChat(machine.id)} className="btn btn-secondary" aria-label={`Conversar com ${owner.name}`}>
              <MessageCircle className="size-4" />
              <span className="hidden sm:inline">Chat</span>
            </button>
            <button type="button" onClick={() => navigate({ name: 'machine', id: machine.id })} className="btn btn-primary">
              Ver detalhes
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ──────────────────── Grade / Mapa segmented switch ──────────────────── */

function ViewSwitch({ view, onChange }: { view: 'grid' | 'map'; onChange: (v: 'grid' | 'map') => void }) {
  return (
    <div className="segmented" role="tablist" aria-label="Modo de exibição">
      <button type="button" role="tab" aria-selected={view === 'grid'} onClick={() => onChange('grid')} className={cn('segmented-item', view === 'grid' && 'is-active')}>
        <LayoutGrid className="size-4" />
        Grade
      </button>
      <button type="button" role="tab" aria-selected={view === 'map'} onClick={() => onChange('map')} className={cn('segmented-item', view === 'map' && 'is-active')}>
        <MapIcon className="size-4" />
        Mapa
      </button>
    </div>
  );
}

/* ─────────────────────────────── Page ─────────────────────────────── */

export default function ExplorePage() {
  const machines = useFilteredMachines();
  const statusOf = useStatusOf();
  const selectedId = useAppStore((s) => s.selectedMachineId);
  const setSelectedId = useAppStore((s) => s.setSelectedMachineId);
  const hoveredId = useAppStore((s) => s.hoveredMachineId);
  const category = useAppStore((s) => s.selectedCategory);
  const searchQuery = useAppStore((s) => s.searchQuery);
  const onlyAvailable = useAppStore((s) => s.quickFilters.includes('available'));
  const maxPrice = useAppStore((s) => s.maxPrice);
  const sort = useAppStore((s) => s.sort);
  const resetFilters = useAppStore((s) => s.resetFilters);

  const [showFilters, setShowFilters] = useState(false);
  // DS · 06 Grid e breakpoints — no desktop o mapa deixa de ser o padrão: a
  // grade de cards (estilo e-commerce) é a visão inicial; o mapa vira uma
  // visualização alternativa, um clique de distância no switch "Grade/Mapa".
  const [desktopView, setDesktopView] = useState<'grid' | 'map'>('grid');
  const [mobileMode, setMobileMode] = useState<'map' | 'list'>('list');
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  // O MapView (Leaflet) só deve existir no DOM quando de fato vai ser
  // exibido: montá-lo escondido via CSS faz o Leaflet medir um container
  // 0×0 e lançar "Invalid LatLng (NaN, NaN)".
  const showMapSection = !isDesktop || desktopView === 'map';
  const listRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  const selected = useMemo(() => machines.find((m) => m.id === selectedId), [machines, selectedId]);
  const fitKey = `${category}|${searchQuery}|${onlyAvailable}|${maxPrice}`;
  const activeFilterCount = (onlyAvailable ? 1 : 0) + (maxPrice < 4000 ? 1 : 0);

  // Keep the selected card visible in lists
  useEffect(() => {
    if (!selectedId) return;
    for (const root of [listRef.current, carouselRef.current]) {
      const el = root?.querySelector<HTMLElement>(`[data-machine-id="${selectedId}"]`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [selectedId]);

  // Clear selection if it got filtered out
  useEffect(() => {
    if (selectedId && !selected) setSelectedId(null);
  }, [selectedId, selected, setSelectedId]);

  const handleSelect = (m: Machine) => setSelectedId(m.id === selectedId ? null : m.id);

  const empty = (
    <EmptyState
      icon={<SearchX className="size-7" />}
      title="Nenhuma máquina encontrada"
      description="Tente ajustar a busca, a categoria ou os filtros para ver mais resultados."
      action={
        <button type="button" onClick={resetFilters} className="btn btn-secondary">
          Limpar filtros
        </button>
      }
    />
  );

  const showMachinesList = useAppStore((s) => s.route.name === 'map');

  const filterButton = (
    <button
      type="button"
      onClick={() => setShowFilters((v) => !v)}
      className={cn('btn btn-neutral relative shrink-0 px-3.5', showFilters && 'border-green-300 bg-green-50 text-green-700')}
      aria-expanded={showFilters}
    >
      <SlidersHorizontal className="size-4" />
      <span className="hidden sm:inline">Filtros</span>
      {activeFilterCount > 0 && (
        <span className="grid size-5 place-items-center rounded-full bg-green-600 text-[11px] font-bold text-white">{activeFilterCount}</span>
      )}
    </button>
  );

  return (
    <div className="flex h-full">
      {/* ═════════════ Desktop · Grade (e-commerce, mapa não é o foco) ═════════════ */}
      {desktopView === 'grid' && (
        <section className="scroll-thin hidden w-full flex-col overflow-y-auto lg:flex">
          <div className="mx-auto w-full max-w-[1360px] px-8 py-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-n-900">Máquinas perto de você</h1>
                <p className="mt-1 text-sm text-n-600">
                  <b className="text-n-900">{machines.length}</b> {machines.length === 1 ? 'resultado' : 'resultados'} · ordenado por {sortLabels[sort].toLowerCase()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <ViewSwitch view={desktopView} onChange={setDesktopView} />
                {filterButton}
              </div>
            </div>

            <CategoryChips className="-mx-8 mt-4 px-8" />

            <AnimatePresence initial={false}>
              {showFilters && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="card mt-2 p-5">
                    <FilterPanel />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <PromoBanner />

            <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_30%]">
              {machines.length === 0 ? (
                empty
              ) : (
                <div className="grid min-w-0 grid-cols-2 gap-5 2xl:grid-cols-3">
                  {machines.map((m) => (
                    <MachineCard key={m.id} machine={m} />
                  ))}
                </div>
              )}
              {isDesktop && <aside className="sticky top-5 overflow-hidden rounded-2xl border border-n-200 bg-white">
                <div className="p-4"><h2 className="font-bold">Explore a região</h2><p className="text-xs text-n-600">Selecione uma máquina no mapa</p></div>
                <div className="h-[480px]"><MapView machines={machines} statusOf={statusOf} selectedId={selectedId} hoveredId={hoveredId} onSelect={handleSelect} fitKey={fitKey} /></div>
                {selected && <div className="p-3"><MachineCard machine={selected} variant="row" /></div>}
              </aside>}
            </div>
          </div>
        </section>
      )}

      {/* ═════════════ Desktop · Mapa  +  Mobile (sempre com o mapa de base) ═════════════ */}
      {showMapSection && (
      <div className="flex w-full">
        <AnimatePresence initial={false}>
          {showMachinesList && (
            <motion.section
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 440, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
              className="hidden shrink-0 flex-col border-r border-n-200 bg-white lg:flex xl:w-[500px]"
            >
              <div className="space-y-4 border-b border-n-100 px-6 pb-4 pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h1 className="text-xl font-extrabold">Máquinas perto de você</h1>
                    <p className="mt-1 text-sm text-n-600">
                      <b className="text-n-800">{machines.length}</b> {machines.length === 1 ? 'resultado' : 'resultados'} em Petrolina e região
                    </p>
                  </div>
                  <ViewSwitch view={desktopView} onChange={setDesktopView} />
                </div>
                <div className="flex items-center gap-2">{filterButton}</div>
                <CategoryChips className="-mx-6 px-6" />
                <AnimatePresence initial={false}>
                  {showFilters && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="pb-2 pt-2">
                        <FilterPanel />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div ref={listRef} className="scroll-thin flex-1 space-y-3 overflow-y-auto max-h-[calc(100vh-80px)] pr-2 px-6 py-5">
                {machines.length === 0
                  ? empty
                  : machines.map((m) => <MachineCard key={m.id} machine={m} variant="row" isSelected={m.id === selectedId} onSelect={handleSelect} />)}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* ───────── Map ───────── */}
        <section className="relative isolate min-w-0 flex-1">
          <div className="absolute inset-0 z-0">
            {(isDesktop || mobileMode === 'map') && (
              <MapView machines={machines} statusOf={statusOf} selectedId={selectedId} hoveredId={hoveredId} onSelect={handleSelect} fitKey={fitKey} />
            )}
          </div>

          {/* Mobile top overlay: categories + filters */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-[600] lg:hidden">
            <div className="pointer-events-auto flex items-center gap-2 py-3 pl-4">
              <button type="button" onClick={() => setShowFilters(true)} className="chip relative shadow-md" aria-label="Filtros">
                <SlidersHorizontal className="size-4" />
                {activeFilterCount > 0 && <span className="absolute -right-1 -top-1 size-4 rounded-full border-2 border-white bg-green-600" />}
              </button>
              <CategoryChips className="pr-16 [&>button]:shadow-md" />
            </div>
          </div>

          {/* Mobile list mode (padrão) */}
          <AnimatePresence>
            {mobileMode === 'list' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="scroll-thin absolute inset-0 z-[550] overflow-y-auto bg-n-50 px-4 pb-28 pt-20 lg:hidden"
              >
                <PromoBanner />
                <p className="mb-4 mt-5 text-sm text-n-500">
                  <b className="text-n-800">{machines.length}</b> máquinas encontradas
                </p>
                {machines.length === 0 ? (
                  empty
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {machines.map((m) => (
                      <MachineCard key={m.id} machine={m} />
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Preview for selected pin */}
          <AnimatePresence>
            {selected && mobileMode === 'map' && (
              <PreviewCard key={selected.id} machine={selected} status={statusOf(selected)} onClose={() => setSelectedId(null)} />
            )}
          </AnimatePresence>

          {/* Mobile carousel */}
          {!selected && mobileMode === 'map' && machines.length > 0 && (
            <div className="absolute inset-x-0 bottom-16 z-[600] lg:hidden">
              <div ref={carouselRef} className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 pt-1 scrollbar-hide">
                {machines.map((m) => (
                  <div key={m.id} className="w-[300px] shrink-0 snap-center">
                    <MachineCard machine={m} variant="row" onSelect={handleSelect} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mobile map/list toggle */}
          <button
            type="button"
            onClick={() => setMobileMode((v) => (v === 'map' ? 'list' : 'map'))}
            className={cn(
              'btn absolute left-1/2 z-[650] -translate-x-1/2 rounded-full bg-n-900 px-5 text-white shadow-xl hover:bg-n-800 lg:hidden',
              selected && mobileMode === 'map' ? 'hidden' : 'bottom-20',
            )}
          >
            {mobileMode === 'map' ? <List className="size-4" /> : <MapIcon className="size-4" />}
            {mobileMode === 'map' ? 'Ver lista' : 'Ver mapa'}
          </button>

          {/* Map legend (desktop) */}
          <div className="glass pointer-events-none absolute left-4 top-4 z-[500] hidden items-center gap-4 rounded-xl px-4 py-2.5 text-xs font-medium text-n-600 lg:flex">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-orange-500" /> Disponível
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-info-500" /> Alugada
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-n-400" /> Manutenção
            </span>
          </div>
        </section>
      </div>
      )}

      {/* Mobile filter sheet */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-end bg-n-950/50 backdrop-blur-sm lg:items-center lg:justify-center"
            onClick={(e) => e.target === e.currentTarget && setShowFilters(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="pb-safe w-full rounded-t-3xl bg-white lg:w-[420px] lg:rounded-3xl"
            >
              <div className="flex items-center justify-between border-b border-n-100 px-6 py-4">
                <h2 className="text-lg font-bold">Filtros</h2>
                <button type="button" onClick={() => setShowFilters(false)} className="icon-btn" aria-label="Fechar filtros">
                  <X className="size-5" />
                </button>
              </div>
              <div className="px-6 py-6">
                <FilterPanel />
                <button type="button" onClick={() => setShowFilters(false)} className="btn btn-primary btn-lg mt-3 w-full">
                  Ver {machines.length} resultados
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
