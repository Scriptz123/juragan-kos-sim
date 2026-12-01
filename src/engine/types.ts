export type FurnitureSlot = 'bed' | 'cooling' | 'desk' | 'wardrobe' | 'bathroom';
export type RoomBlock = 'A' | 'B';
export type FacilityType = 'warkop' | 'laundry' | 'minimarket' | 'gym';
export type UtilityType = 'electric' | 'water';
export type TenantArchetypeId =
  | 'mahasiswa'
  | 'scbd'
  | 'freelancer'
  | 'barista'
  | 'creator'
  | 'engineer';

export type GameSpeed = 1 | 2 | 4;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface GridPoint {
  col: number;
  row: number;
}

export interface WorldPoint {
  x: number;
  y: number;
}

export interface FurnitureTier {
  level: number;
  name: string;
  cost: number;
  rentBonus: number;
  electricWatt: number;
  waterLiter: number;
  comfortScore: number;
}

export interface RoomState {
  id: string;
  block: RoomBlock;
  blockName: string;
  floor: 1 | 2;
  unlocked: boolean;
  unlockCost: number;
  baseRent: number;
  furniture: Record<FurnitureSlot, number>;
  tenantId: string | null;
  bounds: Rect;
  doorTile: GridPoint;
  insidePoint: WorldPoint;
}

export interface FacilityServing {
  tenantId: string;
  remainingSec: number;
  totalSec: number;
}

export interface FacilityState {
  id: FacilityType;
  name: string;
  shortName: string;
  description: string;
  unlocked: boolean;
  unlockCost: number;
  capacityLevel: number; // 1..5
  speedLevel: number; // 1..5
  priceLevel: number; // 1..5
  hasManager: boolean;
  managerCost: number;
  managerName: string;
  queue: string[];
  serving: FacilityServing[];
  totalRevenue: number;
  servedCount: number;
  bounds: Rect;
  entryTile: GridPoint;
  serviceSpots: WorldPoint[];
  queueSpots: WorldPoint[];
}

export interface UtilityState {
  electricLevel: number; // 1..6
  waterLevel: number; // 1..6
  electricBounds: Rect;
  waterBounds: Rect;
}

export interface UtilityMetrics {
  electricCapacity: number;
  electricUsed: number;
  electricOverload: boolean;
  waterCapacity: number;
  waterUsed: number;
  waterOverload: boolean;
}

export type TenantActivity =
  | 'tidur'
  | 'santai'
  | 'kerja'
  | 'jalan'
  | 'antre'
  | 'jajan_warkop'
  | 'nyuci_laundry'
  | 'belanja_minimarket'
  | 'olahraga_gym';

export interface SpeechBubble {
  text: string;
  timer: number;
  tone: 'normal' | 'happy' | 'warn';
}

export interface TenantAppearance {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  accent: string;
  hairStyle: 'short' | 'bob' | 'bun' | 'spiky' | 'hijab' | 'curly';
}

export interface TenantState {
  id: string;
  name: string;
  archetype: TenantArchetypeId;
  roomId: string;
  satisfaction: number; // 0..100
  intimacy: number; // 0..100
  activity: TenantActivity;
  x: number;
  y: number;
  facing: 'left' | 'right';
  walkCycle: number;
  path: GridPoint[];
  targetFacility: FacilityType | null;
  stateTimer: number;
  speechBubble: SpeechBubble | null;
  appearance: TenantAppearance;
  rentPaidCount: number;
  lastVisitHour: number;
}

export interface TenantApplicant {
  id: string;
  name: string;
  archetype: TenantArchetypeId;
  appearance: TenantAppearance;
  bio: string;
  rentMultiplier: number;
}

export interface ChatOption {
  label: string;
  replyText: string;
  rupiahBonus: number;
  heartsBonus: number;
  satisfactionBonus: number;
  intimacyBonus: number;
}

export interface ChatMessage {
  id: string;
  tenantId: string;
  tenantName: string;
  archetype: TenantArchetypeId;
  avatarColor: string;
  text: string;
  day: number;
  timeText: string;
  options: ChatOption[];
  resolved: boolean;
  chosenOptionIndex: number | null;
}

export interface MissionState {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  rewardRupiah: number;
  rewardHearts: number;
  claimed: boolean;
}

export interface DailyReport {
  day: number;
  rentIncome: number;
  facilityIncome: number;
  maintenanceCost: number;
  netProfit: number;
  avgSatisfaction: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  icon?: 'coin' | 'heart';
}

export interface GameStats {
  totalEarned: number;
  totalRentCollected: number;
  totalFacilityServed: number;
  chatsReplied: number;
  totalUpgrades: number;
}

export type SelectionTarget =
  | { kind: 'room'; id: string }
  | { kind: 'facility'; id: FacilityType }
  | { kind: 'utility'; id: UtilityType }
  | { kind: 'tenant'; id: string }
  | null;

export interface GameState {
  version: number;
  rupiah: number;
  hearts: number;
  day: number;
  timeMinutes: number; // 0..1440
  speed: GameSpeed;
  paused: boolean;
  soundEnabled: boolean;
  rooms: RoomState[];
  facilities: FacilityState[];
  utilities: UtilityState;
  tenants: TenantState[];
  chats: ChatMessage[];
  missions: MissionState[];
  reports: DailyReport[];
  todayRentIncome: number;
  todayFacilityIncome: number;
  rentCollectedToday: boolean;
  nextChatTimer: number;
  stats: GameStats;
  lastSavedAt: number;
}

export interface OfflineEarningsSummary {
  elapsedSeconds: number;
  cappedSeconds: number;
  rupiahEarned: number;
  heartsEarned: number;
}
