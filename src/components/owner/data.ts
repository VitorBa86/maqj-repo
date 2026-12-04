import { daysBetween, rangesOverlap } from '../../lib/format';
import type { Category } from '../../data/mockData';

export interface Period {
  id: string;
  kind: 'rental' | 'block';
  start: string;
  end: string;
  location: string;
  client: string;
  totalCents: number;
  paid: boolean;
  cancelled: boolean;
}

export interface Equipment {
  revision?: number;
  id: string;
  name: string;
  category: Category | '';
  brand: string;
  model: string;
  year: string;
  power: string;
  hours: string;
  description: string;
  includes: string;
  photos: string[];
  city: string;
  state: string;
  rate: number;
  minDays: number;
  delivery: string;
  operator: string;
  periods: Period[];
}

export const blankEquipment = (): Equipment => ({
  id: crypto.randomUUID(), name: '', category: '', brand: '', model: '', year: '', power: '', hours: '',
  description: '', includes: '', photos: [], city: '', state: '', rate: 0, minDays: 1,
  delivery: 'Retirada no local', operator: 'Sem operador', periods: [],
});

interface LegacyListing {
  id: string; name: string; city: string; rate: number;
  blocks: { start: string; end: string; location: string }[];
}

function legacyFleet(userId: string): Equipment[] {
  const listings: LegacyListing[] = JSON.parse(localStorage.getItem('maqja-owner-' + userId) || '[]');
  return listings.map(l => ({
    ...blankEquipment(), id: l.id, name: l.name, city: l.city, rate: l.rate,
    periods: l.blocks.map(b => ({
      ...b, id: crypto.randomUUID(), kind: 'block', client: '', totalCents: 0, paid: false, cancelled: false,
    })),
  }));
}

export type FleetChange = (current: Equipment[]) => Equipment[];

// Read and update within the same transaction, including the first import of legacy data.
export function updateFleet(userId: string, change?: FleetChange): Promise<Equipment[]> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('maqja-proprietarios', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('frotas');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('frotas', 'readwrite');
      const store = tx.objectStore('frotas');
      const request = store.get(userId);
      let result: Equipment[];
      let cause: unknown;
      request.onsuccess = () => {
        try {
          const current: Equipment[] = request.result ?? legacyFleet(userId);
          result = change ? change(current) : current;
          if (change || !request.result) store.put(result, userId);
        } catch (error) {
          cause = error;
          tx.abort();
        }
      };
      tx.oncomplete = () => { db.close(); resolve(result); };
      tx.onabort = () => { db.close(); reject(cause ?? tx.error); };
    };
  });
}

export function editEquipment(fleet: Equipment[], id: string, change: (e: Equipment) => Equipment) {
  if (!fleet.some(e => e.id === id)) throw new Error('Equipamento indisponível.');
  return fleet.map(e => e.id === id ? change(e) : e);
}

export function addPeriod(e: Equipment, period: Period): Equipment {
  if (period.end < period.start) throw new Error('A data final precisa ser igual ou posterior à inicial.');
  if (e.periods.some(p => !p.cancelled && rangesOverlap(p.start, p.end, period.start, period.end))) {
    throw new Error('Este equipamento já tem um compromisso nesse período.');
  }
  if (period.kind === 'rental') {
    const days = daysBetween(period.start, period.end);
    if (days < e.minDays) throw new Error(`O período mínimo deste equipamento é de ${e.minDays} dias.`);
    period = { ...period, totalCents: Math.round(e.rate * 100) * days };
  }
  return { ...e, periods: [...e.periods, period] };
}

export type SaveFleet = (change: FleetChange, success: string) => Promise<boolean>;

export function activePeriod(e: Equipment, day: string) {
  return e.periods.find(p => !p.cancelled && p.start <= day && day <= p.end);
}

export const displayDate = (iso: string) => iso.split('-').reverse().join('/');
export function entries(fleet: Equipment[]) {
  return fleet.flatMap(e => e.periods.map(p => ({ equipment: e, period: p })))
    .sort((a, b) => a.period.start.localeCompare(b.period.start));
}
