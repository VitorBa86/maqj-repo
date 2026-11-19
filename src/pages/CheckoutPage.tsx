import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Barcode, Check, ChevronRight, Copy, CreditCard, Info, MapPin, Plus, QrCode as QrIcon, ShieldCheck, Tag, Truck, UserRound, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { getMachine, getOwner } from '../data/mockData';
import { navigate, useAppStore } from '../store/appStore';
import type { CheckoutStep, DeliveryMode, PaymentMethod } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { COUPONS, OPERATOR_DAILY_FEE, cn, computePrice, daysBetween, detectCardBrand, formatBRL, formatBRLShort, formatDate, formatRange, maskCardNumber, maskExpiry, plural } from '../lib/format';
import Calendar from '../components/Calendar';
import { Radio, Sheet, SummaryRow, Switch, TopBar } from '../components/ui';

const stepIndex: Record<CheckoutStep, number> = { periodo: 0, recebimento: 1, pagamento: 2 };

export default function CheckoutPage({ id, step }: { id: string; step: CheckoutStep }) {
  const machine = getMachine(id);
  const checkout = useAppStore((s) => s.checkout);
  const startCheckout = useAppStore((s) => s.startCheckout);

  useEffect(() => {
    if (!machine) {
      navigate({ name: 'map' });
      return;
    }
    if (!checkout || checkout.machineId !== machine.id) startCheckout(machine.id);
  }, [machine, checkout, startCheckout]);

  // Guarda: não deixa pular etapas sem dados
  useEffect(() => {
    if (!checkout || !machine) return;
    if (step !== 'periodo' && !checkout.startDate) navigate({ name: 'checkout', id: machine.id, step: 'periodo' });
    else if (step === 'pagamento' && !checkout.delivery) navigate({ name: 'checkout', id: machine.id, step: 'recebimento' });
  }, [step, checkout, machine]);

  if (!machine || !checkout || checkout.machineId !== machine.id) return null;

  const idx = stepIndex[step];
  return (
    <div className="page-scroll has-action-bar bg-n-50">
      <div className="mx-auto w-full lg:max-w-[560px] lg:py-6">
        {/* Progresso */}
        <div className="sticky top-0 z-[310] bg-n-50/95 backdrop-blur-md lg:static">
          <div className="mx-auto flex max-w-[640px] gap-1.5 px-4 pt-2 lg:px-0">
            {(['periodo', 'recebimento', 'pagamento'] as CheckoutStep[]).map((s, i) => (
              <span key={s} className={cn('h-1 flex-1 rounded-full transition-colors', i <= idx ? 'bg-green-500' : 'bg-n-200')} />
            ))}
          </div>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }}>
            {step === 'periodo' && <PeriodStep machineId={machine.id} />}
            {step === 'recebimento' && <DeliveryStep machineId={machine.id} />}
            {step === 'pagamento' && <PaymentStep machineId={machine.id} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ═══════════════════════ Etapa 1 · Período (Figma 6:2906) ═══════════════════════ */

function PeriodStep({ machineId }: { machineId: string }) {
  const machine = getMachine(machineId)!;
  const checkout = useAppStore((s) => s.checkout)!;
  const update = useAppStore((s) => s.updateCheckout);
  const isRangeAvailable = useAppStore((s) => s.isRangeAvailable);

  const days = daysBetween(checkout.startDate, checkout.endDate);
  const valid = !!checkout.startDate && days >= machine.minDays && isRangeAvailable(machineId, checkout.startDate, checkout.endDate);
  const price = computePrice(machine.dailyRate, 0, days, checkout.withOperator, checkout.coupon);

  return (
    <>
      <TopBar title="Escolher período" subtitle={`${machine.name} · ${formatBRLShort(machine.dailyRate)}/dia`} onBack={() => navigate({ name: 'machine', id: machineId })} className="lg:rounded-2xl" />
      <div className="space-y-4 px-4 py-4 lg:px-0">
        <div className="grid grid-cols-2 gap-2.5">
          <div className={cn('date-box', checkout.startDate && !checkout.endDate && 'is-active')}>
            <small>Início</small>
            <span className={cn('text-[15px] font-semibold', checkout.startDate ? 'text-n-900' : 'text-n-400')}>{checkout.startDate ? formatDate(checkout.startDate) : 'Selecione'}</span>
          </div>
          <div className={cn('date-box', checkout.startDate && checkout.startDate === checkout.endDate && 'is-active')}>
            <small>Devolução</small>
            <span className={cn('text-[15px] font-semibold', checkout.endDate && checkout.endDate !== checkout.startDate ? 'text-n-900' : 'text-n-400')}>
              {checkout.endDate && checkout.endDate !== checkout.startDate ? formatDate(checkout.endDate) : 'Selecione'}
            </span>
          </div>
        </div>

        <Calendar machineId={machineId} startDate={checkout.startDate} endDate={checkout.endDate} minDays={machine.minDays} onChange={(startDate, endDate) => update({ startDate, endDate })} />

        {machine.operatorAvailable && (
          <div className="card px-4">
            <Switch on={checkout.withOperator} onChange={(withOperator) => update({ withOperator })} label="Incluir operador" description={`+ ${formatBRL(OPERATOR_DAILY_FEE)} por diária · profissional habilitado do proprietário`} />
          </div>
        )}

        {checkout.startDate && (
          <div className="card px-4 py-1">
            <SummaryRow label={`${plural(days, 'diária', 'diárias')} × ${formatBRLShort(machine.dailyRate)}`} value={formatBRLShort(price.subtotal)} />
            {checkout.withOperator && <SummaryRow label={`Operador × ${days}`} value={formatBRLShort(price.operatorFee)} />}
            <div className="border-t border-n-100">
              <SummaryRow label="Subtotal das diárias" value={formatBRLShort(price.subtotal + price.operatorFee)} strong accent />
            </div>
          </div>
        )}
        {checkout.startDate && !valid && (
          <p className="flex items-start gap-2 rounded-xl bg-danger-50 px-3.5 py-2.5 text-[13px] text-danger-700">
            <Info className="mt-0.5 size-4 shrink-0" />
            {days < machine.minDays ? `Esta máquina exige no mínimo ${plural(machine.minDays, 'diária', 'diárias')}.` : 'O período escolhido inclui dias indisponíveis.'}
          </p>
        )}
      </div>

      <div className="action-bar lg:mt-2 lg:px-0">
        <button type="button" disabled={!valid} onClick={() => navigate({ name: 'checkout', id: machineId, step: 'recebimento' })} className="btn btn-primary w-full">
          {valid ? `Continuar · ${plural(days, 'diária', 'diárias')}` : 'Selecione as datas'}
        </button>
      </div>
    </>
  );
}

/* ═══════════════════════ Etapa 2 · Recebimento (Figma 6:3177 / 6:3319) ═══════════════════════ */

function DeliveryStep({ machineId }: { machineId: string }) {
  const machine = getMachine(machineId)!;
  const owner = getOwner(machine.ownerId);
  const checkout = useAppStore((s) => s.checkout)!;
  const update = useAppStore((s) => s.updateCheckout);
  const addresses = useAppStore((s) => s.addresses);
  const addAddress = useAppStore((s) => s.addAddress);
  const [showAddresses, setShowAddresses] = useState(false);
  const [newAddr, setNewAddr] = useState({ label: '', line: '', city: 'Petrolina/PE' });

  const address = addresses.find((a) => a.id === checkout.addressId) ?? addresses[0];
  const days = daysBetween(checkout.startDate, checkout.endDate);
  const deliveryFee = checkout.delivery === 'delivery' ? machine.deliveryFee : 0;
  const price = computePrice(machine.dailyRate, deliveryFee, days, checkout.withOperator, checkout.coupon);
  const minutes = Math.max(5, Math.round((address?.distanceKm ?? machine.location.distanceKm) * 2.6));

  const Option = ({ mode, icon: Icon, title, desc, badge, disabled }: { mode: DeliveryMode; icon: typeof MapPin; title: string; desc: string; badge: React.ReactNode; disabled?: boolean }) => {
    const active = checkout.delivery === mode;
    return (
      <button type="button" disabled={disabled} onClick={() => update({ delivery: mode })} className={cn('opt-card', active && 'is-active', disabled && 'opacity-50')} aria-pressed={active}>
        <span className={cn('grid size-10 shrink-0 place-items-center rounded-full', active ? 'bg-white text-green-600' : 'bg-green-50 text-green-600')}>
          <Icon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <b className="block font-display text-[15px] font-bold text-n-900">{title}</b>
          <span className="mt-0.5 block text-[12.5px] leading-snug text-n-600">{desc}</span>
          <span className="mt-2 inline-block">{badge}</span>
        </span>
        <Radio checked={active} />
      </button>
    );
  };

  return (
    <>
      <TopBar title="Como você quer receber?" subtitle={`${machine.name} · ${formatRange(checkout.startDate, checkout.endDate)}`} onBack={() => navigate({ name: 'checkout', id: machineId, step: 'periodo' })} className="lg:rounded-2xl" />
      <div className="space-y-3 px-4 py-4 lg:px-0">
        <Option mode="pickup" icon={MapPin} title="Retirar no local" desc={owner.pickupAddress} badge={<span className="badge badge-pill badge-success"><Check className="size-3" /> Sem custo de entrega</span>} />
        <Option
          mode="delivery"
          icon={Truck}
          title="Receber na propriedade"
          desc={address ? `${address.label} — ${address.line}, ${address.city}` : 'Cadastre um endereço'}
          badge={<span className="badge badge-pill badge-avail">Frete {formatBRL(machine.deliveryFee)}</span>}
          disabled={!machine.delivers}
        />
        {!machine.delivers && <p className="px-1 text-[12.5px] text-n-600">Este proprietário não faz entrega. A máquina deve ser retirada no pátio.</p>}

        <AnimatePresence initial={false}>
          {checkout.delivery && (
            <motion.div key={checkout.delivery} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-[16px] font-bold text-n-900">{checkout.delivery === 'pickup' ? 'Onde retirar' : 'Onde entregar'}</h3>
                <button type="button" onClick={() => setShowAddresses(true)} className="text-[13px] font-semibold text-green-600">Trocar endereço</button>
              </div>
              <div className="relative mt-3 rounded-2xl bg-n-50 p-4">
                <span className="absolute left-4 top-[22px] bottom-[26px] w-px border-l border-dashed border-n-300" />
                <div className="relative pl-5">
                  <span className="absolute left-[-3px] top-1 size-2.5 rounded-full bg-green-500" />
                  <p className="eyebrow mb-0.5">{checkout.delivery === 'pickup' ? 'Você sai de' : 'Sai do pátio'}</p>
                  <p className="text-[13.5px] font-semibold text-n-900">{checkout.delivery === 'pickup' ? `${address?.label} — ${address?.line}, ${address?.city}` : owner.pickupAddress}</p>
                </div>
                <div className="relative mt-4 pl-5">
                  <span className="absolute left-[-3px] top-1 size-2.5 rounded-full border-2 border-green-600 bg-white" />
                  <p className="eyebrow mb-0.5">{checkout.delivery === 'pickup' ? 'Retira em' : 'Entrega em'}</p>
                  <p className="text-[13.5px] font-semibold text-n-900">{checkout.delivery === 'pickup' ? owner.pickupAddress : `${address?.label} — ${address?.line}, ${address?.city}`}</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <small className="text-[12px] text-n-600">Distância</small>
                  <p className="font-display text-[18px] font-extrabold text-n-900">{(address?.distanceKm ?? machine.location.distanceKm).toLocaleString('pt-BR')} km</p>
                </div>
                <div>
                  <small className="text-[12px] text-n-600">{checkout.delivery === 'pickup' ? 'Deslocamento' : 'Previsão de chegada'}</small>
                  <p className="font-display text-[18px] font-extrabold text-n-900">~{minutes} min</p>
                </div>
              </div>
              <p className="mt-3 flex items-start gap-1.5 text-[12.5px] text-n-600">
                <Info className="mt-0.5 size-3.5 shrink-0 text-green-600" />
                {checkout.delivery === 'pickup'
                  ? `Leve documento com foto${machine.licenseCategory !== 'Não exigida' ? ` e a habilitação exigida (${machine.licenseCategory})` : ''}. Sem custo de entrega.`
                  : `O proprietário entrega com prancha própria no primeiro dia, a partir das 7h. Frete de ${formatBRL(machine.deliveryFee)} já incluso no total.`}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="card px-4 py-1">
          <SummaryRow label={`${plural(days, 'diária', 'diárias')} × ${formatBRLShort(machine.dailyRate)}`} value={formatBRLShort(price.subtotal)} />
          {checkout.withOperator && <SummaryRow label="Operador" value={formatBRLShort(price.operatorFee)} />}
          <SummaryRow label={checkout.delivery === 'delivery' ? 'Entrega na propriedade' : 'Retirada no local'} value={deliveryFee > 0 ? formatBRL(deliveryFee) : 'Sem custo'} />
        </div>
      </div>

      <div className="action-bar lg:mt-2 lg:px-0">
        <button type="button" disabled={!checkout.delivery} onClick={() => navigate({ name: 'checkout', id: machineId, step: 'pagamento' })} className="btn btn-primary w-full">
          {checkout.delivery ? `Continuar · ${formatBRLShort(price.total)}` : 'Escolha uma opção'}
        </button>
      </div>

      <Sheet open={showAddresses} onClose={() => setShowAddresses(false)} title="Meus endereços">
        <div className="space-y-2 py-1">
          {addresses.map((a) => (
            <button key={a.id} type="button" onClick={() => { update({ addressId: a.id }); setShowAddresses(false); }} className={cn('opt-card', a.id === address?.id && 'is-active')}>
              <MapPin className="mt-0.5 size-5 shrink-0 text-green-600" />
              <span className="min-w-0 flex-1">
                <b className="block text-[14.5px] font-bold text-n-900">{a.label}</b>
                <span className="text-[12.5px] text-n-600">{a.line}, {a.city} · {a.distanceKm} km</span>
              </span>
              <Radio checked={a.id === address?.id} />
            </button>
          ))}
          <form
            className="card space-y-2.5 p-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!newAddr.label.trim() || !newAddr.line.trim()) return;
              addAddress({ ...newAddr, distanceKm: Math.round(5 + Math.random() * 30) });
              setNewAddr({ label: '', line: '', city: 'Petrolina/PE' });
            }}
          >
            <p className="flex items-center gap-1.5 text-[13.5px] font-bold text-n-900"><Plus className="size-4 text-green-600" /> Novo endereço</p>
            <input className="input h-11" placeholder="Nome (ex.: Sítio Boa Vista)" value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} required />
            <input className="input h-11" placeholder="Endereço / referência" value={newAddr.line} onChange={(e) => setNewAddr({ ...newAddr, line: e.target.value })} required />
            <input className="input h-11" placeholder="Cidade/UF" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} required />
            <button className="btn btn-secondary btn-sm w-full">Salvar endereço</button>
          </form>
        </div>
      </Sheet>
    </>
  );
}

