import React, { useMemo, useState } from 'react';
import {
  ArrowUpCircle,
  Clock,
  Coffee,
  Droplets,
  Dumbbell,
  Footprints,
  Heart,
  Laptop,
  LockOpen,
  Moon,
  RefreshCw,
  Shirt,
  ShoppingBag,
  Smile,
  Sofa,
  Sparkles,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  ELECTRIC_TIERS,
  FURNITURE_SLOTS,
  FURNITURE_SLOT_LABELS,
  TENANT_ARCHETYPES,
  WATER_TIERS,
} from '../engine/constants';
import {
  computeRoomComfort,
  formatRupiah,
  getFacilityCapacity,
  getFacilityDurationSec,
  getFacilityPrice,
  getFacilityUpgradeCost,
  getFurnitureNextCost,
  getFurnitureTier,
  getRoomRent,
  getUtilityMetrics,
  getUtilityUpgradeCost,
} from '../engine/economy';
import { generateApplicants } from '../engine/simulation';
import {
  FacilityType,
  FurnitureSlot,
  GameState,
  SelectionTarget,
  TenantApplicant,
  UtilityType,
} from '../engine/types';

interface InspectorPanelProps {
  state: GameState;
  selection: SelectionTarget;
  onClose: () => void;
  onSelect: (target: SelectionTarget) => void;
  onUnlockRoom: (roomId: string) => void;
  onUpgradeFurniture: (roomId: string, slot: FurnitureSlot) => void;
  onRecruitTenant: (roomId: string, applicant: TenantApplicant) => void;
  onEvictTenant: (roomId: string) => void;
  onUnlockFacility: (facilityId: FacilityType) => void;
  onUpgradeFacility: (facilityId: FacilityType, stat: 'capacity' | 'speed' | 'price') => void;
  onHireManager: (facilityId: FacilityType) => void;
  onUpgradeUtility: (type: UtilityType) => void;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  state,
  selection,
  onClose,
  onSelect,
  onUnlockRoom,
  onUpgradeFurniture,
  onRecruitTenant,
  onEvictTenant,
  onUnlockFacility,
  onUpgradeFacility,
  onHireManager,
  onUpgradeUtility,
}) => {
  const [applicantSeed, setApplicantSeed] = useState(0);

  const applicants = useMemo(
    () => generateApplicants(state.tenants, 3),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selection?.kind, selection?.id, applicantSeed, state.tenants.length],
  );

  if (!selection) return null;

  return (
    <aside
      aria-label="Detail Objek"
      className="fixed z-30 bottom-0 left-0 right-0 max-h-[68vh] md:top-16 md:bottom-4 md:left-auto md:right-4 md:w-[370px] md:max-h-none flex flex-col rounded-t-3xl md:rounded-3xl bg-cream-50/98 backdrop-blur-md border-2 border-cocoa-700/15 shadow-cozy-lg overflow-hidden"
    >
      {/* Mobile drag handle indicator */}
      <div className="flex justify-center pt-2 pb-0.5 md:hidden">
        <div className="h-1.5 w-11 rounded-full bg-cocoa-700/20" />
      </div>

      {selection.kind === 'room' && (
        <RoomInspector
          state={state}
          roomId={selection.id}
          applicants={applicants}
          onRefreshApplicants={() => setApplicantSeed((s) => s + 1)}
          onClose={onClose}
          onUnlockRoom={onUnlockRoom}
          onUpgradeFurniture={onUpgradeFurniture}
          onRecruitTenant={onRecruitTenant}
          onEvictTenant={onEvictTenant}
        />
      )}

      {selection.kind === 'facility' && (
        <FacilityInspector
          state={state}
          facilityId={selection.id}
          onClose={onClose}
          onUnlockFacility={onUnlockFacility}
          onUpgradeFacility={onUpgradeFacility}
          onHireManager={onHireManager}
        />
      )}

      {selection.kind === 'utility' && (
        <UtilityInspector
          state={state}
          onClose={onClose}
          onUpgradeUtility={onUpgradeUtility}
        />
      )}

      {selection.kind === 'tenant' && (
        <TenantInspector
          state={state}
          tenantId={selection.id}
          onClose={onClose}
          onJumpRoom={(roomId) => onSelect({ kind: 'room', id: roomId })}
        />
      )}
    </aside>
  );
};

