import { describe, expect, it } from 'vitest';
import { HEART_EXCHANGE_COST, HEART_EXCHANGE_RUPIAH } from '../constants';
import {
  claimMission,
  createInitialState,
  exchangeHeartsForRupiah,
  generateApplicants,
  hireFacilityManager,
  recruitTenant,
  replyChat,
  tickSimulation,
  unlockFacility,
  unlockRoom,
  upgradeFacility,
  upgradeFurniture,
  upgradeUtility,
} from '../simulation';

describe('Juragan Kos! Simulation Engine', () => {
  it('initializes with 8 rooms (only 101 unlocked), 4 facilities, and 14 missions', () => {
    const state = createInitialState();
    expect(state.rooms).toHaveLength(8);
    expect(state.rooms.filter((r) => r.unlocked).map((r) => r.id)).toEqual(['101']);
    expect(state.facilities).toHaveLength(4);
    expect(state.missions).toHaveLength(14);
  });

  it('allows recruiting a tenant, upgrading furniture, and claiming mission rewards', () => {
    const state = createInitialState();
    const [applicant] = generateApplicants(state.tenants, 1);
    const tenant = recruitTenant(state, '101', applicant);

    expect(tenant).not.toBeNull();
    expect(state.tenants).toHaveLength(1);
    expect(state.rooms[0].tenantId).toBe(tenant!.id);

    // Mission 1 (Penghuni Pertama) should be claimable
    const m1 = state.missions.find((m) => m.id === 'm1_recruit')!;
    expect(m1.current).toBe(1);
    const rupiahBeforeClaim = state.rupiah;
    expect(claimMission(state, 'm1_recruit')).toBe(true);
    expect(state.rupiah).toBe(rupiahBeforeClaim + m1.rewardRupiah);

    // Upgrade bed in Kamar 101
    expect(upgradeFurniture(state, '101', 'bed')).toBe(true);
    expect(state.rooms[0].furniture.bed).toBe(2);
  });

  it('unlocks rooms, facilities, managers, and utilities when funds suffice', () => {
    const state = createInitialState();
    state.rupiah = 5_000_000;

    expect(unlockRoom(state, '102')).toBe(true);
    expect(state.rooms.find((r) => r.id === '102')?.unlocked).toBe(true);

    expect(unlockFacility(state, 'laundry')).toBe(true);
    expect(upgradeFacility(state, 'laundry', 'capacity')).toBe(true);
    expect(hireFacilityManager(state, 'laundry')).toBe(true);

    const laundry = state.facilities.find((f) => f.id === 'laundry')!;
    expect(laundry.unlocked).toBe(true);
    expect(laundry.capacityLevel).toBe(2);
    expect(laundry.hasManager).toBe(true);

    expect(upgradeUtility(state, 'electric')).toBe(true);
    expect(upgradeUtility(state, 'water')).toBe(true);
    expect(state.utilities.electricLevel).toBe(2);
    expect(state.utilities.waterLevel).toBe(2);
  });

  it('exchanges 30 Hearts for Rp 450.000', () => {
    const state = createInitialState();
    state.hearts = 29;
    expect(exchangeHeartsForRupiah(state)).toBe(false);

    state.hearts = HEART_EXCHANGE_COST;
    const before = state.rupiah;
    expect(exchangeHeartsForRupiah(state)).toBe(true);
    expect(state.hearts).toBe(0);
    expect(state.rupiah).toBe(before + HEART_EXCHANGE_RUPIAH);
  });

  it('advances clock, collects daily rent at 08:00, spawns & resolves Grup Chat', () => {
    const state = createInitialState();
    const [app] = generateApplicants([], 1);
    recruitTenant(state, '101', app);

    // Set time to 07:55 and tick past 08:00
    state.timeMinutes = 7 * 60 + 55;
    state.nextChatTimer = 0.05;
    const beforeRent = state.rupiah;

    for (let i = 0; i < 12; i++) {
      tickSimulation(state, 0.1);
    }

    expect(state.rentCollectedToday).toBe(true);
    expect(state.rupiah).toBeGreaterThan(beforeRent);
    expect(state.chats.length).toBeGreaterThanOrEqual(1);

    // Reply to the generated chat
    const chat = state.chats[0];
    const res = replyChat(state, chat.id, 0);
    expect(res).not.toBeNull();
    expect(chat.resolved).toBe(true);
    expect(state.stats.chatsReplied).toBe(1);
  });
});
