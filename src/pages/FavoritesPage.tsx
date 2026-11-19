import { useAppStore, navigate } from '../store/appStore';
import { mockMachines as machines } from '../data/mockData';
import MachineCard from '../components/MachineCard';
export default function FavoritesPage() {
 const favorites = useAppStore(s => s.favorites);
 return <div className="page-scroll p-4"><button className="btn btn-ghost" onClick={() => navigate({name:'profile'})}>Voltar</button><h1 className="text-2xl font-bold my-4">Favoritos</h1><div className="space-y-3">{machines.filter(m => favorites.includes(m.id)).map(m => <MachineCard key={m.id} machine={m} />)}{!favorites.length && <p>Salve máquinas tocando no coração.</p>}</div></div>;
}
