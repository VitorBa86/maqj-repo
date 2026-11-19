import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { CalendarPlus, Check, MessageCircle, QrCode } from 'lucide-react';
import { getMachine, getOwner } from '../data/mockData';
import { navigate, useAppStore } from '../store/appStore';
import { startChat } from '../lib/chat';
import { formatBRLShort, formatDate, plural } from '../lib/format';

const paymentLabel = { pix: 'PIX', card: 'Cartão de crédito', boleto: 'Boleto' };

/** Figma 6:3908 — Reserva confirmada. */
export default function ConfirmedPage({ rentalId }: { rentalId: string }) {
  const rental = useAppStore((s) => s.rentals.find((r) => r.id === rentalId));
  const addresses = useAppStore((s) => s.addresses);
  const machine = getMachine(rental?.machineId);
  const clearCheckout = useAppStore((s) => s.clearCheckout);

  // Clear only after leaving CheckoutPage: clearing there restarts its draft
  // before the asynchronous hashchange, sending payment back to the calendar.
  useEffect(() => {
    if (rental && machine) clearCheckout();
  }, [rental, machine, clearCheckout]);

  useEffect(() => {
    if (!rental || !machine) navigate({ name: 'reservations' });
  }, [rental, machine]);
  if (!rental || !machine) return null;

  const owner = getOwner(machine.ownerId);
  const address = addresses.find((a) => a.id === rental.addressId);
  const place = rental.delivery === 'pickup' ? owner.pickupAddress : address ? `${address.label} — ${address.line}, ${address.city}` : 'Endereço informado';

  const addToCalendar = () => {
    const fmt = (iso: string) => iso.replace(/-/g, '');
    const end = new Date(rental.endDate);
    end.setDate(end.getDate() + 2);
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', `SUMMARY:MaqJá · ${machine.name}`, `DTSTART;VALUE=DATE:${fmt(rental.startDate)}`, `DTEND;VALUE=DATE:${fmt(end.toISOString().slice(0, 10))}`, `LOCATION:${place}`, `DESCRIPTION:Reserva ${rental.code}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `maqja-${rental.code}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const row = (k: string, v: string) => (
    <div className="flex items-start justify-between gap-4 border-b border-n-100 py-3 text-[13.5px] last:border-b-0">
      <dt className="text-n-600">{k}</dt>
      <dd className="max-w-[62%] text-right font-semibold text-n-900">{v}</dd>
    </div>
  );

  return (
    <div className="page-scroll has-action-bar bg-n-50">
      <div className="mx-auto w-full max-w-[560px] px-4 pb-6 pt-8 lg:pt-14" style={{ paddingTop: 'max(env(safe-area-inset-top), 32px)' }}>
        <div className="flex flex-col items-center text-center">
          <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }} className="success-mark size-[92px]">
            <div className="size-[66px]">
              <Check className="size-8" strokeWidth={3} />
            </div>
          </motion.div>
          <h1 className="mt-5 font-display text-[24px] font-extrabold text-n-900">Reserva confirmada!</h1>
          <p className="mt-1.5 max-w-xs text-[14.5px] text-n-600">O proprietário já foi avisado e vai confirmar em instantes.</p>
          <span className="mt-4 rounded-full bg-orange-50 px-4 py-1.5 font-display text-[15px] font-extrabold tracking-wide text-orange-600">#{rental.code}</span>
        </div>

        <dl className="card mt-6 px-4 py-1">
          {row('Máquina', machine.name)}
          {row('Proprietário', owner.company)}
          {row('Período', `${formatDate(rental.startDate)} a ${formatDate(rental.endDate)} (${plural(rental.days, 'dia', 'dias')})`)}
          {row('Recebimento', rental.delivery === 'pickup' ? 'Retirada no local' : 'Entrega na propriedade')}
          {row('Local', place)}
          {row('Pagamento', `${paymentLabel[rental.paymentMethod]}${rental.installments > 1 ? ` · ${rental.installments}×` : ''}`)}
          {row('Total pago', formatBRLShort(rental.total))}
        </dl>

        <div className="mt-3 space-y-2.5">
          <div className="card flex items-center gap-3 p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-green-50 text-green-600"><MessageCircle className="size-5" /></span>
            <div className="min-w-0 flex-1">
              <p className="text-[14.5px] font-bold text-n-900">Combine os detalhes</p>
              <p className="text-[12.5px] text-n-600">Fale com {owner.company} sobre horário e acesso.</p>
            </div>
            <button type="button" onClick={() => startChat(machine.id)} className="btn btn-secondary btn-sm">Abrir</button>
          </div>
          <div className="card flex items-center gap-3 p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-green-50 text-green-600"><QrCode className="size-5" /></span>
            <div className="min-w-0 flex-1">
              <p className="text-[14.5px] font-bold text-n-900">QR Code da retirada</p>
              <p className="text-[12.5px] text-n-600">Mostre ao proprietário ou escaneie o QR colado na máquina.</p>
            </div>
            <button type="button" onClick={() => navigate({ name: 'reservation', id: rental.id })} className="btn btn-secondary btn-sm">Ver</button>
          </div>
          <div className="card flex items-center gap-3 p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-green-50 text-green-600"><CalendarPlus className="size-5" /></span>
            <div className="min-w-0 flex-1">
              <p className="text-[14.5px] font-bold text-n-900">Adicionar à agenda</p>
              <p className="text-[12.5px] text-n-600">Lembrete de início e devolução.</p>
            </div>
            <button type="button" onClick={addToCalendar} className="btn btn-secondary btn-sm">Salvar</button>
          </div>
        </div>
      </div>

      <div className="action-bar flex-col gap-2 lg:mx-auto lg:max-w-[560px] lg:px-4">
        <button type="button" onClick={() => navigate({ name: 'reservation', id: rental.id })} className="btn btn-primary w-full">Ver minha reserva</button>
        <button type="button" onClick={() => navigate({ name: 'map' })} className="btn btn-ghost w-full text-n-700">Voltar ao início</button>
      </div>
    </div>
  );
}
