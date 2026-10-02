export interface Machine {
  id: string;
  name: string;
  brand: string;
  model: string;
  category: 'Tratores' | 'Pulverizadores' | 'Colheitadeiras' | 'Plantadeiras' | 'Implementos' | 'Outros';
  year: number;
  power: string;
  fuelType: string;
  transmission: string;
  hoursUsed: number;
  dailyRate: number;
  deliveryFee: number;
  status: 'available' | 'rented' | 'maintenance';
  rating: number;
  reviewCount: number;
  description: string;
  features: string[];
  image: string;
  owner: {
    id: string;
    name: string;
    company: string;
    rating: number;
    phone: string;
    responseTime: string;
  };
  location: {
    lat: number;
    lng: number;
    city: string;
    state: string;
    distance?: string;
  };
  lastRented: string;
}

export const categories = [
  'Todos',
  'Tratores',
  'Pulverizadores',
  'Colheitadeiras',
  'Plantadeiras',
  'Implementos',
  'Outros',
];

const defaultImage1 = 'https://images.unsplash.com/photo-1592982537447-6f296c0989f6?auto=format&fit=crop&w=800&q=80';
const defaultImage2 = 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=800&q=80';
const defaultImage3 = 'https://images.unsplash.com/photo-1605664936306-38d1840c1d68?auto=format&fit=crop&w=800&q=80';

