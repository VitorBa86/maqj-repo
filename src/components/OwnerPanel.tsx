import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, CircleDollarSign, HardDrive, MapPin, Pencil, Plus, Tractor, Wallet, X } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { navigate, routeToHash } from '../store/appStore';
import type { OwnerTab } from '../store/appStore';
import { formatBRL, initials, todayISO } from '../lib/format';
import { Logo } from './ui';
import { activePeriod, blankEquipment, entries, updateFleet } from './owner/data';
import type { Equipment, SaveFleet } from './owner/data';
import EquipmentForm from './owner/EquipmentForm';
import Schedule from './owner/Schedule';
import Finances from './owner/Finances';
import './owner/owner.css';

const tabs = [
  { id: 'equipamentos', label: 'Meus equipamentos', Icon: Tractor },
  { id: 'organizacao', label: 'Organização', Icon: CalendarDays },
  { id: 'financas', label: 'Finanças', Icon: Wallet },
] as const;

export default function OwnerPanel({ tab }: { tab: OwnerTab }) {
  const user = useAuthStore(s => s.user)!;
  const [fleet, setFleet] = useState<Equipment[] | null>(null);
  const [editor, setEditor] = useState<Equipment | null>(null);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);
  useEffect(() => {
    let active = true;
    const load = () => {
      updateFleet(user.id).then(data => {
        if (active) { setFleet(data); setLoadFailed(false); }
      }).catch(() => { if (active) setLoadFailed(true); });
    };
    load();
    window.addEventListener('focus', load);
    return () => { active = false; window.removeEventListener('focus', load); };
  }, [user.id, attempt]);
  useEffect(() => {
    document.querySelector('.ow-shell')?.scrollTo(0, 0);
  }, [tab, editor]);
  useEffect(() => {
    if (!notice || notice.error) return;
    const timer = window.setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const save: SaveFleet = async (change, message) => {
    try {
      setFleet(await updateFleet(user.id, change));
      setNotice({ text: message });
      return true;
    } catch (error) {
      const text = error instanceof DOMException || !(error instanceof Error)
        ? 'Não foi possível salvar neste navegador. Confira o espaço disponível e tente novamente.' : error.message;
      setNotice({ text, error: true });
      return false;
    }
  };
  const addEquipment = () => { setNotice(null); setEditor(blankEquipment()); navigate({ name: 'owner', tab: 'equipamentos' }); };
  const today = todayISO();
  const rentals = entries(fleet ?? []).filter(({ period }) => period.kind === 'rental' && !period.cancelled);
  const active = rentals.filter(({ period }) => period.start <= today && today <= period.end).length;
  const due = rentals.reduce((sum, { period }) => sum + (period.paid ? 0 : period.totalCents), 0);

  return <main className="ow-shell">
    <header className="ow-top"><div className="ow-wrap ow-bar"><Logo className="w-28"/><div className="ow-account">
      <a href="#/perfil" className="ow-link"><ArrowLeft size={16}/> Voltar ao perfil</a><span title={user.name}>{initials(user.name)}</span>
    </div></div></header>
    <div className="ow-wrap ow-body">
      <div className="ow-hero"><div><p>{user.farm || user.name}</p><h1>Painel do proprietário</h1></div></div>
      {fleet && <dl className="ow-metrics">
        <div><dt><Tractor/> Equipamentos</dt><dd>{fleet.length}</dd></div>
        <div><dt><CalendarDays/> Aluguéis em andamento</dt><dd>{active}</dd></div>
        <div><dt><CircleDollarSign/> A receber</dt><dd>{formatBRL(due / 100)}</dd></div>
      </dl>}
      <nav className="ow-nav" aria-label="Seções do proprietário">{tabs.map(({ id, label, Icon }) =>
        <a href={routeToHash({ name: 'owner', tab: id })} key={id} aria-current={id === tab ? 'page' : undefined}
          onClick={() => { setEditor(null); setNotice(null); }}><Icon size={18}/>{label}</a>)}</nav>
      {loadFailed ? <div className="ow-empty"><p>Não foi possível abrir os dados deste proprietário no navegador.</p>
        <button className="ow-link" onClick={() => setAttempt(n => n + 1)}>Tentar novamente</button></div>
      : !fleet ? <p role="status">Carregando frota…</p>
      : tab === 'organizacao' ? <Schedule fleet={fleet} save={save} addEquipment={addEquipment}/>
      : tab === 'financas' ? <Finances fleet={fleet} save={save}/>
      : editor ? <EquipmentForm key={editor.id} initial={editor} editing={fleet.some(e => e.id === editor.id)} save={save} close={() => setEditor(null)}/>
      : <section>
        <div className="ow-section-head"><div><h2 className="ow-title">Meus equipamentos</h2><p>Fotos, diárias e disponibilidade da sua frota.</p></div>
          <button className="btn btn-primary" onClick={addEquipment}><Plus size={18}/> Adicionar equipamento</button></div>
        {!fleet.length ? <div className="ow-empty"><Tractor/><h3>Cadastre seu primeiro equipamento</h3>
          <p>Tenha as fotos, a ficha técnica e o valor da diária em mãos.</p></div>
        : <div className="ow-fleet">{fleet.map(e => {
          const period = activePeriod(e, today);
          return <article key={e.id} className="ow-card ow-equipment">
            <div className="ow-cover">{e.photos[0] ? <img src={e.photos[0]} alt={e.name}/> : <Tractor size={48}/>}
              <span className={'ow-pill ' + (!period ? 'ow-green' : 'ow-amber')}>{!period ? 'Disponível hoje' : period.kind === 'rental' ? 'Alugado hoje' : 'Bloqueado hoje'}</span></div>
            <div className="ow-equipment-body"><small>{[e.category, e.year, e.power && e.power + ' cv'].filter(Boolean).join(' · ') || 'Cadastro anterior'}</small>
              <h3>{e.name}</h3><p><MapPin size={14}/>{[e.city, e.state].filter(Boolean).join(' / ')}</p>
              {e.description && <p className="ow-desc">{e.description}</p>}
              <div className="ow-equipment-foot"><span><b>{formatBRL(e.rate)}</b> / dia</span>
                <button className="ow-link" onClick={() => setEditor(e)} aria-label={`Editar ${e.name}`}><Pencil size={15}/> Editar</button></div>
            </div></article>;
        })}</div>}
      </section>}
      <footer className="ow-footer"><HardDrive size={15}/> Dados do proprietário salvos neste navegador.</footer>
    </div>
    {notice && <div className={'ow-notice' + (notice.error ? ' ow-notice-error' : '')} role={notice.error ? 'alert' : 'status'}>
      {notice.text}<button onClick={() => setNotice(null)} aria-label="Fechar aviso"><X size={16}/></button></div>}
  </main>;
}
