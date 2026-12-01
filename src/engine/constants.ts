import {
  ChatOption,
  FacilityState,
  FacilityType,
  FurnitureSlot,
  FurnitureTier,
  MissionState,
  RoomState,
  TenantAppearance,
  TenantArchetypeId,
} from './types';

export const SAVE_VERSION = 1;
export const SAVE_KEY = 'juragan_kos_sim_v1';

// World dimensions: 36 cols x 24 rows @ 32px = 1152 x 768 logical pixels
export const TILE_SIZE = 32;
export const GRID_COLS = 36;
export const GRID_ROWS = 24;
export const WORLD_WIDTH = GRID_COLS * TILE_SIZE; // 1152
export const WORLD_HEIGHT = GRID_ROWS * TILE_SIZE; // 768

// Economy constants
export const HEART_EXCHANGE_COST = 30;
export const HEART_EXCHANGE_RUPIAH = 450_000;
export const MAX_OFFLINE_SECONDS = 4 * 3600; // 4 hours max
export const IN_GAME_MINUTES_PER_REAL_SEC = 7.5; // 1 full day (~192s at 1x, 48s at 4x)

export const FURNITURE_SLOTS: FurnitureSlot[] = [
  'bed',
  'cooling',
  'desk',
  'wardrobe',
  'bathroom',
];

export const FURNITURE_SLOT_LABELS: Record<FurnitureSlot, string> = {
  bed: 'Kasur & Tidur',
  cooling: 'Pendingin Ruang',
  desk: 'Meja Kerja',
  wardrobe: 'Lemari Pakaian',
  bathroom: 'Kamar Mandi',
};

export const FURNITURE_CATALOG: Record<FurnitureSlot, FurnitureTier[]> = {
  bed: [
    { level: 1, name: 'Kasur Busa Lipat', cost: 0, rentBonus: 0, electricWatt: 0, waterLiter: 0, comfortScore: 10 },
    { level: 2, name: 'Dipan Kayu Single', cost: 160_000, rentBonus: 45_000, electricWatt: 0, waterLiter: 0, comfortScore: 22 },
    { level: 3, name: 'Springbed Nyaman', cost: 340_000, rentBonus: 105_000, electricWatt: 10, waterLiter: 0, comfortScore: 38 },
    { level: 4, name: 'Queen Bed Hotel', cost: 680_000, rentBonus: 195_000, electricWatt: 20, waterLiter: 0, comfortScore: 58 },
    { level: 5, name: 'King Bed Sultan', cost: 1_250_000, rentBonus: 340_000, electricWatt: 30, waterLiter: 0, comfortScore: 80 },
  ],
  cooling: [
    { level: 1, name: 'Kipas Angin Meja', cost: 0, rentBonus: 0, electricWatt: 35, waterLiter: 0, comfortScore: 8 },
    { level: 2, name: 'Kipas Berdiri Turbo', cost: 140_000, rentBonus: 40_000, electricWatt: 55, waterLiter: 0, comfortScore: 20 },
    { level: 3, name: 'Air Cooler Sejuk', cost: 320_000, rentBonus: 95_000, electricWatt: 110, waterLiter: 15, comfortScore: 36 },
    { level: 4, name: 'AC Inverter 1/2 PK', cost: 720_000, rentBonus: 210_000, electricWatt: 280, waterLiter: 0, comfortScore: 60 },
    { level: 5, name: 'AC Smart IoT Hemat', cost: 1_350_000, rentBonus: 360_000, electricWatt: 360, waterLiter: 0, comfortScore: 85 },
  ],
  desk: [
    { level: 1, name: 'Meja Lipat Lesehan', cost: 0, rentBonus: 0, electricWatt: 15, waterLiter: 0, comfortScore: 8 },
    { level: 2, name: 'Meja Belajar + Lampu', cost: 130_000, rentBonus: 38_000, electricWatt: 35, waterLiter: 0, comfortScore: 20 },
    { level: 3, name: 'Meja Kerja Minimalis', cost: 300_000, rentBonus: 90_000, electricWatt: 75, waterLiter: 0, comfortScore: 36 },
    { level: 4, name: 'Meja Ergonomis WFH', cost: 640_000, rentBonus: 185_000, electricWatt: 130, waterLiter: 0, comfortScore: 56 },
    { level: 5, name: 'Studio Desk Dual Monitor', cost: 1_180_000, rentBonus: 320_000, electricWatt: 210, waterLiter: 0, comfortScore: 80 },
  ],
  wardrobe: [
    { level: 1, name: 'Kontainer Plastik', cost: 0, rentBonus: 0, electricWatt: 0, waterLiter: 0, comfortScore: 8 },
    { level: 2, name: 'Rak Gantung Kain', cost: 120_000, rentBonus: 35_000, electricWatt: 0, waterLiter: 0, comfortScore: 18 },
    { level: 3, name: 'Lemari Kayu 2 Pintu', cost: 280_000, rentBonus: 82_000, electricWatt: 0, waterLiter: 0, comfortScore: 34 },
    { level: 4, name: 'Lemari Sliding Cermin', cost: 580_000, rentBonus: 165_000, electricWatt: 15, waterLiter: 0, comfortScore: 54 },
    { level: 5, name: 'Walk-in Closet Kaca', cost: 1_050_000, rentBonus: 290_000, electricWatt: 35, waterLiter: 0, comfortScore: 76 },
  ],
  bathroom: [
    { level: 1, name: 'Kamar Mandi Gayung', cost: 0, rentBonus: 0, electricWatt: 10, waterLiter: 60, comfortScore: 10 },
    { level: 2, name: 'Shower Keramik Rapi', cost: 180_000, rentBonus: 55_000, electricWatt: 25, waterLiter: 85, comfortScore: 24 },
    { level: 3, name: 'Shower + Wastafel', cost: 380_000, rentBonus: 120_000, electricWatt: 50, waterLiter: 115, comfortScore: 42 },
    { level: 4, name: 'Kamar Mandi Water Heater', cost: 760_000, rentBonus: 225_000, electricWatt: 140, waterLiter: 150, comfortScore: 64 },
    { level: 5, name: 'Bathtub Spa Minimalis', cost: 1_400_000, rentBonus: 380_000, electricWatt: 200, waterLiter: 210, comfortScore: 88 },
  ],
};

