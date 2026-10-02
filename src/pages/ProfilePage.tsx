import { useAuthStore } from '../store/authStore';
import { LogOut, User, CreditCard, Shield } from 'lucide-react';

export default function ProfilePage() {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    window.location.reload();
  };

  return (
    <div className="h-full w-full bg-gray-50 flex flex-col overflow-y-auto">
      <div className="flex-1 w-full max-w-7xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Meu Perfil</h1>
        <p className="text-lg text-gray-500 mb-12">Gerencie suas informações e configurações da conta.</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-8 text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-[#2d8c3c] to-[#1a5c24] rounded-full mx-auto flex items-center justify-center text-white text-3xl font-bold mb-4 shadow-lg">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <h2 className="text-xl font-bold text-gray-900">{user?.name || 'Usuário'}</h2>
              <p className="text-gray-500 mb-6">{user?.email || 'email@exemplo.com'}</p>
              <button 
                onClick={handleLogout}
                className="w-full py-3 flex items-center justify-center gap-2 text-red-600 font-semibold border border-red-200 rounded-xl hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                Sair da Conta
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm flex items-center gap-4 cursor-pointer hover:border-[#2d8c3c] transition-colors">
              <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-gray-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900">Informações Pessoais</h3>
                <p className="text-sm text-gray-500">Atualize seu nome, telefone e documentos</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm flex items-center gap-4 cursor-pointer hover:border-[#2d8c3c] transition-colors">
              <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-gray-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900">Métodos de Pagamento</h3>
                <p className="text-sm text-gray-500">Cartões salvos e chaves PIX</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm flex items-center gap-4 cursor-pointer hover:border-[#2d8c3c] transition-colors">
              <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-gray-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900">Segurança</h3>
                <p className="text-sm text-gray-500">Alterar senha e autenticação em dois passos</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