/* ═══════════════════════ Etapa 3 · Pagamento (Figma 6:3532) ═══════════════════════ */

function PaymentStep({ machineId }: { machineId: string }) {
  const machine = getMachine(machineId)!;
  const owner = getOwner(machine.ownerId);
  const checkout = useAppStore((s) => s.checkout)!;
  const update = useAppStore((s) => s.updateCheckout);
  const addresses = useAppStore((s) => s.addresses);
  const cards = useAppStore((s) => s.cards);
  const addCard = useAppStore((s) => s.addCard);
  const createRental = useAppStore((s) => s.createRental);
  const pushToast = useAppStore((s) => s.pushToast);
  const user = useAuthStore((s) => s.user);

  const [paying, setPaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [couponInput, setCouponInput] = useState(checkout.coupon ?? '');
  const [couponError, setCouponError] = useState('');
  const [selectedCard, setSelectedCard] = useState<string | 'new'>(cards.find((c) => c.isDefault)?.id ?? cards[0]?.id ?? 'new');
  const [card, setCard] = useState({ number: '', holder: user?.name.toUpperCase() ?? '', expiry: '', cvv: '', save: true });
  const [pixSeconds, setPixSeconds] = useState(15 * 60);

  const days = daysBetween(checkout.startDate, checkout.endDate);
  const deliveryFee = checkout.delivery === 'delivery' ? machine.deliveryFee : 0;
  const price = computePrice(machine.dailyRate, deliveryFee, days, checkout.withOperator, checkout.coupon);
  const address = addresses.find((a) => a.id === checkout.addressId) ?? addresses[0];
  const place = checkout.delivery === 'pickup' ? owner.pickupAddress : `${address?.label} — ${address?.line}, ${address?.city}`;

  // Payload PIX "copia e cola" (demonstrativo, formato EMV simplificado)
  const pixCode = useMemo(() => {
    const amount = price.total.toFixed(2);
    return `00020126580014BR.GOV.BCB.PIX0136maqja-${machine.id}-${checkout.startDate}5204000053039865406${amount}5802BR5913MAQJA PAGTOS6009PETROLINA62070503***6304A1B2`;
  }, [price.total, machine.id, checkout.startDate]);

  useEffect(() => {
    if (checkout.paymentMethod !== 'pix') return;
    const t = setInterval(() => setPixSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [checkout.paymentMethod]);

  const copyPix = async () => {
    try {
      await navigator.clipboard.writeText(pixCode);
      setCopied(true);
      pushToast({ tone: 'success', title: 'Código PIX copiado', description: 'Cole no app do seu banco.' });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      pushToast({ tone: 'error', title: 'Não foi possível copiar' });
    }
  };

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    if (COUPONS[code]) {
      update({ coupon: code });
      setCouponError('');
      pushToast({ tone: 'success', title: 'Cupom aplicado', description: COUPONS[code].label });
    } else setCouponError('Cupom inválido ou expirado.');
  };

  const newCardValid = card.number.replace(/\D/g, '').length === 16 && card.holder.trim().length > 3 && /^\d{2}\/\d{2}$/.test(card.expiry) && card.cvv.length >= 3;
  const canPay = checkout.paymentMethod !== 'card' || selectedCard !== 'new' || newCardValid;
  const installmentOptions = [1, 2, 3, 6].filter((n) => price.total / n >= 50);

  const confirm = () => {
    if (!canPay || paying) return;
    setPaying(true);
    if (checkout.paymentMethod === 'card' && selectedCard === 'new' && card.save) {
      addCard({ brand: detectCardBrand(card.number), last4: card.number.replace(/\D/g, '').slice(-4), holder: card.holder.trim(), expiry: card.expiry });
    }
    setTimeout(() => {
      const rental = createRental({
        machineId: machine.id,
        startDate: checkout.startDate,
        endDate: checkout.endDate,
        days,
        delivery: checkout.delivery ?? 'pickup',
        addressId: checkout.delivery === 'delivery' ? (address?.id ?? null) : null,
        withOperator: checkout.withOperator,
        subtotal: price.subtotal,
        operatorFee: price.operatorFee,
        deliveryFee: price.deliveryFee,
        serviceFee: price.serviceFee,
        discount: price.discount,
        total: price.total,
        paymentMethod: checkout.paymentMethod,
        installments: checkout.paymentMethod === 'card' ? checkout.installments : 1,
      });
      setPaying(false);
      navigate({ name: 'confirmed', rentalId: rental.id });
    }, 1600);
  };

  const Method = ({ m, icon: Icon, title, desc }: { m: PaymentMethod; icon: typeof QrIcon; title: string; desc: string }) => {
    const active = checkout.paymentMethod === m;
    return (
      <button type="button" onClick={() => update({ paymentMethod: m, installments: 1 })} className={cn('opt-card items-center py-3', active && 'is-active')} aria-pressed={active}>
        <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', active ? 'bg-white text-green-600' : 'bg-n-50 text-n-700')}>
          <Icon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <b className="block text-[15px] font-bold text-n-900">{title}</b>
          <span className="text-[12.5px] text-n-600">{desc}</span>
        </span>
        <Radio checked={active} />
      </button>
    );
  };

  const brandLabel = { visa: 'Visa', mastercard: 'Mastercard', elo: 'Elo' };

  return (
    <>
      <TopBar title="Pagamento" subtitle="Confira antes de confirmar" onBack={() => navigate({ name: 'checkout', id: machineId, step: 'recebimento' })} className="lg:rounded-2xl" />
      <div className="space-y-3.5 px-4 py-4 lg:px-0">
        {/* Resumo da reserva */}
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <img src={machine.images[0].src} alt="" className="size-[52px] rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-[15.5px] font-bold text-n-900">{machine.name}</p>
              <p className="text-[12.5px] text-n-600">{owner.company}</p>
            </div>
            <button type="button" onClick={() => navigate({ name: 'machine', id: machine.id })} className="text-[13px] font-semibold text-n-600 hover:text-green-600">Ver</button>
          </div>
          <dl className="mt-3 space-y-2 border-t border-n-100 pt-3 text-[13.5px]">
            <div className="flex justify-between gap-4"><dt className="text-n-600">Período</dt><dd className="text-right font-semibold text-n-900">{formatRange(checkout.startDate, checkout.endDate)} · {plural(days, 'dia', 'dias')}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-n-600">Recebimento</dt><dd className="text-right font-semibold text-n-900">{checkout.delivery === 'pickup' ? 'Retirada no local' : 'Entrega na propriedade'}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-n-600">Local</dt><dd className="max-w-[60%] text-right font-semibold text-n-900">{place}</dd></div>
            {checkout.withOperator && <div className="flex justify-between gap-4"><dt className="text-n-600">Operador</dt><dd className="font-semibold text-n-900">Incluso</dd></div>}
          </dl>
        </div>

        {/* Totais */}
        <div className="card px-4 py-1">
          <SummaryRow label={`${plural(days, 'diária', 'diárias')} × ${formatBRLShort(machine.dailyRate)}`} value={formatBRLShort(price.subtotal)} />
          {checkout.withOperator && <SummaryRow label="Operador" value={formatBRLShort(price.operatorFee)} />}
          <SummaryRow label={checkout.delivery === 'delivery' ? 'Entrega na propriedade' : 'Retirada no local'} value={deliveryFee > 0 ? formatBRL(deliveryFee) : 'Sem custo'} />
          {price.serviceFee > 0 && <SummaryRow label="Taxa de serviço e seguro" value={formatBRL(price.serviceFee)} />}
          {price.discount > 0 && <SummaryRow label={<span className="text-green-700">Cupom {checkout.coupon}</span>} value={<span className="text-green-700">− {formatBRL(price.discount)}</span>} />}
          <div className="border-t border-n-100">
            <SummaryRow label="Total" value={formatBRLShort(price.total)} strong accent />
          </div>
        </div>

        {/* Cupom */}
        <div className="card p-3.5">
          <div className="flex items-center gap-2">
            <Tag className="size-4 shrink-0 text-green-600" />
            <input value={couponInput} onChange={(e) => { setCouponInput(e.target.value); setCouponError(''); }} placeholder="Cupom de desconto" className="h-9 min-w-0 flex-1 bg-transparent text-[14px] uppercase outline-none placeholder:normal-case placeholder:text-n-500" />
            {checkout.coupon ? (
              <button type="button" onClick={() => { update({ coupon: null }); setCouponInput(''); }} className="btn btn-neutral btn-sm h-8"><X className="size-3.5" /> Remover</button>
            ) : (
              <button type="button" onClick={applyCoupon} className="btn btn-soft btn-sm h-8">Aplicar</button>
            )}
          </div>
          {couponError && <p className="mt-1.5 text-[12px] text-danger-500">{couponError}</p>}
          {!checkout.coupon && !couponError && <p className="mt-1.5 text-[11.5px] text-n-500">Experimente SAFRA10 na sua primeira reserva.</p>}
        </div>

        {/* Forma de pagamento */}
        <div>
          <h3 className="mb-2 font-display text-[16px] font-bold text-n-900">Forma de pagamento</h3>
          <div className="space-y-2.5">
            <Method m="pix" icon={QrIcon} title="PIX" desc="Aprovação imediata" />
            <AnimatePresence initial={false}>
              {checkout.paymentMethod === 'pix' && (
                <motion.div key="pix" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="rounded-2xl border border-n-200 bg-n-25 p-4 text-center">
                    <div className="mx-auto inline-block rounded-2xl bg-white p-3 shadow-[var(--shadow-ds-2)]">
                      <QRCodeSVG value={pixCode} size={148} level="M" fgColor="#16241a" />
                    </div>
                    <p className="mt-3 text-[13px] text-n-600">Escaneie no app do seu banco ou use o código copia e cola</p>
                    <button type="button" onClick={copyPix} className={cn('btn btn-sm mt-3 w-full', copied ? 'btn-soft' : 'btn-neutral')}>
                      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                      {copied ? 'Código copiado' : 'Copiar código PIX'}
                    </button>
                    <p className="mt-2.5 text-[12px] text-n-500">
                      Código expira em <b className="text-n-800">{String(Math.floor(pixSeconds / 60)).padStart(2, '0')}:{String(pixSeconds % 60).padStart(2, '0')}</b>
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <Method m="card" icon={CreditCard} title="Cartão de crédito" desc={installmentOptions.length > 1 ? `Em até ${installmentOptions[installmentOptions.length - 1]}× sem juros` : 'À vista'} />
            <AnimatePresence initial={false}>
              {checkout.paymentMethod === 'card' && (
                <motion.div key="card" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="space-y-2.5 rounded-2xl border border-n-200 bg-n-25 p-3.5">
                    {cards.map((c) => (
                      <button key={c.id} type="button" onClick={() => setSelectedCard(c.id)} className={cn('flex w-full items-center gap-3 rounded-xl border-[1.5px] bg-white p-3 text-left', selectedCard === c.id ? 'border-green-500' : 'border-transparent')}>
                        <span className="grid h-8 w-11 place-items-center rounded-md bg-gradient-to-br from-n-800 to-n-950 text-[10px] font-extrabold uppercase text-white">{brandLabel[c.brand]}</span>
                        <span className="flex-1 text-[14px] font-semibold text-n-900">•••• {c.last4} <span className="ml-1 text-[12px] font-normal text-n-600">{c.expiry}</span></span>
                        <Radio checked={selectedCard === c.id} />
                      </button>
                    ))}
                    <button type="button" onClick={() => setSelectedCard('new')} className={cn('flex w-full items-center gap-3 rounded-xl border-[1.5px] bg-white p-3 text-left', selectedCard === 'new' ? 'border-green-500' : 'border-transparent')}>
                      <span className="grid h-8 w-11 place-items-center rounded-md bg-green-50 text-green-600"><Plus className="size-4" /></span>
                      <span className="flex-1 text-[14px] font-semibold text-n-900">Novo cartão</span>
                      <Radio checked={selectedCard === 'new'} />
                    </button>

                    {selectedCard === 'new' && (
                      <div className="space-y-2.5 pt-1">
                        {/* Cartão visual */}
                        <div className="relative h-[150px] overflow-hidden rounded-2xl bg-gradient-to-br from-green-700 via-green-800 to-green-950 p-4 text-white shadow-[var(--shadow-ds-3)]">
                          <div className="absolute -right-10 -top-14 size-44 rounded-full bg-lime-500/20" />
                          <div className="flex items-center justify-between">
                            <span className="h-7 w-9 rounded-md bg-gradient-to-br from-orange-300 to-orange-500" />
                            <span className="text-[12px] font-bold uppercase tracking-wider text-white/90">{brandLabel[detectCardBrand(card.number)]}</span>
                          </div>
                          <p className="mt-6 font-mono text-[18px] tracking-[0.12em]">{card.number || '•••• •••• •••• ••••'}</p>
                          <div className="mt-3 flex justify-between text-[11px] uppercase text-white/80">
                            <span className="truncate pr-3">{card.holder || 'NOME NO CARTÃO'}</span>
                            <span>{card.expiry || 'MM/AA'}</span>
                          </div>
                        </div>
                        <input inputMode="numeric" autoComplete="cc-number" className="input h-12" placeholder="Número do cartão" value={card.number} onChange={(e) => setCard({ ...card, number: maskCardNumber(e.target.value) })} />
                        <input autoComplete="cc-name" className="input h-12 uppercase" placeholder="Nome impresso no cartão" value={card.holder} onChange={(e) => setCard({ ...card, holder: e.target.value.toUpperCase() })} />
                        <div className="grid grid-cols-2 gap-2.5">
                          <input inputMode="numeric" autoComplete="cc-exp" className="input h-12" placeholder="Validade (MM/AA)" value={card.expiry} onChange={(e) => setCard({ ...card, expiry: maskExpiry(e.target.value) })} />
                          <input inputMode="numeric" autoComplete="cc-csc" className="input h-12" placeholder="CVV" maxLength={4} value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '') })} />
                        </div>
                        <label className="flex items-center gap-2 text-[13px] text-n-700">
                          <input type="checkbox" checked={card.save} onChange={(e) => setCard({ ...card, save: e.target.checked })} className="size-4 accent-green-600" /> Salvar cartão para as próximas reservas
                        </label>
                      </div>
                    )}

                    {installmentOptions.length > 1 && (
                      <div>
                        <p className="eyebrow mt-1">Parcelamento</p>
                        <div className="grid grid-cols-2 gap-2">
                          {installmentOptions.map((n) => (
                            <button key={n} type="button" onClick={() => update({ installments: n })} className={cn('rounded-xl border-[1.5px] bg-white px-3 py-2.5 text-left', checkout.installments === n ? 'border-green-500' : 'border-n-200')}>
                              <b className="block text-[14px] text-n-900">{n}× de {formatBRL(price.total / n)}</b>
                              <span className="text-[11.5px] text-n-600">{n === 1 ? 'à vista' : 'sem juros'}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <Method m="boleto" icon={Barcode} title="Boleto bancário" desc="Compensa em até 2 dias úteis" />
            <AnimatePresence initial={false}>
              {checkout.paymentMethod === 'boleto' && (
                <motion.div key="boleto" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="rounded-2xl border border-n-200 bg-n-25 p-4 text-[13px] text-n-600">
                    <p>O boleto será gerado após a confirmação e enviado para <b className="text-n-900">{user?.email}</b>. A reserva fica garantida por 2 dias úteis até a compensação.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <p className="flex items-start gap-2 px-1 text-[12px] text-n-600">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-green-600" />
          Pagamento protegido: o valor só é repassado ao proprietário depois que você recebe a máquina. Ambiente de demonstração, nenhuma cobrança real é feita.
        </p>
        <p className="flex items-center gap-2 px-1 text-[12px] text-n-600"><UserRound className="size-4 text-green-600" /> Reservando como <b className="text-n-900">{user?.name}</b></p>
      </div>

      <div className="action-bar lg:mt-2 lg:px-0">
        <div className="shrink-0 pl-1 pr-2">
          <p className="text-[11px] text-n-600">Total</p>
          <p className="font-display text-[18px] font-extrabold leading-none text-orange-500">{formatBRLShort(price.total)}</p>
        </div>
        <button type="button" onClick={confirm} disabled={!canPay || paying} className="btn btn-primary flex-1">
          {paying ? (
            <>
              <svg className="size-5 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
              Processando…
            </>
          ) : (
            <>Confirmar pagamento <ChevronRight className="size-4" /></>
          )}
        </button>
      </div>
    </>
  );
}