export interface UtilityTier {
  level: number;
  name: string;
  capacity: number;
  cost: number;
}

export const ELECTRIC_TIERS: UtilityTier[] = [
  { level: 1, name: 'Meteran PLN 900 VA', capacity: 900, cost: 0 },
  { level: 2, name: 'Daya 2.200 VA', capacity: 2200, cost: 320_000 },
  { level: 3, name: 'Panel 3.500 VA', capacity: 3500, cost: 680_000 },
  { level: 4, name: 'Gardu Mini 5.500 VA', capacity: 5500, cost: 1_250_000 },
  { level: 5, name: 'Gardu 8.800 VA + Stabilizer', capacity: 8800, cost: 2_200_000 },
  { level: 6, name: 'Smart Grid + Panel Surya', capacity: 13500, cost: 3_600_000 },
];

export const WATER_TIERS: UtilityTier[] = [
  { level: 1, name: 'Toren 500 Liter', capacity: 500, cost: 0 },
  { level: 2, name: 'Toren Penguin 1.100 L', capacity: 1100, cost: 280_000 },
  { level: 3, name: 'Pompa Jetpump 1.800 L', capacity: 1800, cost: 620_000 },
  { level: 4, name: 'Menara Air Ganda 2.800 L', capacity: 2800, cost: 1_150_000 },
  { level: 5, name: 'Filter RO + Toren 4.200 L', capacity: 4200, cost: 2_000_000 },
  { level: 6, name: 'Sistem Air Bersih 6.500 L', capacity: 6500, cost: 3_200_000 },
];

export interface ArchetypeDef {
  id: TenantArchetypeId;
  title: string;
  badgeColor: string;
  rentMultiplier: number;
  preferredFacilities: FacilityType[];
  names: string[];
  bios: string[];
  speechLines: {
    room: string[];
    warkop: string[];
    laundry: string[];
    minimarket: string[];
    gym: string[];
    overload: string[];
  };
}

