import { navigate, useAppStore } from '../store/appStore';
import { getMachine } from '../data/mockData';
import { formatBRL, formatDate } from '../lib/format';
import { Calendar, Receipt } from 'lucide-react';
import { MachineImage } from '../components/ui';

export default function ReservationsPage() {
  const rentals = useAppStore(s => s.rentals);

  return (
    <div className="flex h-full w-full flex-col bg-slate-50 overflow-y-auto pb-28">
      <div className="mx-auto w-full max-w-4xl p-6 lg:p-10">
        <h1 className="mb-8 text-3xl font-extrabold text-slate-900">Minhas Reservas</h1>

        {rentals.length === 0 ? (
          <div className="glass flex flex-col items-center justify-center rounded-3xl p-12 text-center">
            <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Calendar className="size-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Nenhuma reserva</h2>
            <p className="mt-2 max-w-sm text-slate-500">
              Você ainda não alugou nenhuma máquina. Explore o mapa para encontrar o maquinário ideal.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {rentals.map(rental => {
              const machine = getMachine(rental.machineId);
              if (!machine) return null;

              return (
                <div key={rental.id} className="glass group flex flex-col sm:flex-row overflow-hidden rounded-2xl transition-all hover:shadow-lg">
                  <div className="relative h-40 sm:h-auto sm:w-48 shrink-0">
                    <MachineImage src={machine.images[0].src} alt={machine.name} category={machine.category} className="absolute inset-0 h-full w-full object-cover" />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">{rental.status === 'active' ? 'Em andamento' : rental.status === 'confirmed' ? 'Confirmada' : rental.status === 'cancelled' ? 'Cancelada' : 'Concluída'}</p>
                          <h3 className="mt-1 text-lg font-bold text-slate-900">{machine.name}</h3>
                        </div>
                        <p className="text-right text-lg font-bold text-slate-900">{formatBRL(rental.total)}</p>
                      </div>
                      <p className="mt-2 text-sm text-slate-500">
                        {formatDate(rental.startDate)} até {formatDate(rental.endDate)} ({rental.days} {rental.days === 1 ? 'dia' : 'dias'})
                      </p>
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                      <button onClick={() => navigate({ name: "reservation", id: rental.id })} className="btn btn-secondary text-sm">
                        <Receipt className="size-4" />
                        Ver recibo
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
