export type Category =
  | 'Tratores'
  | 'Pulverizadores'
  | 'Colheitadeiras'
  | 'Plantadeiras'
  | 'Implementos';

export type MachineStatus = 'available' | 'scheduled' | 'rented' | 'maintenance';

export interface Owner {
  id: string;
  name: string;
  company: string;
  rating: number;
  rentals: number;
  phone: string;
  responseTime: string;
  memberSince: number;
  verified: boolean;
  /** Endereço do pátio onde a máquina fica para retirada */
  pickupAddress: string;
  /** Tailwind gradient used for avatar background */
  avatarColor: string;
}

export interface MachineImage {
  src: string;
  /** Legenda curta mostrada sobre a foto (ex.: "Trator · 2022") */
  caption: string;
}

export interface Machine {
  id: string;
  /** Código impresso no QR colado na máquina (ex.: MV-320) */
  qrCode: string;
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
  /** Se o proprietário entrega na propriedade */
  delivers: boolean;
  status: MachineStatus;
  rating: number;
  reviewCount: number;
  description: string;
  features: string[];
  /** Implementos que acompanham (tratores) ou acessórios inclusos */
  includes: string;
  images: MachineImage[];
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
  licenseCategory: string;
  listedDaysAgo: number;
  lastMaintenanceMonthsAgo: number;
  /** Dias já reservados por terceiros (ISO), além das reservas do usuário */
  busyDates: string[];
}

export interface Review {
  id: string;
  machineId: string;
  author: string;
  rating: number;
  comment: string;
  date: string; // ISO
}

export const categories: Array<'Todos' | Category> = ['Todos', 'Tratores', 'Pulverizadores', 'Colheitadeiras', 'Plantadeiras', 'Implementos'];

/** Rótulo no singular, usado nos chips/badges (Figma: "Trator", "Implemento") */
export const categorySingular: Record<Category, string> = {
  Tratores: 'Trator',
  Pulverizadores: 'Pulverizador',
  Colheitadeiras: 'Colheitadeira',
  Plantadeiras: 'Plantadeira',
  Implementos: 'Implemento',
};

export const owners: Record<string, Owner> = {
  'own-1': {
    id: 'own-1',
    name: 'AgroVale Equipamentos',
    company: 'AgroVale Equipamentos',
    rating: 4.9,
    rentals: 127,
    phone: '(87) 99999-1111',
    responseTime: 'Responde em poucos minutos',
    memberSince: 2021,
    verified: true,
    pickupAddress: 'Pátio AgroVale — BR-407, km 12, Petrolina/PE',
    avatarColor: 'from-green-600 to-green-900',
  },
  'own-2': {
    id: 'own-2',
    name: 'Carlos Mendes',
    company: 'Mendes Agrotec',
    rating: 4.8,
    rentals: 64,
    phone: '(87) 98888-2222',
    responseTime: 'Responde em ~1h',
    memberSince: 2022,
    verified: true,
    pickupAddress: 'Mendes Agrotec — Av. da Integração, 1450, Petrolina/PE',
    avatarColor: 'from-sky-600 to-blue-800',
  },
  'own-3': {
    id: 'own-3',
    name: 'Roberto Fernandes',
    company: 'Coop Vale do São Francisco',
    rating: 4.7,
    rentals: 211,
    phone: '(87) 97777-3333',
    responseTime: 'Responde em ~3h',
    memberSince: 2020,
    verified: false,
    pickupAddress: 'Cooperativa — Rod. BR-428, km 5, Juazeiro/BA',
    avatarColor: 'from-violet-600 to-purple-800',
  },
  'own-4': {
    id: 'own-4',
    name: 'Marcos Silva',
    company: 'Agro Silva',
    rating: 4.9,
    rentals: 48,
    phone: '(87) 96666-4444',
    responseTime: 'Responde na hora',
    memberSince: 2019,
    verified: true,
    pickupAddress: 'Sítio Agro Silva — Projeto Senador Nilo Coelho, N-5, Petrolina/PE',
    avatarColor: 'from-amber-600 to-orange-700',
  },
};

