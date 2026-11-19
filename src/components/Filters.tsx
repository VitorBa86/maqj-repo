import { useState } from 'react';
import { Clock, MapPin, Search, SlidersHorizontal, Tag, Truck, User, X, Zap } from 'lucide-react';
import type { ComponentType } from 'react';
import type { LucideProps } from 'lucide-react';
import { categories, quickFilters } from '../data/mockData';
import type { QuickFilter } from '../data/mockData';
import { DEFAULT_MAX_DISTANCE, DEFAULT_MAX_PRICE, useAppStore } from '../store/appStore';
import type { SortOption } from '../store/appStore';
import { useActiveFilterCount } from '../lib/hooks';
import { cn, formatBRLShort } from '../lib/format';
import { categoryIcon, Sheet, Switch } from './ui';

export const sortLabels: Record<SortOption, string> = {
  distance: 'Mais próximos primeiro',
  relevance: 'Relevância',
  'price-asc': 'Menor preço',
  'price-desc': 'Maior preço',
  rating: 'Melhor avaliados',
};

const quickIcons: Record<QuickFilter['icon'], ComponentType<LucideProps>> = { zap: Zap, truck: Truck, pin: MapPin, clock: Clock, user: User, tag: Tag };

/* ───────────── Carrossel de categorias (chips redondos · Figma) ───────────── */

export function CategoryChips({ className, variant = 'filled' }: { className?: string; variant?: 'filled' | 'outline' }) {
  const selected = useAppStore((s) => s.selectedCategory);
  const setSelected = useAppStore((s) => s.setSelectedCategory);
  return (
    <div className={cn('chip-row', className)} role="tablist" aria-label="Categorias">
      {categories.map((cat) => {
        const Icon = categoryIcon[cat];
        const active = selected === cat;
        return (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => setSelected(cat)}
            className={cn('chip shadow-[var(--shadow-ds-2)]', active && (variant === 'filled' ? 'chip-active' : 'chip-outline-active'))}
          >
            {cat !== 'Todos' && <Icon className="size-4" />}
            {cat === 'Todos' ? 'Todas' : cat}
          </button>
        );
      })}
    </div>
  );
}

/* ───────────── Carrossel de filtros rápidos (Figma · Buscar) ───────────── */

