const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const brlCompact = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

export const formatBRL = (value: number) => brl.format(value);
export const formatBRLShort = (value: number) => brlCompact.format(value);

export const formatNumber = (value: number) => new Intl.NumberFormat('pt-BR').format(value);

/** Local YYYY-MM-DD (avoids UTC off-by-one). */
export const toISODate = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const parseISODate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const todayISO = () => toISODate(new Date());

export const addDaysISO = (iso: string, days: number) => {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
};

/** Inclusive count of days between two ISO dates. */
export const daysBetween = (start: string, end: string) => {
  const ms = parseISODate(end).getTime() - parseISODate(start).getTime();
  return Math.max(0, Math.round(ms / 86_400_000) + 1);
};

export const rangesOverlap = (aStart: string, aEnd: string, bStart: string, bEnd: string) =>
  aStart <= bEnd && bStart <= aEnd;

export const formatDate = (iso: string, opts: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' }) =>
  parseISODate(iso).toLocaleDateString('pt-BR', opts).replace('.', '');

export const formatDateLong = (iso: string) =>
  parseISODate(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

export const formatTime = (ts: number) =>
  new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

export const formatRelative = (ts: number) => {
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60_000);
  if (min < 1) return 'agora';
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h`;
  const d = Math.floor(h / 24);
  return d === 1 ? 'ontem' : `${d} dias`;
};

export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');

export const uid = (prefix = 'id') => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const SERVICE_FEE_RATE = 0.05;
export const MIN_SERVICE_FEE = 25;

export const computePrice = (dailyRate: number, deliveryFee: number, days: number, withOperator = false) => {
  const operatorFee = withOperator ? 250 * days : 0;
  const subtotal = dailyRate * days;
  const serviceFee = Math.max(MIN_SERVICE_FEE, Math.round((subtotal + operatorFee) * SERVICE_FEE_RATE * 100) / 100);
  const total = subtotal + operatorFee + deliveryFee + serviceFee;
  return { subtotal, operatorFee, deliveryFee, serviceFee, total };
};

export const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ');