const img = (file: string, caption: string): MachineImage => ({ src: `/machines/${file}.jpg`, caption });

export const mockMachines: Machine[] = [
  {
    id: 'maq-t1',
    qrCode: 'MV-320',
    name: 'John Deere 5078E',
    brand: 'John Deere',
    model: '5078E',
    category: 'Tratores',
    year: 2022,
    power: '78 cv',
    fuelType: 'Diesel',
    transmission: 'Manual 12x4',
    hoursUsed: 1842,
    dailyRate: 350,
    deliveryFee: 27.3,
    delivers: true,
    status: 'available',
    rating: 4.9,
    reviewCount: 86,
    description:
      'Trator indicado para preparo do solo, pulverização, transporte e operação com implementos agrícolas. Revisão completa feita há 30 dias, pneus novos e cabine climatizada.',
    features: ['Cabine climatizada', 'Tração 4x4', 'GPS integrado', 'Controle remoto hidráulico'],
    includes: 'Grade, arado, carreta',
    images: [img('trator_jd_5078e_b', 'Trator · 2022'), img('trator_jd_5078e', 'Em operação no pomar'), img('john-deere-cabine', 'Detalhe da cabine')],
    ownerId: 'own-1',
    location: { lat: -9.38, lng: -40.5, city: 'Petrolina', state: 'PE', distanceKm: 4.2 },
    minDays: 1,
    operatorAvailable: true,
    licenseCategory: 'Categoria C',
    listedDaysAgo: 3,
    lastMaintenanceMonthsAgo: 2,
    busyDates: ['2026-11-06', '2026-11-07', '2026-11-18'],
  },
  {
    id: 'maq-t3',
    qrCode: 'MV-318',
    name: 'New Holland TT4.75',
    brand: 'New Holland',
    model: 'TT4.75',
    category: 'Tratores',
    year: 2021,
    power: '75 cv',
    fuelType: 'Diesel',
    transmission: 'Manual 8x8',
    hoursUsed: 2210,
    dailyRate: 340,
    deliveryFee: 35,
    delivers: true,
    status: 'scheduled',
    rating: 4.9,
    reviewCount: 77,
    description:
      'Trator compacto e versátil com plataforma aberta e toldo, ideal para fruticultura irrigada. Direção hidrostática e tomada de potência independente.',
    features: ['Toldo', 'Direção hidrostática', 'TDP independente', 'Pneus novos'],
    includes: 'Carreta basculante',
    images: [img('trator_nh_tt475', 'Trator · 2021'), img('trator_nh_t7', 'Linha New Holland em campo')],
    ownerId: 'own-2',
    location: { lat: -9.405, lng: -40.528, city: 'Petrolina', state: 'PE', distanceKm: 11 },
    minDays: 1,
    operatorAvailable: true,
    licenseCategory: 'Categoria C',
    listedDaysAgo: 5,
    lastMaintenanceMonthsAgo: 1,
    busyDates: ['2026-11-20', '2026-11-21', '2026-11-22'],
  },
  {
    id: 'maq-t2',
    qrCode: 'MV-401',
    name: 'New Holland T7.205',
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
    delivers: true,
    status: 'available',
    rating: 4.8,
    reviewCount: 64,
    description:
      'Excelente trator para operações pesadas como gradagem, subsolagem e transporte. Motor FPT de 6 cilindros com baixo consumo e piloto automático pronto para uso.',
    features: ['Piloto automático', 'Telemetria', 'Cabine com suspensão', 'Lastro completo'],
    includes: 'Grade pesada, subsolador',
    images: [img('trator_nh_t7', 'Trator · 2020'), img('trator_nh_tt475', 'Frota New Holland')],
    ownerId: 'own-2',
    location: { lat: -9.41, lng: -40.49, city: 'Petrolina', state: 'PE', distanceKm: 12 },
    minDays: 2,
    operatorAvailable: true,
    licenseCategory: 'Categoria C',
    listedDaysAgo: 6,
    lastMaintenanceMonthsAgo: 1,
    busyDates: [],
  },
  {
    id: 'maq-t4',
    qrCode: 'MV-277',
    name: 'Massey Ferguson 4292',
    brand: 'Massey Ferguson',
    model: '4292',
    category: 'Tratores',
    year: 2019,
    power: '92 cv',
    fuelType: 'Diesel',
    transmission: 'Manual 12x12',
    hoursUsed: 2780,
    dailyRate: 320,
    deliveryFee: 30,
    delivers: true,
    status: 'available',
    rating: 4.7,
    reviewCount: 39,
    description:
      'Trator cabinado de média potência, muito usado no plantio e nos tratos culturais. Acompanha plantadeira de 4 linhas sob consulta.',
    features: ['Cabine fechada', 'Ar-condicionado', 'Levante de 3 pontos', 'Contrapesos'],
    includes: 'Plantadeira 4 linhas',
    images: [img('trator_massey', 'Trator · 2019'), img('plantadeira_jumil', 'Plantio com implemento')],
    ownerId: 'own-4',
    location: { lat: -9.44, lng: -40.46, city: 'Juazeiro', state: 'BA', distanceKm: 7.5 },
    minDays: 1,
    operatorAvailable: false,
    licenseCategory: 'Categoria C',
    listedDaysAgo: 9,
    lastMaintenanceMonthsAgo: 3,
    busyDates: ['2026-11-25'],
  },
  {
    id: 'maq-p1',
    qrCode: 'MV-510',
    name: 'Jacto Uniport 2030',
    brand: 'Jacto',
    model: 'Uniport 2030',
    category: 'Pulverizadores',
    year: 2021,
    power: '165 cv',
    fuelType: 'Diesel',
    transmission: 'Hidrostática 4x4',
    hoursUsed: 2100,
    dailyRate: 480,
    deliveryFee: 120,
    delivers: true,
    status: 'available',
    rating: 4.7,
    reviewCount: 41,
    description:
      'Pulverizador autopropelido com tanque de 2.000 litros e barras de 24 metros. Corte de seção automático e controle de vazão por GPS.',
    features: ['Piloto automático', 'Corte de seção', 'Controle de tração', 'Barras de 24 m'],
    includes: 'Kit de bicos extra',
    images: [img('pulverizador_jacto_2030', 'Pulverizador · 2021'), img('pulverizador_jacto', 'Aplicação na lavoura')],
    ownerId: 'own-3',
    location: { lat: -9.362, lng: -40.462, city: 'Petrolina', state: 'PE', distanceKm: 9.1 },
    minDays: 1,
    operatorAvailable: true,
    licenseCategory: 'Categoria C',
    listedDaysAgo: 2,
    lastMaintenanceMonthsAgo: 3,
    busyDates: ['2026-11-12', '2026-11-13'],
  },
  {
    id: 'maq-p2',
    qrCode: 'MV-512',
    name: 'Jacto Uniport 3030',
    brand: 'Jacto',
    model: 'Uniport 3030',
    category: 'Pulverizadores',
    year: 2022,
    power: '243 cv',
    fuelType: 'Diesel',
    transmission: 'Hidrostática 4x4',
    hoursUsed: 980,
    dailyRate: 1200,
    deliveryFee: 300,
    delivers: true,
    status: 'rented',
    rating: 4.8,
    reviewCount: 22,
    description: 'Pulverizador de 3.000 litros com barras de 32 metros, telemetria e cabine pressurizada. Alto rendimento operacional.',
    features: ['Telemetria', 'Cabine pressurizada', 'Barras de 32 m', 'Piloto automático'],
    includes: 'Suporte técnico remoto',
    images: [img('pulverizador_jacto', 'Pulverizador · 2022'), img('pulverizador_jacto_2030', 'Linha Uniport')],
    ownerId: 'own-3',
    location: { lat: -9.33, lng: -40.44, city: 'Petrolina', state: 'PE', distanceKm: 19 },
    minDays: 2,
    operatorAvailable: true,
    licenseCategory: 'Categoria C',
    listedDaysAgo: 12,
    lastMaintenanceMonthsAgo: 1,
    busyDates: [],
  },
  {
    id: 'maq-c1',
    qrCode: 'MV-640',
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
    delivers: true,
    status: 'available',
    rating: 4.6,
    reviewCount: 115,
    description:
      'Colheitadeira de alta capacidade com rotor axial, ideal para colheita de milho, soja e feijão. Plataforma de corte inclusa e manutenção em dia.',
    features: ['Rotor axial', 'Monitor de colheita', 'Cabine premium', 'Plataforma inclusa'],
    includes: 'Plataforma de corte 25 pés',
    images: [img('colheitadeira_case', 'Colheitadeira · 2018'), img('colheitadeira_jd', 'Colheita em andamento')],
    ownerId: 'own-4',
    location: { lat: -9.418, lng: -40.548, city: 'Petrolina', state: 'PE', distanceKm: 8 },
    minDays: 3,
    operatorAvailable: true,
    licenseCategory: 'Categoria D',
    listedDaysAgo: 10,
    lastMaintenanceMonthsAgo: 4,
    busyDates: [],
  },
  {
    id: 'maq-c2',
    qrCode: 'MV-655',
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
    delivers: true,
    status: 'scheduled',
    rating: 5.0,
    reviewCount: 30,
    description:
      'Máquina impecável, com alta tecnologia embarcada e plataforma draper de 40 pés. Pronta para trabalhar em grandes áreas com máxima eficiência.',
    features: ['Cabine premium', 'GPS StarFire', 'Plataforma 40 pés', 'Telemetria JDLink'],
    includes: 'Plataforma draper 40 pés',
    images: [img('colheitadeira_jd', 'Colheitadeira · 2020'), img('colheitadeira_case', 'Colheita de grãos')],
    ownerId: 'own-1',
    location: { lat: -9.372, lng: -40.478, city: 'Petrolina', state: 'PE', distanceKm: 5 },
    minDays: 3,
    operatorAvailable: false,
    licenseCategory: 'Categoria D',
    listedDaysAgo: 1,
    lastMaintenanceMonthsAgo: 1,
    busyDates: ['2026-11-27', '2026-11-28', '2026-11-29', '2026-11-30'],
  },
  {
    id: 'maq-pl1',
    qrCode: 'MV-720',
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
    delivers: true,
    status: 'available',
    rating: 5.0,
    reviewCount: 12,
    description: 'Plantadeira articulada pneumática com excelente copiagem do terreno e desligamento linha a linha. Praticamente nova.',
    features: ['Articulada', 'Sistema pneumático', 'Desligamento linha a linha', 'Taxa variável'],
    includes: 'Monitor de plantio',
    images: [img('plantadeira_stara', 'Plantadeira · 2023'), img('plantadeira_jd', 'Plantio de precisão')],
    ownerId: 'own-2',
    location: { lat: -9.352, lng: -40.512, city: 'Petrolina', state: 'PE', distanceKm: 15 },
    minDays: 2,
    operatorAvailable: false,
    licenseCategory: 'Não exigida',
    listedDaysAgo: 4,
    lastMaintenanceMonthsAgo: 2,
    busyDates: [],
  },
  {
    id: 'maq-pl2',
    qrCode: 'MV-731',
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
    delivers: false,
    status: 'maintenance',
    rating: 4.5,
    reviewCount: 8,
    description: 'Plantadeira de 22 linhas muito conservada, com dosadores de precisão e monitor de plantio. Em manutenção preventiva — volta em breve.',
    features: ['Dosador de precisão', 'Monitor SeedStar', 'Sistema pneumático'],
    includes: 'Discos para soja e milho',
    images: [img('plantadeira_jd', 'Plantadeira · 2019')],
    ownerId: 'own-3',
    location: { lat: -9.43, lng: -40.475, city: 'Petrolina', state: 'PE', distanceKm: 18 },
    minDays: 2,
    operatorAvailable: false,
    licenseCategory: 'Não exigida',
    listedDaysAgo: 15,
    lastMaintenanceMonthsAgo: 6,
    busyDates: [],
  },
  {
    id: 'maq-pl3',
    qrCode: 'MV-740',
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
    delivers: true,
    status: 'available',
    rating: 4.2,
    reviewCount: 5,
    description: 'Plantadeira mecânica de 9 linhas, robusta e simples de operar. Ótima opção para pequenas e médias propriedades.',
    features: ['Mecânica', '9 linhas', 'Marcador de linha'],
    includes: 'Jogo de discos',
    images: [img('plantadeira_jumil', 'Plantadeira · 2015'), img('trator_massey', 'Engatada no trator')],
    ownerId: 'own-4',
    location: { lat: -9.345, lng: -40.54, city: 'Petrolina', state: 'PE', distanceKm: 22 },
    minDays: 1,
    operatorAvailable: false,
    licenseCategory: 'Não exigida',
    listedDaysAgo: 8,
    lastMaintenanceMonthsAgo: 5,
    busyDates: [],
  },
  {
    id: 'maq-i1',
    qrCode: 'MV-801',
    name: 'Grade Aradora 16 discos',
    brand: 'Baldan',
    model: 'GAICR 16x28',
    category: 'Implementos',
    year: 2020,
    power: 'Requer 110 cv',
    fuelType: '—',
    transmission: '—',
    hoursUsed: 900,
    dailyRate: 130,
    deliveryFee: 45,
    delivers: true,
    status: 'available',
    rating: 4.6,
    reviewCount: 29,
    description: 'Grade aradora intermediária com 16 discos de 28", controle remoto e rodado de transporte. Mancais em banho de óleo.',
    features: ['16 discos 28"', 'Controle remoto', 'Mancais a óleo', 'Rodado de transporte'],
    includes: 'Cilindro hidráulico e mangueiras',
    images: [img('grade_16discos', 'Implemento · 2020'), img('grade_aradora', 'Gradagem no campo')],
    ownerId: 'own-1',
    location: { lat: -9.392, lng: -40.512, city: 'Petrolina', state: 'PE', distanceKm: 3.6 },
    minDays: 1,
    operatorAvailable: false,
    licenseCategory: 'Não exigida',
    listedDaysAgo: 5,
    lastMaintenanceMonthsAgo: 3,
    busyDates: [],
  },
  {
    id: 'maq-i2',
    qrCode: 'MV-815',
    name: 'Roçadeira hidráulica articulada',
    brand: 'Kamaq',
    model: 'RHA 1600',
    category: 'Implementos',
    year: 2021,
    power: 'Requer 75 cv',
    fuelType: '—',
    transmission: '—',
    hoursUsed: 640,
    dailyRate: 95,
    deliveryFee: 40,
    delivers: false,
    status: 'available',
    rating: 4.8,
    reviewCount: 17,
    description: 'Roçadeira hidráulica de braço articulado para limpeza de taludes, beiras de estrada e canais de irrigação.',
    features: ['Braço articulado 5 m', 'Rotor 1,6 m', 'Comando hidráulico', 'Proteção contra pedras'],
    includes: 'Kit de facas reserva',
    images: [img('rocadeira', 'Implemento · 2021')],
    ownerId: 'own-3',
    location: { lat: -9.36, lng: -40.56, city: 'Petrolina', state: 'PE', distanceKm: 14 },
    minDays: 1,
    operatorAvailable: true,
    licenseCategory: 'Não exigida',
    listedDaysAgo: 7,
    lastMaintenanceMonthsAgo: 2,
    busyDates: [],
  },
];

