import { motion } from 'framer-motion';
import type { Machine } from '../data/mockData';

interface MapPinProps {
  machine: Machine;
  onClick: (machine: Machine) => void;
  isSelected: boolean;
}

export default function MapPin({ machine, onClick, isSelected }: MapPinProps) {
  const statusColor =
    machine.status === 'available'
      ? '#2d8c3c'
      : machine.status === 'rented'
        ? '#e87c1e'
        : '#dc2626';

  return (
    <motion.button
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      whileHover={{ scale: 1.1, zIndex: 50 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      onClick={() => onClick(machine)}
      className={`absolute flex flex-col items-center group cursor-pointer z-10 ${
        isSelected ? 'z-30' : 'z-10'
      }`}
      style={{
        transform: 'translate(-50%, -100%)',
      }}
      aria-label={`${machine.name} - R$ ${machine.dailyRate}/dia`}
    >
      {/* Pin Card */}
      <div
        className={`flex items-center gap-1.5 px-2 py-1.5 rounded-xl shadow-lg transition-all duration-200 ${
          isSelected
            ? 'ring-2 ring-[#2d8c3c] ring-offset-2 shadow-xl'
            : 'hover:shadow-xl'
        }`}
        style={{
          background: isSelected
            ? 'linear-gradient(135deg, #2d8c3c 0%, #34a145 100%)'
            : 'white',
          border: isSelected ? 'none' : '1.5px solid #e5e7eb',
        }}
      >
        {/* Machine Thumbnail */}
        <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
          <img
            src={machine.image}
            alt={machine.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>

        {/* Price Badge */}
        <div className="flex flex-col items-start">
          <span
            className={`text-[11px] font-bold leading-tight ${
              isSelected ? 'text-white' : 'text-gray-800'
            }`}
          >
            R$ {machine.dailyRate}
          </span>
          <span
            className={`text-[8px] leading-tight ${
              isSelected ? 'text-green-100' : 'text-gray-400'
            }`}
          >
            /dia
          </span>
        </div>

        {/* Status dot */}
        <div
          className="w-2 h-2 rounded-full flex-shrink-0 ml-0.5"
          style={{
            backgroundColor: isSelected ? '#bbf7d0' : statusColor,
          }}
        />
      </div>

      {/* Pin Arrow */}
      <div
        className="w-3 h-3 -mt-1.5 rotate-45 shadow-sm"
        style={{
          backgroundColor: isSelected ? '#34a145' : 'white',
          borderRight: isSelected ? 'none' : '1.5px solid #e5e7eb',
          borderBottom: isSelected ? 'none' : '1.5px solid #e5e7eb',
        }}
      />
    </motion.button>
  );
}
