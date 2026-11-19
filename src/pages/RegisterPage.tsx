import { useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { Logo } from '../components/ui';
export default function RegisterPage({onBack,onDone}:{onBack:()=>void;onDone:()=>void}) {
 const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
 return <main className="flex min-h-screen items-center justify-center overflow-y-auto bg-n-50 p-5"><form className="card w-full max-w-md space-y-4 p-7" onSubmit={async e=>{
  e.preventDefault(); if(busy)return;const data=new FormData(e.currentTarget);setError('');
  if(data.get('password')!==data.get('confirm')){setError('As senhas precisam ser iguais.');return;}
  setBusy(true);try{const result=await useAuthStore.getState().register({name:String(data.get('name')).trim(),email:String(data.get('email')),phone:String(data.get('phone')),password:String(data.get('password'))});if(result.ok)onDone();else setError(result.error);}catch{setError('Não foi possível criar a conta. Tente novamente.');}finally{setBusy(false);}
 }}><Logo className="h-12"/><h1 className="text-2xl font-bold">Crie sua conta</h1><p className="text-sm text-n-600">Encontre máquinas ou anuncie seu equipamento.</p>
 {([{name:'name',label:'Nome completo',type:'text',auto:'name'},{name:'email',label:'E-mail',type:'email',auto:'email'},{name:'phone',label:'Telefone',type:'tel',auto:'tel'},{name:'password',label:'Senha',type:'password',auto:'new-password'},{name:'confirm',label:'Confirme a senha',type:'password',auto:'new-password'}]).map(f=><label key={f.name} className="block text-sm font-semibold">{f.label}<input className="input mt-1" name={f.name} type={f.type} autoComplete={f.auto} required minLength={f.type==='password'?8:2} maxLength={f.type==='password'?64:150}/></label>)}
 <p className="text-xs text-n-500">Demonstração local: a conta fica apenas neste navegador. Use uma senha exclusiva para testes.</p>
 {error&&<p role="alert" className="text-sm text-red-600">{error}</p>}
 <button disabled={busy} className="btn btn-primary w-full">{busy?'Criando conta…':'Criar conta'}</button><button type="button" className="btn btn-ghost w-full" onClick={onBack}>Voltar para entrar</button></form></main>;
}
