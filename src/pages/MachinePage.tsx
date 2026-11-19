import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CalendarCheck, CalendarDays, CheckCircle2, ChevronRight, Clock, MessageCircle, Share2, ShieldCheck, Star, Wrench, Zap } from 'lucide-react';
import { categorySingular, getMachine, getOwner } from '../data/mockData';
import { goBack, navigate, useAppStore, useEffectiveStatus } from '../store/appStore';
import { startChat } from '../lib/chat';
import { useIsDesktop, useMachineRating, useMachineReviews } from '../lib/hooks';
import { addDaysISO, cn, formatBRL, formatBRLShort, formatDate, formatKm, formatRating, plural, todayISO } from '../lib/format';
import Calendar from '../components/Calendar';
import MachineGallery from '../components/MachineGallery';
import { FavoriteButton, OwnerAvatar, SectionTitle, Sheet, StarInput, Stars, StatusBadge, statusLabel } from '../components/ui';

/** Figma 6:2312 — página da máquina. */
export default function MachinePage({ id }: { id: string }) {
  const machine = getMachine(id);
  const status = useEffectiveStatus(id);
  const isDesktop = useIsDesktop();
  const startCheckout = useAppStore((s) => s.startCheckout);
  const pushToast = useAppStore((s) => s.pushToast);
  const addReview = useAppStore((s) => s.addReview);
  const rentals = useAppStore((s) => s.rentals);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [reviewStars, setReviewStars] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [calRange, setCalRange] = useState<{ start: string; end: string }>({ start: '', end: '' });

  const safeMachine = machine ?? ({ id: '', rating: 0, reviewCount: 0 } as NonNullable<typeof machine>);
  const { rating, count } = useMachineRating(safeMachine);
  const reviews = useMachineReviews(id);

  useEffect(() => {
    if (!machine) navigate({ name: 'map' });
  }, [machine]);

  const busyThisMonth = useMemo(() => {
    if (!machine) return 0;
    const ym = todayISO().slice(0, 7);
    const mine = rentals.filter((r) => r.machineId === machine.id && r.status !== 'cancelled' && r.startDate.startsWith(ym)).reduce((a, r) => a + r.days, 0);
    return machine.busyDates.filter((d) => d.startsWith(ym)).length + mine;
  }, [machine, rentals]);

  if (!machine) return null;
  const owner = getOwner(machine.ownerId);
  const canRent = status === 'available' || status === 'scheduled';
  const hasRented = rentals.some((r) => r.machineId === machine.id && r.status !== 'cancelled');

  const reserve = (preset?: { startDate: string; endDate: string }) => {
    startCheckout(machine.id, preset);
    navigate({ name: 'checkout', id: machine.id, step: preset ? 'recebimento' : 'periodo' });
  };
  const pickupNow = () => {
    const start = todayISO();
    reserve({ startDate: start, endDate: addDaysISO(start, Math.max(0, machine.minDays - 1)) });
  };
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: machine.name, text: `${machine.name} por ${formatBRLShort(machine.dailyRate)}/dia no MaqJá`, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        pushToast({ tone: 'success', title: 'Link copiado', description: 'Cole onde quiser compartilhar.' });
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) pushToast({ tone: 'error', title: 'Não foi possível compartilhar' });
    }
  };

  const overlayBtn = 'grid size-[38px] place-items-center rounded-full bg-white/95 text-n-900 shadow-[var(--shadow-ds-3)] active:scale-95';

  const specs: Array<[string, string, boolean?]> = [
    ['Ano', String(machine.year)],
    ['Modelo', machine.model],
    ['Potência', machine.power],
    ['Horas trabalhadas', `${machine.hoursUsed.toLocaleString('pt-BR')} h`],
    ['Combustível', machine.fuelType],
    ['Transmissão', machine.transmission],
    ['Habilitação necessária', machine.licenseCategory, true],
    ['Implementos disponíveis', machine.includes, true],
  ];

  const bookingBox = (
    <div className="card p-5">
      <div className="flex items-end justify-between">
        <p className="price-lg">
          {formatBRLShort(machine.dailyRate)} <span className="font-sans text-sm font-medium tracking-normal text-n-600">/ diária</span>
        </p>
        <span className="flex items-center gap-1 text-sm text-n-600">
          <Star className="size-4 fill-orange-500 text-orange-500" />
          <b className="text-n-900">{formatRating(rating)}</b> ({count})
        </span>
      </div>
      <ul className="mt-4 space-y-2 text-[13.5px] text-n-700">
        <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-green-500" /> Período mínimo: {plural(machine.minDays, 'diária', 'diárias')}</li>
        <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-green-500" /> {machine.delivers ? `Entrega na propriedade por ${formatBRL(machine.deliveryFee)}` : 'Somente retirada no local'}</li>
        <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-green-500" /> {machine.operatorAvailable ? 'Operador disponível (opcional)' : 'Sem operador'}</li>
      </ul>
      <div className="mt-5 flex flex-col gap-2.5">
        <button type="button" onClick={() => reserve()} disabled={!canRent} className="btn btn-primary w-full">Reservar</button>
        <button type="button" onClick={pickupNow} disabled={status !== 'available'} className="btn btn-secondary w-full"><Zap className="size-4" /> Pegar agora</button>
      </div>
      <p className="mt-3 flex items-start gap-2 text-[12px] text-n-600"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-green-500" /> Você só é cobrado após a confirmação do proprietário. Cancelamento grátis até 24h antes.</p>
    </div>
  );

  return (
    <div className="page-scroll has-action-bar bg-n-50">
      <div className="mx-auto w-full lg:max-w-[1120px] lg:px-8 lg:py-6">
        {/* Breadcrumb (desktop) */}
        <div className="crumbs mb-4 hidden lg:flex">
          <button type="button" onClick={() => navigate({ name: 'map' })}>Início</button>
          <ChevronRight className="size-3.5" />
          <button type="button" onClick={() => navigate({ name: 'search' })}>{machine.category}</button>
          <ChevronRight className="size-3.5" />
          <b>{machine.name}</b>
        </div>

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-10">
          <div className="min-w-0">
            {/* Hero */}
            <MachineGallery images={machine.images} alt={machine.name} className="h-[230px] sm:h-[300px] lg:h-[440px] lg:rounded-3xl">
              <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between lg:hidden" style={{ top: 'max(env(safe-area-inset-top), 12px)' }}>
                <button type="button" onClick={() => goBack({ name: 'map' })} className={cn(overlayBtn, 'pointer-events-auto')} aria-label="Voltar">
                  <ArrowLeft className="size-5" />
                </button>
                <div className="pointer-events-auto flex gap-2">
                  <button type="button" onClick={share} className={overlayBtn} aria-label="Compartilhar">
                    <Share2 className="size-[18px]" />
                  </button>
                  <FavoriteButton machineId={machine.id} className="size-[38px] [&_svg]:size-[19px]" />
                </div>
              </div>
            </MachineGallery>

            <div className="flex flex-col gap-[18px] px-5 pb-5 pt-4 lg:px-0">
              {/* Badges + título */}
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap gap-1.5">
                  <StatusBadge status={status} />
                  <span className="badge badge-pill badge-brand">{categorySingular[machine.category]}</span>
                  <span className="badge badge-pill badge-teal">
                    <Clock className="size-3" /> Anunciada há {plural(machine.listedDaysAgo, 'dia', 'dias')}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <h1 className="font-display text-[22px] font-extrabold leading-tight text-n-900 lg:text-[30px]">{machine.name}</h1>
                  <div className="hidden items-center gap-2 lg:flex">
                    <button type="button" onClick={share} className="btn btn-neutral btn-sm"><Share2 className="size-4" /> Compartilhar</button>
                    <FavoriteButton machineId={machine.id} variant="plain" />
                  </div>
                </div>
                <p className="flex items-center gap-1.5 text-[13.5px] text-n-600">
                  <svg className="size-3.5 text-n-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
                  {machine.location.city}, {machine.location.state} · {formatKm(machine.location.distanceKm)} de você
                </p>
                <p className="flex items-center gap-2.5 text-[13px]">
                  <span className="flex items-center gap-1 font-semibold text-n-900"><Star className="size-3.5 fill-orange-500 text-orange-500" /> {formatRating(rating)}</span>
                  <button type="button" onClick={() => document.getElementById('avaliacoes')?.scrollIntoView({ behavior: 'smooth' })} className="text-n-600 underline-offset-2 hover:underline">{plural(count, 'avaliação', 'avaliações')}</button>
                </p>
              </div>

              {/* Painel de preço */}
              <div className="price-panel">
                <div>
                  <small>Valor da diária</small>
                  <p className="font-display text-[26px] font-extrabold leading-none text-orange-500">{formatBRLShort(machine.dailyRate)}</p>
                </div>
                <div className="text-right">
                  <small>{machine.delivers ? 'Entrega estimada' : 'Entrega'}</small>
                  <p className="font-display text-[15px] font-bold text-n-900">{machine.delivers ? formatBRLShort(machine.deliveryFee) : 'Só retirada'}</p>
                </div>
              </div>

              {/* Tiles */}
              <div className="flex gap-2.5">
                <div className="info-tile">
                  <CalendarCheck className="size-5" />
                  <div>
                    <small>Disponível há</small>
                    <b>{plural(machine.listedDaysAgo, 'dia', 'dias')}</b>
                  </div>
                </div>
                <div className="info-tile">
                  <Wrench className="size-5" />
                  <div>
                    <small>Última manutenção</small>
                    <b>há {plural(machine.lastMaintenanceMonthsAgo, 'mês', 'meses')}</b>
                  </div>
                </div>
              </div>

              {/* Informações */}
              <div>
                <SectionTitle>Informações da máquina</SectionTitle>
                <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] bg-green-500/12">
                  {specs.map(([k, v, full]) => (
                    <div key={k} className={cn('bg-white px-3.5 py-3', full && 'col-span-2')}>
                      <small className="block text-[11.5px] tracking-[0.02em] text-n-600">{k}</small>
                      <b className="font-display text-[14px] font-bold text-n-900">{v}</b>
                    </div>
                  ))}
                </div>
              </div>

              {/* Descrição */}
              <div>
                <SectionTitle>Função e descrição</SectionTitle>
                <p className="text-[14.5px] leading-relaxed text-n-600">{machine.description}</p>
                {machine.features.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {machine.features.map((f) => (
                      <span key={f} className="badge badge-pill badge-brand h-7 text-[12.5px]">
                        <CheckCircle2 className="size-3" /> {f}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Proprietário */}
              <div>
                <SectionTitle>Proprietário</SectionTitle>
                <div className="card p-4">
                  <div className="flex items-center gap-3">
                    <OwnerAvatar owner={owner} size="size-16" showVerified={false} />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-[16px] font-bold text-n-900">{owner.company}</p>
                      <p className="mt-0.5 flex items-center gap-2 text-[12.5px] text-n-600">
                        <span className="flex items-center gap-1 font-semibold text-n-900"><Star className="size-3.5 fill-orange-500 text-orange-500" /> {formatRating(owner.rating)}</span>
                        {owner.rentals} locações
                      </p>
                      {owner.verified && <p className="mt-1 flex items-center gap-1 text-[12px] font-semibold text-green-600"><ShieldCheck className="size-3.5" /> Identidade verificada</p>}
                    </div>
                  </div>
                  <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-n-600"><Clock className="size-3.5" /> Na plataforma desde {owner.memberSince} · {owner.responseTime}</p>
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => pushToast({ tone: 'info', title: owner.company, description: `${owner.rentals} locações · ${owner.pickupAddress}` })} className="btn btn-secondary btn-sm flex-1 h-[42px]">Ver perfil</button>
                    <button type="button" onClick={() => startChat(machine.id)} className="btn btn-primary btn-sm flex-1 h-[42px]"><MessageCircle className="size-4" /> Conversar</button>
                  </div>
                </div>
              </div>

              {/* Disponibilidade */}
              <div>
                <SectionTitle>Disponibilidade</SectionTitle>
                <button type="button" onClick={() => setShowCalendar(true)} className="card flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-n-25">
                  <CalendarDays className="size-[22px] text-green-600" />
                  <span className="min-w-0 flex-1">
                    <b className="block font-display text-[14.5px] font-bold text-n-900">Ver calendário e escolher datas</b>
                    <span className="text-[12.5px] text-n-600">{busyThisMonth > 0 ? `${plural(busyThisMonth, 'dia já reservado', 'dias já reservados')} neste mês` : 'Agenda livre neste mês'}</span>
                  </span>
                  <ChevronRight className="size-[18px] text-n-400" />
                </button>
              </div>

              {/* Avaliações */}
              <div id="avaliacoes" className="scroll-mt-20">
                <SectionTitle action={hasRented ? <button type="button" onClick={() => setShowReview(true)} className="text-[13px] font-semibold text-green-600">Avaliar</button> : undefined}>Avaliações</SectionTitle>
                <div className="card mb-3 flex items-center gap-5 p-4">
                  <div className="text-center">
                    <p className="font-display text-[40px] font-extrabold leading-none text-n-900">{formatRating(rating)}</p>
                    <Stars value={rating} size="size-3.5" />
                    <p className="mt-1 text-[11.5px] text-n-600">{count} avaliações</p>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {[5, 4, 3, 2, 1].map((s) => {
                      const pct = s === 5 ? 78 : s === 4 ? 14 : s === 3 ? 5 : s === 2 ? 2 : 1;
                      return (
                        <div key={s} className="flex items-center gap-2 text-[11px] text-n-600">
                          <span className="w-3 text-right font-semibold">{s}</span>
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-n-100"><div className="h-full rounded-full bg-orange-500" style={{ width: `${pct}%` }} /></div>
                          <span className="w-7">{pct}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="space-y-2.5">
                  {reviews.slice(0, 4).map((rev) => (
                    <div key={rev.id} className="card flex gap-3 p-4">
                      <div className="grid size-10 shrink-0 place-items-center rounded-full bg-green-100 font-display font-bold text-green-700">{rev.author.charAt(0)}</div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-n-900">{rev.author}</h4>
                          <span className="text-xs text-n-500">{formatDate(rev.date, { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                        </div>
                        <Stars value={rev.rating} size="size-3" />
                        <p className="mt-1.5 text-[13.5px] leading-relaxed text-n-600">{rev.comment}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Buy-box (desktop) */}
          {isDesktop && <div className="sticky top-6">{bookingBox}</div>}
        </div>
      </div>

      {/* Barra de ação (mobile) — Figma: "Pegar agora" + "Reservar" */}
      {!isDesktop && (
        <div className="action-bar">
          <button type="button" onClick={pickupNow} disabled={status !== 'available'} className="btn btn-secondary flex-1">Pegar agora</button>
          <button type="button" onClick={() => reserve()} disabled={!canRent} className="btn btn-primary flex-1">{canRent ? 'Reservar' : statusLabel(status)}</button>
        </div>
      )}

      {/* Sheet: calendário */}
      <Sheet open={showCalendar} onClose={() => setShowCalendar(false)} title="Disponibilidade">
        <Calendar machineId={machine.id} startDate={calRange.start} endDate={calRange.end} minDays={machine.minDays} onChange={(start, end) => setCalRange({ start, end })} />
        <button
          type="button"
          disabled={!calRange.start}
          onClick={() => {
            setShowCalendar(false);
            reserve({ startDate: calRange.start, endDate: calRange.end });
          }}
          className="btn btn-primary mt-4 w-full"
        >
          {calRange.start ? `Reservar ${formatDate(calRange.start)}${calRange.end !== calRange.start ? ` → ${formatDate(calRange.end)}` : ''}` : 'Selecione as datas'}
        </button>
      </Sheet>

      {/* Sheet: avaliar */}
      <Sheet open={showReview} onClose={() => setShowReview(false)} title="Avaliar máquina">
        <div className="space-y-4 py-1">
          <StarInput value={reviewStars} onChange={setReviewStars} />
          <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} rows={4} placeholder="Como foi a experiência com esta máquina?" className="input h-auto py-3" />
          <button
            type="button"
            disabled={reviewText.trim().length < 5}
            onClick={() => {
              addReview({ machineId: machine.id, author: 'Você', rating: reviewStars, comment: reviewText.trim() });
              setShowReview(false);
              setReviewText('');
            }}
            className="btn btn-primary w-full"
          >
            Publicar avaliação
          </button>
        </div>
      </Sheet>
    </div>
  );
}