export const TENANT_ARCHETYPES: Record<TenantArchetypeId, ArchetypeDef> = {
  mahasiswa: {
    id: 'mahasiswa',
    title: 'Mahasiswa Skripsi',
    badgeColor: '#3B82F6',
    rentMultiplier: 1.0,
    preferredFacilities: ['warkop', 'laundry', 'minimarket'],
    names: ['Dimas Pratama', 'Nisa Rahma', 'Bagus Putra', 'Dina Amelia'],
    bios: [
      'Lagi kejar revisi Bab 4, butuh WiFi lancar & kopi susu.',
      'Anak semester akhir, rajin bayar kos asal kiriman lancar.',
    ],
    speechLines: {
      room: ['Revisi lagi nih...', 'Bab 4 kapan kelar ya', 'Nugas ditemani lo-fi'],
      warkop: ['Es kopi susu gula aren!', 'Numpang WiFi warkop ah'],
      laundry: ['Baju numpuk seminggu 😅', 'Wangi banget cuciannya!'],
      minimarket: ['Stok Indomie akhir bulan', 'Beli galon & roti tawar'],
      gym: ['Biar gak jompo ngetik terus'],
      overload: ['Waduh listrik jeglek! ⚡', 'Airnya kok kecil banget? 💧'],
    },
  },
  scbd: {
    id: 'scbd',
    title: 'Karyawan SCBD',
    badgeColor: '#0EA5E9',
    rentMultiplier: 1.25,
    preferredFacilities: ['warkop', 'gym', 'laundry'],
    names: ['Raka Mahendra', 'Nadya Putri', 'Kevin Wijaya', 'Alya Salsabila'],
    bios: [
      'Kerja hybrid di Sudirman, suka kamar rapi & AC dingin.',
      'Pagi meeting, sore nge-gym biar tetap waras.',
    ],
    speechLines: {
      room: ['Lanjut deck presentasi', 'Akhirnya pulang kantor!', 'AC dingin bikin adem'],
      warkop: ['Americano less ice ya!', 'Cold brew sebelum standup'],
      laundry: ['Titip kemeja kerja express', 'Setrika licin mantap!'],
      minimarket: ['Beli salad & air mineral', 'Top-up e-money dulu'],
      gym: ['Cardio 30 menit dulu 💪', 'Bakar kalori habis lembur!'],
      overload: ['Duh lagi meeting mati lampu!', 'Mau mandi airnya mampet!'],
    },
  },
  freelancer: {
    id: 'freelancer',
    title: 'Freelancer Desain',
    badgeColor: '#EC4899',
    rentMultiplier: 1.15,
    preferredFacilities: ['warkop', 'minimarket', 'laundry'],
    names: ['Tara Kusuma', 'Fajar Nugroho', 'Lala Kirana', 'Bima Santoso'],
    bios: [
      'Illustrator & UI designer, jam tidur fleksibel, doyan ngopi senja.',
      'Suka kamar estetik buat cari inspirasi warna pastel.',
    ],
    speechLines: {
      room: ['Cari palet warna cozy~', 'Klien minta revisi minor', 'Meja kerjanya pewe!'],
      warkop: ['Matcha latte + croissant!', 'Nongkrong cari moodboard'],
      laundry: ['Laundry kiloan super praktis'],
      minimarket: ['Cemilan tengah malam 🍪', 'Beli teh kotak & keripik'],
      gym: ['Stretching punggung dulu'],
      overload: ['Yah file belum ke-save! ⚡', 'Air habis pas mau cuci kuas'],
    },
  },
  barista: {
    id: 'barista',
    title: 'Barista & Baker',
    badgeColor: '#D97706',
    rentMultiplier: 1.1,
    preferredFacilities: ['warkop', 'minimarket', 'laundry'],
    names: ['Gema Aditya', 'Sinta Dewi', 'Reno Saputra', 'Mila Kartika'],
    bios: [
      'Kerja shift kafe, ramah banget & sering bagi-bagi roti hangat.',
      'Hobi nyeduh manual brew, suka suasana kos yang guyub.',
    ],
    speechLines: {
      room: ['Istirahat habis shift pagi', 'Lagi coba resep cookies'],
      warkop: ['Cicipin beans baru nih ☕', 'Ngobrol sama anak warkop'],
      laundry: ['Cuci apron biar kinclong'],
      minimarket: ['Beli susu UHT & mentega', 'Belanja bahan baking'],
      gym: ['Biar kuat berdiri seharian'],
      overload: ['Oven mati nih listrik drop!', 'Butuh air bersih dong juragan'],
    },
  },
  creator: {
    id: 'creator',
    title: 'Content Creator',
    badgeColor: '#F43F5E',
    rentMultiplier: 1.3,
    preferredFacilities: ['warkop', 'gym', 'minimarket'],
    names: ['Kiki Larasati', 'Jeno Pratama', 'Mela Azzahra', 'Rafi Akbar'],
    bios: [
      'Bikin vlog daily life anak kos, suka kamar terang & estetik.',
      'Sering review jajanan sekitar, bikin kosan makin hits!',
    ],
    speechLines: {
      room: ['Halo guys, room tour yuk!', 'Lagi edit video reels ✨', 'Lighting kamar cakep!'],
      warkop: ['Foto kopi dulu baru minum 📸', 'Kafe senja estetik banget!'],
      laundry: ['Biar outfit konten selalu fresh'],
      minimarket: ['Review jajanan viral!', 'Beli minuman segar dulu'],
      gym: ['Konten workout rutin! 🔥'],
      overload: ['Ringlight mati! Listrik overload!', 'Air mati gak bisa skincare-an 😭'],
    },
  },
  engineer: {
    id: 'engineer',
    title: 'Startup Engineer',
    badgeColor: '#10B981',
    rentMultiplier: 1.35,
    preferredFacilities: ['warkop', 'gym', 'minimarket', 'laundry'],
    names: ['Bagas Prakoso', 'Citra Lestari', 'Arya Permana', 'Vina Melinda'],
    bios: [
      'Fullstack dev kerja remote, rela bayar mahal buat kamar nyaman.',
      'Butuh listrik stabil, AC dingin, dan kopi siap sedia.',
    ],
    speechLines: {
      room: ['Deploy Jumat aman gak ya?', 'Nge-fix bug sambil ngemil', 'Setup meja mantap!'],
      warkop: ['Double shot espresso ☕', 'Ngoding santai di kafe'],
      laundry: ['Drop baju biar fokus coding'],
      minimarket: ['Beli kopi kaleng & snack'],
      gym: ['Biar gak pegel duduk 8 jam'],
      overload: ['Server lokal mati! Listrik drop!', 'Air mampet nih juragan 💧'],
    },
  },
};

