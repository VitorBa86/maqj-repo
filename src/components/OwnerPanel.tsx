import { useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { formatBRL } from '../lib/format';
interface Listing {id:string;name:string;city:string;rate:number;published:boolean;blocks:{start:string;end:string;location:string}[]}
export default function OwnerPanel(){
 const user=useAuthStore(s=>s.user);const key=`maqja-owner-${user?.id}`;
 const [listings,setListings]=useState<Listing[]>(()=>{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}});
 const [message,setMessage]=useState('');
 const save=(next:Listing[])=>{localStorage.setItem(key,JSON.stringify(next));setListings(next)};
 return <section className="space-y-5"><div><h2 className="text-2xl font-bold">Área do proprietário</h2><p className="mt-1 text-sm text-n-600">Cadastre seus equipamentos e organize períodos e locais de alocação.</p></div>
 <form className="card space-y-3 p-5" onSubmit={e=>{e.preventDefault();const form=e.currentTarget;const d=new FormData(form);save([...listings,{id:crypto.randomUUID(),name:String(d.get('name')).trim(),city:String(d.get('city')).trim(),rate:Number(d.get('rate')),published:false,blocks:[]}]);form.reset();setMessage('Equipamento salvo neste navegador.');}}>
 <h3 className="font-bold">Adicionar equipamento</h3><label className="block text-sm">Nome / modelo<input name="name" className="input mt-1" required minLength={3}/></label><div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">Localização<input name="city" className="input mt-1" required/></label><label className="text-sm">Diária (R$)<input name="rate" type="number" min="1" step="0.01" className="input mt-1" required/></label></div><button className="btn btn-primary">Salvar equipamento</button>
 </form><p role="status" className="text-sm text-green-700">{message}</p>
 {!listings.length&&<p className="card p-6 text-n-600">Seus equipamentos aparecerão aqui. Cadastre o primeiro acima.</p>}
 {listings.map(l=><article key={l.id} className="card space-y-4 p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-bold">{l.name}</h3><p className="text-sm text-n-600">{l.city} · {formatBRL(l.rate)} / diária</p></div><span className="badge badge-neutral">Rascunho local</span></div>
 <h4 className="text-sm font-semibold">Bloquear período / registrar alocação</h4><form className="grid gap-3 sm:grid-cols-2" onSubmit={e=>{e.preventDefault();const form=e.currentTarget;const d=new FormData(form);const start=String(d.get('start'));const end=String(d.get('end'));if(end<start){setMessage('A devolução precisa ser igual ou posterior ao início.');return;}if(l.blocks.some(b=>b.start<=end&&b.end>=start)){setMessage('Esse período já está ocupado.');return;}save(listings.map(x=>x.id===l.id?{...x,blocks:[...x.blocks,{start,end,location:String(d.get('location'))}]}:x));form.reset();setMessage('Período bloqueado.');}}>
 <label className="text-sm">Início<input name="start" type="date" required className="input mt-1"/></label><label className="text-sm">Devolução<input name="end" type="date" required className="input mt-1"/></label><label className="text-sm sm:col-span-2">Local da alocação<input name="location" required placeholder="Fazenda, cidade ou manutenção" className="input mt-1"/></label><button className="btn btn-secondary sm:col-span-2">Bloquear período</button></form>
 {l.blocks.map((b,i)=><div key={i} className="flex items-center justify-between gap-3 rounded-lg bg-n-50 p-3 text-sm"><span>{b.start.split('-').reverse().join('/')} — {b.end.split('-').reverse().join('/')}<br/>{b.location}</span><button className="btn btn-ghost btn-sm" onClick={()=>save(listings.map(x=>x.id===l.id?{...x,blocks:x.blocks.filter((_,j)=>j!==i)}:x))}>Liberar datas</button></div>)}
 </article>)}<p className="text-xs text-n-500">Os rascunhos e bloqueios são locais. A publicação para outros usuários depende de conectar o banco de dados.</p></section>;
}
