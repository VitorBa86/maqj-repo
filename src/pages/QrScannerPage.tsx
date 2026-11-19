import { useState } from 'react';
import { navigate, useAppStore } from '../store/appStore';
import { getMachine } from '../data/mockData';
export default function QrScannerPage() {
 const [code,setCode] = useState(''); const [error,setError] = useState('');
 const open = () => {
 const value = code.trim();
 const rental = useAppStore.getState().rentals.find(r => r.id === value.replace('maqja:reserva:','') || r.code === value);
 if(rental) return navigate({name:'reservation',id:rental.id});
 const machine = getMachine(value.replace('maqja:maquina:',''));
 if(machine) return navigate({name:'machine',id:machine.id});
 setError('Código não encontrado. Confira o código da máquina ou da sua reserva.');
 };
 return <div className="page-scroll p-4"><div className="mx-auto max-w-lg space-y-5"><button className="btn btn-ghost" onClick={() => navigate({name:'map'})}>Voltar</button><h1 className="text-2xl font-bold">QR Code</h1><p>Informe o código da máquina ou reserva. A leitura por câmera ainda não está disponível nesta demonstração.</p><form onSubmit={e => {e.preventDefault();open();}} className="space-y-4"><label htmlFor="qr-code">Código</label><input id="qr-code" className="input" required value={code} onChange={e => setCode(e.target.value)}/><button className="btn btn-primary">Abrir código</button><p role="status">{error}</p></form></div></div>;
}