export const APPEARANCE_PRESETS: TenantAppearance[] = [
  { skin: '#F4C9A8', hair: '#2E2119', shirt: '#E88565', pants: '#4A5568', accent: '#F6E05E', hairStyle: 'short' },
  { skin: '#EAC09E', hair: '#3B2820', shirt: '#68B084', pants: '#3D4852', accent: '#FED7D7', hairStyle: 'bob' },
  { skin: '#F7D5B9', hair: '#4A3123', shirt: '#63A4DB', pants: '#2D3748', accent: '#FFF7ED', hairStyle: 'hijab' },
  { skin: '#DFB08C', hair: '#1F1713', shirt: '#E6A856', pants: '#4A5568', accent: '#C6F6D5', hairStyle: 'spiky' },
  { skin: '#F2C5A2', hair: '#5C3A28', shirt: '#D87A9E', pants: '#4A5568', accent: '#FEFCBF', hairStyle: 'bun' },
  { skin: '#E6B792', hair: '#271C16', shirt: '#7F8CE0', pants: '#2D3748', accent: '#E9D8FD', hairStyle: 'curly' },
];

// Initial 8 Rooms: Blok A (Kos Melati: 101-104) & Blok B (Apartemen Anggrek: 201-204)
// Top row (y=72..216) = Floor 2; Second row (y=216..360) = Floor 1; Walkway below y=384..448
export function createInitialRooms(): RoomState[] {
  const mkFurn = (lvl = 1) => ({
    bed: lvl,
    cooling: lvl,
    desk: lvl,
    wardrobe: lvl,
    bathroom: lvl,
  });

  return [
    // Blok A — Kos Melati (x: 48..544)
    {
      id: '101',
      block: 'A',
      blockName: 'Kos Melati',
      floor: 1,
      unlocked: true,
      unlockCost: 0,
      baseRent: 165_000,
      furniture: mkFurn(1),
      tenantId: null,
      bounds: { x: 56, y: 212, w: 228, h: 148 },
      doorTile: { col: 5, row: 12 },
      insidePoint: { x: 170, y: 312 },
    },
    {
      id: '102',
      block: 'A',
      blockName: 'Kos Melati',
      floor: 1,
      unlocked: false,
      unlockCost: 350_000,
      baseRent: 175_000,
      furniture: mkFurn(1),
      tenantId: null,
      bounds: { x: 296, y: 212, w: 228, h: 148 },
      doorTile: { col: 12, row: 12 },
      insidePoint: { x: 410, y: 312 },
    },
    {
      id: '103',
      block: 'A',
      blockName: 'Kos Melati',
      floor: 2,
      unlocked: false,
      unlockCost: 620_000,
      baseRent: 190_000,
      furniture: mkFurn(1),
      tenantId: null,
      bounds: { x: 56, y: 56, w: 228, h: 148 },
      doorTile: { col: 5, row: 12 },
      insidePoint: { x: 170, y: 156 },
    },
    {
      id: '104',
      block: 'A',
      blockName: 'Kos Melati',
      floor: 2,
      unlocked: false,
      unlockCost: 900_000,
      baseRent: 210_000,
      furniture: mkFurn(1),
      tenantId: null,
      bounds: { x: 296, y: 56, w: 228, h: 148 },
      doorTile: { col: 12, row: 12 },
      insidePoint: { x: 410, y: 156 },
    },
    // Blok B — Apartemen Anggrek (x: 596..1092)
    {
      id: '201',
      block: 'B',
      blockName: 'Apartemen Anggrek',
      floor: 1,
      unlocked: false,
      unlockCost: 1_350_000,
      baseRent: 260_000,
      furniture: mkFurn(1),
      tenantId: null,
      bounds: { x: 604, y: 212, w: 228, h: 148 },
      doorTile: { col: 22, row: 12 },
      insidePoint: { x: 718, y: 312 },
    },
    {
      id: '202',
      block: 'B',
      blockName: 'Apartemen Anggrek',
      floor: 1,
      unlocked: false,
      unlockCost: 1_850_000,
      baseRent: 280_000,
      furniture: mkFurn(1),
      tenantId: null,
      bounds: { x: 844, y: 212, w: 228, h: 148 },
      doorTile: { col: 29, row: 12 },
      insidePoint: { x: 958, y: 312 },
    },
    {
      id: '203',
      block: 'B',
      blockName: 'Apartemen Anggrek',
      floor: 2,
      unlocked: false,
      unlockCost: 2_450_000,
      baseRent: 310_000,
      furniture: mkFurn(1),
      tenantId: null,
      bounds: { x: 604, y: 56, w: 228, h: 148 },
      doorTile: { col: 22, row: 12 },
      insidePoint: { x: 718, y: 156 },
    },
    {
      id: '204',
      block: 'B',
      blockName: 'Apartemen Anggrek',
      floor: 2,
      unlocked: false,
      unlockCost: 3_200_000,
      baseRent: 350_000,
      furniture: mkFurn(1),
      tenantId: null,
      bounds: { x: 844, y: 56, w: 228, h: 148 },
      doorTile: { col: 29, row: 12 },
      insidePoint: { x: 958, y: 156 },
    },
  ];
}

