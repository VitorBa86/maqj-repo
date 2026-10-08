import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, MapPin, Star, Wrench, FileText, CheckCircle2, ShieldCheck, X, MessageCircle, SmartphoneNfc, CreditCard } from 'lucide-react';
import { getMachine, getOwner } from '../data/mockData';
import { useAppStore, navigate } from '../store/appStore';
import { useChatStore } from '../store/chatStore';
import { formatBRL, todayISO } from '../lib/format';
import { useMachineRating } from '../lib/hooks';
import { MachineImage, StatusBadge, FavoriteButton } from '../components/ui';

export default function MachinePage() {
  const route = useAppStore(s => s.route);
  const machineId = route.name === 'machine' ? route.id : null;
  const rentals = useAppStore(s => s.rentals);
  const createRental = useAppStore(s => s.createRental);
  const openChat = useChatStore(s => s.openChat);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReserving, setIsReserving] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'pix'>('pix');

  const machineOriginal = machineId ? getMachine(machineId) : undefined;

  useEffect(() => {
    if (route.name === 'machine' && !machineOriginal) {
      navigate({ name: 'explore' });
    }
  }, [machineOriginal, route]);

  if (!machineOriginal || route.name !== 'machine') return null;

  const t = todayISO();
  const isCurrentlyRented = rentals.some(
    r => r.machineId === machineOriginal.id && r.status !== 'cancelled' && r.startDate <= t && r.endDate >= t
  );
  
  const status = machineOriginal.status === 'available' && isCurrentlyRented ? 'rented' : machineOriginal.status;
  const owner = getOwner(machineOriginal.ownerId);
  const { rating, count } = useMachineRating(machineOriginal);

  const handleReserveConfirm = () => {
    setIsReserving(true);
    setTimeout(() => {
      setIsReserving(false);
      setIsModalOpen(false);
      createRental({
        machineId: machineOriginal.id,
        startDate: todayISO(),
        endDate: todayISO(),
        days: 1,
        withOperator: false,
        subtotal: machineOriginal.dailyRate,
        operatorFee: 0,
        deliveryFee: machineOriginal.deliveryFee,
        serviceFee: 45,
        total: machineOriginal.dailyRate + machineOriginal.deliveryFee + 45,
        paymentMethod
      });
      setShowSuccessToast(true);
      
      setTimeout(() => {
        navigate({ name: 'explore' });
      }, 2000);
    }, 2000);
  };

  return (
    <div className="h-full overflow-y-auto pr-2 pb-24 bg-slate-50 flex flex-col items-center overflow-x-hidden">
      
      {/* ─── Desktop Container ─── */}
      <div className="w-full max-w-7xl flex flex-col lg:flex-row relative lg:px-6 lg:py-8 gap-8 mx-auto">
        
        {/* ─── Main Content Area ─── */}
        <div className="flex-1 w-full pb-32 lg:pb-10 bg-white lg:rounded-3xl lg:shadow-sm lg:border lg:border-slate-200 overflow-hidden">
          
          {/* Header */}
          <div className="p-4 lg:p-6 flex items-center justify-between border-b border-slate-100">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate({ name: 'explore' })}
                className="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-full text-slate-700 hover:bg-slate-200 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-extrabold text-slate-900 truncate">
                {machineOriginal.name}
              </h1>
            </div>
            <FavoriteButton machineId={machineOriginal.id} className="shadow-none border-slate-200 hover:bg-slate-50" />
          </div>

          {/* Top Image Banner */}
          <div className="relative w-full">
            <MachineImage 
               src={machineOriginal.image} 
               alt={machineOriginal.name} 
               category={machineOriginal.category}
               className="w-full h-72 lg:h-96"
            />
            
            {/* Bottom Badges */}
            <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between z-10">
              <div className="flex gap-2">
                <span className="px-3 py-1.5 bg-black/40 backdrop-blur-md text-white text-xs font-semibold rounded-full border border-white/20">
                  {machineOriginal.category}
                </span>
                <span className="px-3 py-1.5 bg-black/40 backdrop-blur-md text-white text-xs font-semibold rounded-full border border-white/20">
                  Ano {machineOriginal.year}
                </span>
              </div>
              <StatusBadge status={status} className="bg-white/95 shadow-sm" />
            </div>
          </div>

          {/* Content Details */}
          <div className="px-6 py-8 lg:px-12 lg:py-10">
            {/* Header Info */}
            <div className="mb-8">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <div className="flex items-center gap-1.5 text-slate-600">
                  <MapPin className="w-5 h-5 text-brand-600" />
                  <span className="text-sm font-medium">{machineOriginal.location.city}, {machineOriginal.location.state} • a {machineOriginal.location.distanceKm} km de você</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                  <span className="text-sm font-bold text-slate-800">{rating.toFixed(1)}</span>
                  <span className="text-sm text-slate-500 font-medium underline decoration-slate-300 underline-offset-4">({count} avaliações)</span>
                </div>
              </div>
            </div>

            {/* Owner Section */}
            <div className="mb-10 p-5 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between flex-wrap gap-4">
               <div className="flex items-center gap-4">
                 <div className="w-14 h-14 rounded-full bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center text-white font-bold text-xl shadow-md">
                   {owner.name.charAt(0)}
                 </div>
                 <div>
                   <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-0.5">Anunciante</p>
                   <p className="text-base font-bold text-slate-900">{owner.company} ({owner.name})</p>
                   <p className="text-xs text-brand-600 font-medium flex items-center gap-1 mt-1">
                     <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
                     {owner.responseTime}
                   </p>
                 </div>
               </div>
               <button 
                 onClick={() => { openChat(machineOriginal.id); navigate({ name: 'messages' }); }}
                 className="btn btn-secondary shadow-sm bg-white"
               >
                 <MessageCircle className="w-5 h-5" />
                 Conversar via Chat
               </button>
            </div>

            {/* Technical Specs Grid */}
            <div className="mb-10">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Wrench className="w-5 h-5 text-brand-600" />
                Especificações Técnicas
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <p className="text-[11px] text-slate-500 font-bold mb-1 uppercase tracking-wider">Potência</p>
                  <p className="text-base font-extrabold text-slate-900">{machineOriginal.power}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <p className="text-[11px] text-slate-500 font-bold mb-1 uppercase tracking-wider">Horas Trabalhadas</p>
                  <p className="text-base font-extrabold text-slate-900">{machineOriginal.hoursUsed.toLocaleString('pt-BR')} h</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <p className="text-[11px] text-slate-500 font-bold mb-1 uppercase tracking-wider">Combustível</p>
                  <p className="text-base font-extrabold text-slate-900">{machineOriginal.fuelType}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <p className="text-[11px] text-slate-500 font-bold mb-1 uppercase tracking-wider">Transmissão</p>
                  <p className="text-base font-extrabold text-slate-900">{machineOriginal.transmission}</p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-brand-600" />
                Descrição do Anunciante
              </h2>
              <p className="text-base text-slate-600 leading-relaxed bg-slate-50 p-6 rounded-2xl border border-slate-100">
                {machineOriginal.description}
              </p>
            </div>
            
            {/* Features list */}
            {machineOriginal.features && machineOriginal.features.length > 0 && (
              <div className="mb-10">
                <h2 className="text-sm font-bold text-slate-900 mb-3 uppercase tracking-wider">Destaques</h2>
                <div className="flex flex-wrap gap-2">
                  {machineOriginal.features.map(f => (
                    <span key={f} className="px-3 py-1.5 bg-brand-50 text-brand-800 text-sm font-medium rounded-lg border border-brand-200">
                      ✓ {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* ─── Reviews Module ─── */}
            <div className="border-t border-slate-100 pt-10">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                Avaliações
              </h2>
              
              {/* Average & Bars */}
              <div className="flex flex-col md:flex-row gap-8 mb-10 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <div className="flex flex-col items-center justify-center shrink-0">
                  <span className="text-5xl font-extrabold text-slate-900">{rating.toFixed(1)}</span>
                  <div className="flex items-center gap-1 my-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className={`w-4 h-4 ${s <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'}`} />
                    ))}
                  </div>
                  <span className="text-sm font-medium text-slate-500">{count} avaliações</span>
                </div>
                
                <div className="flex-1 flex flex-col justify-center gap-2">
                  {[5, 4, 3, 2, 1].map((stars) => {
                    const percent = stars === 5 ? 75 : stars === 4 ? 15 : stars === 3 ? 5 : stars === 2 ? 3 : 2;
                    return (
                      <div key={stars} className="flex items-center gap-3">
                        <span className="text-xs font-bold text-slate-500 w-8 text-right">{stars} ★</span>
                        <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-400 rounded-full" style={{ width: `${percent}%` }} />
                        </div>
                        <span className="text-xs font-medium text-slate-400 w-8">{percent}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Review Form */}
              <div className="mb-10 bg-slate-50 p-6 rounded-3xl border border-slate-200">
                <h3 className="font-bold text-slate-900 mb-4">Deixe sua avaliação</h3>
                <div className="flex items-center gap-2 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} type="button" className="group text-slate-300 hover:text-amber-400 focus:text-amber-400 transition-colors">
                      <Star className="w-8 h-8 fill-current group-hover:fill-current group-focus:fill-current" />
                    </button>
                  ))}
                </div>
                <textarea 
                  placeholder="Como foi o uso desta máquina na sua lavoura?" 
                  className="w-full min-h-[100px] p-4 rounded-xl border border-slate-200 resize-none outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm mb-4"
                ></textarea>
                <div className="flex items-center justify-between">
                  <button className="flex items-center gap-2 text-sm font-semibold text-brand-600 px-3 py-2 rounded-lg hover:bg-brand-50 transition-colors">
                    <span className="w-5 h-5 flex items-center justify-center border-2 border-current rounded border-dashed text-xl leading-none">+</span>
                    Anexar fotos da operação
                  </button>
                  <button className="btn btn-primary shadow-sm" onClick={() => {}}>Enviar Avaliação</button>
                </div>
              </div>

              {/* Past Reviews */}
              <div className="space-y-6">
                {[
                  { name: 'João Batista', date: 'Há 2 semanas', comment: 'Trator excelente! Trabalhou super bem no preparo do solo lá em Juazeiro, motor não perde força.', rating: 5 },
                  { name: 'Agro Silva', date: 'Há 1 mês', comment: 'Muito econômico no consumo de diesel, mas o ar-condicionado parou por algumas horas, de resto tudo certo.', rating: 4 },
                  { name: 'Fazenda Rio Verde', date: 'Há 2 meses', comment: 'Implemento novo, zero problemas durante o plantio da soja. Recomendo o proprietário, muito atencioso.', rating: 5 }
                ].map((rev, i) => (
                  <div key={i} className="flex gap-4 p-5 rounded-2xl bg-white border border-slate-100 shadow-sm">
                    <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold shrink-0">
                      {rev.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-slate-900 text-sm">{rev.name}</h4>
                        <span className="text-xs text-slate-400">{rev.date}</span>
                      </div>
                      <div className="flex items-center gap-1 mb-2">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={`w-3.5 h-3.5 ${s <= rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'}`} />
                        ))}
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* ─── Sticky Sidebar (Desktop) / Footer (Mobile) ─── */}
        <div className="fixed bottom-0 left-0 right-0 lg:static lg:w-[400px] lg:flex-shrink-0 z-[400] pb-safe lg:pb-0">
          <div className="bg-white border-t lg:border border-slate-200 lg:rounded-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.05)] lg:shadow-xl p-5 lg:p-8 lg:sticky lg:top-8">
            
            <div className="flex items-center justify-between mb-6 bg-amber-50 p-5 rounded-2xl border border-amber-100">
              <div>
                <p className="text-xs text-amber-700 font-bold uppercase tracking-wider mb-1">Valor da diária</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-amber-600">{formatBRL(machineOriginal.dailyRate)}</span>
                </div>
              </div>
              <div className="text-right border-l pl-4 border-amber-200">
                <p className="text-xs text-amber-700 font-bold uppercase tracking-wider mb-1">Entrega</p>
                <p className="text-lg font-bold text-amber-900">{formatBRL(machineOriginal.deliveryFee)}</p>
              </div>
            </div>

            <div className="hidden lg:flex mb-8 bg-slate-50 p-4 rounded-2xl border border-slate-100 items-start gap-3">
              <ShieldCheck className="w-6 h-6 text-brand-600 flex-shrink-0" />
              <p className="text-sm text-slate-600 leading-relaxed font-medium">
                Compra Garantida. O valor só é liberado ao proprietário após você receber e inspecionar a máquina na sua fazenda.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => setIsModalOpen(true)}
                disabled={status !== 'available'}
                className="btn btn-primary w-full py-4 text-lg"
              >
                {status === 'available' ? 'Alugar Agora' : 'Máquina Indisponível'}
              </button>
            </div>
            
            <p className="text-center text-xs text-slate-400 mt-4 font-medium hidden lg:block">
              Você não será cobrado ainda.
            </p>
          </div>
        </div>
      </div>

      {/* ─── Reservation Modal (Checkout) ─── */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[700] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm"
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
                <h3 className="text-xl font-extrabold text-slate-900">Finalizar Aluguel</h3>
                <button
                  onClick={() => !isReserving && setIsModalOpen(false)}
                  className="icon-btn"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex gap-4 items-center border-b border-slate-100 pb-4 mb-4">
                <img src={machineOriginal.image} alt="Máquina" className="w-16 h-16 rounded-md object-cover" />
                <div>
                  <h4 className="font-bold text-slate-900 line-clamp-1">{machineOriginal.name}</h4>
                  <p className="text-sm text-slate-500">{owner.company}</p>
                </div>
              </div>

              <div className="mb-4">
                <h4 className="text-sm font-bold text-slate-900 mb-2 uppercase tracking-wider">Forma de Pagamento</h4>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setPaymentMethod('pix')}
                    className={`p-3 rounded-lg border text-center transition-colors flex flex-col items-center justify-center gap-1 ${paymentMethod === 'pix' ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                  >
                    <SmartphoneNfc className="w-5 h-5" />
                    <span className="text-sm font-bold">PIX</span>
                  </button>
                  <button 
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3 rounded-lg border text-center transition-colors flex flex-col items-center justify-center gap-1 ${paymentMethod === 'card' ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span className="text-sm font-bold">Cartão</span>
                  </button>
                </div>
              </div>

              <div className="mb-2">
                <div className="flex justify-between items-center text-sm text-slate-600 my-1">
                  <span>1x Diária</span>
                  <span className="font-medium">{formatBRL(machineOriginal.dailyRate)}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-slate-600 my-1">
                  <span>Entrega e Retirada</span>
                  <span className="font-medium">{formatBRL(machineOriginal.deliveryFee)}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-slate-600 my-1">
                  <span>Taxa MaqJá (Seguro)</span>
                  <span className="font-medium">{formatBRL(45)}</span>
                </div>
                <div className="flex justify-between items-center font-bold text-lg text-slate-900 mt-2 border-t border-slate-100 pt-2">
                  <span>Total</span>
                  <span>{formatBRL(machineOriginal.dailyRate + machineOriginal.deliveryFee + 45)}</span>
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={handleReserveConfirm}
                  disabled={isReserving}
                  className="btn btn-primary w-full py-3"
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
                  `Pagar ${formatBRL(machineOriginal.dailyRate + machineOriginal.deliveryFee + 45)}`
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Success Toast ─── */}
      <AnimatePresence>
        {showSuccessToast && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[800]">
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              className="flex items-center gap-3 bg-white border border-brand-200 text-slate-900 px-6 py-4 rounded-2xl shadow-xl"
            >
              <div className="w-10 h-10 bg-brand-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-brand-600" />
              </div>
              <div>
                <p className="font-extrabold text-lg">Reserva Confirmada!</p>
                <p className="text-sm text-slate-500 font-medium">A máquina foi reservada com sucesso.</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