const reviewPool: Array<Omit<Review, 'id' | 'machineId'>> = [
  { author: 'Antônio Ribeiro', rating: 5, comment: 'Máquina entregue no horário e em perfeito estado. Proprietário muito atencioso.', date: '2026-09-12' },
  { author: 'Luciana Prado', rating: 5, comment: 'Economizei muito em comparação a comprar. Recomendo demais o MaqJá!', date: '2026-08-28' },
  { author: 'Paulo Henrique', rating: 4, comment: 'Ótimo equipamento, só atrasou um pouco a entrega por causa da estrada.', date: '2026-08-03' },
  { author: 'Fernanda Lima', rating: 5, comment: 'Tudo certo, revisada e limpa. Já agendei novamente para a próxima safra.', date: '2026-07-19' },
  { author: 'José Carlos', rating: 4, comment: 'Bom custo-benefício. Atendimento rápido pelo chat.', date: '2026-06-30' },
  { author: 'Fazenda Rio Verde', rating: 5, comment: 'Zero problemas durante o plantio da soja. Proprietário muito atencioso.', date: '2026-06-02' },
];

export const mockReviews: Review[] = mockMachines.flatMap((m, mi) =>
  [0, 1, 2].map((k) => {
    const r = reviewPool[(mi + k) % reviewPool.length];
    return { ...r, id: `rev-${m.id}-${k}`, machineId: m.id };
  }),
);

