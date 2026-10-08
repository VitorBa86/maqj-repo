export type Category =
  | 'Tratores'
  | 'Pulverizadores'
  | 'Colheitadeiras'
  | 'Plantadeiras'
  | 'Implementos';

export type MachineStatus = 'available' | 'rented' | 'maintenance';

export interface Owner {
  id: string;
  name: string;
  company: string;
  rating: number;
  phone: string;
  responseTime: string;
  memberSince: number;
  verified: boolean;
  /** Tailwind gradient used for avatar background */
  avatarColor: string;
}

export interface Machine {
  id: string;
  name: string;
  brand: string;
  model: string;
  category: Category;
  year: number;
  power: string;
  fuelType: string;
  transmission: string;
  hoursUsed: number;
  dailyRate: number;
  deliveryFee: number;
  status: MachineStatus;
  rating: number;
  reviewCount: number;
  description: string;
  features: string[];
  image: string;
  ownerId: string;
  location: {
    lat: number;
    lng: number;
    city: string;
    state: string;
    distanceKm: number;
  };
  minDays: number;
  operatorAvailable: boolean;
}

export interface Review {
  id: string;
  machineId: string;
  author: string;
  rating: number;
  comment: string;
  date: string; // ISO
}

export const categories: Array<'Todos' | Category> = [
  'Todos',
  'Tratores',
  'Pulverizadores',
  'Colheitadeiras',
  'Plantadeiras',
  'Implementos',
];

export const owners: Record<string, Owner> = {
  'own-1': {
    id: 'own-1',
    name: 'João Batista',
    company: 'Fazenda São João',
    rating: 4.9,
    phone: '(87) 99999-1111',
    responseTime: 'Responde em ~1h',
    memberSince: 2021,
    verified: true,
    avatarColor: 'from-emerald-500 to-green-700',
  },
  'own-2': {
    id: 'own-2',
    name: 'Carlos Mendes',
    company: 'Mendes Agrotec',
    rating: 4.8,
    phone: '(87) 98888-2222',
    responseTime: 'Responde em ~2h',
    memberSince: 2022,
    verified: true,
    avatarColor: 'from-sky-500 to-blue-700',
  },
  'own-3': {
    id: 'own-3',
    name: 'Roberto Fernandes',
    company: 'Coop Vale do São Francisco',
    rating: 4.7,
    phone: '(87) 97777-3333',
    responseTime: 'Responde em ~4h',
    memberSince: 2020,
    verified: false,
    avatarColor: 'from-violet-500 to-purple-700',
  },
  'own-4': {
    id: 'own-4',
    name: 'Marcos Silva',
    company: 'Agro Silva',
    rating: 4.9,
    phone: '(87) 96666-4444',
    responseTime: 'Responde na hora',
    memberSince: 2019,
    verified: true,
    avatarColor: 'from-amber-500 to-orange-600',
  },
};

const img = (file: string) => `/machines/${file}.jpg`;

