import React from 'react';
import { Award, CheckCircle2, Heart, X } from 'lucide-react';
import { formatRupiah } from '../engine/economy';
import { MissionState } from '../engine/types';

interface MissionModalProps {
  missions: MissionState[];
  onClaim: (missionId: string) => void;
  onClose: () => void;
}

export const MissionModal: React.FC<MissionModalProps> = ({ missions, onClaim, onClose }) => {
  const completedCount = missions.filter((m) => m.claimed).length;

  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-cocoa-900/45 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full sm:max-w-lg max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-cream-50 border-2 border-cocoa-700/15 shadow-cozy-lg overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3.5 bg-terracotta-500 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/20">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold leading-tight">Misi Juragan ({completedCount}/{missions.length})</h2>
              <p className="text-[11px] text-white/85 font-semibold">
                Selesaikan target berjenjang untuk bonus modal & Poin Hati!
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

        <div className="cozy-scroll flex-1 overflow-y-auto p-4 space-y-2.5 safe-bottom">
          {missions.map((m) => {
            const pct = Math.min(100, Math.round((m.current / Math.max(1, m.target)) * 100));
            const ready = !m.claimed && m.current >= m.target;
            return (
              <div
                key={m.id}
                className={`rounded-2xl border p-3.5 transition ${
                  ready
                    ? 'bg-amber-50 border-amber-300 shadow-sm'
                    : m.claimed
                      ? 'bg-cream-100/60 border-cocoa-700/10 opacity-75'
                      : 'bg-white border-cocoa-700/10'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs sm:text-sm font-extrabold text-cocoa-900">{m.title}</h3>
                    <p className="text-[11px] text-cocoa-700 mt-0.5">{m.description}</p>
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between text-[10.5px] font-bold text-cocoa-700">
                        <span>Progres</span>
                        <span className="tabular-nums">
                          {Math.min(m.current, m.target).toLocaleString('id-ID')} /{' '}
                          {m.target.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-cream-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            m.claimed || ready ? 'bg-emerald-500' : 'bg-terracotta-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-col items-end gap-1.5">
                    <div className="text-right text-[10.5px] font-extrabold">
                      <p className="text-emerald-700">+{formatRupiah(m.rewardRupiah)}</p>
                      <p className="flex items-center justify-end gap-0.5 text-rose-600">
                        <Heart className="h-3 w-3 fill-rose-500" /> +{m.rewardHearts}
                      </p>
                    </div>
                    {m.claimed ? (
                      <span className="flex items-center gap-1 rounded-xl bg-emerald-100 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Selesai
                      </span>
                    ) : ready ? (
                      <button
                        type="button"
                        onClick={() => onClaim(m.id)}
                        className="rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 px-3 py-1.5 text-xs font-extrabold text-white shadow transition"
                      >
                        Klaim!
                      </button>
                    ) : (
                      <span className="rounded-xl bg-cream-200 px-2.5 py-1 text-[11px] font-bold text-cocoa-700">
                        {pct}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
