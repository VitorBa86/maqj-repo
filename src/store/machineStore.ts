import { create } from 'zustand';
import type { Machine } from '../data/mockData';

interface MachineState {
  selectedMachine: Machine | null;
  selectedCategory: string;
  searchQuery: string;
  rentedMachineIds: string[];
  detailMachineId: string | null;
  setSelectedMachine: (machine: Machine | null) => void;
  setSelectedCategory: (category: string) => void;
  setSearchQuery: (query: string) => void;
  setDetailMachineId: (id: string | null) => void;
  rentMachine: (id: string) => void;
  isChatOpen: boolean;
  setIsChatOpen: (isOpen: boolean) => void;
}

export const useMachineStore = create<MachineState>()((set) => ({
  selectedMachine: null,
  selectedCategory: 'Todos',
  searchQuery: '',
  rentedMachineIds: [],
  detailMachineId: null,
  setSelectedMachine: (machine) => set({ selectedMachine: machine }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setDetailMachineId: (id) => set({ detailMachineId: id }),
  rentMachine: (id) => set((state) => ({ rentedMachineIds: [...state.rentedMachineIds, id] })),
  isChatOpen: false,
  setIsChatOpen: (isOpen) => set({ isChatOpen: isOpen }),
}));
