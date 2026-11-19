import { useState } from 'react';
import { useAppStore } from '../store/appStore';
import { toISODate, todayISO, formatDate } from '../lib/format';

export default function AvailabilityCalendar({ machineId, startDate, endDate, onChange }: { machineId: string; startDate: string; endDate: string; onChange: (start: string, end: string) => void }) {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectingEnd, setSelectingEnd] = useState(false);
  const rentals = useAppStore(s => s.rentals).filter(r => r.machineId === machineId && r.status !== 'cancelled' && r.status !== 'completed');
  const occupied = (date: string) => rentals.some(r => r.startDate <= date && r.endDate >= date);
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  return <section className="card mt-6 p-5">
    <h2 className="text-lg font-bold">Calendário de disponibilidade</h2>
    <p className="mt-1 text-sm text-n-600">Selecione o início e a devolução. Dias riscados estão ocupados.</p>
    <div className="my-4 flex items-center justify-between">
      <button className="icon-btn" aria-label="Mês anterior" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth()-1,1))}>‹</button>
      <b className="capitalize">{month.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</b>
      <button className="icon-btn" aria-label="Próximo mês" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth()+1,1))}>›</button>
    </div>
    <div className="grid grid-cols-7 gap-1 text-center">
      {['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(d => <span key={d} className="py-2 text-xs text-n-500">{d}</span>)}
      {Array.from({length: month.getDay()}, (_,i) => <span key={`blank-${i}`} />)}
      {Array.from({length:count},(_,i) => {
        const date = toISODate(new Date(month.getFullYear(),month.getMonth(),i+1));
        const busy = occupied(date); const disabled = busy || date < todayISO();
        return <button key={date} disabled={disabled} aria-label={`${formatDate(date, {day:'numeric',month:'long',year:'numeric'})}${busy ? ', ocupado' : ''}`} aria-pressed={date >= startDate && date <= endDate}
          className={`h-11 rounded-lg text-sm disabled:text-n-300 ${busy ? 'bg-n-100 line-through' : date >= startDate && date <= endDate ? 'bg-green-500 text-white' : 'hover:bg-green-50'}`}
          onClick={() => {
            if (!selectingEnd || date < startDate || rentals.some(r => r.startDate <= date && r.endDate >= startDate)) { onChange(date,date); setSelectingEnd(true); }
            else {onChange(startDate,date);setSelectingEnd(false);}
          }}>{i+1}</button>;
      })}
    </div>
    <p className="mt-3 text-xs text-n-600" role="status">{selectingEnd ? 'Agora selecione a devolução.' : 'Selecione o primeiro dia do aluguel.'}</p>
    {rentals.length > 0 && <div className="mt-4 border-t border-n-100 pt-3"><h3 className="text-sm font-semibold">Períodos ocupados</h3>{rentals.map(r => <p key={r.id} className="mt-2 text-sm text-n-600">{formatDate(r.startDate)} — {formatDate(r.endDate)} · Reserva confirmada</p>)}</div>}
  </section>;
}
