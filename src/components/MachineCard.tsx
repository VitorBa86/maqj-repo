import { MapPin, Star } from 'lucide-react';
import type { Machine } from '../data/mockData';

interface MachineCardProps {
  machine: Machine;
  onClick: (machine: Machine) => void;
  isSelected: boolean;
}

export default function MachineCard({ machine, onClick, isSelected }: MachineCardProps) {
  return (
    <button
      onClick={() => onClick(machine)}
      className={`relative flex-shrink-0 w-[280px] bg-white/95 backdrop-blur-sm rounded-[1.25rem] p-3 shadow-md border transition-all duration-300 text-left hover:shadow-lg active:scale-[0.98] ${
        isSelected
          ? 'border-[#2d8c3c] ring-2 ring-[#2d8c3c]/30 shadow-[#2d8c3c]/10 bg-white'
          : 'border-gray-200'
      }`}
    >
      {isSelected && (
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4ade80] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-[#2d8c3c]"></span>
        </span>
      )}

      <div className="flex gap-3 h-full">
        {/* Machine Image */}
        <img
          src={machine.image || "https://images.unsplash.com/photo-1592982537447-6f296c0989f6?auto=format&fit=crop&w=800&q=80"}
          alt="Máquina"
          className="w-24 h-24 object-cover rounded-l-lg shrink-0 bg-gray-200"
        />

        {/* Machine Info */}
        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
          {/* Name */}
          <h3 className="text-[13px] font-extrabold text-gray-900 truncate tracking-tight mb-0.5">
            {machine.name}
          </h3>

          {/* Location */}
          <div className="flex items-center gap-1 text-gray-500 mb-0.5">
            <MapPin className="w-3 h-3 flex-shrink-0 text-gray-400" />
            <span className="text-[11px] truncate font-medium">
              {machine.location.distance} · {machine.location.city}
            </span>
          </div>

          {/* Rating & Reviews */}
          <div className="flex items-center gap-1 mb-1.5">
            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
            <span className="text-[11px] font-bold text-gray-700">{machine.rating}</span>
            <span className="text-[10px] text-gray-400 font-medium">({machine.reviewCount})</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-1 mt-auto">
            <span className="text-sm font-extrabold text-[#2d8c3c]">
              R$ {machine.dailyRate}
            </span>
            <span className="text-[10px] text-gray-400 font-medium">/dia</span>
          </div>
        </div>
      </div>
    </button>
  );
}
