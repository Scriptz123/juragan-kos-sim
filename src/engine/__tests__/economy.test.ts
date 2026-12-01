import { describe, expect, it } from 'vitest';
import { MAX_OFFLINE_SECONDS } from '../constants';
import {
  computeOfflineEarnings,
  formatClock,
  formatRupiah,
  getFacilityDurationSec,
  getFacilityPrice,
  getRoomRent,
  getUtilityMetrics,
} from '../economy';
import { createInitialState, generateApplicants, recruitTenant } from '../simulation';

describe('Economy & Utility Calculations', () => {
  it('formats Rupiah cleanly in Indonesian shorthand', () => {
    expect(formatRupiah(45_000)).toBe('Rp 45.000');
    expect(formatRupiah(450_000)).toBe('Rp 450 rb');
    expect(formatRupiah(1_250_000)).toBe('Rp 1,25 jt');
  });

  it('formats 24-hour clock strings accurately', () => {
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(8 * 60 + 5)).toBe('08:05');
    expect(formatClock(23 * 60 + 59)).toBe('23:59');
  });

  it('increases room rent as furniture levels increase', () => {
    const state = createInitialState();
    const room = state.rooms[0];
    const baseRent = getRoomRent(room);

    room.furniture.bed = 3;
    room.furniture.cooling = 4;
    const upgradedRent = getRoomRent(room);
    expect(upgradedRent).toBeGreaterThan(baseRent);
  });

  it('detects electric and water overload accurately', () => {
    const state = createInitialState();
    // Initially Lv 1 utility (900W / 500L) with 1 room + 1 warkop -> no overload
    const initialMetrics = getUtilityMetrics(state);
    expect(initialMetrics.electricOverload).toBe(false);
    expect(initialMetrics.waterOverload).toBe(false);

    // Unlock all rooms & crank cooling/bathroom to Lv 5 -> triggers overload
    for (const room of state.rooms) {
      room.unlocked = true;
      room.furniture.cooling = 5;
      room.furniture.bathroom = 5;
    }
    const overloadedMetrics = getUtilityMetrics(state);
    expect(overloadedMetrics.electricOverload).toBe(true);
    expect(overloadedMetrics.waterOverload).toBe(true);
  });

  it('applies manager bonuses to facility price and speed', () => {
    const state = createInitialState();
    const warkop = state.facilities[0];
    const basePrice = getFacilityPrice(warkop);
    const baseDur = getFacilityDurationSec(warkop);

    warkop.hasManager = true;
    expect(getFacilityPrice(warkop)).toBeGreaterThan(basePrice);
    expect(getFacilityDurationSec(warkop)).toBeLessThan(baseDur);
  });

  it('caps offline earnings at 4 hours (14400 seconds)', () => {
    const state = createInitialState();
    const [app] = generateApplicants([], 1);
    recruitTenant(state, '101', app);

    const fourHours = computeOfflineEarnings(state, MAX_OFFLINE_SECONDS);
    const tenHours = computeOfflineEarnings(state, 10 * 3600);

    expect(fourHours).not.toBeNull();
    expect(tenHours).not.toBeNull();
    expect(tenHours!.cappedSeconds).toBe(MAX_OFFLINE_SECONDS);
    expect(tenHours!.rupiahEarned).toBe(fourHours!.rupiahEarned);
  });
});
