import {
  ELECTRIC_TIERS,
  FACILITY_BASE_ECONOMY,
  FURNITURE_CATALOG,
  FURNITURE_SLOTS,
  IN_GAME_MINUTES_PER_REAL_SEC,
  MAX_OFFLINE_SECONDS,
  TENANT_ARCHETYPES,
  WATER_TIERS,
} from './constants';
import {
  FacilityState,
  FurnitureSlot,
  GameState,
  OfflineEarningsSummary,
  RoomState,
  UtilityMetrics,
  UtilityType,
} from './types';

export function formatRupiah(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(Math.round(amount));
  if (abs >= 1_000_000_000) {
    return `${sign}Rp ${(abs / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
  }
  if (abs >= 1_000_000) {
    const val = (abs / 1_000_000).toFixed(2).replace(/\.?0+$/, '').replace('.', ',');
    return `${sign}Rp ${val} jt`;
  }
  if (abs >= 100_000) {
    const val = (abs / 1_000).toFixed(0);
    return `${sign}Rp ${val} rb`;
  }
  return `${sign}Rp ${abs.toLocaleString('id-ID')}`;
}

export function formatClock(timeMinutes: number): string {
  const wrapped = ((Math.floor(timeMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getFurnitureTier(slot: FurnitureSlot, level: number) {
  const tiers = FURNITURE_CATALOG[slot];
  const idx = Math.max(0, Math.min(tiers.length - 1, level - 1));
  return tiers[idx];
}

export function getFurnitureNextCost(slot: FurnitureSlot, currentLevel: number): number | null {
  const tiers = FURNITURE_CATALOG[slot];
  if (currentLevel >= tiers.length) return null;
  return tiers[currentLevel].cost;
}

export function getRoomRent(room: RoomState, tenantArchetypeMultiplier = 1): number {
  let rent = room.baseRent;
  for (const slot of FURNITURE_SLOTS) {
    rent += getFurnitureTier(slot, room.furniture[slot]).rentBonus;
  }
  return Math.round(rent * tenantArchetypeMultiplier);
}

export function computeRoomComfort(room: RoomState): number {
  let total = 0;
  for (const slot of FURNITURE_SLOTS) {
    total += getFurnitureTier(slot, room.furniture[slot]).comfortScore;
  }
  // Max comfort across 5 slots is ~409; normalize to 0..100
  return Math.min(100, Math.round((total / 340) * 100));
}

export function getFacilityCapacity(facility: FacilityState): number {
  // Lv 1 -> 2 slots, up to Lv 5 -> 5 slots (+1 bonus with manager? cap at 5 visual spots)
  return Math.min(5, 1 + facility.capacityLevel);
}

export function getFacilityPrice(facility: FacilityState): number {
  const base = FACILITY_BASE_ECONOMY[facility.id].basePrice;
  const levelMult = 1 + (facility.priceLevel - 1) * 0.42;
  const managerBonus = facility.hasManager ? 1.15 : 1.0;
  return Math.round(base * levelMult * managerBonus);
}

export function getFacilityDurationSec(facility: FacilityState): number {
  const base = FACILITY_BASE_ECONOMY[facility.id].baseDurationSec;
  const speedFactor = 1 - (facility.speedLevel - 1) * 0.14;
  const managerFactor = facility.hasManager ? 0.8 : 1.0;
  return Math.max(2.2, Number((base * speedFactor * managerFactor).toFixed(2)));
}

export function getFacilityUpgradeCost(
  facility: FacilityState,
  stat: 'capacity' | 'speed' | 'price',
): number | null {
  const current =
    stat === 'capacity'
      ? facility.capacityLevel
      : stat === 'speed'
        ? facility.speedLevel
        : facility.priceLevel;
  if (current >= 5) return null;

  const baseScale = facility.unlockCost > 0 ? Math.round(facility.unlockCost * 0.36) : 160_000;
  const statFactor = stat === 'price' ? 1.15 : stat === 'capacity' ? 1.05 : 1.0;
  return Math.round(baseScale * statFactor * Math.pow(1.65, current - 1));
}

export function getUtilityMetrics(state: Pick<GameState, 'rooms' | 'facilities' | 'utilities'>): UtilityMetrics {
  const electricTier = ELECTRIC_TIERS[Math.max(0, Math.min(ELECTRIC_TIERS.length - 1, state.utilities.electricLevel - 1))];
  const waterTier = WATER_TIERS[Math.max(0, Math.min(WATER_TIERS.length - 1, state.utilities.waterLevel - 1))];

  let electricUsed = 60; // Base corridor & street lights
  let waterUsed = 30; // Base garden & corridor tap

  for (const room of state.rooms) {
    if (!room.unlocked) continue;
    electricUsed += 40;
    waterUsed += 25;
    for (const slot of FURNITURE_SLOTS) {
      const tier = getFurnitureTier(slot, room.furniture[slot]);
      electricUsed += tier.electricWatt;
      waterUsed += tier.waterLiter;
    }
  }

  for (const fac of state.facilities) {
    if (!fac.unlocked) continue;
    const base = FACILITY_BASE_ECONOMY[fac.id];
    const scale = 1 + (fac.capacityLevel - 1) * 0.18;
    electricUsed += Math.round(base.electricWatt * scale);
    waterUsed += Math.round(base.waterLiter * scale);
  }

  return {
    electricCapacity: electricTier.capacity,
    electricUsed,
    electricOverload: electricUsed > electricTier.capacity,
    waterCapacity: waterTier.capacity,
    waterUsed,
    waterOverload: waterUsed > waterTier.capacity,
  };
}

export function getUtilityUpgradeCost(type: UtilityType, currentLevel: number): number | null {
  const tiers = type === 'electric' ? ELECTRIC_TIERS : WATER_TIERS;
  if (currentLevel >= tiers.length) return null;
  return tiers[currentLevel].cost;
}

export function computeTargetSatisfaction(
  room: RoomState,
  metrics: UtilityMetrics,
  unlockedFacilitiesCount: number,
  intimacy: number,
): number {
  const comfort = computeRoomComfort(room);
  let score = 48 + comfort * 0.38 + unlockedFacilitiesCount * 3.5 + intimacy * 0.12;
  if (metrics.electricOverload) score -= 24;
  if (metrics.waterOverload) score -= 24;
  return Math.max(15, Math.min(100, Math.round(score)));
}

export function getAverageSatisfaction(state: Pick<GameState, 'tenants'>): number {
  if (state.tenants.length === 0) return 0;
  const sum = state.tenants.reduce((acc, t) => acc + t.satisfaction, 0);
  return Math.round(sum / state.tenants.length);
}

export function getDailyMaintenanceCost(state: Pick<GameState, 'rooms' | 'facilities' | 'utilities'>): number {
  const unlockedRooms = state.rooms.filter((r) => r.unlocked).length;
  const unlockedFacilities = state.facilities.filter((f) => f.unlocked).length;
  const managers = state.facilities.filter((f) => f.unlocked && f.hasManager).length;
  return (
    unlockedRooms * 25_000 +
    unlockedFacilities * 35_000 +
    managers * 40_000 +
    (state.utilities.electricLevel + state.utilities.waterLevel) * 12_000
  );
}

/**
 * Computes offline earnings for up to MAX_OFFLINE_SECONDS (4 hours).
 * Uses occupied rooms' daily rent + active facilities' projected flow at 55% offline efficiency.
 */
export function computeOfflineEarnings(
  state: GameState,
  elapsedSeconds: number,
): OfflineEarningsSummary | null {
  if (elapsedSeconds < 60 || state.tenants.length === 0) return null;
  const cappedSeconds = Math.min(elapsedSeconds, MAX_OFFLINE_SECONDS);

  const inGameDaysElapsed = (cappedSeconds * IN_GAME_MINUTES_PER_REAL_SEC) / 1440;

  let dailyRentTotal = 0;
  for (const tenant of state.tenants) {
    const room = state.rooms.find((r) => r.id === tenant.roomId);
    if (!room) continue;
    const mult = TENANT_ARCHETYPES[tenant.archetype].rentMultiplier;
    dailyRentTotal += getRoomRent(room, mult);
  }

  let dailyFacilityEstimate = 0;
  for (const fac of state.facilities) {
    if (!fac.unlocked) continue;
    const visitsPerDay = state.tenants.length * 1.4 * (fac.hasManager ? 1.25 : 1);
    dailyFacilityEstimate += visitsPerDay * getFacilityPrice(fac);
  }

  const metrics = getUtilityMetrics(state);
  const penalty = (metrics.electricOverload ? 0.75 : 1) * (metrics.waterOverload ? 0.75 : 1);
  const gross = (dailyRentTotal + dailyFacilityEstimate) * inGameDaysElapsed * 0.55 * penalty;
  const rupiahEarned = Math.max(15_000, Math.round(gross / 1000) * 1000);
  const heartsEarned = Math.max(1, Math.min(25, Math.floor(cappedSeconds / 900) + state.tenants.length));

  return {
    elapsedSeconds,
    cappedSeconds,
    rupiahEarned,
    heartsEarned,
  };
}
