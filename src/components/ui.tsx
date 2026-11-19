import { useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, BadgeCheck, CalendarClock, CheckCircle2, Heart, Info, Layers, Sprout, Star, Tractor, Wheat, Wrench, Droplets, X, XCircle, Zap } from 'lucide-react';
import type { LucideProps } from 'lucide-react';
import type { Category, MachineStatus, Owner } from '../data/mockData';
import { useAppStore } from '../store/appStore';
import { useLockBody } from '../lib/hooks';
import { cn, initials } from '../lib/format';

/* ───────────────────────────── Logo ───────────────────────────── */

export function LogoMark({ className = 'size-10', white = false }: { className?: string; white?: boolean }) {
  return <img src={white ? '/brand/logo-mark-white.svg' : '/brand/logo-mark.svg'} alt="MaqJá" className={cn('shrink-0 object-contain', className)} draggable={false} />;
}

export function Logo({ compact = false, light = false, className }: { compact?: boolean; light?: boolean; className?: string }) {
  if (compact) return <LogoMark white={light} className={className ?? 'size-10'} />;
  return (
    <img
      src={light ? '/brand/logo-white.svg' : '/brand/logo.svg'}
      alt="MaqJá — a máquina certa, quando você precisa"
      className={cn('shrink-0', className ?? 'h-10 w-auto')}
      draggable={false}
    />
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

export function MachineImage({ src, alt, category, className, rounded = '' }: { src: string; alt: string; category: Category; className?: string; rounded?: string }) {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const Icon = categoryIcon[category];
  return (
    <div className={cn('relative overflow-hidden bg-n-100', rounded, className)}>
      {state === 'loading' && <div className="skeleton absolute inset-0" />}
      {state === 'error' ? (
        <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-green-50 to-green-100 text-green-600">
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

const statusMap: Record<MachineStatus, { label: string; cls: string; icon?: ComponentType<LucideProps> }> = {
  available: { label: 'Disponível agora', cls: 'badge-avail', icon: Zap },
  scheduled: { label: 'Sob agendamento', cls: 'badge-sched', icon: CalendarClock },
  rented: { label: 'Alugada', cls: 'badge-info' },
  maintenance: { label: 'Manutenção', cls: 'badge-neutral' },
};

export const statusLabel = (s: MachineStatus) => statusMap[s].label;

export function StatusBadge({ status, className }: { status: MachineStatus; className?: string }) {
  const s = statusMap[status];
  const Icon = s.icon;
  return (
    <span className={cn('badge badge-pill', s.cls, className)}>
      {Icon && <Icon className="size-3" />}
      {s.label}
    </span>
  );
}

export const statusColor: Record<MachineStatus, string> = {
  available: '#fb8c00',
  scheduled: '#738276',
  rented: '#1e6fb8',
  maintenance: '#9aa79c',
};

/* ───────────────────────── Star rating ────────────────────────── */

export function Stars({ value, size = 'size-4' }: { value: number; size?: string }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${value.toFixed(1)} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn(size, i <= Math.round(value) ? 'fill-orange-500 text-orange-500' : 'fill-n-200 text-n-200')} />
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
          <button key={i} type="button" aria-label={`${i} estrela${i > 1 ? 's' : ''}`} onMouseEnter={() => setHover(i)} onClick={() => onChange(i)} className="rounded-md p-0.5 transition-transform hover:scale-110 active:scale-95">
            <Star className={cn('size-7 transition-colors', i <= shown ? 'fill-orange-500 text-orange-500' : 'fill-n-100 text-n-300')} />
          </button>
        ))}
      </div>
      <span className="text-sm font-medium text-n-500">{labels[shown]}</span>
    </div>
  );
}

/* ──────────────────────────── Avatar ──────────────────────────── */

export function OwnerAvatar({ owner, size = 'size-12', showVerified = true }: { owner: Owner; size?: string; showVerified?: boolean }) {
  return (
    <div className="relative shrink-0">
      <div className={cn('grid place-items-center rounded-full bg-gradient-to-br font-display font-bold text-white shadow-sm', owner.avatarColor, size)}>
        <span className="text-[0.95em] tracking-wide">{initials(owner.name)}</span>
      </div>
      {showVerified && owner.verified && <BadgeCheck className="absolute -bottom-0.5 -right-0.5 size-[38%] min-w-4 fill-green-500 text-white" />}
    </div>
  );
}

export function UserAvatar({ name, size = 'size-10', className }: { name: string; size?: string; className?: string }) {
  return (
    <div className={cn('grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#2b6c8e] to-[#1e4f6b] font-display text-sm font-bold text-white', size, className)}>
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
        variant === 'overlay' ? 'bg-white/95 shadow-[var(--shadow-ds-3)] hover:bg-white' : 'border border-n-200 bg-white hover:border-rose-200 hover:bg-rose-50',
        className,
      )}
    >
      <motion.span key={String(isFav)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }}>
        <Heart className={cn('size-5 transition-colors', isFav ? 'fill-rose-500 text-rose-500' : 'text-n-700')} />
      </motion.span>
    </motion.button>
  );
}

