import { useState } from 'react';
import { ArrowLeft, ChevronDown, SearchX } from 'lucide-react';
import { useAppStore, navigate } from '../store/appStore';
import type { SortOption } from '../store/appStore';
import { useFilteredMachines, useIsDesktop } from '../lib/hooks';
import { cn } from '../lib/format';
import PromoBanner from '../components/PromoBanner';
import MachineCard from '../components/MachineCard';
import { CategoryChips, FilterSheet, QuickFilterChips, SearchBar, sortLabels } from '../components/Filters';
import { EmptyState, Sheet } from '../components/ui';

/** Figma 6:4726 — Buscar: barra de busca, chips rápidos em 2 linhas e lista de resultados. */
export default function SearchPage() {
  const machines = useFilteredMachines();
  const isDesktop = useIsDesktop();
  const searchQuery = useAppStore((s) => s.searchQuery);
  const setSearchQuery = useAppStore((s) => s.setSearchQuery);
  const sort = useAppStore((s) => s.sort);
  const setSort = useAppStore((s) => s.setSort);
  const resetFilters = useAppStore((s) => s.resetFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [showSort, setShowSort] = useState(false);

  return (
    <div className="page-scroll has-bottom-nav">
      <div className="sticky top-0 z-[300] bg-n-50/95 pb-1 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1120px] items-center gap-2 px-4 pt-3 lg:px-8 lg:pt-6" style={{ paddingTop: 'max(env(safe-area-inset-top), 12px)' }}>
          <button type="button" onClick={() => navigate({ name: 'map' })} className="icon-btn -ml-2 text-n-900 lg:hidden" aria-label="Voltar ao mapa">
            <ArrowLeft className="size-[22px]" />
          </button>
          <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Buscar trator, máquina ou serviço" autoFocus={!searchQuery} onFilters={() => setShowFilters(true)} className="flex-1 shadow-[var(--shadow-ds-2)]" />
        </div>
        <div className="mx-auto w-full max-w-[1120px] lg:px-4">
          <QuickFilterChips className="mt-3" rows={2} />
          <CategoryChips className="mt-1" variant="outline" />
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1120px] px-4 pt-3 lg:px-8">
        {!isDesktop && !searchQuery && <div className="mb-4"><PromoBanner /></div>}
        <div className="mb-3 flex items-center justify-between">
          <p className="font-display text-[16px] font-bold text-n-900">
            {machines.length} {machines.length === 1 ? 'resultado' : 'resultados'}
          </p>
          <button type="button" onClick={() => setShowSort(true)} className="flex items-center gap-1 text-[13.5px] font-semibold text-green-600">
            {sortLabels[sort]}
            <ChevronDown className="size-4" />
          </button>
        </div>

        {machines.length === 0 ? (
          <EmptyState icon={<SearchX className="size-7" />} title="Nenhuma máquina encontrada" description="Tente outra palavra, troque a categoria ou limpe os filtros para ver mais resultados." action={<button type="button" onClick={resetFilters} className="btn btn-secondary">Limpar filtros</button>} />
        ) : (
          <div className="grid gap-3.5 lg:grid-cols-2">
            {machines.map((m) => (
              <MachineCard key={m.id} machine={m} variant="row" />
            ))}
          </div>
        )}
      </div>

      <FilterSheet open={showFilters} onClose={() => setShowFilters(false)} resultCount={machines.length} />
      <Sheet open={showSort} onClose={() => setShowSort(false)} title="Ordenar por">
        <div className="flex flex-col py-1">
          {(Object.keys(sortLabels) as SortOption[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setSort(k);
                setShowSort(false);
              }}
              className={cn('flex items-center justify-between rounded-xl px-3 py-3.5 text-left text-[15px] font-medium transition-colors hover:bg-n-50', sort === k ? 'text-green-700' : 'text-n-900')}
            >
              {sortLabels[k]}
              <span className={cn('radio', sort === k && 'is-checked')} />
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}
