import React from 'react';
import { Clock, Heart, Sparkles, Wallet } from 'lucide-react';
import { formatRupiah } from '../engine/economy';
import { OfflineEarningsSummary } from '../engine/types';

interface OfflineModalProps {
  summary: OfflineEarningsSummary;
  onClaim: () => void;
}

export const OfflineModal: React.FC<OfflineModalProps> = ({ summary, onClaim }) => {
  const mins = Math.floor(summary.cappedSeconds / 60);
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  const durationLabel = hours > 0 ? `${hours} jam ${remMins} menit` : `${remMins} menit`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-cocoa-900/55 backdrop-blur-xs p-4">
      <div className="w-full max-w-sm rounded-3xl bg-cream-50 border-2 border-cocoa-700/15 p-5 shadow-cozy-lg text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-terracotta-500/15 text-terracotta-600">
          <Sparkles className="h-7 w-7" />
        </div>

        <div>
          <h2 className="text-lg font-extrabold text-cocoa-900">
            Selamat Datang Kembali, Juragan!
          </h2>
          <p className="text-xs font-semibold text-cocoa-700 mt-1 flex items-center justify-center gap-1">
            <Clock className="h-3.5 w-3.5" /> Pendapatan offline ({durationLabel}, maks. 4 jam)
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3">
            <Wallet className="h-5 w-5 mx-auto text-emerald-600 mb-1" />
            <p className="text-sm font-extrabold text-emerald-900">
              +{formatRupiah(summary.rupiahEarned)}
            </p>
          </div>
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3">
            <Heart className="h-5 w-5 mx-auto text-rose-500 fill-rose-500 mb-1" />
            <p className="text-sm font-extrabold text-rose-700">+{summary.heartsEarned} ❤️</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClaim}
          className="w-full rounded-2xl bg-terracotta-500 hover:bg-terracotta-600 active:scale-98 py-3 text-sm font-extrabold text-white shadow-cozy transition"
        >
          Ambil Pendapatan!
        </button>
      </div>
    </div>
  );
};
