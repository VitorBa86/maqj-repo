import { navigate, useAppStore, type ProfileSection } from '../store/appStore';
import ProfilePage from './ProfilePage';
export default function ProfileSectionPage({section}:{section:ProfileSection}) {
 const s = useAppStore();
 if(section === 'editar') return <ProfilePage/>;
 return <div className="page-scroll p-4 space-y-4"><button className="btn btn-ghost" onClick={() => navigate({name:'profile'})}>Voltar</button><h1 className="text-2xl font-bold capitalize">{section}</h1>{section === 'pagamentos' && <><p>Cartões de demonstração. Adicione um cartão durante o checkout.</p>{s.cards.map(c => <div className="card p-4" key={c.id}>{c.brand} · final {c.last4}<button className="btn btn-ghost" onClick={() => s.removeCard(c.id)}>Remover</button></div>)}</>}{section === 'enderecos' && s.addresses.map(a => <div className="card p-4" key={a.id}><p>{a.label} · {a.line}, {a.city}</p><button className="btn btn-secondary" onClick={() => s.setDefaultAddress(a.id)}>{a.isDefault ? 'Principal' : 'Usar como principal'}</button></div>)}{section === 'configuracoes' && <p>Aplicativo de demonstração com dados salvos neste navegador.</p>}{section === 'ajuda' && <p>Escolha uma máquina, selecione o período e conclua as etapas de recebimento e pagamento. Nenhuma cobrança real é realizada.</p>}</div>;
}
