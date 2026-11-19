import { MapPin, Star } from 'lucide-react';
import type { Machine } from '../data/mockData';
import { categorySingular, getOwner } from '../data/mockData';
import { navigate, useAppStore, useEffectiveStatus } from '../store/appStore';
import { useMachineRating } from '../lib/hooks';
import { cn, formatBRLShort, formatKm, formatRating } from '../lib/format';
import { FavoriteButton, MachineImage, StatusBadge } from './ui';

interface Props {
  machine: Machine;
  /** mini: carrossel do mapa · row: lista da busca · grid: vitrine desktop */
  variant?: 'mini' | 'row' | 'grid';
  isSelected?: boolean;
  onSelect?: (m: Machine) => void;
  className?: string;
}

export default function MachineCard({ machine, variant = 'row', isSelected, onSelect, className }: Props) {
  const status = useEffectiveStatus(machine.id);
  const { rating, count } = useMachineRating(machine);
  const setHovered = useAppStore((s) => s.setHoveredMachineId);
  const owner = getOwner(machine.ownerId);
  const cover = machine.images[0];

  const open = () => (onSelect ? onSelect(machine) : navigate({ name: 'machine', id: machine.id }));
  const hover = { onMouseEnter: () => setHovered(machine.id), onMouseLeave: () => setHovered(null) };

  // Figma 6:521 — card compacto do carrossel sobre o mapa
  if (variant === 'mini') {
    return (
      <article
        data-machine-id={machine.id}
        {...hover}
        onClick={open}
        className={cn(
          'flex w-[250px] shrink-0 cursor-pointer items-center gap-3 rounded-2xl bg-white p-2.5 shadow-[var(--shadow-ds-3)] transition-all active:scale-[0.98]',
          isSelected && 'ring-2 ring-green-500',
          className,
        )}
      >
        <MachineImage src={cover.src} alt={machine.name} category={machine.category} rounded="rounded-xl" className="size-[60px] shrink-0" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-[14.5px] font-bold text-n-900">{machine.name}</h3>
          <p className="mt-0.5 truncate text-[12px] text-n-600">
            {formatKm(machine.location.distanceKm)} · {formatRating(rating)} ★
          </p>
          <p className="mt-1 leading-none">
            <span className="font-display text-[15px] font-extrabold text-orange-500">{formatBRLShort(machine.dailyRate)}</span>
            <span className="ml-1 text-[11.5px] text-n-600">/dia</span>
          </p>
        </div>
      </article>
    );
  }

  // Figma 6:4726 — card horizontal da lista de busca
  if (variant === 'row') {
    return (
      <article
        data-machine-id={machine.id}
        {...hover}
        onClick={open}
        className={cn(
          'flex w-full cursor-pointer gap-3.5 rounded-[18px] bg-white p-3 shadow-[var(--shadow-ds-2)] transition-all duration-200 hover:shadow-[var(--shadow-ds-3)] active:scale-[0.99]',
          isSelected && 'ring-2 ring-green-500 ring-offset-2',
          className,
        )}
      >
        <MachineImage src={cover.src} alt={machine.name} category={machine.category} rounded="rounded-xl" className="size-[84px] shrink-0 sm:size-24" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate font-display text-[15.5px] font-bold leading-tight text-n-900">{machine.name}</h3>
            <FavoriteButton machineId={machine.id} variant="plain" className="-mr-1.5 -mt-1.5 size-8 shrink-0 border-0 [&_svg]:size-4" />
          </div>
          <div className="flex items-center gap-1.5 text-[12.5px] text-n-600">
            <MapPin className="size-3.5" />
            {formatKm(machine.location.distanceKm)}
            <span className="size-[3px] rounded-full bg-n-400" />
            <Star className="size-3.5 fill-orange-500 text-orange-500" />
            <span className="font-semibold text-n-900">{formatRating(rating)}</span> ({count})
          </div>
          <div className="flex flex-wrap gap-1.5">
            <StatusBadge status={status} />
            <span className="badge badge-pill badge-brand">{categorySingular[machine.category]}</span>
          </div>
          <p className="mt-auto leading-none">
            <span className="font-display text-[17px] font-extrabold text-orange-500">{formatBRLShort(machine.dailyRate)}</span>
            <span className="ml-1 text-xs font-medium text-n-600">/ diária</span>
          </p>
        </div>
      </article>
    );
  }

  // Vitrine desktop (vertical)
  return (
    <article
      data-machine-id={machine.id}
      {...hover}
      onClick={open}
      className={cn('group card flex h-full cursor-pointer flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-ds-3)]', isSelected && 'ring-2 ring-green-500 ring-offset-2', className)}
    >
      <div className="relative">
        <MachineImage src={cover.src} alt={machine.name} category={machine.category} className="aspect-[4/3] [&_img]:transition-transform [&_img]:duration-700 group-hover:[&_img]:scale-105" />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <StatusBadge status={status} className="shadow-sm" />
          <FavoriteButton machineId={machine.id} />
        </div>
        {machine.images.length > 1 && <span className="absolute bottom-3 right-3 rounded-full bg-n-900/55 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur">{machine.images.length} fotos</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-3 text-xs font-medium text-n-600">
          <span>
            {categorySingular[machine.category]} · {machine.year}
          </span>
          <span className="flex items-center gap-1">
            <Star className="size-3.5 fill-orange-500 text-orange-500" />
            <span className="font-semibold text-n-800">{formatRating(rating)}</span>
            <span>({count})</span>
          </span>
        </div>
        <h3 className="mt-1.5 line-clamp-1 font-display text-base font-bold">{machine.name}</h3>
        <p className="mt-1 flex items-center gap-1 text-xs text-n-600">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">
            {owner.company} · {formatKm(machine.location.distanceKm)}
          </span>
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-n-100 pt-4">
          <p className="leading-none">
            <span className="price">{formatBRLShort(machine.dailyRate)}</span>
            <span className="ml-1 text-xs font-medium text-n-600">/ diária</span>
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigate({ name: 'machine', id: machine.id });
            }}
            className="btn btn-primary btn-sm"
          >
            Reservar
          </button>
        </div>
      </div>
    </article>
  );
}