// 4 Commercial Facilities along the south side of Jalan Melati (y: 492..676)
export function createInitialFacilities(): FacilityState[] {
  return [
    {
      id: 'warkop',
      name: 'Warkop & Kafe Senja',
      shortName: 'Warkop Senja',
      description: 'Kopi susu gula aren, roti bakar, & WiFi kencang favorit anak kos.',
      unlocked: true,
      unlockCost: 0,
      capacityLevel: 1,
      speedLevel: 1,
      priceLevel: 1,
      hasManager: false,
      managerCost: 480_000,
      managerName: 'Bang Brewok',
      queue: [],
      serving: [],
      totalRevenue: 0,
      servedCount: 0,
      bounds: { x: 48, y: 496, w: 212, h: 176 },
      entryTile: { col: 4, row: 14 },
      serviceSpots: [
        { x: 102, y: 616 },
        { x: 154, y: 616 },
        { x: 206, y: 616 },
        { x: 128, y: 648 },
        { x: 180, y: 648 },
      ],
      queueSpots: [
        { x: 112, y: 472 },
        { x: 148, y: 472 },
        { x: 184, y: 472 },
      ],
    },
    {
      id: 'laundry',
      name: 'Laundry Kilat Wangi',
      shortName: 'Laundry Kilat',
      description: 'Cuci lipat setrika wangi sakura, penyelamat baju numpuk!',
      unlocked: false,
      unlockCost: 420_000,
      capacityLevel: 1,
      speedLevel: 1,
      priceLevel: 1,
      hasManager: false,
      managerCost: 620_000,
      managerName: 'Mbak Sari',
      queue: [],
      serving: [],
      totalRevenue: 0,
      servedCount: 0,
      bounds: { x: 280, y: 496, w: 212, h: 176 },
      entryTile: { col: 11, row: 14 },
      serviceSpots: [
        { x: 334, y: 616 },
        { x: 386, y: 616 },
        { x: 438, y: 616 },
        { x: 360, y: 648 },
        { x: 412, y: 648 },
      ],
      queueSpots: [
        { x: 344, y: 472 },
        { x: 380, y: 472 },
        { x: 416, y: 472 },
      ],
    },
    {
      id: 'minimarket',
      name: 'Minimarket 24 Jam',
      shortName: 'Minimarket',
      description: 'Stok mie instan, galon air, kopi dingin, dan jajanan tengah malam.',
      unlocked: false,
      unlockCost: 780_000,
      capacityLevel: 1,
      speedLevel: 1,
      priceLevel: 1,
      hasManager: false,
      managerCost: 850_000,
      managerName: 'Mas Teguh',
      queue: [],
      serving: [],
      totalRevenue: 0,
      servedCount: 0,
      bounds: { x: 512, y: 496, w: 212, h: 176 },
      entryTile: { col: 19, row: 14 },
      serviceSpots: [
        { x: 566, y: 616 },
        { x: 618, y: 616 },
        { x: 670, y: 616 },
        { x: 592, y: 648 },
        { x: 644, y: 648 },
      ],
      queueSpots: [
        { x: 576, y: 472 },
        { x: 612, y: 472 },
        { x: 648, y: 472 },
      ],
    },
    {
      id: 'gym',
      name: 'KosFit Gym & Studio',
      shortName: 'KosFit Gym',
      description: 'Treadmill, dumbbell, & matras yoga biar anak kos makin bugar.',
      unlocked: false,
      unlockCost: 1_250_000,
      capacityLevel: 1,
      speedLevel: 1,
      priceLevel: 1,
      hasManager: false,
      managerCost: 1_100_000,
      managerName: 'Coach Bimo',
      queue: [],
      serving: [],
      totalRevenue: 0,
      servedCount: 0,
      bounds: { x: 744, y: 496, w: 212, h: 176 },
      entryTile: { col: 26, row: 14 },
      serviceSpots: [
        { x: 798, y: 616 },
        { x: 850, y: 616 },
        { x: 902, y: 616 },
        { x: 824, y: 648 },
        { x: 876, y: 648 },
      ],
      queueSpots: [
        { x: 808, y: 472 },
        { x: 844, y: 472 },
        { x: 880, y: 472 },
      ],
    },
  ];
}