/* ---------- ROOM INSPECTOR ---------- */
const RoomInspector: React.FC<{
  state: GameState;
  roomId: string;
  applicants: TenantApplicant[];
  onRefreshApplicants: () => void;
  onClose: () => void;
  onUnlockRoom: (roomId: string) => void;
  onUpgradeFurniture: (roomId: string, slot: FurnitureSlot) => void;
  onRecruitTenant: (roomId: string, applicant: TenantApplicant) => void;
  onEvictTenant: (roomId: string) => void;
}> = ({
  state,
  roomId,
  applicants,
  onRefreshApplicants,
  onClose,
  onUnlockRoom,
  onUpgradeFurniture,
  onRecruitTenant,
  onEvictTenant,
}) => {
  const room = state.rooms.find((r) => r.id === roomId);
  if (!room) return null;

  const tenant = room.tenantId ? state.tenants.find((t) => t.id === room.tenantId) : null;
  const mult = tenant ? TENANT_ARCHETYPES[tenant.archetype].rentMultiplier : 1;
  const dailyRent = getRoomRent(room, mult);
  const comfort = computeRoomComfort(room);

  return (
    <>
      <div className="flex items-center justify-between px-4 py-3 border-b border-cocoa-700/10 bg-cream-100/70">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-terracotta-600">
            Blok {room.block} • {room.blockName}
          </p>
          <h2 className="text-lg font-extrabold text-cocoa-900">Kamar {room.id}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl p-1.5 text-cocoa-700 hover:bg-cream-200 transition"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="cozy-scroll flex-1 overflow-y-auto p-4 space-y-4 safe-bottom">
        {!room.unlocked ? (
          <div className="rounded-2xl bg-cream-100 border border-cocoa-700/10 p-4 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-terracotta-500/15 text-terracotta-600">
              <LockOpen className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-cocoa-900">Buka Kamar {room.id}</h3>
              <p className="text-xs text-cocoa-700 mt-1">
                Tambah kapasitas penyewa & pendapatan sewa harian mulai dari{' '}
                <span className="font-bold text-emerald-700">{formatRupiah(room.baseRent)}/hari</span>.
              </p>
            </div>
            <button
              type="button"
              disabled={state.rupiah < room.unlockCost}
              onClick={() => onUnlockRoom(room.id)}
              className="w-full rounded-xl bg-terracotta-500 hover:bg-terracotta-600 disabled:bg-cocoa-700/20 disabled:text-cocoa-700/50 py-2.5 px-4 text-sm font-extrabold text-white shadow transition active:scale-98"
            >
              Buka Kamar • {formatRupiah(room.unlockCost)}
            </button>
          </div>
        ) : (
          <>
            {/* Room Summary Stats */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200/70 p-2.5">
                <p className="text-[11px] font-bold text-emerald-700">Sewa Harian</p>
                <p className="text-base font-extrabold text-emerald-900">{formatRupiah(dailyRent)}</p>
              </div>
              <div className="rounded-2xl bg-amber-50 border border-amber-200/70 p-2.5">
                <p className="text-[11px] font-bold text-amber-700">Kenyamanan Kamar</p>
                <p className="text-base font-extrabold text-amber-900">{comfort}%</p>
              </div>
            </div>

            {/* Tenant Section */}
            {tenant ? (
              <div className="rounded-2xl bg-white border border-cocoa-700/10 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-2xl text-sm font-black text-white shadow-sm"
                      style={{ backgroundColor: tenant.appearance.shirt }}
                    >
                      {tenant.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-cocoa-900">{tenant.name}</p>
                      <p className="text-[11px] font-bold text-cocoa-700">
                        {TENANT_ARCHETYPES[tenant.archetype].title}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEvictTenant(room.id)}
                    title="Ganti penyewa"
                    className="rounded-xl p-1.5 text-cocoa-700/60 hover:bg-red-50 hover:text-red-600 transition"
                  >
                    <UserMinus className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-cocoa-800">
                    <Smile className="h-3.5 w-3.5 text-emerald-600" />
                    Kepuasan {Math.round(tenant.satisfaction)}%
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-cocoa-800">
                    <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500" />
                    Akrab {Math.round(tenant.intimacy)}%
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-white border-2 border-dashed border-terracotta-400/50 p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <UserPlus className="h-4 w-4 text-terracotta-600" />
                    <h3 className="text-xs font-extrabold text-cocoa-900">
                      Pilih Calon Penghuni
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onRefreshApplicants}
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-cocoa-700 hover:bg-cream-200 transition"
                  >
                    <RefreshCw className="h-3 w-3" /> Acak
                  </button>
                </div>

                <div className="space-y-2">
                  {applicants.map((app) => {
                    const arch = TENANT_ARCHETYPES[app.archetype];
                    const estRent = getRoomRent(room, app.rentMultiplier);
                    return (
                      <div
                        key={app.id}
                        className="rounded-xl bg-cream-100/70 border border-cocoa-700/10 p-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: arch.badgeColor }}
                            />
                            <p className="text-xs font-extrabold text-cocoa-900 truncate">
                              {app.name}
                            </p>
                          </div>
                          <p className="text-[11px] font-bold text-cocoa-700">{arch.title}</p>
                          <p className="text-[10.5px] text-cocoa-700/80 line-clamp-1">{app.bio}</p>
                          <p className="text-[11px] font-extrabold text-emerald-700 mt-0.5">
                            Sewa {formatRupiah(estRent)}/hari
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRecruitTenant(room.id, app)}
                          className="shrink-0 rounded-xl bg-sage-500 hover:bg-sage-600 active:scale-95 px-3 py-2 text-xs font-extrabold text-white shadow-sm transition"
                        >
                          Terima
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5 Furniture Slots x 5 Levels */}
            <div className="space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-cocoa-700">
                Upgrade Furnitur Kamar (5 Slot × 5 Level)
              </h3>
              {FURNITURE_SLOTS.map((slot) => {
                const lvl = room.furniture[slot];
                const curTier = getFurnitureTier(slot, lvl);
                const nextCost = getFurnitureNextCost(slot, lvl);
                const nextTier = nextCost !== null ? getFurnitureTier(slot, lvl + 1) : null;
                const canAfford = nextCost !== null && state.rupiah >= nextCost;

                return (
                  <div
                    key={slot}
                    className="rounded-2xl bg-white border border-cocoa-700/10 p-3 flex items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-cocoa-900">
                          {FURNITURE_SLOT_LABELS[slot]}
                        </p>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((pip) => (
                            <span
                              key={pip}
                              className={`h-1.5 w-3 rounded-full ${
                                pip <= lvl ? 'bg-terracotta-500' : 'bg-cocoa-700/15'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-[11px] font-semibold text-cocoa-700 mt-0.5 truncate">
                        Lv.{lvl} • {curTier.name}
                      </p>
                      {nextTier && (
                        <p className="text-[10.5px] font-bold text-emerald-700 mt-0.5">
                          → {nextTier.name} (+{formatRupiah(nextTier.rentBonus - curTier.rentBonus)}/hr)
                        </p>
                      )}
                    </div>

                    {nextCost !== null ? (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onUpgradeFurniture(room.id, slot)}
                        className="shrink-0 flex items-center gap-1 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 disabled:bg-cocoa-700/15 disabled:text-cocoa-700/45 px-2.5 py-2 text-[11px] font-extrabold text-white transition active:scale-95"
                      >
                        <ArrowUpCircle className="h-3.5 w-3.5" />
                        {formatRupiah(nextCost)}
                      </button>
                    ) : (
                      <span className="shrink-0 rounded-xl bg-amber-100 px-2.5 py-1.5 text-[11px] font-extrabold text-amber-800">
                        MAX
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </>
  );
};

/* ---------- FACILITY INSPECTOR ---------- */
const FacilityInspector: React.FC<{
  state: GameState;
  facilityId: FacilityType;
  onClose: () => void;
  onUnlockFacility: (id: FacilityType) => void;
  onUpgradeFacility: (id: FacilityType, stat: 'capacity' | 'speed' | 'price') => void;
  onHireManager: (id: FacilityType) => void;
}> = ({
  state,
  facilityId,
  onClose,
  onUnlockFacility,
  onUpgradeFacility,
  onHireManager,
}) => {
  const fac = state.facilities.find((f) => f.id === facilityId);
  if (!fac) return null;

  const cap = getFacilityCapacity(fac);
  const price = getFacilityPrice(fac);
  const dur = getFacilityDurationSec(fac);

  const stats: Array<{
    key: 'capacity' | 'speed' | 'price';
    label: string;
    detail: string;
    level: number;
  }> = [
    { key: 'capacity', label: 'Kapasitas Layanan', detail: `${cap} pelanggan sekaligus`, level: fac.capacityLevel },
    { key: 'speed', label: 'Kecepatan Layanan', detail: `${dur} dtk / pelanggan`, level: fac.speedLevel },
    { key: 'price', label: 'Tarif & Kualitas', detail: `${formatRupiah(price)} / transaksi`, level: fac.priceLevel },
  ];

  return (
    <>
      <div className="flex items-center justify-between px-4 py-3 border-b border-cocoa-700/10 bg-cream-100/70">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-sage-600">
            Fasilitas Komersial
          </p>
          <h2 className="text-lg font-extrabold text-cocoa-900">{fac.name}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl p-1.5 text-cocoa-700 hover:bg-cream-200 transition"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="cozy-scroll flex-1 overflow-y-auto p-4 space-y-3.5 safe-bottom">
        <p className="text-xs text-cocoa-700">{fac.description}</p>

        {!fac.unlocked ? (
          <div className="rounded-2xl bg-cream-100 border border-cocoa-700/10 p-4 text-center space-y-3">
            <p className="text-xs font-bold text-cocoa-800">
              Buka usaha ini agar anak kos bisa jajan/beraktivitas & menambah pemasukan harian!
            </p>
            <button
              type="button"
              disabled={state.rupiah < fac.unlockCost}
              onClick={() => onUnlockFacility(fac.id)}
              className="w-full rounded-xl bg-sage-500 hover:bg-sage-600 disabled:bg-cocoa-700/20 disabled:text-cocoa-700/50 py-2.5 px-4 text-sm font-extrabold text-white shadow transition"
            >
              Bangun Sekarang • {formatRupiah(fac.unlockCost)}
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-cream-100 p-2.5 text-center">
                <p className="text-[10px] font-bold text-cocoa-700">Dilayani</p>
                <p className="text-sm font-extrabold text-cocoa-900">
                  {fac.serving.length}/{cap}
                </p>
              </div>
              <div className="rounded-2xl bg-amber-50 p-2.5 text-center">
                <p className="text-[10px] font-bold text-amber-700">Antrean</p>
                <p className="text-sm font-extrabold text-amber-900">{fac.queue.length}</p>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-2.5 text-center">
                <p className="text-[10px] font-bold text-emerald-700">Total Omzet</p>
                <p className="text-xs font-extrabold text-emerald-900 mt-0.5">
                  {formatRupiah(fac.totalRevenue)}
                </p>
              </div>
            </div>

            {/* Upgrade cards */}
            <div className="space-y-2">
              {stats.map((st) => {
                const cost = getFacilityUpgradeCost(fac, st.key);
                const canAfford = cost !== null && state.rupiah >= cost;
                return (
                  <div
                    key={st.key}
                    className="rounded-2xl bg-white border border-cocoa-700/10 p-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-xs font-extrabold text-cocoa-900">
                        {st.label} (Lv.{st.level})
                      </p>
                      <p className="text-[11px] font-semibold text-cocoa-700">{st.detail}</p>
                    </div>
                    {cost !== null ? (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onUpgradeFacility(fac.id, st.key)}
                        className="shrink-0 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 disabled:bg-cocoa-700/15 disabled:text-cocoa-700/45 px-2.5 py-2 text-[11px] font-extrabold text-white transition"
                      >
                        {formatRupiah(cost)}
                      </button>
                    ) : (
                      <span className="rounded-xl bg-amber-100 px-2.5 py-1.5 text-[11px] font-extrabold text-amber-800">
                        MAX
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Manager Card */}
            <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-cream-100 border border-amber-300/60 p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-200/80 text-amber-900">
                  {fac.hasManager ? <UserCheck className="h-5 w-5" /> : <Users className="h-5 w-5" />}
                </div>
                <div>
                  <p className="text-xs font-extrabold text-cocoa-900">
                    Manajer: {fac.managerName}
                  </p>
                  <p className="text-[11px] text-cocoa-700">
                    +20% kecepatan & +15% tarif otomatis!
                  </p>
                </div>
              </div>
              {fac.hasManager ? (
                <span className="shrink-0 rounded-xl bg-emerald-100 px-2.5 py-1.5 text-[11px] font-extrabold text-emerald-800">
                  Aktif
                </span>
              ) : (
                <button
                  type="button"
                  disabled={state.rupiah < fac.managerCost}
                  onClick={() => onHireManager(fac.id)}
                  className="shrink-0 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:bg-cocoa-700/15 disabled:text-cocoa-700/45 px-3 py-2 text-[11px] font-extrabold text-white transition"
                >
                  Rekrut • {formatRupiah(fac.managerCost)}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
};

/* ---------- UTILITY INSPECTOR ---------- */
const UtilityInspector: React.FC<{
  state: GameState;
  onClose: () => void;
  onUpgradeUtility: (type: UtilityType) => void;
}> = ({ state, onClose, onUpgradeUtility }) => {
  const metrics = getUtilityMetrics(state);
  const elecTier = ELECTRIC_TIERS[state.utilities.electricLevel - 1];
  const nextElecCost = getUtilityUpgradeCost('electric', state.utilities.electricLevel);
  const waterTier = WATER_TIERS[state.utilities.waterLevel - 1];
  const nextWaterCost = getUtilityUpgradeCost('water', state.utilities.waterLevel);

  return (
    <>
      <div className="flex items-center justify-between px-4 py-3 border-b border-cocoa-700/10 bg-cream-100/70">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
            Utilitas Komunitas
          </p>
          <h2 className="text-lg font-extrabold text-cocoa-900">Listrik & Air Bersih</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl p-1.5 text-cocoa-700 hover:bg-cream-200 transition"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="cozy-scroll flex-1 overflow-y-auto p-4 space-y-3 safe-bottom">
        {/* Gardu Listrik */}
        <div
          className={`rounded-2xl border p-3.5 space-y-2.5 ${
            metrics.electricOverload
              ? 'bg-red-50 border-red-300'
              : 'bg-white border-cocoa-700/10'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-cocoa-900">
                  Gardu Listrik (Lv.{state.utilities.electricLevel})
                </p>
                <p className="text-[11px] font-semibold text-cocoa-700">{elecTier.name}</p>
              </div>
            </div>
            {metrics.electricOverload && (
              <span className="rounded-lg bg-red-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                OVERLOAD
              </span>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-cocoa-800">
              <span>Beban Daya</span>
              <span>
                {metrics.electricUsed} / {metrics.electricCapacity} Watt
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-cream-200 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  metrics.electricOverload ? 'bg-red-500' : 'bg-amber-500'
                }`}
                style={{
                  width: `${Math.min(100, (metrics.electricUsed / metrics.electricCapacity) * 100)}%`,
                }}
              />
            </div>
          </div>

          {nextElecCost !== null ? (
            <button
              type="button"
              disabled={state.rupiah < nextElecCost}
              onClick={() => onUpgradeUtility('electric')}
              className="w-full rounded-xl bg-amber-500 hover:bg-amber-600 disabled:bg-cocoa-700/15 disabled:text-cocoa-700/45 py-2 text-xs font-extrabold text-white transition"
            >
              Upgrade ke {ELECTRIC_TIERS[state.utilities.electricLevel].capacity}W •{' '}
              {formatRupiah(nextElecCost)}
            </button>
          ) : (
            <p className="text-center text-xs font-extrabold text-emerald-700">Daya Maksimal!</p>
          )}
        </div>

        {/* Toren Air */}
        <div
          className={`rounded-2xl border p-3.5 space-y-2.5 ${
            metrics.waterOverload
              ? 'bg-red-50 border-red-300'
              : 'bg-white border-cocoa-700/10'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
                <Droplets className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-cocoa-900">
                  Toren Air (Lv.{state.utilities.waterLevel})
                </p>
                <p className="text-[11px] font-semibold text-cocoa-700">{waterTier.name}</p>
              </div>
            </div>
            {metrics.waterOverload && (
              <span className="rounded-lg bg-red-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                KURANG AIR
              </span>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-cocoa-800">
              <span>Pemakaian Air</span>
              <span>
                {metrics.waterUsed} / {metrics.waterCapacity} Liter
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-cream-200 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  metrics.waterOverload ? 'bg-red-500' : 'bg-sky-500'
                }`}
                style={{
                  width: `${Math.min(100, (metrics.waterUsed / metrics.waterCapacity) * 100)}%`,
                }}
              />
            </div>
          </div>

          {nextWaterCost !== null ? (
            <button
              type="button"
              disabled={state.rupiah < nextWaterCost}
              onClick={() => onUpgradeUtility('water')}
              className="w-full rounded-xl bg-sky-500 hover:bg-sky-600 disabled:bg-cocoa-700/15 disabled:text-cocoa-700/45 py-2 text-xs font-extrabold text-white transition"
            >
              Upgrade ke {WATER_TIERS[state.utilities.waterLevel].capacity}L •{' '}
              {formatRupiah(nextWaterCost)}
            </button>
          ) : (
            <p className="text-center text-xs font-extrabold text-emerald-700">Air Maksimal!</p>
          )}
        </div>
      </div>
    </>
  );
};

/* ---------- TENANT INSPECTOR ---------- */
const TenantInspector: React.FC<{
  state: GameState;
  tenantId: string;
  onClose: () => void;
  onJumpRoom: (roomId: string) => void;
}> = ({ state, tenantId, onClose, onJumpRoom }) => {
  const tenant = state.tenants.find((t) => t.id === tenantId);
  if (!tenant) return null;
  const arch = TENANT_ARCHETYPES[tenant.archetype];

  const activityMeta: Record<string, { label: string; icon: React.ReactNode }> = {
    tidur: { label: 'Sedang tidur pulas', icon: <Moon className="h-4 w-4 text-indigo-500 shrink-0" /> },
    santai: { label: 'Santai di kamar', icon: <Sofa className="h-4 w-4 text-terracotta-500 shrink-0" /> },
    kerja: { label: 'Fokus kerja / nugas', icon: <Laptop className="h-4 w-4 text-sky-600 shrink-0" /> },
    jalan: { label: 'Berjalan di Jl. Melati', icon: <Footprints className="h-4 w-4 text-emerald-600 shrink-0" /> },
    antre: { label: 'Mengantre di fasilitas', icon: <Clock className="h-4 w-4 text-amber-600 shrink-0" /> },
    jajan_warkop: { label: 'Ngopi di Warkop Senja', icon: <Coffee className="h-4 w-4 text-amber-700 shrink-0" /> },
    nyuci_laundry: { label: 'Nyuci di Laundry Kilat', icon: <Shirt className="h-4 w-4 text-sky-500 shrink-0" /> },
    belanja_minimarket: { label: 'Belanja di Minimarket', icon: <ShoppingBag className="h-4 w-4 text-emerald-600 shrink-0" /> },
    olahraga_gym: { label: 'Olahraga di KosFit Gym', icon: <Dumbbell className="h-4 w-4 text-rose-600 shrink-0" /> },
  };
  const currentAct = activityMeta[tenant.activity] ?? {
    label: tenant.activity,
    icon: <Sparkles className="h-4 w-4 text-terracotta-500 shrink-0" />,
  };

  return (
    <>
      <div className="flex items-center justify-between px-4 py-3 border-b border-cocoa-700/10 bg-cream-100/70">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-2xl text-base font-black text-white shadow"
            style={{ backgroundColor: tenant.appearance.shirt }}
          >
            {tenant.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-base font-extrabold text-cocoa-900">{tenant.name}</h2>
            <p className="text-xs font-bold text-cocoa-700">
              {arch.title} • Kamar {tenant.roomId}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl p-1.5 text-cocoa-700 hover:bg-cream-200 transition"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="p-4 space-y-3 safe-bottom">
        <div className="card-25d rounded-2xl bg-cream-100 p-3 flex items-center gap-2 text-xs font-bold text-cocoa-800">
          {currentAct.icon}
          <span>{currentAct.label}</span>
        </div>

        <div className="space-y-2">
          <div>
            <div className="flex justify-between text-xs font-bold text-cocoa-800 mb-1">
              <span>Indeks Kepuasan</span>
              <span>{Math.round(tenant.satisfaction)}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-cream-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${Math.round(tenant.satisfaction)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-cocoa-800 mb-1">
              <span>Keakraban dengan Juragan</span>
              <span>{Math.round(tenant.intimacy)}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-cream-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-rose-500 transition-all"
                style={{ width: `${Math.round(tenant.intimacy)}%` }}
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onJumpRoom(tenant.roomId)}
          className="btn-25d w-full rounded-xl bg-terracotta-500 hover:bg-terracotta-600 py-2.5 text-xs font-extrabold text-white shadow"
        >
          Lihat & Upgrade Kamar {tenant.roomId}
        </button>
      </div>
    </>
  );
};
