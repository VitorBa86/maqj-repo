import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { getMachine } from '../data/mockData';
import { cn, parseISODate, toISODate, todayISO } from '../lib/format';

const WEEK = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];

/**
 * Figma 6:2906 / 6:2652 — calendário de período com range, dias ocupados riscados.
 */
export default function Calendar({
  machineId,
  startDate,
  endDate,
  onChange,
  minDays = 1,
}: {
  machineId: string;
  startDate: string;
  endDate: string;
  onChange: (start: string, end: string) => void;
  minDays?: number;
}) {
  const [month, setMonth] = useState(() => {
    const base = startDate ? parseISODate(startDate) : new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const rentals = useAppStore((s) => s.rentals);
  const machine = getMachine(machineId);

  const busy = useMemo(() => {
    const set = new Set(machine?.busyDates ?? []);
    rentals
      .filter((r) => r.machineId === machineId && r.status !== 'cancelled' && r.status !== 'completed')
      .forEach((r) => {
        for (let d = parseISODate(r.startDate); toISODate(d) <= r.endDate; d.setDate(d.getDate() + 1)) set.add(toISODate(d));
      });
    return set;
  }, [rentals, machineId, machine]);

  const today = todayISO();
  const first = month;
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const blanks = first.getDay();
  const prevDisabled = month <= new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const rangeHasBusy = (a: string, b: string) => {
    for (let d = parseISODate(a); toISODate(d) <= b; d.setDate(d.getDate() + 1)) if (busy.has(toISODate(d))) return true;
    return false;
  };

  const pick = (date: string) => {
    // 1º toque: início · 2º toque: devolução (se válido) · senão reinicia
    if (!startDate || (startDate && endDate && startDate !== endDate) || date < startDate) {
      onChange(date, date);
      return;
    }
    if (rangeHasBusy(startDate, date)) {
      onChange(date, date);
      return;
    }
    onChange(startDate, date);
  };

  const selecting = startDate && startDate === endDate;

  return (
    <div className="card p-4">
      <div className="mb-3 flex items-center justify-between">
        <button type="button" disabled={prevDisabled} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="icon-btn size-9 bg-n-50 disabled:opacity-40" aria-label="Mês anterior">
          <ChevronLeft className="size-4" />
        </button>
        <b className="font-display text-[15px] capitalize text-n-900">{month.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(' de ', ' de ')}</b>
        <button type="button" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="icon-btn size-9 bg-n-50 text-green-600" aria-label="Próximo mês">
          <ChevronRight className="size-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 text-center">
        {WEEK.map((d) => (
          <span key={d} className="py-2 text-[11px] font-semibold tracking-wide text-n-600">
            {d}
          </span>
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <span key={`b${i}`} />
        ))}
        {Array.from({ length: count }, (_, i) => {
          const date = toISODate(new Date(month.getFullYear(), month.getMonth(), i + 1));
          const isBusy = busy.has(date);
          const disabled = isBusy || date < today;
          const inRange = !!startDate && !!endDate && date >= startDate && date <= endDate;
          const isStart = date === startDate;
          const isEnd = date === endDate;
          return (
            <button
              key={date}
              type="button"
              disabled={disabled}
              aria-pressed={inRange}
              aria-label={`${i + 1}${isBusy ? ', indisponível' : ''}`}
              onClick={() => pick(date)}
              className={cn('cal-day', inRange && 'is-in-range', isStart && 'is-start', isEnd && 'is-end', (isStart || isEnd) && 'is-edge')}
            >
              <span>{i + 1}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center gap-4 border-t border-n-100 pt-3 text-[11.5px] text-n-600">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-green-500" /> Período escolhido
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-n-200" /> Indisponível
        </span>
        <span className="ml-auto" role="status">
          {selecting ? (minDays > 1 ? `Escolha a devolução (mín. ${minDays} diárias)` : 'Agora a devolução') : ''}
        </span>
      </div>
    </div>
  );
}