export const FACILITY_BASE_ECONOMY: Record<
  FacilityType,
  { basePrice: number; baseDurationSec: number; electricWatt: number; waterLiter: number }
> = {
  warkop: { basePrice: 28_000, baseDurationSec: 9, electricWatt: 180, waterLiter: 70 },
  laundry: { basePrice: 42_000, baseDurationSec: 11, electricWatt: 260, waterLiter: 180 },
  minimarket: { basePrice: 36_000, baseDurationSec: 7, electricWatt: 240, waterLiter: 40 },
  gym: { basePrice: 55_000, baseDurationSec: 13, electricWatt: 300, waterLiter: 90 },
};

// 14 Tiered Missions (Misi Juragan)
export function createInitialMissions(): MissionState[] {
  return [
    {
      id: 'm1_recruit',
      title: 'Penghuni Pertama Kos Melati',
      description: 'Terima penyewa pertama di Kamar 101.',
      target: 1,
      current: 0,
      rewardRupiah: 120_000,
      rewardHearts: 8,
      claimed: false,
    },
    {
      id: 'm2_upgrade_furn',
      title: 'Biar Makin Betah',
      description: 'Upgrade 3 furnitur kamar ke level lebih tinggi.',
      target: 3,
      current: 0,
      rewardRupiah: 180_000,
      rewardHearts: 10,
      claimed: false,
    },
    {
      id: 'm3_chat_reply',
      title: 'Juragan Ramah & Fast Respon',
      description: 'Balas 2 curhatan anak kos di Grup Chat.',
      target: 2,
      current: 0,
      rewardRupiah: 150_000,
      rewardHearts: 12,
      claimed: false,
    },
    {
      id: 'm4_unlock_102',
      title: 'Ekspansi Kamar 102',
      description: 'Buka Kamar 102 di Blok A Kos Melati.',
      target: 2,
      current: 1,
      rewardRupiah: 220_000,
      rewardHearts: 12,
      claimed: false,
    },
    {
      id: 'm5_unlock_laundry',
      title: 'Anti Cucian Numpuk',
      description: 'Buka fasilitas komersial Laundry Kilat.',
      target: 2,
      current: 1,
      rewardRupiah: 280_000,
      rewardHearts: 15,
      claimed: false,
    },
    {
      id: 'm6_upgrade_utility',
      title: 'Listrik & Air Anti Drama',
      description: 'Upgrade Gardu Listrik atau Toren Air minimal 1 kali.',
      target: 3,
      current: 2,
      rewardRupiah: 250_000,
      rewardHearts: 12,
      claimed: false,
    },
    {
      id: 'm7_hire_manager',
      title: 'Rekrut Manajer Pertama',
      description: 'Rekrut manajer di salah satu fasilitas komersial.',
      target: 1,
      current: 0,
      rewardRupiah: 350_000,
      rewardHearts: 18,
      claimed: false,
    },
    {
      id: 'm8_full_bloka',
      title: 'Kos Melati Full House!',
      description: 'Buka seluruh 4 kamar di Blok A (101–104).',
      target: 4,
      current: 1,
      rewardRupiah: 500_000,
      rewardHearts: 25,
      claimed: false,
    },
    {
      id: 'm9_unlock_minimarket',
      title: 'Surga Jajan 24 Jam',
      description: 'Buka fasilitas Minimarket 24 Jam.',
      target: 3,
      current: 1,
      rewardRupiah: 450_000,
      rewardHearts: 20,
      claimed: false,
    },
    {
      id: 'm10_serve_25',
      title: 'Pelayanan Bintang Lima',
      description: 'Layani total 25 transaksi anak kos di fasilitas komersial.',
      target: 25,
      current: 0,
      rewardRupiah: 480_000,
      rewardHearts: 22,
      claimed: false,
    },
    {
      id: 'm11_unlock_blokb',
      title: 'Naik Kelas ke Apartemen Anggrek',
      description: 'Buka kamar pertama di Blok B (Apartemen Anggrek).',
      target: 5,
      current: 1,
      rewardRupiah: 750_000,
      rewardHearts: 30,
      claimed: false,
    },
    {
      id: 'm12_unlock_gym',
      title: 'Komunitas Sehat KosFit',
      description: 'Buka seluruh 4 fasilitas komersial termasuk KosFit Gym.',
      target: 4,
      current: 1,
      rewardRupiah: 800_000,
      rewardHearts: 30,
      claimed: false,
    },
    {
      id: 'm13_satisfaction',
      title: 'Juragan Idaman Se-Indonesia',
      description: 'Capai rata-rata Indeks Kepuasan ≥ 85% dengan min. 3 penyewa.',
      target: 85,
      current: 0,
      rewardRupiah: 950_000,
      rewardHearts: 40,
      claimed: false,
    },
    {
      id: 'm14_tycoon',
      title: 'Sultan Properti Nusantara',
      description: 'Kumpulkan total pendapatan seumur hidup Rp 10.000.000.',
      target: 10_000_000,
      current: 0,
      rewardRupiah: 1_500_000,
      rewardHearts: 60,
      claimed: false,
    },
  ];
}

