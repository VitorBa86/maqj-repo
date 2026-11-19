const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const brlCompact = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

export const formatBRL = (value: number) => brl.format(value);
/** "R$ 1.400" — sem centavos quando o valor é inteiro (padrão do Figma) */
export const formatBRLShort = (value: number) => (Number.isInteger(value) ? brlCompact.format(value) : brl.format(value));

export const formatNumber = (value: number) => new Intl.NumberFormat('pt-BR').format(value);
export const formatRating = (value: number) => value.toFixed(1).replace('.', ',');
export const formatKm = (km: number) => `${km.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} km`;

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
  if (!start || !end) return 0;
  const ms = parseISODate(end).getTime() - parseISODate(start).getTime();
  return Math.max(0, Math.round(ms / 86_400_000) + 1);
};

export const rangesOverlap = (aStart: string, aEnd: string, bStart: string, bEnd: string) => aStart <= bEnd && bStart <= aEnd;

/** "19 set" */
export const formatDate = (iso: string, opts: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' }) =>
  parseISODate(iso).toLocaleDateString('pt-BR', opts).replace('.', '').replace(/ de /g, ' ');

export const formatDateLong = (iso: string) => parseISODate(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

/** "19 set → 22 set" */
export const formatRange = (start: string, end: string) => `${formatDate(start)} → ${formatDate(end)}`;

export const formatTime = (ts: number) => new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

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

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');

export const uid = (prefix = 'id') => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const SERVICE_FEE_RATE = 0.05;
export const MIN_SERVICE_FEE = 0;
export const OPERATOR_DAILY_FEE = 250;

export const COUPONS: Record<string, { label: string; rate: number }> = {
  SAFRA10: { label: '10% na primeira reserva', rate: 0.1 },
  MAQJA5: { label: '5% de boas-vindas', rate: 0.05 },
};

export interface PriceBreakdown {
  days: number;
  subtotal: number;
  operatorFee: number;
  deliveryFee: number;
  serviceFee: number;
  discount: number;
  total: number;
}

export const computePrice = (dailyRate: number, deliveryFee: number, days: number, withOperator = false, coupon: string | null = null): PriceBreakdown => {
  const operatorFee = withOperator ? OPERATOR_DAILY_FEE * days : 0;
  const subtotal = dailyRate * days;
  const serviceFee = Math.max(MIN_SERVICE_FEE, Math.round((subtotal + operatorFee) * SERVICE_FEE_RATE * 100) / 100);
  const c = coupon ? COUPONS[coupon.toUpperCase()] : undefined;
  const discount = c ? Math.round(subtotal * c.rate * 100) / 100 : 0;
  const total = Math.max(0, subtotal + operatorFee + deliveryFee + serviceFee - discount);
  return { days, subtotal, operatorFee, deliveryFee, serviceFee, discount, total };
};

export const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ');

/** Máscaras simples para o formulário de cartão */
export const maskCardNumber = (v: string) => v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
export const maskExpiry = (v: string) => v.replace(/\D/g, '').slice(0, 4).replace(/(\d{2})(?=\d)/, '$1/');
export const detectCardBrand = (num: string): 'visa' | 'mastercard' | 'elo' => {
  const n = num.replace(/\D/g, '');
  if (/^4/.test(n)) return 'visa';
  if (/^5[1-5]|^2[2-7]/.test(n)) return 'mastercard';
  return 'elo';
};