export const mockMachines: Machine[] = [
  {
    id: 'maq-t1',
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
    description:
      'Trator robusto e econômico, ideal para preparo de solo e tratos culturais em pomares de manga e uva na região de Petrolina. Revisão completa feita há 30 dias, pneus novos e cabine climatizada.',
    features: ['Cabine climatizada', 'Tração 4x4', 'GPS integrado', 'Controle remoto hidráulico'],
    image: img('trator_jd_5078e'),
    ownerId: 'own-1',
    location: { lat: -9.38, lng: -40.5, city: 'Petrolina', state: 'PE', distanceKm: 4.2 },
    minDays: 1,
    operatorAvailable: true,
  },
  {
    id: 'maq-t2',
    name: 'Trator New Holland T7.205',
    brand: 'New Holland',
    model: 'T7.205',
    category: 'Tratores',
    year: 2020,
    power: '205 cv',
    fuelType: 'Diesel',
    transmission: 'Semi-Powershift',
    hoursUsed: 3200,
    dailyRate: 950,
    deliveryFee: 150,
    status: 'available',
    rating: 4.8,
    reviewCount: 64,
    description:
      'Excelente trator para operações pesadas como gradagem, subsolagem e transporte. Motor FPT de 6 cilindros com baixo consumo e piloto automático pronto para uso.',
    features: ['Piloto automático', 'Telemetria', 'Cabine com suspensão', 'Lastro completo'],
    image: img('trator_nh_t7'),
    ownerId: 'own-2',
    location: { lat: -9.405, lng: -40.528, city: 'Petrolina', state: 'PE', distanceKm: 12 },
    minDays: 2,
    operatorAvailable: true,
  },
  {
    id: 'maq-p1',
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
    description:
      'Pulverizador autopropelido com tanque de 3.000 litros e barras de 32 metros. Excelente rendimento operacional, com corte de seção automático e controle de vazão.',
    features: ['Piloto automático', 'Corte de seção', 'Controle de tração', 'Barras de 32 m'],
    image: img('pulverizador_jacto'),
    ownerId: 'own-3',
    location: { lat: -9.362, lng: -40.462, city: 'Petrolina', state: 'PE', distanceKm: 25 },
    minDays: 1,
    operatorAvailable: true,
  },
  {
    id: 'maq-c1',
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
    status: 'available',
    rating: 4.6,
    reviewCount: 115,
    description:
      'Colheitadeira de alta capacidade com rotor axial, ideal para colheita de milho, soja e feijão. Plataforma de corte inclusa e manutenção em dia.',
    features: ['Rotor axial', 'Monitor de colheita', 'Cabine premium', 'Plataforma inclusa'],
    image: img('colheitadeira_case'),
    ownerId: 'own-4',
    location: { lat: -9.418, lng: -40.548, city: 'Petrolina', state: 'PE', distanceKm: 8 },
    minDays: 3,
    operatorAvailable: true,
  },
  {
    id: 'maq-c2',
    name: 'Colheitadeira John Deere S680',
    brand: 'John Deere',
    model: 'S680',
    category: 'Colheitadeiras',
    year: 2020,
    power: '473 cv',
    fuelType: 'Diesel',
    transmission: 'ProDrive',
    hoursUsed: 1200,
    dailyRate: 3500,
    deliveryFee: 800,
    status: 'rented',
    rating: 5.0,
    reviewCount: 30,
    description:
      'Máquina impecável, com alta tecnologia embarcada e plataforma draper de 40 pés. Pronta para trabalhar em grandes áreas com máxima eficiência.',
    features: ['Cabine premium', 'GPS StarFire', 'Plataforma 40 pés', 'Telemetria JDLink'],
    image: img('colheitadeira_jd'),
    ownerId: 'own-1',
    location: { lat: -9.372, lng: -40.478, city: 'Petrolina', state: 'PE', distanceKm: 5 },
    minDays: 3,
    operatorAvailable: false,
  },
  {
    id: 'maq-pl1',
    name: 'Plantadeira Stara Absoluta',
    brand: 'Stara',
    model: 'Absoluta',
    category: 'Plantadeiras',
    year: 2023,
    power: 'Requer 180 cv',
    fuelType: '—',
    transmission: '—',
    hoursUsed: 300,
    dailyRate: 800,
    deliveryFee: 200,
    status: 'available',
    rating: 5.0,
    reviewCount: 12,
    description:
      'Plantadeira articulada pneumática com excelente copiagem do terreno e desligamento linha a linha. Praticamente nova.',
    features: ['Articulada', 'Sistema pneumático', 'Desligamento linha a linha', 'Taxa variável'],
    image: img('plantadeira_stara'),
    ownerId: 'own-2',
    location: { lat: -9.352, lng: -40.512, city: 'Petrolina', state: 'PE', distanceKm: 15 },
    minDays: 2,
    operatorAvailable: false,
  },
  {
    id: 'maq-pl2',
    name: 'Plantadeira John Deere 2122',
    brand: 'John Deere',
    model: '2122',
    category: 'Plantadeiras',
    year: 2019,
    power: 'Requer 220 cv',
    fuelType: '—',
    transmission: '—',
    hoursUsed: 800,
    dailyRate: 700,
    deliveryFee: 150,
    status: 'maintenance',
    rating: 4.5,
    reviewCount: 8,
    description:
      'Plantadeira de 22 linhas muito conservada, com dosadores de precisão e monitor de plantio. Em manutenção preventiva — volta em breve.',
    features: ['Dosador de precisão', 'Monitor SeedStar', 'Sistema pneumático'],
    image: img('plantadeira_jd'),
    ownerId: 'own-3',
    location: { lat: -9.43, lng: -40.475, city: 'Petrolina', state: 'PE', distanceKm: 18 },
    minDays: 2,
    operatorAvailable: false,
  },
  {
    id: 'maq-pl3',
    name: 'Plantadeira Jumil 3090',
    brand: 'Jumil',
    model: '3090',
    category: 'Plantadeiras',
    year: 2015,
    power: 'Requer 90 cv',
    fuelType: '—',
    transmission: '—',
    hoursUsed: 1500,
    dailyRate: 400,
    deliveryFee: 100,
    status: 'available',
    rating: 4.2,
    reviewCount: 5,
    description:
      'Plantadeira mecânica de 9 linhas, robusta e simples de operar. Ótima opção para pequenas e médias propriedades.',
    features: ['Mecânica', '9 linhas', 'Marcador de linha'],
    image: img('plantadeira_jumil'),
    ownerId: 'own-4',
    location: { lat: -9.345, lng: -40.54, city: 'Petrolina', state: 'PE', distanceKm: 22 },
    minDays: 1,
    operatorAvailable: false,
  },
  {
    id: 'maq-i1',
    name: 'Grade Aradora Tatu 14x28',
    brand: 'Tatu Marchesan',
    model: 'GAICR 14x28',
    category: 'Implementos',
    year: 2017,
    power: 'Requer 110 cv',
    fuelType: '—',
    transmission: '—',
    hoursUsed: 2000,
    dailyRate: 200,
    deliveryFee: 80,
    status: 'available',
    rating: 4.8,
    reviewCount: 22,
    description:
      'Grade aradora intermediária com 14 discos de 28", controle remoto e pneus de transporte. Mancais em banho de óleo.',
    features: ['14 discos 28"', 'Controle remoto', 'Mancais a óleo', 'Rodado de transporte'],
    image: img('grade_aradora'),
    ownerId: 'own-1',
    location: { lat: -9.392, lng: -40.512, city: 'Petrolina', state: 'PE', distanceKm: 6 },
    minDays: 1,
    operatorAvailable: false,
  },
];