export interface ChatTemplate {
  text: string;
  options: ChatOption[];
}

export const CHAT_TEMPLATES: ChatTemplate[] = [
  {
    text: 'Juragaaan, WiFi lagi agak ngadat nih padahal aku lagi upload revisi skripsi 😭',
    options: [
      {
        label: 'Siap! Juragan restart router & upgrade paket sekarang 🚀',
        replyText: 'Mantap! Router sudah di-restart & bandwidth ditambahin biar ngebut!',
        rupiahBonus: 65_000,
        heartsBonus: 6,
        satisfactionBonus: 8,
        intimacyBonus: 10,
      },
      {
        label: 'Coba nongkrong di Warkop Senja dulu, WiFi-nya kenceng!',
        replyText: 'Di Warkop Senja WiFi-nya stabil banget, gratis es teh buat yang skripsian!',
        rupiahBonus: 95_000,
        heartsBonus: 4,
        satisfactionBonus: 5,
        intimacyBonus: 6,
      },
    ],
  },
  {
    text: 'Waduh mendung banget nih, jemuran aku di balkon aman gak ya? Lagi di luar soalnya 🌧️',
    options: [
      {
        label: 'Aman! Udah Juragan bantu angkat ke tempat teduh 👌',
        replyText: 'Tenang aja, jemurannya udah Juragan angkat kok biar gak kehujanan!',
        rupiahBonus: 50_000,
        heartsBonus: 8,
        satisfactionBonus: 9,
        intimacyBonus: 12,
      },
      {
        label: 'Nanti langsung masukin Laundry Kilat aja, diskon anak kos!',
        replyText: 'Kalau lembap langsung taruh Laundry Kilat ya, Juragan kasih harga spesial!',
        rupiahBonus: 110_000,
        heartsBonus: 5,
        satisfactionBonus: 6,
        intimacyBonus: 7,
      },
    ],
  },
  {
    text: 'Guys ada yang mau nitip gorengan atau martabak manis gak? Aku baru turun dari stasiun nih 🥞',
    options: [
      {
        label: 'Juragan ikut patungan! Beliin sekalian buat anak kos lain 🎉',
        replyText: 'Wah asik! Ini Juragan tambahin uang jajan biar semua kebagian martabak!',
        rupiahBonus: 80_000,
        heartsBonus: 10,
        satisfactionBonus: 10,
        intimacyBonus: 14,
      },
      {
        label: 'Titip martabak keju coklat satu ya, makasih banyak!',
        replyText: 'Boleh banget! Nanti kita makan bareng di teras depan ya!',
        rupiahBonus: 120_000,
        heartsBonus: 5,
        satisfactionBonus: 6,
        intimacyBonus: 8,
      },
    ],
  },
  {
    text: 'Juragan, makasih banget kamarnya sekarang makin cozy! Temen kantor pada nanya masih ada kamar kosong gak 😍',
    options: [
      {
        label: 'Wah makasih promosinya! Kasih bonus referral nih 💸',
        replyText: 'Ajak aja main ke sini! Kalau jadi ngekos, Juragan traktir kopi seminggu!',
        rupiahBonus: 150_000,
        heartsBonus: 7,
        satisfactionBonus: 8,
        intimacyBonus: 10,
      },
      {
        label: 'Seneng dengernya! Bintang lima ya review-nya haha ⭐',
        replyText: 'Alhamdulillah kalau betah! Doain Juragan bisa buka Blok B juga ya!',
        rupiahBonus: 90_000,
        heartsBonus: 9,
        satisfactionBonus: 9,
        intimacyBonus: 12,
      },
    ],
  },
  {
    text: 'Info dong, galon air di kamar habis nih, Minimarket masih ada stok gak ya? 💧',
    options: [
      {
        label: 'Ada dong! Biar langsung diantar ke depan pintu kamar 🚚',
        replyText: 'Langsung meluncur ke depan kamar ya, biar gak capek angkat galon!',
        rupiahBonus: 75_000,
        heartsBonus: 8,
        satisfactionBonus: 9,
        intimacyBonus: 11,
      },
      {
        label: 'Stok melimpah di Minimarket 24 Jam, sekalian beli snack!',
        replyText: 'Aman, stok galon penuh di Minimarket, ada promo roti juga tuh!',
        rupiahBonus: 115_000,
        heartsBonus: 4,
        satisfactionBonus: 5,
        intimacyBonus: 6,
      },
    ],
  },
  {
    text: 'Hari ini gajian! Yuk malem minggu kita BBQ-an kecil di halaman kos, boleh gak Juragan? 🍢',
    options: [
      {
        label: 'Boleh banget! Juragan siapin arang & minuman dinginnya 🥤',
        replyText: 'Gaspol! Halaman udah bersih, Juragan sumbang sosis & es teh manis!',
        rupiahBonus: 100_000,
        heartsBonus: 11,
        satisfactionBonus: 12,
        intimacyBonus: 15,
      },
      {
        label: 'Boleh, asal jam 10 malem tetap tenang & beres-beres ya 👍',
        replyText: 'Siap boleh banget, yang penting tetap jaga kebersihan & kenyamanan bareng ya!',
        rupiahBonus: 135_000,
        heartsBonus: 6,
        satisfactionBonus: 7,
        intimacyBonus: 9,
      },
    ],
  },
  {
    text: 'Kopi susu di Warkop Senja makin enak aja sih, bikin semangat kerja tiap pagi ☕✨',
    options: [
      {
        label: 'Mantap! Nanti Juragan tambahin menu roti bakar baru!',
        replyText: 'Makasih review-nya! Minggu depan kita tambahin menu roti bakar keju lumer!',
        rupiahBonus: 125_000,
        heartsBonus: 7,
        satisfactionBonus: 8,
        intimacyBonus: 9,
      },
      {
        label: 'Hehe rahasia racikan khas anak kos tuh!',
        replyText: 'Biar makin semangat ngejar cuan dan skripsi! Semangat terus ya!',
        rupiahBonus: 85_000,
        heartsBonus: 8,
        satisfactionBonus: 7,
        intimacyBonus: 10,
      },
    ],
  },
  {
    text: 'Juragan, acungan jempol buat kebersihan kosan minggu ini! Wangi & adem banget 🌿',
    options: [
      {
        label: 'Terima kasih banyak! Semua berkat penghuni yang kompak ❤️',
        replyText: 'Makasih ya! Anak-anak kos di sini juga rajin jaga kebersihan kok!',
        rupiahBonus: 90_000,
        heartsBonus: 10,
        satisfactionBonus: 9,
        intimacyBonus: 12,
      },
      {
        label: 'Siap, bulan depan kita tambahin tanaman hias lagi!',
        replyText: 'Biar makin asri kayak vila Ubud versi kos-kosan! 🌿',
        rupiahBonus: 140_000,
        heartsBonus: 6,
        satisfactionBonus: 8,
        intimacyBonus: 8,
      },
    ],
  },
];
