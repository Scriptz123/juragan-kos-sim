import {
  APPEARANCE_PRESETS,
  CHAT_TEMPLATES,
  HEART_EXCHANGE_COST,
  HEART_EXCHANGE_RUPIAH,
  IN_GAME_MINUTES_PER_REAL_SEC,
  SAVE_VERSION,
  TENANT_ARCHETYPES,
  createInitialFacilities,
  createInitialMissions,
  createInitialRooms,
} from './constants';
import {
  computeTargetSatisfaction,
  formatClock,
  formatRupiah,
  getAverageSatisfaction,
  getDailyMaintenanceCost,
  getFacilityCapacity,
  getFacilityDurationSec,
  getFacilityPrice,
  getFacilityUpgradeCost,
  getFurnitureNextCost,
  getRoomRent,
  getUtilityMetrics,
  getUtilityUpgradeCost,
} from './economy';
import { createWalkabilityGrid, findPathAStar, tileToWorld, worldToTile } from './pathfinding';
import {
  ChatMessage,
  FacilityType,
  FloatingText,
  FurnitureSlot,
  GameState,
  OfflineEarningsSummary,
  TenantActivity,
  TenantApplicant,
  TenantArchetypeId,
  TenantState,
  UtilityType,
} from './types';

const WALK_GRID = createWalkabilityGrid();
const ARCHETYPE_IDS: TenantArchetypeId[] = [
  'mahasiswa',
  'scbd',
  'freelancer',
  'barista',
  'creator',
  'engineer',
];

