import React from 'react';
import {
  Droplets,
  Heart,
  Maximize2,
  Moon,
  Pause,
  Play,
  Sun,
  Sunrise,
  Volume2,
  VolumeX,
  Wallet,
  Zap,
} from 'lucide-react';
import { formatClock, formatRupiah, getUtilityMetrics } from '../engine/economy';
import { GameSpeed, GameState } from '../engine/types';

interface TopHudProps {
  state: GameState;
  onSetSpeed: (speed: GameSpeed) => void;
  onTogglePause: () => void;
  onToggleSound: () => void;
  onResetCamera: () => void;
  onOpenReports: () => void;
  onSelectUtility: (type: 'electric' | 'water') => void;
}

export const TopHud: React.FC<TopHudProps> = ({
  state,
  onSetSpeed,
  onTogglePause,
  onToggleSound,
  onResetCamera,
  onOpenReports,
  onSelectUtility,
}) => {
  const metrics = getUtilityMetrics(state);
  const hour = Math.floor((state.timeMinutes % 1440) / 60);
  const isNight = hour >= 19 || hour < 5;
  const isSunset = (hour >= 17 && hour < 19) || (hour >= 5 && hour < 7);

  return (
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-20 safe-top safe-x">
      <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-2">
        {/* Left: Currency & Hearts */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1.5 rounded-2xl bg-cream-50/95 backdrop-blur-md border-2 border-cocoa-700/15 px-3 py-1.5 shadow-cozy">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Wallet className="h-3.5 w-3.5" />
            </div>
            <span className="text-xs sm:text-sm font-extrabold text-cocoa-900 tabular-nums">
              {formatRupiah(state.rupiah)}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenReports}
            title="Tukar 30 ❤️ jadi Rp 450 rb"
            className="flex items-center gap-1.5 rounded-2xl bg-cream-50/95 hover:bg-rose-50 active:scale-95 transition backdrop-blur-md border-2 border-cocoa-700/15 px-2.5 sm:px-3 py-1.5 shadow-cozy"
          >
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
            <span className="text-xs sm:text-sm font-extrabold text-rose-600 tabular-nums">
              {state.hearts}
            </span>
          </button>

          {/* Compact Utility Alerts */}
          <button
            type="button"
            onClick={() => onSelectUtility('electric')}
            className={`hidden md:flex items-center gap-1 rounded-2xl px-2.5 py-1.5 text-xs font-bold border-2 shadow-cozy transition ${
              metrics.electricOverload
                ? 'bg-red-100 border-red-400 text-red-700 animate-pulse'
                : 'bg-cream-50/95 border-cocoa-700/15 text-cocoa-800 hover:bg-amber-50'
            }`}
          >
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            <span className="tabular-nums">
              {metrics.electricUsed}/{metrics.electricCapacity}W
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectUtility('water')}
            className={`hidden md:flex items-center gap-1 rounded-2xl px-2.5 py-1.5 text-xs font-bold border-2 shadow-cozy transition ${
              metrics.waterOverload
                ? 'bg-red-100 border-red-400 text-red-700 animate-pulse'
                : 'bg-cream-50/95 border-cocoa-700/15 text-cocoa-800 hover:bg-sky-50'
            }`}
          >
            <Droplets className="h-3.5 w-3.5 text-sky-500" />
            <span className="tabular-nums">
              {metrics.waterUsed}/{metrics.waterCapacity}L
            </span>
          </button>
        </div>

        {/* Right: Clock, Speed Controls, Sound & Fit Camera */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          {/* Day & Time */}
          <div className="flex items-center gap-1.5 rounded-2xl bg-cream-50/95 backdrop-blur-md border-2 border-cocoa-700/15 px-2.5 sm:px-3 py-1.5 shadow-cozy">
            {isNight ? (
              <Moon className="h-3.5 w-3.5 text-indigo-500" />
            ) : isSunset ? (
              <Sunrise className="h-3.5 w-3.5 text-orange-500" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-amber-500" />
            )}
            <span className="text-xs font-extrabold text-cocoa-900 whitespace-nowrap tabular-nums">
              Hari {state.day} • {formatClock(state.timeMinutes)}
            </span>
          </div>

          {/* Speed Selector */}
          <div className="flex items-center rounded-2xl bg-cream-50/95 backdrop-blur-md border-2 border-cocoa-700/15 p-0.5 shadow-cozy">
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={state.paused ? 'Lanjutkan' : 'Jeda'}
              className={`rounded-xl p-1.5 transition ${
                state.paused
                  ? 'bg-terracotta-500 text-white'
                  : 'text-cocoa-700 hover:bg-cream-200'
              }`}
            >
              {state.paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
            {([1, 2, 4] as GameSpeed[]).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => onSetSpeed(spd)}
                className={`rounded-xl px-2 py-1 text-[11px] font-extrabold transition ${
                  !state.paused && state.speed === spd
                    ? 'bg-terracotta-500 text-white'
                    : 'text-cocoa-700 hover:bg-cream-200'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          {/* Sound & Reset Camera */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label="Suara"
            className="rounded-2xl bg-cream-50/95 hover:bg-cream-200 active:scale-95 transition border-2 border-cocoa-700/15 p-2 shadow-cozy text-cocoa-800"
          >
            {state.soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4 text-cocoa-700/50" />
            )}
          </button>

          <button
            type="button"
            onClick={onResetCamera}
            aria-label="Fokus Peta"
            title="Reset Kamera"
            className="hidden sm:flex rounded-2xl bg-cream-50/95 hover:bg-cream-200 active:scale-95 transition border-2 border-cocoa-700/15 p-2 shadow-cozy text-cocoa-800"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile overload banner if electric or water overloaded */}
      {(metrics.electricOverload || metrics.waterOverload) && (
        <div className="pointer-events-auto mx-auto mt-1.5 max-w-md md:hidden">
          <button
            type="button"
            onClick={() => onSelectUtility(metrics.electricOverload ? 'electric' : 'water')}
            className="w-full rounded-xl bg-red-600/95 px-3 py-1.5 text-center text-xs font-bold text-white shadow-cozy animate-pulse"
          >
            ⚠️ {metrics.electricOverload ? 'Listrik Overload! ' : ''}
            {metrics.waterOverload ? 'Air Toren Kurang! ' : ''}
            Ketuk untuk upgrade utilitas
          </button>
        </div>
      )}
    </header>
  );
};
