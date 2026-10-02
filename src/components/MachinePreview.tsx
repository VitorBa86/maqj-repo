import { motion } from 'framer-motion';
import { X, MapPin, Star, Info } from 'lucide-react';
import { useMachineStore } from '../store/machineStore';
import type { Machine } from '../data/mockData';
import { useState } from 'react';

interface MachinePreviewProps {
  machine: Machine;
  onClose: () => void;
}

export default function MachinePreview({ machine, onClose }: MachinePreviewProps) {
  const { setDetailMachineId } = useMachineStore();
  const [showToast, setShowToast] = useState(false);

  const handleReserve = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <>
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="absolute bottom-6 right-6 z-50 min-w-[320px] max-w-[400px] bg-white rounded-xl shadow-2xl p-4 border border-gray-100"
      >
        <div className="flex gap-4 relative">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute -top-2 -right-2 p-1.5 bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-800 rounded-full transition-colors z-10"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Image */}
          <div className="w-[88px] h-[88px] rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 shadow-inner">
            <img
              src={machine.image}
              alt={machine.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 pr-4 flex flex-col justify-center">
            <h2 className="text-base font-extrabold text-gray-900 leading-tight mb-1 truncate" title={machine.name}>
              {machine.name}
            </h2>
            
            <div className="flex items-center gap-1 text-gray-500 mb-2 truncate">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="text-xs font-medium truncate">
                {machine.location.distance} · {machine.location.city}
              </span>
              <span className="mx-0.5">·</span>
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 flex-shrink-0" />
              <span className="text-xs font-bold text-gray-700">{machine.rating}</span>
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-1.5 truncate">
              <span className="inline-flex items-center px-2 py-0.5 bg-[#f0fdf4] text-[#2d8c3c] text-[10px] font-bold uppercase tracking-wider rounded-md truncate">
                {machine.year}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 bg-[#f0fdf4] text-[#2d8c3c] text-[10px] font-bold uppercase tracking-wider rounded-md truncate">
                {machine.power}
              </span>
            </div>
          </div>
        </div>

        {/* Pricing & Owner */}
        <div className="flex items-center justify-between mt-4 p-3 bg-gray-50 rounded-lg border border-gray-100">
          <div className="min-w-0 flex-1 pr-2">
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5 truncate">Diária a partir de</p>
            <div className="flex items-baseline gap-1 truncate">
              <span className="text-lg font-extrabold text-[#e87c1e] truncate">R$ {machine.dailyRate}</span>
            </div>
          </div>
          <div className="text-right min-w-0 flex-1 pl-2 border-l border-gray-200">
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5 truncate">Proprietário</p>
            <p className="text-sm font-bold text-gray-800 truncate">{machine.owner.company}</p>
          </div>
        </div>

        {/* Main Actions */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => setDetailMachineId(machine.id)}
            className="flex-[1] h-10 flex items-center justify-center rounded-lg border-2 border-[#2d8c3c] text-[#2d8c3c] font-bold text-sm hover:bg-[#f0fdf4] transition-colors truncate px-2"
          >
            Detalhes
          </button>
          <button
            onClick={handleReserve}
            className="flex-[1.5] h-10 flex items-center justify-center rounded-lg bg-gradient-to-r from-[#2d8c3c] to-[#34a145] text-white font-bold text-sm hover:shadow-lg hover:shadow-[#2d8c3c]/30 active:scale-[0.98] transition-all truncate px-2"
          >
            Alugar
          </button>
        </div>
      </motion.div>

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[60]">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex items-center gap-2 bg-gray-900 text-white px-5 py-4 rounded-xl shadow-xl"
          >
            <Info className="w-5 h-5 text-[#4ade80]" />
            <span className="text-sm font-medium">Você precisa ver os detalhes antes de alugar!</span>
          </motion.div>
        </div>
      )}
    </>
  );
}