const reviewPool: Array<Omit<Review, 'id' | 'machineId'>> = [
  { author: 'Antônio Ribeiro', rating: 5, comment: 'Máquina entregue no horário e em perfeito estado. Proprietário muito atencioso.', date: '2026-09-12' },
  { author: 'Luciana Prado', rating: 5, comment: 'Economizei muito em comparação a comprar. Recomendo demais o MaqJá!', date: '2026-08-28' },
  { author: 'Paulo Henrique', rating: 4, comment: 'Ótimo equipamento, só atrasou um pouco a entrega por causa da estrada.', date: '2026-08-03' },
  { author: 'Fernanda Lima', rating: 5, comment: 'Tudo certo, revisada e limpa. Já agendei novamente para a próxima safra.', date: '2026-07-19' },
  { author: 'José Carlos', rating: 4, comment: 'Bom custo-benefício. Atendimento rápido pelo chat.', date: '2026-06-30' },
];

export const mockReviews: Review[] = mockMachines.flatMap((m, mi) =>
  [0, 1, 2].map((k) => {
    const r = reviewPool[(mi + k) % reviewPool.length];
    return { ...r, id: `rev-${m.id}-${k}`, machineId: m.id };
  }),
);

export const getOwner = (id: string): Owner => owners[id];
export const getMachine = (id: string | null | undefined): Machine | undefined =>
  id ? mockMachines.find((m) => m.id === id) : undefined;

export const PETROLINA_CENTER: [number, number] = [-9.3891, -40.5027];
