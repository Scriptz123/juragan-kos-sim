import React from 'react';
import { BarChart3, CheckSquare, Compass, Heart, MessageCircle, Zap } from 'lucide-react';
import { getUtilityMetrics } from '../engine/economy';
import { GameState } from '../engine/types';

interface BottomDockProps {
  state: GameState;
  onOpenChat: () => void;
  onOpenMissions: () => void;
  onOpenReports: () => void;
  onOpenUtility: () => void;
  onResetCamera: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  state,
  onOpenChat,
  onOpenMissions,
  onOpenReports,
  onOpenUtility,
  onResetCamera,
}) => {
  const unreadChats = state.chats.filter((c) => !c.resolved).length;
  const claimableMissions = state.missions.filter((m) => !m.claimed && m.current >= m.target).length;
  const metrics = getUtilityMetrics(state);
  const utilityAlert = metrics.electricOverload || metrics.waterOverload;

  return (
    <nav className="pointer-events-none fixed bottom-0 left-0 right-0 z-20 safe-bottom safe-x">
      <div className="mx-auto max-w-md sm:max-w-lg">
        <div className="pill-25d pointer-events-auto flex items-center justify-around gap-1 rounded-3xl bg-cream-50/95 backdrop-blur-md px-2 py-1.5 shadow-cozy-lg">
          <DockButton
            icon={<MessageCircle className="h-5 w-5" />}
            label="Grup Kos"
            badge={unreadChats > 0 ? unreadChats : undefined}
            badgeColor="bg-emerald-500"
            onClick={onOpenChat}
          />
          <DockButton
            icon={<CheckSquare className="h-5 w-5" />}
            label="Misi"
            badge={claimableMissions > 0 ? claimableMissions : undefined}
            badgeColor="bg-terracotta-500"
            onClick={onOpenMissions}
          />
          <DockButton
            icon={<BarChart3 className="h-5 w-5" />}
            label="Laporan"
            badge={
              state.hearts >= 30 ? <Heart className="h-2.5 w-2.5 fill-white text-white" /> : undefined
            }
            badgeColor="bg-rose-500"
            onClick={onOpenReports}
          />
          <DockButton
            icon={<Zap className="h-5 w-5" />}
            label="Utilitas"
            badge={utilityAlert ? '!' : undefined}
            badgeColor="bg-red-600"
            onClick={onOpenUtility}
          />
          <DockButton
            icon={<Compass className="h-5 w-5" />}
            label="Peta"
            onClick={onResetCamera}
          />
        </div>
      </div>
    </nav>
  );
};

interface DockButtonProps {
  icon: React.ReactNode;
  label: string;
  badge?: React.ReactNode;
  badgeColor?: string;
  onClick: () => void;
}

const DockButton: React.FC<DockButtonProps> = ({
  icon,
  label,
  badge,
  badgeColor = 'bg-terracotta-500',
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 px-1 text-cocoa-800 hover:bg-cream-200/80 active:translate-y-0.5 transition"
  >
    <div className="relative">
      {icon}
      {badge !== undefined && (
        <span
          className={`absolute -top-1.5 -right-2.5 flex min-w-[18px] h-[18px] items-center justify-center rounded-full px-1 text-[10px] font-extrabold text-white shadow ${badgeColor}`}
        >
          {badge}
        </span>
      )}
    </div>
    <span className="text-[11px] font-bold leading-tight">{label}</span>
  </button>
);
