import { Tractor, Calendar, MapPin } from 'lucide-react';
import { useMachineStore } from '../store/machineStore';
import { mockMachines } from '../data/mockData';

export default function ReservationsPage() {
  const { rentedMachineIds } = useMachineStore();
  
  const rentedMachines = mockMachines.filter((machine) => rentedMachineIds.includes(machine.id));

  return (
    <div className="h-full w-full bg-gray-50 flex flex-col overflow-y-auto">
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 lg:px-6 lg:py-12">
        <h1 className="text-3xl lg:text-4xl font-extrabold text-gray-900 mb-2 lg:mb-4">Minhas Reservas</h1>
        <p className="text-base lg:text-lg text-gray-500 mb-8 lg:mb-12">Acompanhe o histórico de aluguéis e contratos ativos.</p>

        {rentedMachines.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 lg:p-12 flex flex-col items-center justify-center min-h-[300px] lg:min-h-[400px]">
            <div className="w-20 h-20 lg:w-24 lg:h-24 bg-[#e8f5e9] rounded-full flex items-center justify-center mb-6">
              <Tractor className="w-10 h-10 lg:w-12 lg:h-12 text-[#2d8c3c]" />
            </div>
            <h2 className="text-xl lg:text-2xl font-bold text-gray-900 mb-3 text-center">Nenhuma reserva ativa</h2>
            <p className="text-gray-500 max-w-md text-center text-base lg:text-lg leading-relaxed">
              Você ainda não alugou nenhuma máquina agrícola. Volte ao mapa e explore o que está disponível na sua região.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {rentedMachines.map((machine) => (
              <div key={machine.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                <div className="h-48 w-full relative shrink-0">
                  <img src={machine.image} alt={machine.name} className="w-full h-full object-cover" />
                  <div className="absolute top-4 right-4 bg-[#2d8c3c] text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
                    Alugado
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-extrabold text-lg text-gray-900 mb-1">{machine.name}</h3>
                  <p className="text-sm text-gray-500 font-medium mb-4">{machine.owner.company}</p>
                  
                  <div className="mt-auto space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span>Alugado em: {new Date().toLocaleDateString('pt-BR')}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span>{machine.location.city}, {machine.location.state}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
