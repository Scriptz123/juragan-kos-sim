import React from 'react';
import { ArrowRightLeft, BarChart3, Heart, RotateCcw, Smile, X } from 'lucide-react';
import { HEART_EXCHANGE_COST, HEART_EXCHANGE_RUPIAH } from '../engine/constants';
import {
  formatRupiah,
  getAverageSatisfaction,
  getDailyMaintenanceCost,
} from '../engine/economy';
import { GameState } from '../engine/types';

interface ReportModalProps {
  state: GameState;
  onExchangeHearts: () => void;
  onResetGame: () => void;
  onClose: () => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  state,
  onExchangeHearts,
  onResetGame,
  onClose,
}) => {
  const avgSat = getAverageSatisfaction(state);
  const estMaintenance = getDailyMaintenanceCost(state);
  const canExchange = state.hearts >= HEART_EXCHANGE_COST;

  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-cocoa-900/45 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full sm:max-w-lg max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-cream-50 border-2 border-cocoa-700/15 shadow-cozy-lg overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3.5 bg-cocoa-800 text-cream-50">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/15">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold leading-tight">Laporan Keuangan & Tukar Hati</h2>
              <p className="text-[11px] text-cream-200/85 font-semibold">
                Ringkasan usaha Hari {state.day} • Auto-save aktif
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 hover:bg-white/15 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="cozy-scroll flex-1 overflow-y-auto p-4 space-y-4 safe-bottom">
          {/* Tukar Poin Hati Card */}
          <div className="card-25d rounded-2xl bg-gradient-to-br from-rose-50 to-amber-50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500 text-white shadow">
                  <Heart className="h-5 w-5 fill-white" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-cocoa-900">Tukar Poin Hati</h3>
                  <p className="text-xs font-bold text-rose-700 flex items-center gap-1">
                    <span>{HEART_EXCHANGE_COST}</span>
                    <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500 inline" />
                    <span>→ {formatRupiah(HEART_EXCHANGE_RUPIAH)}</span>
                  </p>
                </div>
              </div>
              <span className="flex items-center gap-1 rounded-xl bg-white px-3 py-1 text-xs font-extrabold text-rose-600 border border-rose-200">
                Punya {state.hearts}
                <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
              </span>
            </div>

            <button
              type="button"
              disabled={!canExchange}
              onClick={onExchangeHearts}
              className="btn-25d w-full flex items-center justify-center gap-2 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:bg-cocoa-700/15 disabled:text-cocoa-700/45 py-2.5 text-xs font-extrabold text-white shadow"
            >
              <ArrowRightLeft className="h-4 w-4" />
              <span>
                Tukar {HEART_EXCHANGE_COST} Poin Hati jadi {formatRupiah(HEART_EXCHANGE_RUPIAH)}
              </span>
            </button>
          </div>

          {/* Today Live Summary */}
          <div className="rounded-2xl bg-white border border-cocoa-700/10 p-3.5 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-cocoa-700">
              Performa Hari Ini (Hari {state.day})
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-emerald-50 p-2.5">
                <p className="font-bold text-emerald-700">Pendapatan Sewa</p>
                <p className="text-sm font-extrabold text-emerald-900">
                  {formatRupiah(state.todayRentIncome)}
                </p>
              </div>
              <div className="rounded-xl bg-sky-50 p-2.5">
                <p className="font-bold text-sky-700">Pendapatan Fasilitas</p>
                <p className="text-sm font-extrabold text-sky-900">
                  {formatRupiah(state.todayFacilityIncome)}
                </p>
              </div>
              <div className="rounded-xl bg-amber-50 p-2.5">
                <p className="font-bold text-amber-700">Est. Biaya Operasional</p>
                <p className="text-sm font-extrabold text-amber-900">
                  -{formatRupiah(estMaintenance)}
                </p>
              </div>
              <div className="rounded-xl bg-cream-100 p-2.5">
                <p className="font-bold text-cocoa-700 flex items-center gap-1">
                  <Smile className="h-3.5 w-3.5 text-emerald-600" /> Rata-rata Puas
                </p>
                <p className="text-sm font-extrabold text-cocoa-900">{avgSat}%</p>
              </div>
            </div>
            <p className="text-[11px] font-bold text-cocoa-700 pt-1">
              Total Omzet Seumur Hidup:{' '}
              <span className="text-emerald-700">{formatRupiah(state.stats.totalEarned)}</span>
            </p>
          </div>

          {/* Past Daily Reports */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-cocoa-700">
              Riwayat Laporan Harian
            </h3>
            {state.reports.length === 0 ? (
              <p className="rounded-2xl bg-white border border-cocoa-700/10 p-3 text-xs text-cocoa-700 text-center">
                Laporan harian pertama akan tercatat otomatis setiap pergantian hari (00:00).
              </p>
            ) : (
              state.reports.slice(0, 7).map((rep) => (
                <div
                  key={rep.day}
                  className="rounded-2xl bg-white border border-cocoa-700/10 p-3 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-extrabold text-cocoa-900">Hari {rep.day}</p>
                    <p className="text-[11px] text-cocoa-700">
                      Sewa {formatRupiah(rep.rentIncome)} • Usaha {formatRupiah(rep.facilityIncome)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`font-extrabold ${
                        rep.netProfit >= 0 ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      {rep.netProfit >= 0 ? '+' : ''}
                      {formatRupiah(rep.netProfit)}
                    </p>
                    <p className="text-[10.5px] font-bold text-cocoa-700">
                      Puas {rep.avgSatisfaction}%
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Reset Save option */}
          <div className="pt-2 border-t border-cocoa-700/10 flex justify-end">
            <button
              type="button"
              onClick={onResetGame}
              className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Permainan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
