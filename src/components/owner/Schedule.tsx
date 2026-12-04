import { useState } from 'react';
import type { FormEvent } from 'react';
import { CalendarDays, MapPin, Plus } from 'lucide-react';
import { daysBetween, formatBRL, todayISO } from '../../lib/format';
import { addPeriod, editEquipment, entries, displayDate } from './data';
import type { Equipment, Period, SaveFleet } from './data';
import { Field } from './EquipmentForm';

export default function Schedule({ fleet, save, addEquipment }: { fleet: Equipment[]; save: SaveFleet; addEquipment: () => void }) {
  const [open, setOpen] = useState(false);
  const [id, setId] = useState(fleet[0]?.id ?? '');
  const [kind, setKind] = useState<Period['kind']>('rental');
  const [start, setStart] = useState(todayISO);
  const [end, setEnd] = useState(todayISO);
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState(false);
  const item = fleet.find(e => e.id === id);
  const rows = entries(fleet).filter(({ equipment }) => filter === 'all' || equipment.id === filter);
  const reset = () => { setOpen(false); setStart(todayISO()); setEnd(todayISO()); setKind('rental'); };
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!item || busy) return;
    const d = new FormData(event.currentTarget);
    const period: Period = { id: crypto.randomUUID(), kind, start, end, client: String(d.get('client') ?? '').trim(),
      location: String(d.get('location') ?? '').trim(), paid: false, cancelled: false, totalCents: 0 };
    setBusy(true);
    const ok = await save(f => editEquipment(f, id, e => addPeriod(e, period)), 'Compromisso registrado.');
    setBusy(false);
    if (ok) reset();
  }
  async function cancel(e: Equipment, p: Period) {
    if (!window.confirm(p.kind === 'rental' ? 'Cancelar este aluguel e liberar as datas?' : 'Liberar este período bloqueado?')) return;
    await save(f => editEquipment(f, e.id, current => {
      if (current.periods.find(row => row.id === p.id)?.paid) throw new Error('Desfaça o recebimento em Finanças antes de cancelar.');
      return { ...current, periods: current.periods.map(row => row.id === p.id ? { ...row, cancelled: true } : row) };
    }), 'Datas liberadas.');
  }
  return <section>
    <div className="ow-section-head"><div><h2 className="ow-title">Organização</h2><p>Agenda de aluguéis e bloqueios da frota.</p></div>
      {fleet.length > 0 && !open && <button className="btn btn-primary" onClick={() => setOpen(true)}><Plus size={17}/> Registrar período</button>}</div>
    {open && <form className="ow-form ow-card" onSubmit={submit}><fieldset><legend>Novo compromisso</legend>
      <div className="ow-fields">
        <Field label="Equipamento"><select value={id} onChange={e => setId(e.target.value)}>{fleet.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select></Field>
        <Field label="Tipo de compromisso"><select value={kind} onChange={e => setKind(e.target.value as Period['kind'])}><option value="rental">Aluguel</option><option value="block">Bloqueio / manutenção</option></select></Field>
        <Field label="Data inicial"><input type="date" required value={start} onChange={e => { setStart(e.target.value); if (end < e.target.value) setEnd(e.target.value); }}/></Field>
        <Field label="Data final"><input type="date" required min={start} value={end} onChange={e => setEnd(e.target.value)}/></Field>
        {kind === 'rental' && <Field label="Nome do locatário"><input name="client" required pattern=".*\S.*" maxLength={100}/></Field>}
        <Field label={kind === 'rental' ? 'Local de uso' : 'Motivo ou local do bloqueio'}><input name="location" required pattern=".*\S.*" maxLength={160}/></Field>
      </div></fieldset>
      {kind === 'rental' && item && <div className="ow-estimate"><span>{daysBetween(start, end)} diária(s) × {formatBRL(item.rate)}</span><strong>{formatBRL(daysBetween(start, end) * item.rate)}</strong></div>}
      <div className="ow-actions"><button type="button" className="btn btn-neutral" onClick={reset}>Cancelar</button><button disabled={busy} className="btn btn-primary">Salvar período</button></div>
    </form>}
    {fleet.length > 0 && <label className="ow-filter">Filtrar agenda<select value={filter} onChange={e => setFilter(e.target.value)}><option value="all">Todos os equipamentos</option>{fleet.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select></label>}
    {rows.length === 0 ? <div className="ow-empty"><CalendarDays/><h3>Agenda livre</h3><p>{fleet.length ? 'Registre um aluguel ou bloqueie datas para manutenção.' : 'Cadastre um equipamento para começar a organizar os aluguéis.'}</p>
      {!fleet.length && <button className="ow-link" onClick={addEquipment}>Cadastrar equipamento</button>}</div>
    : <ul className="ow-list">{rows.map(({ equipment: e, period: p }) => <li key={p.id} className="ow-row">
      <span className="ow-date-tile"><small>{new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone:'UTC' }).format(new Date(p.start + 'T12:00:00Z')).replace('.', '')}</small><b>{p.start.slice(-2)}</b></span>
      <div className="ow-grow"><strong>{e.name}</strong><p>{displayDate(p.start)} a {displayDate(p.end)}{p.client && ' · ' + p.client}</p>
        <p><MapPin size={13}/> {p.location}</p></div>
      <span className={'ow-pill ' + (p.kind === 'rental' && !p.cancelled ? 'ow-green' : '')}>{p.cancelled ? 'Cancelado' : p.kind === 'rental' ? 'Aluguel' : 'Bloqueio'}</span>
      {!p.cancelled && <button className="ow-link" onClick={() => cancel(e, p)}>{p.kind === 'rental' ? 'Cancelar aluguel' : 'Liberar datas'}</button>}
    </li>)}</ul>}
  </section>;
}
