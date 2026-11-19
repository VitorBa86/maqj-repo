import { motion } from 'framer-motion';
import { Heart, MapPin, MessageCircle, Navigation, Star, X } from 'lucide-react';
import type { Machine, MachineStatus } from '../data/mockData';
import { categorySingular, getOwner } from '../data/mockData';
import { navigate, useAppStore } from '../store/appStore';
import { startChat } from '../lib/chat';
import { useMachineRating } from '../lib/hooks';
import { cn, formatBRLShort, formatKm, formatRating } from '../lib/format';
import { MachineImage, StatusBadge } from './ui';

/**
 * Figma 27:6580 — bottom sheet de preview ao tocar num pin do mapa.
 */
export default function MachineSheet({ machine, status, onClose, onRoute }: { machine: Machine; status: MachineStatus; onClose: () => void; onRoute: () => void }) {
  const owner = getOwner(machine.ownerId);
  const { rating } = useMachineRating(machine);
  const isFav = useAppStore((s) => s.favorites.includes(machine.id));
  const toggleFav = useAppStore((s) => s.toggleFavorite);
  const startCheckout = useAppStore((s) => s.startCheckout);

  const reserve = () => {
    startCheckout(machine.id);
    navigate({ name: 'checkout', id: machine.id, step: 'periodo' });
  };

  const action = 'flex flex-1 flex-col items-center gap-1.5 rounded-2xl bg-white py-3 text-[12.5px] font-semibold text-n-800 shadow-[var(--shadow-ds-2)] transition-all active:scale-95';

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 30, stiffness: 320 }}
      className="sheet pointer-events-auto absolute inset-x-0 bottom-0 z-[650] px-4 pb-safe pt-2.5 lg:left-auto lg:right-4 lg:bottom-4 lg:w-[420px] lg:rounded-3xl"
      role="dialog"
      aria-label={machine.name}
    >
      <div className="sheet-handle" />
      <button type="button" onClick={onClose} className="icon-btn absolute right-3 top-3 size-9 bg-n-50" aria-label="Fechar">
        <X className="size-[18px]" />
      </button>

      <div className="flex gap-3.5 pr-10">
        <MachineImage src={machine.images[0].src} alt={machine.name} category={machine.category} rounded="rounded-2xl" className="size-[78px] shrink-0" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-[18px] font-extrabold text-n-900">{machine.name}</h3>
          <p className="mt-1 flex items-center gap-1 text-[13px] text-n-600">
            <MapPin className="size-3.5" />
            {formatKm(machine.location.distanceKm)} · {machine.location.city} - {machine.location.state} · <Star className="size-3.5 fill-orange-500 text-orange-500" /> {formatRating(rating)}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <StatusBadge status={status} />
            <span className="badge badge-pill badge-neutral">{machine.year}</span>
            <span className="badge badge-pill badge-neutral">{machine.power}</span>
          </div>
        </div>
      </div>

      <div className="mt-3.5 flex items-end justify-between rounded-2xl bg-n-50 px-4 py-3">
        <div>
          <p className="text-[12px] text-n-600">Diária a partir de</p>
          <p className="font-display text-[24px] font-extrabold leading-tight text-orange-500">{formatBRLShort(machine.dailyRate)}</p>
        </div>
        <div className="text-right">
          <p className="text-[12px] text-n-600">Proprietário</p>
          <p className="text-[14px] font-bold text-n-900">{owner.company}</p>
        </div>
      </div>

      <div className="mt-3 flex gap-2.5">
        <button type="button" onClick={() => startChat(machine.id)} className={action}>
          <MessageCircle className="size-5 text-green-600" />
          Conversar
        </button>
        <button type="button" onClick={() => toggleFav(machine.id)} className={action} aria-pressed={isFav}>
          <Heart className={cn('size-5', isFav ? 'fill-rose-500 text-rose-500' : 'text-green-600')} />
          {isFav ? 'Favoritado' : 'Favoritar'}
        </button>
        <button type="button" onClick={onRoute} className={action}>
          <Navigation className="size-5 text-green-600" />
          Ver no mapa
        </button>
      </div>

      <div className="mt-3 flex gap-2.5 pb-3">
        <button type="button" onClick={() => navigate({ name: 'machine', id: machine.id })} className="btn btn-secondary flex-1">
          Ver detalhes
        </button>
        <button type="button" onClick={reserve} disabled={status === 'rented' || status === 'maintenance'} className="btn btn-primary flex-1">
          Reservar
        </button>
      </div>
      <p className="sr-only">{categorySingular[machine.category]}</p>
    </motion.div>
  );
}
