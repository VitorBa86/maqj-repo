import { useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { BadgeCheck, Heart, Layers, Sprout, Star, Tractor, Wheat, Wrench, Droplets } from 'lucide-react';
import type { LucideProps } from 'lucide-react';
import type { Category, MachineStatus, Owner } from '../data/mockData';
import { useAppStore } from '../store/appStore';
import { cn, initials } from '../lib/format';

/* ───────────────────────────── Logo ───────────────────────────── */

export function LogoMark({ className = 'size-10' }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative grid shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-[var(--shadow-glow)]',
        className,
      )}
    >
      <Tractor className="size-[55%]" strokeWidth={2.2} />
      <span className="absolute -right-1 -top-1 size-3 rounded-full border-2 border-white bg-accent-500" />
    </div>
  );
}

export function Logo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <LogoMark />
      {!compact && (
        <div className="leading-none">
          <p className={cn('font-display text-xl font-extrabold tracking-tight', light ? 'text-white' : 'text-slate-900')}>
            Maq<span className="text-accent-500">Já</span>
          </p>
          <p className={cn('mt-1 text-[10px] font-semibold uppercase tracking-[0.14em]', light ? 'text-white/70' : 'text-slate-400')}>
            Aluguel agrícola
          </p>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Category icon ──────────────────────── */

export const categoryIcon: Record<'Todos' | Category, ComponentType<LucideProps>> = {
  Todos: Layers,
  Tratores: Tractor,
  Pulverizadores: Droplets,
  Colheitadeiras: Wheat,
  Plantadeiras: Sprout,
  Implementos: Wrench,
};

/* ──────────────────────── Machine image ───────────────────────── */

export function MachineImage({
  src,
  alt,
  category,
  className,
  rounded = '',
}: {
  src: string;
  alt: string;
  category: Category;
  className?: string;
  rounded?: string;
}) {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const Icon = categoryIcon[category];
  return (
    <div className={cn('relative overflow-hidden bg-slate-100', rounded, className)}>
      {state === 'loading' && <div className="skeleton absolute inset-0" />}
      {state === 'error' ? (
        <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-brand-50 to-brand-100 text-brand-600">
          <Icon className="size-10 opacity-70" />
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setState('ok')}
          onError={() => setState('error')}
          className={cn('size-full object-cover transition-opacity duration-500', state === 'ok' ? 'opacity-100' : 'opacity-0')}
        />
      )}
    </div>
  );
}

/* ───────────────────────── Status badge ───────────────────────── */

const statusMap: Record<MachineStatus, { label: string; cls: string; dot: string }> = {
  available: { label: 'Disponível', cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15', dot: 'bg-emerald-500' },
  rented: { label: 'Alugada', cls: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/15', dot: 'bg-amber-500' },
  maintenance: { label: 'Manutenção', cls: 'bg-slate-100 text-slate-600 ring-1 ring-slate-500/15', dot: 'bg-slate-400' },
};

export function StatusBadge({ status, className }: { status: MachineStatus; className?: string }) {
  const s = statusMap[status];
  return (
    <span className={cn('badge', s.cls, className)}>
      <span className={cn('size-1.5 rounded-full', s.dot)} />
      {s.label}
    </span>
  );
}

export const statusColor: Record<MachineStatus, string> = {
  available: '#10b981',
  rented: '#f59e0b',
  maintenance: '#94a3b8',
};

/* ───────────────────────── Star rating ────────────────────────── */

export function Stars({ value, size = 'size-4' }: { value: number; size?: string }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${value.toFixed(1)} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={cn(size, i <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200')}
        />
      ))}
    </div>
  );
}

export function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  const labels = ['', 'Ruim', 'Regular', 'Bom', 'Muito bom', 'Excelente'];
  const shown = hover || value;
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            aria-label={`${i} estrela${i > 1 ? 's' : ''}`}
            onMouseEnter={() => setHover(i)}
            onClick={() => onChange(i)}
            className="rounded-md p-0.5 transition-transform hover:scale-110 active:scale-95"
          >
            <Star className={cn('size-7 transition-colors', i <= shown ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-300')} />
          </button>
        ))}
      </div>
      <span className="text-sm font-medium text-slate-500">{labels[shown]}</span>
    </div>
  );
}

/* ──────────────────────────── Avatar ──────────────────────────── */

export function OwnerAvatar({ owner, size = 'size-12', showVerified = true }: { owner: Owner; size?: string; showVerified?: boolean }) {
  return (
    <div className="relative shrink-0">
      <div
        className={cn(
          'grid place-items-center rounded-full bg-gradient-to-br font-display font-bold text-white shadow-sm',
          owner.avatarColor,
          size,
        )}
      >
        <span className="text-[0.95em]">{initials(owner.name)}</span>
      </div>
      {showVerified && owner.verified && (
        <BadgeCheck className="absolute -bottom-0.5 -right-0.5 size-[38%] min-w-4 fill-sky-500 text-white" />
      )}
    </div>
  );
}

export function UserAvatar({ name, size = 'size-10' }: { name: string; size?: string }) {
  return (
    <div className={cn('grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-slate-700 to-slate-900 text-sm font-bold text-white', size)}>
      {initials(name)}
    </div>
  );
}

/* ──────────────────────── Favorite button ─────────────────────── */

export function FavoriteButton({ machineId, className, variant = 'overlay' }: { machineId: string; className?: string; variant?: 'overlay' | 'plain' }) {
  const isFav = useAppStore((s) => s.favorites.includes(machineId));
  const toggle = useAppStore((s) => s.toggleFavorite);
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.82 }}
      aria-pressed={isFav}
      aria-label={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      onClick={(e) => {
        e.stopPropagation();
        toggle(machineId);
      }}
      className={cn(
        'grid size-10 shrink-0 place-items-center rounded-full transition-colors duration-200',
        variant === 'overlay'
          ? 'bg-white/90 shadow-md backdrop-blur hover:bg-white'
          : 'border border-slate-200 bg-white hover:border-rose-200 hover:bg-rose-50',
        className,
      )}
    >
      <motion.span key={String(isFav)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }}>
        <Heart className={cn('size-5 transition-colors', isFav ? 'fill-rose-500 text-rose-500' : 'text-slate-600')} />
      </motion.span>
    </motion.button>
  );
}

/* ───────────────────────── Empty state ────────────────────────── */

export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <div className="mb-5 grid size-16 place-items-center rounded-2xl bg-brand-50 text-brand-600">{icon}</div>
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/* ───────────────────────── Page header ────────────────────────── */

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-slate-500 sm:text-base">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}
