import { QRCodeSVG } from 'qrcode.react';
import { useAppStore, navigate } from '../store/appStore';
import { getMachine } from '../data/mockData';
import { formatDate, formatBRL } from '../lib/format';
export default function ReservationDetailPage({id}:{id:string}) {
 const rental = useAppStore(s => s.rentals.find(r => r.id === id));
 if (!rental) return <div className="p-6">Reserva não encontrada.<button onClick={() => navigate({name:'reservations'})}>Ver reservas</button></div>;
 const machine = getMachine(rental.machineId);
 return <div className="page-scroll p-4"><div className="mx-auto max-w-lg space-y-5"><button className="btn btn-ghost" onClick={() => navigate({name:'reservations'})}>Voltar às reservas</button><h1 className="text-2xl font-bold">{machine?.name}</h1><p>{rental.code} · {rental.status}</p><p>{formatDate(rental.startDate)} a {formatDate(rental.endDate)}</p><p className="text-xl font-bold">{formatBRL(rental.total)}</p><div className="card p-6 flex flex-col items-center gap-4"><h2>QR Code da reserva</h2><QRCodeSVG value={`maqja:reserva:${rental.id}`} size={220}/><p>Apresente este código ao proprietário. Demonstração.</p></div>{rental.status === 'confirmed' && <button className="btn btn-secondary" onClick={() => {if(window.confirm('Cancelar esta reserva?')) useAppStore.getState().cancelRental(id);}}>Cancelar reserva</button>}</div></div>;
}