export const getOwner = (id: string): Owner => owners[id];
export const getMachine = (id: string | null | undefined): Machine | undefined => (id ? mockMachines.find((m) => m.id === id) : undefined);
export const getMachineByQr = (code: string): Machine | undefined => {
  const c = code.trim().toUpperCase();
  return mockMachines.find((m) => m.qrCode === c || c.endsWith(`/${m.id}`) || c.includes(m.id.toUpperCase()));
};

export const PETROLINA_CENTER: [number, number] = [-9.3891, -40.5027];

/* ───────────────────────── Filtros rápidos (Figma · Buscar) ───────────────────────── */
export type QuickFilterId = 'available' | 'delivers' | 'near' | 'tractor75' | 'sprayer' | 'harrow' | 'operator' | 'cheap';

export interface QuickFilter {
  id: QuickFilterId;
  label: string;
  icon: 'zap' | 'truck' | 'pin' | 'clock' | 'user' | 'tag';
}

export const quickFilters: QuickFilter[] = [
  { id: 'available', label: 'Disponível agora', icon: 'zap' },
  { id: 'delivers', label: 'Faz entrega', icon: 'truck' },
  { id: 'near', label: 'Até 10 km', icon: 'pin' },
  { id: 'tractor75', label: 'Trator 75 cv', icon: 'clock' },
  { id: 'sprayer', label: 'Pulverizador', icon: 'clock' },
  { id: 'harrow', label: 'Grade aradora', icon: 'clock' },
  { id: 'operator', label: 'Com operador', icon: 'user' },
  { id: 'cheap', label: 'Até R$ 500/dia', icon: 'tag' },
];

