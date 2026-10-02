import { useState, useEffect } from 'react';

import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Heart, MapPin, Star, Wrench, FileText, CheckCircle2, ShieldCheck, X, MessageCircle, CreditCard, SmartphoneNfc } from 'lucide-react';
import { mockMachines } from '../data/mockData';
import { useMachineStore } from '../store/machineStore';

export default function MachinePage() {
  const { detailMachineId, setDetailMachineId, rentedMachineIds, rentMachine, setIsChatOpen } = useMachineStore();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReserving, setIsReserving] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'credit' | 'pix'>('pix');
  const [isFavorite, setIsFavorite] = useState(false);

  const machineOriginal = mockMachines.find((m) => m.id === detailMachineId);

  useEffect(() => {
    if (!machineOriginal) {
      setDetailMachineId(null);
    }
  }, [machineOriginal, setDetailMachineId]);

  if (!machineOriginal) return null;

  const machine = {
    ...machineOriginal,
    status: rentedMachineIds.includes(machineOriginal.id) ? 'rented' : machineOriginal.status,
  };

  const handleReserveConfirm = () => {
    setIsReserving(true);
    setTimeout(() => {
      setIsReserving(false);
      setIsModalOpen(false);
      rentMachine(machine.id);
      setShowSuccessToast(true);
      
      setTimeout(() => {
        setDetailMachineId(null);
      }, 2000);
    }, 2000); // 2 second simulated payment
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center">
      
      {/* ── Desktop Container ── */}
      <div className="w-full max-w-7xl flex flex-col lg:flex-row relative lg:px-6 lg:py-8 gap-8">
        
        {/* ── Main Content Area ── */}
        <div className="flex-1 w-full pb-32 lg:pb-10 bg-white lg:rounded-3xl lg:shadow-sm lg:border lg:border-gray-100 overflow-hidden">
          
          {/* Header */}
          <div className="p-4 lg:p-6 flex items-center justify-between border-b border-gray-100">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setDetailMachineId(null)}
                className="w-10 h-10 flex items-center justify-center bg-gray-100 rounded-full text-gray-700 hover:bg-gray-200 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-extrabold text-gray-900 truncate">
                {machine.name}
              </h1>
            </div>
            <motion.button 
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsFavorite(!isFavorite)}
              className="w-10 h-10 flex items-center justify-center bg-gray-100 rounded-full text-gray-400 hover:text-red-500 hover:bg-gray-200 transition-colors"
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
            </motion.button>
          </div>

          {/* Top Image Banner */}
          <div className="relative w-full group">
            <img
              src={machine.image}
              alt={machine.name}
              className="w-full h-72 object-cover"
            />

            {/* Bottom Badges */}
            <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between">
              <div className="flex gap-2">
                <span className="px-3 py-1.5 bg-black/40 backdrop-blur-md text-white text-xs font-semibold rounded-full border border-white/20">
                  {machine.category}
                </span>
                <span className="px-3 py-1.5 bg-black/40 backdrop-blur-md text-white text-xs font-semibold rounded-full border border-white/20">
                  Ano {machine.year}
                </span>
              </div>
              <span className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-full border ${
                machine.status === 'available' ? 'bg-green-500/20 text-green-300 border-green-500/30' : 'bg-red-500/20 text-red-300 border-red-500/30'
              } backdrop-blur-md`}>
                {machine.status === 'available' ? 'Disponível' : 'Indisponível'}
              </span>
            </div>
          </div>

          {/* Content Details */}
          <div className="px-6 py-8 lg:px-12 lg:py-10">
            {/* Header Info */}
            <div className="mb-8">
              
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <div className="flex items-center gap-1.5 text-gray-600">
                  <MapPin className="w-5 h-5 text-[#2d8c3c]" />
                  <span className="text-sm font-medium">{machine.location.city}, {machine.location.state} • a {machine.location.distance} de você</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  <span className="text-sm font-bold text-gray-800">{machine.rating}</span>
                  <span className="text-sm text-gray-500 font-medium underline decoration-gray-300 underline-offset-4">({machine.reviewCount} avaliações)</span>
                </div>
              </div>
            </div>

            {/* Owner Section (Mercado Livre Vibe) */}
            <div className="mb-10 p-5 rounded-2xl border border-gray-200 bg-gray-50 flex items-center justify-between flex-wrap gap-4">
               <div className="flex items-center gap-4">
                 <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#2d8c3c] to-[#1a5c24] flex items-center justify-center text-white font-bold text-xl shadow-md">
                   {machine.owner.name.charAt(0)}
                 </div>
                 <div>
                   <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-0.5">Proprietário / Anunciante</p>
                   <p className="text-base font-bold text-gray-900">{machine.owner.company} ({machine.owner.name})</p>
                   <p className="text-xs text-[#2d8c3c] font-medium flex items-center gap-1 mt-1">
                     <span className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse" />
                     {machine.owner.responseTime}
                   </p>
                 </div>
               </div>
               <button 
                 onClick={() => setIsChatOpen(true)}
                 className="flex items-center gap-2 bg-green-100 hover:bg-green-200 text-green-800 font-semibold py-2 px-4 rounded-full transition-all cursor-pointer"
               >
                 <MessageCircle className="w-5 h-5" />
                 Conversar via Chat
               </button>
            </div>

            {/* Technical Specs Grid */}
            <div className="mb-10">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Wrench className="w-5 h-5 text-[#2d8c3c]" />
                Especificações Técnicas
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <p className="text-[11px] text-gray-500 font-bold mb-1 uppercase tracking-wider">Potência</p>
                  <p className="text-base font-extrabold text-gray-900">{machine.power}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <p className="text-[11px] text-gray-500 font-bold mb-1 uppercase tracking-wider">Horas Trabalhadas</p>
                  <p className="text-base font-extrabold text-gray-900">{machine.hoursUsed} h</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <p className="text-[11px] text-gray-500 font-bold mb-1 uppercase tracking-wider">Combustível</p>
                  <p className="text-base font-extrabold text-gray-900">{machine.fuelType}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <p className="text-[11px] text-gray-500 font-bold mb-1 uppercase tracking-wider">Transmissão</p>
                  <p className="text-base font-extrabold text-gray-900">{machine.transmission}</p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#2d8c3c]" />
                Descrição do Anunciante
              </h2>
              <p className="text-base text-gray-600 leading-relaxed bg-gray-50 p-6 rounded-2xl border border-gray-100">
                {machine.description}
              </p>
            </div>
            
            {/* Features list */}
            {machine.features && machine.features.length > 0 && (
              <div>
                <h2 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wider">Destaques</h2>
                <div className="flex flex-wrap gap-2">
                  {machine.features.map(f => (
                    <span key={f} className="px-3 py-1.5 bg-green-50 text-green-800 text-sm font-medium rounded-lg border border-green-200/50">
                      ✓ {f}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Sticky Sidebar (Desktop) / Footer (Mobile) ── */}
        <div className="fixed bottom-0 left-0 right-0 lg:static lg:w-[400px] lg:flex-shrink-0 z-40 pb-[env(safe-area-inset-bottom)] lg:pb-0">
          <div className="bg-white border-t lg:border border-gray-200 lg:rounded-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.05)] lg:shadow-xl p-5 lg:p-8 lg:sticky lg:top-8">
            
            <div className="flex items-center justify-between mb-6 bg-orange-50/50 p-5 rounded-2xl border border-orange-100">
              <div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Valor da diária</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-[#e87c1e]">R$ {machine.dailyRate}</span>
                </div>
              </div>
              <div className="text-right border-l pl-4 border-orange-200">
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Entrega</p>
                <p className="text-lg font-bold text-gray-900">R$ {machine.deliveryFee}</p>
              </div>
            </div>

            <div className="hidden lg:flex mb-8 bg-gray-50 p-4 rounded-2xl border border-gray-100 items-start gap-3">
              <ShieldCheck className="w-6 h-6 text-[#2d8c3c] flex-shrink-0" />
              <p className="text-sm text-gray-600 leading-relaxed font-medium">
                Compra Garantida. O valor só é liberado ao proprietário após você receber e inspecionar a máquina na sua fazenda.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => setIsModalOpen(true)}
                disabled={machine.status !== 'available'}
                className="w-full h-14 flex items-center justify-center rounded-2xl bg-gradient-to-r from-[#2d8c3c] to-[#1a5c24] text-white font-bold text-lg hover:shadow-lg hover:shadow-[#2d8c3c]/30 active:scale-[0.98] transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
              >
                {machine.status === 'available' ? 'Alugar Agora' : 'Máquina Indisponível'}
              </button>
            </div>
            
            <p className="text-center text-xs text-gray-400 mt-4 font-medium hidden lg:block">
              Você não será cobrado ainda.
            </p>
          </div>
        </div>
      </div>

      {/* ── Reservation Modal (Checkout) ── */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
              onClick={(e) => {
                if (e.target === e.currentTarget && !isReserving) setIsModalOpen(false);
              }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 mx-4 flex flex-col"
              >
              {/* Header */}
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-extrabold text-gray-900">Finalizar Aluguel</h3>
                <button
                  onClick={() => !isReserving && setIsModalOpen(false)}
                  className="p-2 bg-white rounded-full text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex gap-4 items-center border-b pb-4 mb-4">
                <img src={machine.image} alt="Máquina" className="w-16 h-16 rounded-md object-cover" />
                <div>
                  <h4 className="font-bold text-gray-900 line-clamp-1">{machine.name}</h4>
                  <p className="text-sm text-gray-500">{machine.owner.company}</p>
                </div>
              </div>

              <div className="mb-4">
                <h4 className="text-sm font-bold text-gray-900 mb-2 uppercase tracking-wider">Forma de Pagamento</h4>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setPaymentMethod('pix')}
                    className={`p-3 rounded-lg border text-center transition-colors flex flex-col items-center justify-center gap-1 ${paymentMethod === 'pix' ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-500'}`}
                  >
                    <SmartphoneNfc className="w-5 h-5" />
                    <span className="text-sm font-bold">PIX</span>
                  </button>
                  <button 
                    onClick={() => setPaymentMethod('credit')}
                    className={`p-3 rounded-lg border text-center transition-colors flex flex-col items-center justify-center gap-1 ${paymentMethod === 'credit' ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-500'}`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span className="text-sm font-bold">Cartão</span>
                  </button>
                </div>
              </div>

              <div className="mb-2">
                <div className="flex justify-between items-center text-sm text-gray-600 my-1">
                  <span>1x Diária</span>
                  <span>R$ {machine.dailyRate.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-gray-600 my-1">
                  <span>Entrega e Retirada</span>
                  <span>R$ {machine.deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-gray-600 my-1">
                  <span>Taxa MaqJá (Seguro)</span>
                  <span>R$ 45.00</span>
                </div>
                <div className="flex justify-between items-center font-bold text-lg text-gray-900 mt-2 border-t pt-2">
                  <span>Total</span>
                  <span>R$ {(machine.dailyRate + machine.deliveryFee + 45).toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-4">
                <button
                  onClick={handleReserveConfirm}
                  disabled={isReserving}
                  className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-80"
                >
                {isReserving ? (
                  <>
                    <svg className="animate-spin w-5 h-5 text-white" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Processando...
                  </>
                ) : (
                  `Pagar R$ ${(machine.dailyRate + machine.deliveryFee + 45).toFixed(2)}`
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Success Toast ── */}
      <AnimatePresence>
        {showSuccessToast && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[60]">
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              className="flex items-center gap-3 bg-white border-2 border-[#4ade80] text-gray-900 px-6 py-4 rounded-2xl shadow-2xl"
            >
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-[#2d8c3c]" />
              </div>
              <div>
                <p className="font-extrabold text-lg">Reserva Confirmada!</p>
                <p className="text-sm text-gray-500 font-medium">A máquina foi reservada com sucesso.</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
