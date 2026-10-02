import { useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Tractor, Sprout, Wheat, Wrench, Layers } from 'lucide-react';
import { mockMachines, categories } from '../data/mockData';
import type { Machine } from '../data/mockData';
import { useMachineStore } from '../store/machineStore';
import MachineCard from '../components/MachineCard';
import MachinePreview from '../components/MachinePreview';

// Leaflet
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default Leaflet marker icons in Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Icon Creator
const createCustomIcon = (machine: Machine, isSelected: boolean) => {
  const statusColor =
    machine.status === 'available'
      ? '#2d8c3c'
      : machine.status === 'rented'
        ? '#e87c1e'
        : '#dc2626';
        
  const html = `
    <div style="position: relative; transform: translate(-50%, -100%); cursor: pointer; z-index: ${isSelected ? 50 : 10};">
      <div style="
        display: flex; align-items: center; gap: 4px; padding: 6px 10px; border-radius: 12px;
        background: ${isSelected ? 'linear-gradient(135deg, #2d8c3c 0%, #34a145 100%)' : 'white'};
        border: ${isSelected ? 'none' : '2px solid #2d8c3c'};
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2), 0 2px 4px -1px rgba(0, 0, 0, 0.1);
      ">
        <div style="display: flex; align-items: center; gap: 4px;">
          <span style="font-size: 12px; font-weight: 900; letter-spacing: -0.5px; color: ${isSelected ? 'white' : '#1f2937'};">
            R$ ${machine.dailyRate}
          </span>
        </div>
        <div style="width: 6px; height: 6px; border-radius: 50%; margin-left: 2px; background-color: ${isSelected ? '#bbf7d0' : statusColor};"></div>
      </div>
      <div style="
        width: 12px; height: 12px; margin-top: -7px; margin-left: auto; margin-right: auto; transform: rotate(45deg);
        background-color: ${isSelected ? '#34a145' : 'white'};
        border-right: ${isSelected ? 'none' : '2px solid #2d8c3c'};
        border-bottom: ${isSelected ? 'none' : '2px solid #2d8c3c'};
      "></div>
    </div>
  `;

  return L.divIcon({
    className: 'custom-leaflet-marker',
    html,
    iconSize: [0, 0], // CSS will handle size
    iconAnchor: [0, 0],
  });
};

// ── Category Icons ──────────────────────────────────────────
const categoryIcons: Record<string, React.ReactNode> = {
  Todos: <Layers className="w-3.5 h-3.5" />,
  Tratores: <Tractor className="w-3.5 h-3.5" />,
  Pulverizadores: <Sprout className="w-3.5 h-3.5" />,
  Colheitadeiras: <Wheat className="w-3.5 h-3.5" />,
  Plantadeiras: <Sprout className="w-3.5 h-3.5" />,
  Implementos: <Wrench className="w-3.5 h-3.5" />,
  Outros: <Layers className="w-3.5 h-3.5" />,
};

export default function MapPage() {
  const {
    selectedMachine,
    selectedCategory,
    searchQuery,
    setSelectedMachine,
    setSelectedCategory,
    rentedMachineIds,
  } = useMachineStore();

  const carouselRef = useRef<HTMLDivElement>(null);

  // Apply rented status globally
  const activeMachines: Machine[] = useMemo(() => {
    return mockMachines.map((m) => ({
      ...m,
      status: rentedMachineIds.includes(m.id) ? 'rented' : m.status
    }));
  }, [rentedMachineIds]);

  // ── Filter machines ─────────────────────────────────────
  const filteredMachines: Machine[] = useMemo(() => {
    return activeMachines.filter((machine) => {
      if (selectedCategory !== 'Todos' && machine.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          machine.name.toLowerCase().includes(q) ||
          machine.brand.toLowerCase().includes(q) ||
          machine.model.toLowerCase().includes(q) ||
          machine.category.toLowerCase().includes(q) ||
          machine.location.city.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedCategory, searchQuery, activeMachines]);

  const handlePinClick = (machine: Machine) => {
    setSelectedMachine(machine);
    if (carouselRef.current) {
      const cards = carouselRef.current.children;
      const index = filteredMachines.findIndex((m) => m.id === machine.id);
      if (index >= 0 && cards[index]) {
        cards[index].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  };

  const handleCardClick = (machine: Machine) => {
    setSelectedMachine(selectedMachine?.id === machine.id ? null : machine);
  };

  return (
    <div className="h-full w-full relative">
      {/* Interactive Map */}
      <div className="absolute inset-0 z-0">
        <MapContainer 
          center={[-9.3942, -40.5096]} 
          zoom={13} 
          className="w-full h-full"
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          />
          {filteredMachines.map((machine) => (
            <Marker
              key={machine.id}
              position={[machine.location.lat, machine.location.lng]}
              icon={createCustomIcon(machine, (selectedMachine as Machine | null)?.id === machine.id)}
              eventHandlers={{
                click: () => handlePinClick(machine)
              }}
            />
          ))}
        </MapContainer>
      </div>

      {/* ── Header Overlay (Categories only) ─────────────────────────────── */}
      <div className="absolute top-0 left-0 right-0 z-20 pointer-events-none mt-2">
        <div className="pointer-events-auto">
          {/* Category Chips */}
          <div className="overflow-x-auto scrollbar-hide">
            <div className="flex gap-2 px-4 pb-3 lg:px-6 whitespace-nowrap">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 flex-shrink-0 active:scale-95 ${
                      isActive ? 'text-white shadow-md shadow-[#2d8c3c]/25 bg-gradient-to-br from-[#2d8c3c] to-[#34a145]' : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {categoryIcons[cat]}
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Content: Carousel or Preview ────────────── */}
      <AnimatePresence mode="wait">
        {selectedMachine ? (
          <MachinePreview
            key="preview"
            machine={selectedMachine}
            onClose={() => setSelectedMachine(null)}
          />
        ) : (
          <motion.div
            key="carousel"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-0 left-0 right-0 z-20 pointer-events-none pb-4"
          >
            <div className="pointer-events-auto">
              {/* Title Row */}
              <div className="flex items-center justify-between px-4 lg:px-6 mb-2">
                <h2 className="text-sm font-bold text-gray-800 drop-shadow-sm">
                  <span className="bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-sm">
                    {filteredMachines.length} máquinas em Petrolina
                  </span>
                </h2>
                <button className="text-xs font-semibold text-[#2d8c3c] bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-sm flex items-center gap-0.5 hover:bg-white transition-colors">
                  Ver Tudo
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Cards Carousel - Fix for squeezed cards */}
              <div
                ref={carouselRef}
                className="overflow-x-auto flex gap-4 p-4 scrollbar-hide snap-x snap-mandatory"
              >
                {filteredMachines.map((machine: Machine) => (
                  <div key={machine.id} className="snap-start flex-shrink-0 w-72">
                    <MachineCard
                      machine={machine}
                      onClick={handleCardClick}
                      isSelected={(selectedMachine as Machine | null)?.id === machine.id}
                    />
                  </div>
                ))}
                {filteredMachines.length === 0 && (
                  <div className="flex-shrink-0 w-full py-8 text-center">
                    <p className="text-sm text-gray-500 bg-white/90 backdrop-blur-sm rounded-xl px-6 py-4 inline-block shadow-sm">
                      Nenhuma máquina encontrada para este filtro.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
