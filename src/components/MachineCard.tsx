import { MapPin, Star } from 'lucide-react';
import type { Machine } from '../data/mockData';
import { getOwner } from '../data/mockData';
import { navigate, useAppStore, useEffectiveStatus } from '../store/appStore';
import { useMachineRating } from '../lib/hooks';
import { cn, formatBRL } from '../lib/format';
import { FavoriteButton, MachineImage, StatusBadge } from './ui';

interface Props {
  machine: Machine;
  variant?: 'grid' | 'row';
  isSelected?: boolean;
  onSelect?: (m: Machine) => void;
}

export default function MachineCard({ machine, variant = 'grid', isSelected, onSelect }: Props) {
  const status = useEffectiveStatus(machine.id);
  const { rating, count } = useMachineRating(machine);
  const setHovered = useAppStore((s) => s.setHoveredMachineId);
  const owner = getOwner(machine.ownerId);

  const open = () => (onSelect ? onSelect(machine) : navigate({ name: 'machine', id: machine.id }));

  if (variant === 'row') {
    return (
      <article
        data-machine-id={machine.id}
        onMouseEnter={() => setHovered(machine.id)}
        onMouseLeave={() => setHovered(null)}
        onClick={open}
        onDoubleClick={() => navigate({ name: 'machine', id: machine.id })}
        className={cn(
          'p-3 bg-white rounded-xl border border-gray-150 hover:border-green-600 hover:shadow-sm transition-all flex gap-3 cursor-pointer w-full',
          isSelected && 'ring-2 ring-brand-500 ring-offset-2',
        )}
      >
        <MachineImage src={machine.image} alt={machine.name} category={machine.category} rounded="rounded-lg" className="w-24 h-24 object-cover flex-shrink-0 bg-gray-100" />
        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
          <div>
            <div className="flex items-center justify-between text-xs text-gray-500 font-medium">
              <span className="truncate">{machine.category} · {machine.year}</span>
              <FavoriteButton machineId={machine.id} variant="plain" className="-mr-1 -mt-1 size-8 flex-shrink-0 [&_svg]:size-4" />
            </div>
            <h3 className="font-bold text-sm text-gray-900 truncate my-0.5">{machine.name}</h3>
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <span className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span className="font-semibold text-gray-700">{rating.toFixed(1)}</span>
              </span>
              <span className="text-gray-300">•</span>
              <span className="flex items-center gap-1 text-gray-500">
                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                {machine.location.distanceKm.toLocaleString('pt-BR')} km
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between mt-1 pt-1 border-t border-gray-50">
            <p className="font-extrabold text-sm text-gray-900">
              {formatBRL(machine.dailyRate)} <span className="text-xs font-normal text-gray-500">/dia</span>
            </p>
            <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0", status === 'available' ? 'bg-emerald-50 text-emerald-700' : status === 'rented' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600')}>
              {status === 'available' ? 'Disponível' : status === 'rented' ? 'Alugada' : 'Manutenção'}
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      data-machine-id={machine.id}
      onMouseEnter={() => setHovered(machine.id)}
      onMouseLeave={() => setHovered(null)}
      onClick={open}
      onDoubleClick={() => navigate({ name: 'machine', id: machine.id })}
      className={cn(
        'group card flex h-full cursor-pointer flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]',
        isSelected && 'ring-2 ring-brand-500 ring-offset-2',
      )}
    >
      <div className="relative">
        <MachineImage
          src={machine.image}
          alt={machine.name}
          category={machine.category}
          className="aspect-[4/3] [&_img]:transition-transform [&_img]:duration-700 group-hover:[&_img]:scale-105"
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <StatusBadge status={status} className="bg-white/95 shadow-sm backdrop-blur" />
          <FavoriteButton machineId={machine.id} />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-3 text-xs font-medium text-slate-500">
          <span>
            {machine.category} · {machine.year}
          </span>
          <span className="flex items-center gap-1">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-slate-700">{rating.toFixed(1)}</span>
            <span>({count})</span>
          </span>
        </div>
        <h3 className="mt-1.5 line-clamp-1 text-base font-bold">{machine.name}</h3>
        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">
            {owner.company} · {machine.location.distanceKm.toLocaleString('pt-BR')} km
          </span>
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="leading-none">
            <span className="font-display text-xl font-extrabold text-slate-900">{formatBRL(machine.dailyRate)}</span>
            <span className="ml-1 text-xs font-medium text-slate-500">/dia</span>
          </p>
          <button 
            type="button"
            onClick={(e) => { e.stopPropagation(); navigate({ name: 'machine', id: machine.id }); }}
            className="text-sm font-semibold text-brand-600 transition-transform group-hover:translate-x-0.5"
          >
            Ver detalhes →
          </button>
        </div>
      </div>
    </article>
  );
}