/* ───────────────────────── Empty state ────────────────────────── */

export function EmptyState({ icon, title, description, action, className }: { icon: ReactNode; title: string; description: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('card flex flex-col items-center px-6 py-14 text-center', className)}>
      <div className="mb-5 grid size-20 place-items-center rounded-[26px] bg-green-50 text-green-500">{icon}</div>
      <h3 className="font-display text-[17px] font-bold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-n-600">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/* ───────────────────────── Top bar (mobile) ───────────────────── */

export function TopBar({
  title,
  subtitle,
  onBack,
  right,
  className,
  center = false,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  onBack?: () => void;
  right?: ReactNode;
  className?: string;
  center?: boolean;
}) {
  return (
    <header className={cn('app-topbar sticky top-0 z-[300]', className)}>
      {onBack && (
        <button type="button" onClick={onBack} className="icon-btn -ml-2 text-n-900" aria-label="Voltar">
          <ArrowLeft className="size-[22px]" />
        </button>
      )}
      <div className={cn('min-w-0 flex-1', center && 'text-center')}>
        <h1 className="page-title truncate">{title}</h1>
        {subtitle && <p className="page-subtitle truncate">{subtitle}</p>}
      </div>
      {right && <div className="flex shrink-0 items-center gap-1">{right}</div>}
    </header>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-n-600 sm:text-base">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-2.5 flex items-center justify-between">
      <h2 className="font-display text-[16px] font-bold text-n-900">{children}</h2>
      {action}
    </div>
  );
}

/* ───────────────────────── Bottom sheet / modal ───────────────── */

export function Sheet({
  open,
  onClose,
  children,
  title,
  className,
  desktopCentered = true,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: ReactNode;
  className?: string;
  desktopCentered?: boolean;
}) {
  useLockBody(open);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={cn('sheet-backdrop flex items-end', desktopCentered && 'lg:items-center lg:justify-center')}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className={cn('sheet flex max-h-[92dvh] w-full flex-col pb-safe', desktopCentered && 'lg:w-[460px] lg:rounded-3xl', className)}
          >
            <div className="shrink-0 px-5 pt-3">
              <div className="sheet-handle lg:hidden" />
              {title && (
                <div className="flex items-center justify-between pb-2">
                  <h2 className="font-display text-[17px] font-bold">{title}</h2>
                  <button type="button" onClick={onClose} className="icon-btn -mr-2 size-9" aria-label="Fechar">
                    <X className="size-5" />
                  </button>
                </div>
              )}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ───────────────────────── Form primitives ────────────────────── */

export function Radio({ checked }: { checked: boolean }) {
  return <span className={cn('radio', checked && 'is-checked')} aria-hidden />;
}

export function Switch({ on, onChange, label, description }: { on: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-3">
      <span>
        <span className="block text-[14.5px] font-medium text-n-900">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-n-600">{description}</span>}
      </span>
      <input type="checkbox" className="sr-only" checked={on} onChange={(e) => onChange(e.target.checked)} />
      <span className={cn('switch', on && 'is-on')} />
    </label>
  );
}

export function Chip({ active, onClick, children, icon: Icon, className }: { active?: boolean; onClick?: () => void; children: ReactNode; icon?: ComponentType<LucideProps>; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={cn('chip', active && 'chip-active', className)}>
      {Icon && <Icon className="size-4" />}
      {children}
    </button>
  );
}

/* ───────────────────────── Summary rows ───────────────────────── */

export function SummaryRow({ label, value, strong = false, accent = false }: { label: ReactNode; value: ReactNode; strong?: boolean; accent?: boolean }) {
  return (
    <div className={cn('flex items-center justify-between gap-4 py-2 text-[13.5px]', strong ? 'text-[15px] font-bold text-n-900' : 'text-n-600')}>
      <span>{label}</span>
      <span className={cn('text-right font-semibold text-n-900', accent && 'price-lg !text-[22px]')}>{value}</span>
    </div>
  );
}

/* ───────────────────────── Toaster ────────────────────────────── */

export function Toaster() {
  const toasts = useAppStore((s) => s.toasts);
  const dismiss = useAppStore((s) => s.dismissToast);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[900] flex flex-col items-center gap-2 px-4" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = t.tone === 'success' ? CheckCircle2 : t.tone === 'error' ? XCircle : Info;
          return (
            <motion.div key={t.id} initial={{ opacity: 0, y: -16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.96 }} className="toast w-full max-w-sm" onClick={() => dismiss(t.id)}>
              <Icon className={cn('mt-0.5 size-5 shrink-0', t.tone === 'success' ? 'text-green-500' : t.tone === 'error' ? 'text-danger-500' : 'text-info-500')} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-n-900">{t.title}</p>
                {t.description && <p className="truncate text-xs text-n-600">{t.description}</p>}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
