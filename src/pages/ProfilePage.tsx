import { useState } from 'react';
import OwnerPanel from '../components/OwnerPanel';
import { User, LogOut, Settings, Award } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function ProfilePage() {
  const [ownerMode, setOwnerMode] = useState(false);
  const [saved, setSaved] = useState(false);
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);

  return (
    <div className="flex h-full w-full flex-col bg-slate-50 overflow-y-auto">
      <div className="mx-auto w-full max-w-4xl p-6 pb-28 lg:p-10">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-extrabold text-slate-900">Meu Perfil</h1>
          <button onClick={logout} className="btn btn-ghost text-red-600 hover:bg-red-50 hover:text-red-700">
            <LogOut className="size-5" />
            Sair da conta
          </button>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-3"><button className="btn btn-primary" onClick={() => setOwnerMode(!ownerMode)}>{ownerMode ? "Voltar ao perfil de locatário" : "Quero alugar meu equipamento"}</button></div>
        {ownerMode ? <OwnerPanel /> : <div className="grid gap-6 md:grid-cols-3">
          <div className="col-span-1">
            <div className="glass overflow-hidden rounded-3xl p-6 text-center">
              <div className="mx-auto mb-4 flex size-24 items-center justify-center rounded-full bg-brand-100 text-brand-600">
                <User className="size-10" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">{user?.name || 'Produtor Rural'}</h2>
              <p className="mt-1 text-sm text-slate-500">{user?.email}</p>
              
              <div className="mt-6 border-t border-slate-100 pt-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Fazenda Cadastrada</p>
                <p className="mt-2 font-medium text-slate-800">Fazenda Boa Esperança</p>
                <p className="text-sm text-slate-500">Petrolina/PE</p>
              </div>
            </div>
          </div>

          <div className="col-span-1 md:col-span-2 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="glass rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-2">
                  <div className="rounded-lg bg-brand-50 p-2 text-brand-600">
                    <Award className="size-5" />
                  </div>
                  <h3 className="font-semibold text-slate-700">Histórico</h3>
                </div>
                <p className="text-3xl font-extrabold text-slate-900">3</p>
                <p className="text-sm text-slate-500">Máquinas alugadas</p>
              </div>
              <div className="glass rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-2">
                  <div className="rounded-lg bg-green-50 p-2 text-green-600">
                    <Settings className="size-5" />
                  </div>
                  <h3 className="font-semibold text-slate-700">Economia</h3>
                </div>
                <p className="text-3xl font-extrabold text-slate-900">R$ 4.200</p>
                <p className="text-sm text-slate-500">Economizados</p>
              </div>
            </div>

            <div className="glass rounded-3xl p-6 lg:p-8">
              <h3 className="text-lg font-bold text-slate-900 mb-6">Editar Dados</h3>
              <form className="space-y-4" onSubmit={e => { e.preventDefault(); const data = new FormData(e.currentTarget); useAuthStore.getState().updateProfile({ name: String(data.get("name")), phone: String(data.get("phone")), farm: String(data.get("farm")) }); setSaved(true); }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Nome completo</label>
                    <input name="name" required type="text" className="input" defaultValue={user?.name || ''} />
                  </div>
                  <div>
                    <label className="label">Telefone</label>
                    <input name="phone" type="tel" className="input" defaultValue={user?.phone} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="label">Endereço da Propriedade</label>
                    <input name="farm" type="text" className="input" defaultValue={user?.farm} />
                  </div>
                </div>
                <div className="pt-4">
                  <button type="submit" className="btn btn-primary">Salvar alterações</button>{saved && <p role="status" className="mt-2 text-green-700">Dados salvos.</p>}
                </div>
              </form>
            </div>
          </div>
        </div>}
      </div>
    </div>
  );
}
