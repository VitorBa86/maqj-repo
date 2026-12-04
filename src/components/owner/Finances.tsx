import { useState } from 'react';
import { Wallet } from 'lucide-react';
import { formatBRL } from '../../lib/format';
import { editEquipment, entries, displayDate } from './data';
import type { Equipment, Period, SaveFleet } from './data';

export default function Finances({ fleet, save }: { fleet: Equipment[]; save: SaveFleet }) {
  const [filter, setFilter] = useState('all');
  const rentals = entries(fleet).filter(({ period }) => period.kind === 'rental' && !period.cancelled).reverse();
  const received = rentals.reduce((n, { period }) => n + (period.paid ? period.totalCents : 0), 0);
  const total = rentals.reduce((n, { period }) => n + period.totalCents, 0);
  const rows = rentals.filter(({ period }) => filter === 'all' || period.paid === (filter === 'paid'));
  async function mark(e: Equipment, p: Period) {
    await save(f => editEquipment(f, e.id, current => {
      if (current.periods.find(row => row.id === p.id)?.cancelled) throw new Error('Este aluguel foi cancelado.');
      return { ...current, periods: current.periods.map(row => row.id === p.id ? { ...row, paid: !p.paid } : row) };
    }), p.paid ? 'Recebimento desfeito.' : 'Recebimento registrado.');
  }
  return <section>
    <div className="ow-section-head"><div><h2 className="ow-title">Finanças</h2><p>Acompanhe os valores dos aluguéis registrados na agenda.</p></div></div>
    <div className="ow-totals">{[['Total contratado', total], ['A receber', total - received], ['Recebido', received]].map(([label, cents]) =>
      <div className="ow-card" key={label}><small>{label}</small><b>{formatBRL(Number(cents) / 100)}</b></div>)}</div>
    <div className="ow-section-head"><h3>Lançamentos</h3><label className="ow-filter">Situação<select value={filter} onChange={e => setFilter(e.target.value)}>
      <option value="all">Todas</option><option value="pending">A receber</option><option value="paid">Recebido</option></select></label></div>
    {rows.length ? <ul className="ow-list">{rows.map(({ equipment: e, period: p }) => <li className="ow-row" key={p.id}>
      <div className="ow-grow"><strong>{e.name}</strong><p>{p.client} · {displayDate(p.start)} a {displayDate(p.end)}</p></div>
      <b>{formatBRL(p.totalCents / 100)}</b><span className={'ow-pill ' + (p.paid ? 'ow-green' : 'ow-amber')}>{p.paid ? 'Recebido' : 'A receber'}</span>
      <button className="ow-link" onClick={() => mark(e, p)}>{p.paid ? 'Desfazer recebimento' : 'Marcar como recebido'}</button>
    </li>)}</ul> : <div className="ow-empty"><Wallet/><h3>{rentals.length ? 'Nenhum lançamento nesta situação' : 'Nenhum aluguel registrado'}</h3>
      {!rentals.length && <p>Ao registrar um aluguel em Organização, o valor aparece aqui.</p>}</div>}
  </section>;
}