/* ───────────────────────── Notificações (demo) ───────────────────────── */
export interface Notification {
  id: string;
  title: string;
  description: string;
  time: string;
  tone: 'success' | 'info' | 'accent';
  read: boolean;
}

export const mockNotifications: Notification[] = [
  { id: 'n1', title: 'Trator John Deere 5078E liberado', description: 'A máquina que você favoritou voltou a ficar disponível a partir de hoje.', time: 'há 12 min', tone: 'success', read: false },
  { id: 'n2', title: 'Frete grátis em pulverizadores', description: 'Até domingo, a entrega na propriedade sai por nossa conta.', time: 'há 2 h', tone: 'accent', read: false },
  { id: 'n3', title: 'Avalie sua última locação', description: 'Como foi a experiência com a Grade Aradora da AgroVale?', time: 'ontem', tone: 'info', read: true },
];

/* ───────────────────────── Endereços do usuário (demo) ───────────────────────── */
export interface Address {
  id: string;
  label: string;
  line: string;
  city: string;
  distanceKm: number;
  isDefault: boolean;
}

export const defaultAddresses: Address[] = [
  { id: 'addr-1', label: 'Sítio Nova Esperança', line: 'Zona Rural, Projeto N-7, lote 212', city: 'Petrolina/PE', distanceKm: 4.2, isDefault: true },
  { id: 'addr-2', label: 'Fazenda Boa Esperança', line: 'BR-122, km 38', city: 'Lagoa Grande/PE', distanceKm: 31, isDefault: false },
];