export const mockMachines: Machine[] = [
  {
    id: 'maq-001',
    name: 'Trator John Deere 5078E',
    brand: 'John Deere',
    model: '5078E',
    category: 'Tratores',
    year: 2022,
    power: '78 cv',
    fuelType: 'Diesel',
    transmission: 'Manual 12x4',
    hoursUsed: 1842,
    dailyRate: 450,
    deliveryFee: 120,
    status: 'available',
    rating: 4.9,
    reviewCount: 86,
    description: 'Trator robusto e econômico, ideal para preparo de solo e uso em pomares na região de Petrolina. Revisão feita recentemente.',
    features: ['Cabine climatizada', 'Tração 4x4', 'GPS Integrado'],
    image: defaultImage1,
    owner: {
      id: 'own-001',
      name: 'João Batista',
      company: 'Fazenda São João',
      rating: 4.9,
      phone: '(87) 99999-1111',
      responseTime: 'Responde em até 1h',
    },
    location: {
      lat: -9.3800,
      lng: -40.5000,
      city: 'Petrolina',
      state: 'PE',
      distance: '4,2 km',
    },
    lastRented: '2023-10-15',
  },
  {
    id: 'maq-002',
    name: 'Pulverizador Jacto Uniport 3030',
    brand: 'Jacto',
    model: 'Uniport 3030',
    category: 'Pulverizadores',
    year: 2021,
    power: '243 cv',
    fuelType: 'Diesel',
    transmission: 'Hidrostática 4x4',
    hoursUsed: 2100,
    dailyRate: 1200,
    deliveryFee: 300,
    status: 'available',
    rating: 4.8,
    reviewCount: 42,
    description: 'Pulverizador automotriz com tanque de 3000 litros e barras de 32 metros. Excelente rendimento para grandes áreas.',
    features: ['Piloto Automático', 'Corte de seção', 'Controle de tração'],
    image: defaultImage2,
    owner: {
      id: 'own-002',
      name: 'Carlos Mendes',
      company: 'Mendes Agrotec',
      rating: 4.7,
      phone: '(87) 98888-2222',
      responseTime: 'Responde em até 2h',
    },
    location: {
      lat: -9.4000,
      lng: -40.5200,
      city: 'Petrolina',
      state: 'PE',
      distance: '12 km',
    },
    lastRented: '2023-10-10',
  },
  {
    id: 'maq-003',
    name: 'Colheitadeira Case IH 2388',
    brand: 'Case IH',
    model: '2388',
    category: 'Colheitadeiras',
    year: 2018,
    power: '280 cv',
    fuelType: 'Diesel',
    transmission: 'Hidrostática',
    hoursUsed: 4500,
    dailyRate: 2500,
    deliveryFee: 500,
    status: 'rented',
    rating: 4.6,
    reviewCount: 115,
    description: 'Equipamento de alta capacidade para colheita de grãos. Rotor de fluxo axial garantindo máxima qualidade dos grãos.',
    features: ['Rotor Axial', 'Monitor de colheita', 'Cabine Premium'],
    image: defaultImage3,
    owner: {
      id: 'own-003',
      name: 'Roberto Fernandes',
      company: 'Cooperativa Vale do São Francisco',
      rating: 4.5,
      phone: '(87) 97777-3333',
      responseTime: 'Responde em até 4h',
    },
    location: {
      lat: -9.3900,
      lng: -40.4800,
      city: 'Petrolina',
      state: 'PE',
      distance: '25 km',
    },
    lastRented: '2023-10-20',
  },
  {
    id: 'maq-004',
    name: 'Plantadeira Stara Princesa',
    brand: 'Stara',
    model: 'Princesa',
    category: 'Plantadeiras',
    year: 2023,
    power: '-',
    fuelType: '-',
    transmission: '-',
    hoursUsed: 300,
    dailyRate: 800,
    deliveryFee: 200,
    status: 'available',
    rating: 5.0,
    reviewCount: 12,
    description: 'Plantadeira articulada com excelente copiagem do terreno. Distribuição precisa de sementes e adubo.',
    features: ['Articulada', 'Sistema pneumático', 'Desligamento linha a linha'],
    image: defaultImage1,
    owner: {
      id: 'own-004',
      name: 'Marcos Silva',
      company: 'Agro Silva',
      rating: 4.9,
      phone: '(87) 96666-4444',
      responseTime: 'Responde na hora',
    },
    location: {
      lat: -9.4100,
      lng: -40.5400,
      city: 'Petrolina',
      state: 'PE',
      distance: '8 km',
    },
    lastRented: '2023-09-28',
  },
  {
    id: 'maq-005',
    name: 'Trator New Holland T7.205',
    brand: 'New Holland',
    model: 'T7.205',
    category: 'Tratores',
    year: 2020,
    power: '205 cv',
    fuelType: 'Diesel',
    transmission: 'Semi-Powershift 18x6',
    hoursUsed: 3200,
    dailyRate: 950,
    deliveryFee: 150,
    status: 'available',
    rating: 4.7,
    reviewCount: 64,
    description: 'Excelente trator para operações pesadas. Motor FPT de 6 cilindros.',
    features: ['Piloto Automático', 'Telemetria', 'Cabine Suspensão'],
    image: defaultImage2,
    owner: {
      id: 'own-005',
      name: 'Antonio Costa',
      company: 'Fazenda Boa Esperança',
      rating: 4.8,
      phone: '(87) 95555-5555',
      responseTime: 'Responde em até 1h',
    },
    location: {
      lat: -9.3700,
      lng: -40.5100,
      city: 'Petrolina',
      state: 'PE',
      distance: '15 km',
    },
    lastRented: '2023-10-18',
  },
  {
    id: 'maq-006',
    name: 'Trator Valtra A94',
    brand: 'Valtra',
    model: 'A94',
    category: 'Tratores',
    year: 2019,
    power: '95 cv',
    fuelType: 'Diesel',
    transmission: 'Sincronizada 12x12',
    hoursUsed: 4100,
    dailyRate: 500,
    deliveryFee: 100,
    status: 'available',
    rating: 4.4,
    reviewCount: 38,
    description: 'Trator versátil, manutenção barata. Ideal para tarefas diárias na propriedade.',
    features: ['Reversor Mecânico', 'Plataformado', 'Tomada de Força Ind.'],
    image: defaultImage3,
    owner: {
      id: 'own-001',
      name: 'João Batista',
      company: 'Fazenda São João',
      rating: 4.9,
      phone: '(87) 99999-1111',
      responseTime: 'Responde em até 1h',
    },
    location: {
      lat: -9.3850,
      lng: -40.4900,
      city: 'Petrolina',
      state: 'PE',
      distance: '5 km',
    },
    lastRented: '2023-08-12',
  }
];