let uidCounter = 1;
function nextUid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter}`;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export interface SimulationEvents {
  floatingTexts: FloatingText[];
  soundEvents: Array<'coin' | 'chat' | 'heart' | 'warn'>;
}

export function createInitialState(): GameState {
  const rooms = createInitialRooms();
  const facilities = createInitialFacilities();
  const missions = createInitialMissions();

  const state: GameState = {
    version: SAVE_VERSION,
    rupiah: 450_000,
    hearts: 15,
    day: 1,
    timeMinutes: 7 * 60 + 30, // Start at 07:30 cozy morning
    speed: 1,
    paused: false,
    soundEnabled: true,
    rooms,
    facilities,
    utilities: {
      electricLevel: 1,
      waterLevel: 1,
      electricBounds: { x: 976, y: 496, w: 128, h: 84 },
      waterBounds: { x: 976, y: 588, w: 128, h: 84 },
    },
    tenants: [],
    chats: [],
    missions,
    reports: [],
    todayRentIncome: 0,
    todayFacilityIncome: 0,
    rentCollectedToday: false,
    nextChatTimer: 16,
    stats: {
      totalEarned: 0,
      totalRentCollected: 0,
      totalFacilityServed: 0,
      chatsReplied: 0,
      totalUpgrades: 0,
    },
    lastSavedAt: Date.now(),
  };

  syncMissions(state);
  return state;
}

export function generateApplicants(existingTenants: TenantState[], count = 3): TenantApplicant[] {
  const usedNames = new Set(existingTenants.map((t) => t.name));
  const result: TenantApplicant[] = [];
  const shuffledArchs = [...ARCHETYPE_IDS].sort(() => Math.random() - 0.5);

  for (let i = 0; i < count; i++) {
    const archId = shuffledArchs[i % shuffledArchs.length];
    const def = TENANT_ARCHETYPES[archId];
    const availableNames = def.names.filter((n) => !usedNames.has(n));
    const name = availableNames.length > 0 ? pickRandom(availableNames) : pickRandom(def.names);
    usedNames.add(name);
    const appearance = { ...APPEARANCE_PRESETS[(i + Math.floor(Math.random() * APPEARANCE_PRESETS.length)) % APPEARANCE_PRESETS.length] };
    result.push({
      id: nextUid('app'),
      name,
      archetype: archId,
      appearance,
      bio: pickRandom(def.bios),
      rentMultiplier: def.rentMultiplier,
    });
  }
  return result;
}

export function syncMissions(state: GameState): void {
  const unlockedRooms = state.rooms.filter((r) => r.unlocked).length;
  const unlockedBlockA = state.rooms.filter((r) => r.block === 'A' && r.unlocked).length;
  const unlockedFacilities = state.facilities.filter((f) => f.unlocked).length;
  const managersCount = state.facilities.filter((f) => f.unlocked && f.hasManager).length;
  const utilityTotalLevel = state.utilities.electricLevel + state.utilities.waterLevel;
  const avgSat = state.tenants.length >= 3 ? getAverageSatisfaction(state) : 0;

  for (const m of state.missions) {
    switch (m.id) {
      case 'm1_recruit':
        m.current = state.tenants.length;
        break;
      case 'm2_upgrade_furn':
        m.current = state.stats.totalUpgrades;
        break;
      case 'm3_chat_reply':
        m.current = state.stats.chatsReplied;
        break;
      case 'm4_unlock_102':
        m.current = unlockedRooms;
        break;
      case 'm5_unlock_laundry':
        m.current = unlockedFacilities;
        break;
      case 'm6_upgrade_utility':
        m.current = utilityTotalLevel;
        break;
      case 'm7_hire_manager':
        m.current = managersCount;
        break;
      case 'm8_full_bloka':
        m.current = unlockedBlockA;
        break;
      case 'm9_unlock_minimarket':
        m.current = unlockedFacilities;
        break;
      case 'm10_serve_25':
        m.current = state.stats.totalFacilityServed;
        break;
      case 'm11_unlock_blokb':
        m.current = unlockedRooms;
        break;
      case 'm12_unlock_gym':
        m.current = unlockedFacilities;
        break;
      case 'm13_satisfaction':
        m.current = avgSat;
        break;
      case 'm14_tycoon':
        m.current = Math.round(state.stats.totalEarned);
        break;
    }
  }
}

export function unlockRoom(state: GameState, roomId: string): boolean {
  const room = state.rooms.find((r) => r.id === roomId);
  if (!room || room.unlocked || state.rupiah < room.unlockCost) return false;
  state.rupiah -= room.unlockCost;
  room.unlocked = true;
  syncMissions(state);
  return true;
}

export function upgradeFurniture(
  state: GameState,
  roomId: string,
  slot: FurnitureSlot,
): boolean {
  const room = state.rooms.find((r) => r.id === roomId);
  if (!room || !room.unlocked) return false;
  const currentLvl = room.furniture[slot];
  const cost = getFurnitureNextCost(slot, currentLvl);
  if (cost === null || state.rupiah < cost) return false;

  state.rupiah -= cost;
  room.furniture[slot] = currentLvl + 1;
  state.stats.totalUpgrades += 1;
  syncMissions(state);
  return true;
}

export function recruitTenant(
  state: GameState,
  roomId: string,
  applicant: TenantApplicant,
): TenantState | null {
  const room = state.rooms.find((r) => r.id === roomId);
  if (!room || !room.unlocked || room.tenantId) return null;

  const tenant: TenantState = {
    id: nextUid('ten'),
    name: applicant.name,
    archetype: applicant.archetype,
    roomId: room.id,
    satisfaction: 74,
    intimacy: 20,
    activity: 'santai',
    x: room.insidePoint.x,
    y: room.insidePoint.y,
    facing: 'right',
    walkCycle: 0,
    path: [],
    targetFacility: null,
    stateTimer: 4,
    speechBubble: {
      text: 'Halo Juragan! Kamarnya nyaman banget!',
      timer: 5,
      tone: 'happy',
    },
    appearance: applicant.appearance,
    rentPaidCount: 0,
    lastVisitHour: -1,
  };

  room.tenantId = tenant.id;
  state.tenants.push(tenant);

  // Welcome deposit bonus (50% of daily rent)
  const deposit = Math.round(getRoomRent(room, applicant.rentMultiplier) * 0.5);
  state.rupiah += deposit;
  state.stats.totalEarned += deposit;
  state.todayRentIncome += deposit;

  syncMissions(state);
  return tenant;
}

export function evictTenant(state: GameState, roomId: string): boolean {
  const room = state.rooms.find((r) => r.id === roomId);
  if (!room || !room.tenantId) return false;
  const tenantId = room.tenantId;
  room.tenantId = null;
  state.tenants = state.tenants.filter((t) => t.id !== tenantId);
  for (const fac of state.facilities) {
    fac.queue = fac.queue.filter((id) => id !== tenantId);
    fac.serving = fac.serving.filter((s) => s.tenantId !== tenantId);
  }
  syncMissions(state);
  return true;
}

export function unlockFacility(state: GameState, facilityId: FacilityType): boolean {
  const fac = state.facilities.find((f) => f.id === facilityId);
  if (!fac || fac.unlocked || state.rupiah < fac.unlockCost) return false;
  state.rupiah -= fac.unlockCost;
  fac.unlocked = true;
  syncMissions(state);
  return true;
}

export function upgradeFacility(
  state: GameState,
  facilityId: FacilityType,
  stat: 'capacity' | 'speed' | 'price',
): boolean {
  const fac = state.facilities.find((f) => f.id === facilityId);
  if (!fac || !fac.unlocked) return false;
  const cost = getFacilityUpgradeCost(fac, stat);
  if (cost === null || state.rupiah < cost) return false;

  state.rupiah -= cost;
  if (stat === 'capacity') fac.capacityLevel += 1;
  else if (stat === 'speed') fac.speedLevel += 1;
  else fac.priceLevel += 1;
  state.stats.totalUpgrades += 1;
  syncMissions(state);
  return true;
}

export function hireFacilityManager(state: GameState, facilityId: FacilityType): boolean {
  const fac = state.facilities.find((f) => f.id === facilityId);
  if (!fac || !fac.unlocked || fac.hasManager || state.rupiah < fac.managerCost) return false;
  state.rupiah -= fac.managerCost;
  fac.hasManager = true;
  syncMissions(state);
  return true;
}

export function upgradeUtility(state: GameState, type: UtilityType): boolean {
  const currentLvl =
    type === 'electric' ? state.utilities.electricLevel : state.utilities.waterLevel;
  const cost = getUtilityUpgradeCost(type, currentLvl);
  if (cost === null || state.rupiah < cost) return false;

  state.rupiah -= cost;
  if (type === 'electric') state.utilities.electricLevel += 1;
  else state.utilities.waterLevel += 1;
  syncMissions(state);
  return true;
}

export function replyChat(
  state: GameState,
  chatId: string,
  optionIndex: number,
): { rupiahBonus: number; heartsBonus: number } | null {
  const chat = state.chats.find((c) => c.id === chatId);
  if (!chat || chat.resolved) return null;
  const option = chat.options[optionIndex];
  if (!option) return null;

  chat.resolved = true;
  chat.chosenOptionIndex = optionIndex;
  state.rupiah += option.rupiahBonus;
  state.hearts += option.heartsBonus;
  state.stats.totalEarned += option.rupiahBonus;
  state.stats.chatsReplied += 1;

  const tenant = state.tenants.find((t) => t.id === chat.tenantId);
  if (tenant) {
    tenant.satisfaction = Math.min(100, tenant.satisfaction + option.satisfactionBonus);
    tenant.intimacy = Math.min(100, tenant.intimacy + option.intimacyBonus);
    tenant.speechBubble = {
      text: 'Makasih Juragan! The best banget!',
      timer: 5,
      tone: 'happy',
    };
  }

  syncMissions(state);
  return { rupiahBonus: option.rupiahBonus, heartsBonus: option.heartsBonus };
}

export function claimMission(state: GameState, missionId: string): boolean {
  const mission = state.missions.find((m) => m.id === missionId);
  if (!mission || mission.claimed || mission.current < mission.target) return false;
  mission.claimed = true;
  state.rupiah += mission.rewardRupiah;
  state.hearts += mission.rewardHearts;
  state.stats.totalEarned += mission.rewardRupiah;
  syncMissions(state);
  return true;
}

export function exchangeHeartsForRupiah(state: GameState): boolean {
  if (state.hearts < HEART_EXCHANGE_COST) return false;
  state.hearts -= HEART_EXCHANGE_COST;
  state.rupiah += HEART_EXCHANGE_RUPIAH;
  state.stats.totalEarned += HEART_EXCHANGE_RUPIAH;
  syncMissions(state);
  return true;
}

export function applyOfflineEarnings(
  state: GameState,
  summary: OfflineEarningsSummary,
): void {
  state.rupiah += summary.rupiahEarned;
  state.hearts += summary.heartsEarned;
  state.stats.totalEarned += summary.rupiahEarned;
  syncMissions(state);
}

function facilityActivityOf(type: FacilityType): TenantActivity {
  switch (type) {
    case 'warkop':
      return 'jajan_warkop';
    case 'laundry':
      return 'nyuci_laundry';
    case 'minimarket':
      return 'belanja_minimarket';
    case 'gym':
      return 'olahraga_gym';
  }
}

function spawnChatMessage(state: GameState): ChatMessage | null {
  if (state.tenants.length === 0) return null;
  const unresolvedCount = state.chats.filter((c) => !c.resolved).length;
  if (unresolvedCount >= 4) return null;

  const tenant = pickRandom(state.tenants);
  const template = pickRandom(CHAT_TEMPLATES);
  const msg: ChatMessage = {
    id: nextUid('chat'),
    tenantId: tenant.id,
    tenantName: tenant.name,
    archetype: tenant.archetype,
    avatarColor: tenant.appearance.shirt,
    text: template.text,
    day: state.day,
    timeText: formatClock(state.timeMinutes),
    options: template.options,
    resolved: false,
    chosenOptionIndex: null,
  };
  state.chats.unshift(msg);
  if (state.chats.length > 25) {
    state.chats.length = 25;
  }
  return msg;
}

/**
 * Advances simulation by real delta seconds (already scaled or unscaled; we scale by state.speed).
 */
export function tickSimulation(state: GameState, rawDtSec: number): SimulationEvents {
  const events: SimulationEvents = {
    floatingTexts: [],
    soundEvents: [],
  };

  if (state.paused || rawDtSec <= 0) return events;
  const dt = Math.min(rawDtSec, 0.2) * state.speed;

  // 1. Advance in-game 24-hour clock
  const prevMinutes = state.timeMinutes;
  state.timeMinutes += dt * IN_GAME_MINUTES_PER_REAL_SEC;

  // Trigger daily rent collection at 08:00
  if (!state.rentCollectedToday && state.timeMinutes >= 8 * 60) {
    state.rentCollectedToday = true;
    const metrics = getUtilityMetrics(state);
    const penalty = (metrics.electricOverload ? 0.8 : 1) * (metrics.waterOverload ? 0.8 : 1);

    let collected = 0;
    for (const tenant of state.tenants) {
      const room = state.rooms.find((r) => r.id === tenant.roomId);
      if (!room) continue;
      const mult = TENANT_ARCHETYPES[tenant.archetype].rentMultiplier;
      const rent = Math.round(getRoomRent(room, mult) * penalty);
      collected += rent;
      tenant.rentPaidCount += 1;

      events.floatingTexts.push({
        id: nextUid('flt'),
        x: room.insidePoint.x,
        y: room.insidePoint.y - 24,
        text: `+${formatRupiah(rent)}`,
        color: '#15803D',
        life: 0,
        maxLife: 2.2,
        icon: 'coin',
      });

      if (tenant.satisfaction >= 75) {
        const bonusHeart = 1;
        state.hearts += bonusHeart;
        events.floatingTexts.push({
          id: nextUid('flt'),
          x: room.insidePoint.x + 26,
          y: room.insidePoint.y - 42,
          text: `+${bonusHeart}`,
          color: '#E11D48',
          life: 0,
          maxLife: 2.0,
          icon: 'heart',
        });
      }
    }

    if (collected > 0) {
      state.rupiah += collected;
      state.todayRentIncome += collected;
      state.stats.totalEarned += collected;
      state.stats.totalRentCollected += collected;
      events.soundEvents.push('coin');
    }
  }

  // Handle midnight rollover -> Daily Report
  if (state.timeMinutes >= 1440) {
    state.timeMinutes -= 1440;
    const maintenance = getDailyMaintenanceCost(state);
    const net = state.todayRentIncome + state.todayFacilityIncome - maintenance;
    state.rupiah = Math.max(0, state.rupiah - maintenance);

    state.reports.unshift({
      day: state.day,
      rentIncome: state.todayRentIncome,
      facilityIncome: state.todayFacilityIncome,
      maintenanceCost: maintenance,
      netProfit: net,
      avgSatisfaction: getAverageSatisfaction(state),
    });
    if (state.reports.length > 14) state.reports.length = 14;

    state.day += 1;
    state.todayRentIncome = 0;
    state.todayFacilityIncome = 0;
    state.rentCollectedToday = false;
  } else if (prevMinutes > state.timeMinutes) {
    state.rentCollectedToday = false;
  }

  // 2. Utility & satisfaction drift
  const metrics = getUtilityMetrics(state);
  const unlockedFacilities = state.facilities.filter((f) => f.unlocked);
  const currentHour = Math.floor(state.timeMinutes / 60);

  // 3. Process commercial facilities serving timers & queues
  for (const fac of unlockedFacilities) {
    const cap = getFacilityCapacity(fac);

    // Advance currently serving tenants
    for (let i = fac.serving.length - 1; i >= 0; i--) {
      const s = fac.serving[i];
      s.remainingSec -= dt;
      if (s.remainingSec <= 0) {
        fac.serving.splice(i, 1);
        const price = getFacilityPrice(fac);
        state.rupiah += price;
        fac.totalRevenue += price;
        fac.servedCount += 1;
        state.todayFacilityIncome += price;
        state.stats.totalEarned += price;
        state.stats.totalFacilityServed += 1;

        events.floatingTexts.push({
          id: nextUid('flt'),
          x: fac.bounds.x + fac.bounds.w / 2,
          y: fac.bounds.y + 34,
          text: `+${formatRupiah(price)}`,
          color: '#15803D',
          life: 0,
          maxLife: 1.9,
          icon: 'coin',
        });
        events.soundEvents.push('coin');

        const tenant = state.tenants.find((t) => t.id === s.tenantId);
        if (tenant) {
          tenant.satisfaction = Math.min(100, tenant.satisfaction + 3);
          if (Math.random() < 0.35) {
            state.hearts += 1;
            events.floatingTexts.push({
              id: nextUid('flt'),
              x: fac.bounds.x + fac.bounds.w / 2 + 24,
              y: fac.bounds.y + 18,
              text: '+1',
              color: '#E11D48',
              life: 0,
              maxLife: 1.8,
              icon: 'heart',
            });
          }
          // Send tenant back to their room via A*
          const room = state.rooms.find((r) => r.id === tenant.roomId);
          tenant.targetFacility = null;
          if (room) {
            const startTile = fac.entryTile;
            const path = findPathAStar(WALK_GRID, startTile, room.doorTile);
            const entryWorld = tileToWorld(startTile);
            tenant.x = entryWorld.x;
            tenant.y = entryWorld.y;
            tenant.path = path;
            tenant.activity = 'jalan';
          }
        }
      }
    }

    // Move queued tenants into free service slots
    while (fac.serving.length < cap && fac.queue.length > 0) {
      const nextTenantId = fac.queue.shift()!;
      const tenant = state.tenants.find((t) => t.id === nextTenantId);
      if (!tenant) continue;
      const duration = getFacilityDurationSec(fac);
      fac.serving.push({
        tenantId: nextTenantId,
        remainingSec: duration,
        totalSec: duration,
      });
      const spotIdx = (fac.serving.length - 1) % fac.serviceSpots.length;
      const spot = fac.serviceSpots[spotIdx];
      tenant.x = spot.x;
      tenant.y = spot.y;
      tenant.activity = facilityActivityOf(fac.id);
      const lines = TENANT_ARCHETYPES[tenant.archetype].speechLines[fac.id];
      tenant.speechBubble = {
        text: pickRandom(lines),
        timer: 4.5,
        tone: 'happy',
      };
    }

    // Position remaining queued tenants cleanly on queue spots
    fac.queue.forEach((tid, idx) => {
      const t = state.tenants.find((x) => x.id === tid);
      if (!t) return;
      const qSpot = fac.queueSpots[idx % fac.queueSpots.length];
      t.x = qSpot.x;
      t.y = qSpot.y;
      t.activity = 'antre';
    });
  }

  // 4. Update each tenant AI, A* movement, schedules, & speech bubbles
  for (const tenant of state.tenants) {
    const room = state.rooms.find((r) => r.id === tenant.roomId);
    if (!room) continue;

    // Smoothly drift satisfaction toward computed target
    const targetSat = computeTargetSatisfaction(
      room,
      metrics,
      unlockedFacilities.length,
      tenant.intimacy,
    );
    tenant.satisfaction += (targetSat - tenant.satisfaction) * Math.min(1, dt * 0.15);
    tenant.satisfaction = Math.max(10, Math.min(100, tenant.satisfaction));

    // Decrement speech bubble timer
    if (tenant.speechBubble) {
      tenant.speechBubble.timer -= dt;
      if (tenant.speechBubble.timer <= 0) {
        tenant.speechBubble = null;
      }
    }

    // Movement along A* path
    if (tenant.path.length > 0) {
      const nextTile = tenant.path[0];
      const targetPos = tileToWorld(nextTile);
      const dx = targetPos.x - tenant.x;
      const dy = targetPos.y - tenant.y;
      const dist = Math.hypot(dx, dy);
      const moveSpeed = 76; // px/sec at 1x

      if (Math.abs(dx) > 1) {
        tenant.facing = dx >= 0 ? 'right' : 'left';
      }
      tenant.walkCycle += dt * 9;

      if (dist <= moveSpeed * dt) {
        tenant.x = targetPos.x;
        tenant.y = targetPos.y;
        tenant.path.shift();

        // Arrived at destination!
        if (tenant.path.length === 0) {
          if (tenant.targetFacility) {
            const fac = state.facilities.find((f) => f.id === tenant.targetFacility);
            if (fac && fac.unlocked) {
              if (!fac.queue.includes(tenant.id) && !fac.serving.some((s) => s.tenantId === tenant.id)) {
                fac.queue.push(tenant.id);
              }
              tenant.activity = 'antre';
            } else {
              tenant.targetFacility = null;
              tenant.x = room.insidePoint.x;
              tenant.y = room.insidePoint.y;
              tenant.activity = 'santai';
            }
          } else {
            // Back home inside room
            tenant.x = room.insidePoint.x;
            tenant.y = room.insidePoint.y;
            tenant.activity = currentHour >= 22 || currentHour < 6 ? 'tidur' : 'santai';
            tenant.stateTimer = 5 + Math.random() * 6;
          }
        }
      } else {
        tenant.x += (dx / dist) * moveSpeed * dt;
        tenant.y += (dy / dist) * moveSpeed * dt;
      }
      continue;
    }

    // If currently in queue or being served, wait for facility
    if (
      tenant.activity === 'antre' ||
      tenant.activity === 'jajan_warkop' ||
      tenant.activity === 'nyuci_laundry' ||
      tenant.activity === 'belanja_minimarket' ||
      tenant.activity === 'olahraga_gym'
    ) {
      continue;
    }

    // Inside room: follow 24h Indonesian schedule
    tenant.stateTimer -= dt;
    if (tenant.stateTimer <= 0) {
      tenant.stateTimer = 6 + Math.random() * 6;

      // Utility overload complaint bubble
      if ((metrics.electricOverload || metrics.waterOverload) && Math.random() < 0.45) {
        const lines = TENANT_ARCHETYPES[tenant.archetype].speechLines.overload;
        tenant.speechBubble = {
          text: pickRandom(lines),
          timer: 4.5,
          tone: 'warn',
        };
      } else if (currentHour >= 22 || currentHour < 6) {
        tenant.activity = 'tidur';
      } else if (
        unlockedFacilities.length > 0 &&
        tenant.lastVisitHour !== currentHour &&
        Math.random() < 0.52
      ) {
        // Pick preferred unlocked facility and pathfind via A*!
        const prefs = TENANT_ARCHETYPES[tenant.archetype].preferredFacilities;
        const preferredUnlocked = unlockedFacilities.filter((f) => prefs.includes(f.id));
        const chosenFac =
          preferredUnlocked.length > 0
            ? pickRandom(preferredUnlocked)
            : pickRandom(unlockedFacilities);

        const startTile = room.doorTile;
        const path = findPathAStar(WALK_GRID, startTile, chosenFac.entryTile);
        if (path.length > 0) {
          const doorWorld = tileToWorld(startTile);
          tenant.x = doorWorld.x;
          tenant.y = doorWorld.y;
          tenant.path = path;
          tenant.targetFacility = chosenFac.id;
          tenant.activity = 'jalan';
          tenant.lastVisitHour = currentHour;
        }
      } else {
        tenant.activity = currentHour >= 9 && currentHour <= 17 ? 'kerja' : 'santai';
        if (!tenant.speechBubble && Math.random() < 0.4) {
          const lines = TENANT_ARCHETYPES[tenant.archetype].speechLines.room;
          tenant.speechBubble = {
            text: pickRandom(lines),
            timer: 4.2,
            tone: 'normal',
          };
        }
      }
    }
  }

  // 5. Spawn periodic Grup Chat Anak Kos messages
  if (state.tenants.length > 0) {
    state.nextChatTimer -= dt;
    if (state.nextChatTimer <= 0) {
      state.nextChatTimer = 26 + Math.random() * 18;
      const msg = spawnChatMessage(state);
      if (msg) {
        events.soundEvents.push('chat');
      }
    }
  }

  syncMissions(state);
  return events;
}

export function getWalkabilityGridForDebug() {
  return WALK_GRID;
}

export { worldToTile, tileToWorld };