export function QuickFilterChips({ className, rows = 1 }: { className?: string; rows?: 1 | 2 }) {
  const active = useAppStore((s) => s.quickFilters);
  const toggle = useAppStore((s) => s.toggleQuickFilter);
  const half = Math.ceil(quickFilters.length / 2);
  const lines = rows === 2 ? [quickFilters.slice(0, half), quickFilters.slice(half)] : [quickFilters];
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {lines.map((line, i) => (
        <div key={i} className="chip-row">
          {line.map((f) => {
            const Icon = quickIcons[f.icon];
            const on = active.includes(f.id);
            return (
              <button key={f.id} type="button" aria-pressed={on} onClick={() => toggle(f.id)} className={cn('chip', on ? 'chip-outline-active' : 'border-n-200')}>
                <Icon className={cn('size-4', on ? 'text-green-600' : 'text-green-500')} />
                {f.label}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* ───────────── Barra de busca pílula com botão de filtros ───────────── */

export function SearchBar({
  value,
  onChange,
  placeholder = 'O que você precisa hoje?',
  onFilters,
  autoFocus = false,
  className,
  readOnly = false,
  onClick,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  onFilters?: () => void;
  autoFocus?: boolean;
  className?: string;
  readOnly?: boolean;
  onClick?: () => void;
}) {
  const count = useActiveFilterCount();
  return (
    <div className={cn('relative flex h-[52px] items-center rounded-full bg-white pl-4 pr-1.5 shadow-[var(--shadow-ds-3)]', className)} onClick={onClick}>
      <Search className="size-5 shrink-0 text-n-500" />
      <input
        type="search"
        enterKeyHint="search"
        value={value}
        readOnly={readOnly}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-full min-w-0 flex-1 bg-transparent px-3 text-[15px] text-n-900 outline-none placeholder:text-n-500"
        aria-label="Buscar máquinas"
      />
      {value && !readOnly && (
        <button type="button" onClick={() => onChange('')} className="icon-btn size-8" aria-label="Limpar busca">
          <X className="size-4" />
        </button>
      )}
      {onFilters && (
        <button type="button" onClick={(e) => { e.stopPropagation(); onFilters(); }} className="relative grid size-10 shrink-0 place-items-center rounded-full bg-green-500 text-white shadow-[var(--shadow-glow)] active:scale-95" aria-label="Filtros">
          <SlidersHorizontal className="size-[18px]" />
          {count > 0 && <span className="absolute -right-0.5 -top-0.5 grid size-[18px] place-items-center rounded-full bg-orange-500 text-[10px] font-bold ring-2 ring-white">{count}</span>}
        </button>
      )}
    </div>
  );
}

/* ───────────── Sheet de filtros avançados ───────────── */

export function FilterSheet({ open, onClose, resultCount }: { open: boolean; onClose: () => void; resultCount: number }) {
  const s = useAppStore();
  const [draft, setDraft] = useState(() => ({ sort: s.sort, maxPrice: s.maxPrice, maxDistance: s.maxDistance }));

  const apply = () => {
    s.setSort(draft.sort);
    s.setMaxPrice(draft.maxPrice);
    s.setMaxDistance(draft.maxDistance);
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Filtros">
      <div className="space-y-6 pt-2">
        <div>
          <p className="eyebrow">Ordenar por</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(sortLabels) as SortOption[]).map((k) => (
              <button key={k} type="button" onClick={() => setDraft({ ...draft, sort: k })} className={cn('chip', draft.sort === k && 'chip-active')}>
                {sortLabels[k]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="eyebrow">Categoria</p>
          <CategoryChips className="-mx-5" variant="filled" />
        </div>

        <div>
          <p className="eyebrow">Filtros rápidos</p>
          <QuickFilterChips className="-mx-5" rows={2} />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="eyebrow mb-0">Diária máxima</p>
            <b className="text-sm text-n-900">{draft.maxPrice >= DEFAULT_MAX_PRICE ? 'Sem limite' : formatBRLShort(draft.maxPrice)}</b>
          </div>
          <input type="range" min={100} max={DEFAULT_MAX_PRICE} step={50} value={draft.maxPrice} onChange={(e) => setDraft({ ...draft, maxPrice: Number(e.target.value) })} className="w-full accent-green-600" />
          <div className="mt-1 flex justify-between text-xs text-n-500">
            <span>R$ 100</span>
            <span>R$ 4.000+</span>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="eyebrow mb-0">Distância máxima</p>
            <b className="text-sm text-n-900">{draft.maxDistance >= DEFAULT_MAX_DISTANCE ? 'Qualquer' : `${draft.maxDistance} km`}</b>
          </div>
          <input type="range" min={5} max={DEFAULT_MAX_DISTANCE} step={5} value={draft.maxDistance} onChange={(e) => setDraft({ ...draft, maxDistance: Number(e.target.value) })} className="w-full accent-green-600" />
        </div>

        <div className="rounded-2xl border border-n-200 px-4">
          <Switch on={s.quickFilters.includes('available')} onChange={() => s.toggleQuickFilter('available')} label="Somente disponíveis agora" description="Oculta máquinas alugadas, agendadas ou em manutenção" />
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              s.resetFilters();
              setDraft({ sort: 'distance', maxPrice: DEFAULT_MAX_PRICE, maxDistance: DEFAULT_MAX_DISTANCE });
            }}
            className="btn btn-neutral flex-1"
          >
            Limpar
          </button>
          <button type="button" onClick={apply} className="btn btn-primary flex-[1.6]">
            Ver {resultCount} {resultCount === 1 ? 'resultado' : 'resultados'}
          </button>
        </div>
      </div>
    </Sheet>
  );
}
