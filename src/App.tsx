import { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { BottomDock } from './components/BottomDock';
import { ChatModal } from './components/ChatModal';
import { GameCanvas } from './components/GameCanvas';
import { InspectorPanel } from './components/InspectorPanel';
import { MissionModal } from './components/MissionModal';
import { OfflineModal } from './components/OfflineModal';
import { ReportModal } from './components/ReportModal';
import { TopHud } from './components/TopHud';
import { soundManager } from './engine/audio';
import { computeOfflineEarnings } from './engine/economy';
import {
  applyOfflineEarnings,
  claimMission,
  createInitialState,
  evictTenant,
  exchangeHeartsForRupiah,
  hireFacilityManager,
  recruitTenant,
  replyChat,
  tickSimulation,
  unlockFacility,
  unlockRoom,
  upgradeFacility,
  upgradeFurniture,
  upgradeUtility,
} from './engine/simulation';
import { clearGameState, loadGameState, saveGameState } from './engine/storage';
import {
  FacilityType,
  FloatingText,
  FurnitureSlot,
  GameSpeed,
  GameState,
  OfflineEarningsSummary,
  SelectionTarget,
  TenantApplicant,
  UtilityType,
} from './engine/types';

type ActiveModal = 'chat' | 'missions' | 'reports' | null;

export default function App() {
  const initialLoaded = useRef<{
    state: GameState;
    offline: OfflineEarningsSummary | null;
  } | null>(null);

  if (!initialLoaded.current) {
    const saved = loadGameState();
    if (saved) {
      const offline = computeOfflineEarnings(saved.state, saved.elapsedSeconds);
      soundManager.setEnabled(saved.state.soundEnabled);
      initialLoaded.current = { state: saved.state, offline };
    } else {
      initialLoaded.current = { state: createInitialState(), offline: null };
    }
  }

  const stateRef = useRef<GameState>(initialLoaded.current.state);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const uiSyncTimerRef = useRef(0);
  const autoSaveTimerRef = useRef(0);

  const [, setUiTick] = useState(0);
  const [selection, setSelection] = useState<SelectionTarget>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [offlineSummary, setOfflineSummary] = useState<OfflineEarningsSummary | null>(
    initialLoaded.current.offline,
  );
  const [resetCameraSignal, setResetCameraSignal] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const forceUiSync = useCallback(() => {
    setUiTick((t) => (t + 1) % 1_000_000);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Save on page hide / unload so mobile PWA never loses progress
  useEffect(() => {
    const handleSave = () => saveGameState(stateRef.current);
    window.addEventListener('beforeunload', handleSave);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') handleSave();
    });
    return () => {
      window.removeEventListener('beforeunload', handleSave);
    };
  }, []);

  const handleTickFrame = useCallback(
    (dtSec: number) => {
      const events = tickSimulation(stateRef.current, dtSec);
      if (events.floatingTexts.length > 0) {
        floatingTextsRef.current.push(...events.floatingTexts);
      }
      for (const snd of events.soundEvents) {
        if (snd === 'coin') soundManager.playCoin();
        else if (snd === 'chat') soundManager.playChat();
        else if (snd === 'heart') soundManager.playHeart();
        else if (snd === 'warn') soundManager.playWarn();
      }

      // Sync React HUD at ~5Hz (canvas runs at 60fps independently)
      uiSyncTimerRef.current += dtSec;
      if (uiSyncTimerRef.current >= 0.2) {
        uiSyncTimerRef.current = 0;
        forceUiSync();
      }

      // Auto-save every 8 seconds
      autoSaveTimerRef.current += dtSec;
      if (autoSaveTimerRef.current >= 8) {
        autoSaveTimerRef.current = 0;
        saveGameState(stateRef.current);
      }
    },
    [forceUiSync],
  );

  // Action handlers
  const handleSetSpeed = (speed: GameSpeed) => {
    soundManager.unlock();
    soundManager.playTap();
    stateRef.current.speed = speed;
    stateRef.current.paused = false;
    forceUiSync();
  };

  const handleTogglePause = () => {
    soundManager.unlock();
    soundManager.playTap();
    stateRef.current.paused = !stateRef.current.paused;
    forceUiSync();
  };

  const handleToggleSound = () => {
    soundManager.unlock();
    const next = !stateRef.current.soundEnabled;
    stateRef.current.soundEnabled = next;
    soundManager.setEnabled(next);
    if (next) soundManager.playTap();
    saveGameState(stateRef.current);
    forceUiSync();
  };

  const handleUnlockRoom = (roomId: string) => {
    soundManager.unlock();
    if (unlockRoom(stateRef.current, roomId)) {
      soundManager.playUnlock();
      showToast(`Kamar ${roomId} berhasil dibuka!`);
      saveGameState(stateRef.current);
      forceUiSync();
    }
  };

  const handleUpgradeFurniture = (roomId: string, slot: FurnitureSlot) => {
    soundManager.unlock();
    if (upgradeFurniture(stateRef.current, roomId, slot)) {
      soundManager.playUpgrade();
      saveGameState(stateRef.current);
      forceUiSync();
    }
  };

  const handleRecruitTenant = (roomId: string, applicant: TenantApplicant) => {
    soundManager.unlock();
    const tenant = recruitTenant(stateRef.current, roomId, applicant);
    if (tenant) {
      soundManager.playUnlock();
      showToast(`${tenant.name} resmi ngekos di Kamar ${roomId}!`);
      saveGameState(stateRef.current);
      forceUiSync();
    }
  };

  const handleEvictTenant = (roomId: string) => {
    soundManager.unlock();
    if (evictTenant(stateRef.current, roomId)) {
      soundManager.playTap();
      showToast(`Kamar ${roomId} sekarang kosong dan siap menerima penyewa baru.`);
      saveGameState(stateRef.current);
      forceUiSync();
    }
  };

  const handleUnlockFacility = (facilityId: FacilityType) => {
    soundManager.unlock();
    if (unlockFacility(stateRef.current, facilityId)) {
      soundManager.playUnlock();
      showToast('Fasilitas komersial baru resmi dibuka!');
      saveGameState(stateRef.current);
      forceUiSync();
    }
  };

  const handleUpgradeFacility = (
    facilityId: FacilityType,
    stat: 'capacity' | 'speed' | 'price',
  ) => {
    soundManager.unlock();
    if (upgradeFacility(stateRef.current, facilityId, stat)) {
      soundManager.playUpgrade();
      saveGameState(stateRef.current);
      forceUiSync();
    }
  };

  const handleHireManager = (facilityId: FacilityType) => {
    soundManager.unlock();
    if (hireFacilityManager(stateRef.current, facilityId)) {
      soundManager.playUnlock();
      showToast('Manajer baru siap bantu layani anak kos!');
      saveGameState(stateRef.current);
      forceUiSync();
    }
  };

  const handleUpgradeUtility = (type: UtilityType) => {
    soundManager.unlock();
    if (upgradeUtility(stateRef.current, type)) {
      soundManager.playUpgrade();
      showToast(type === 'electric' ? 'Daya Gardu Listrik meningkat!' : 'Kapasitas Toren Air meningkat!');
      saveGameState(stateRef.current);
      forceUiSync();
    }
  };

  const handleReplyChat = (chatId: string, optionIndex: number) => {
    soundManager.unlock();
    const res = replyChat(stateRef.current, chatId, optionIndex);
    if (res) {
      soundManager.playHeart();
      showToast(`Balasan terkirim! +${res.heartsBonus} Poin Hati`);
      saveGameState(stateRef.current);
      forceUiSync();
    }
  };

  const handleClaimMission = (missionId: string) => {
    soundManager.unlock();
    if (claimMission(stateRef.current, missionId)) {
      soundManager.playUnlock();
      showToast('Hadiah Misi Juragan berhasil diklaim!');
      saveGameState(stateRef.current);
      forceUiSync();
    }
  };

  const handleExchangeHearts = () => {
    soundManager.unlock();
    if (exchangeHeartsForRupiah(stateRef.current)) {
      soundManager.playCoin();
      showToast('Berhasil tukar 30 Poin Hati menjadi Rp 450 rb!');
      saveGameState(stateRef.current);
      forceUiSync();
    }
  };

  const handleClaimOffline = () => {
    soundManager.unlock();
    if (offlineSummary) {
      applyOfflineEarnings(stateRef.current, offlineSummary);
      soundManager.playCoin();
      setOfflineSummary(null);
      saveGameState(stateRef.current);
      forceUiSync();
    }
  };

  const handleResetGame = () => {
    if (!window.confirm('Yakin ingin mereset seluruh progres Juragan Kos! dari awal?')) return;
    clearGameState();
    stateRef.current = createInitialState();
    floatingTextsRef.current = [];
    setSelection(null);
    setActiveModal(null);
    setResetCameraSignal((s) => s + 1);
    showToast('Permainan dimulai ulang dari Hari 1!');
    forceUiSync();
  };

  const state = stateRef.current;

  return (
    <main className="relative w-full h-full overflow-hidden bg-cream-100">
      <h1 className="sr-only">Juragan Kos! — Simulasi Manajemen Kos-Kosan & Apartemen Cozy</h1>

      {/* Interactive 2.5D Dollhouse Canvas */}
      <GameCanvas
        stateRef={stateRef}
        floatingTextsRef={floatingTextsRef}
        selection={selection}
        onSelect={(target) => {
          setSelection(target);
          if (target) setActiveModal(null);
        }}
        resetCameraSignal={resetCameraSignal}
        onTickFrame={handleTickFrame}
      />

      {/* Top HUD */}
      <TopHud
        state={state}
        onSetSpeed={handleSetSpeed}
        onTogglePause={handleTogglePause}
        onToggleSound={handleToggleSound}
        onResetCamera={() => {
          soundManager.playTap();
          setResetCameraSignal((s) => s + 1);
        }}
        onOpenReports={() => {
          soundManager.playTap();
          setSelection(null);
          setActiveModal('reports');
        }}
        onSelectUtility={(type) => {
          soundManager.playTap();
          setActiveModal(null);
          setSelection({ kind: 'utility', id: type });
        }}
      />

      {/* First-time cozy onboarding nudge */}
      {state.tenants.length === 0 && !selection && !activeModal && (
        <div className="pointer-events-none fixed top-16 left-0 right-0 z-10 flex justify-center px-4">
          <button
            type="button"
            onClick={() => {
              soundManager.unlock();
              soundManager.playTap();
              setSelection({ kind: 'room', id: '101' });
            }}
            className="btn-25d pointer-events-auto flex items-center gap-1.5 rounded-full bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs sm:text-sm font-extrabold px-4 py-2 shadow-cozy-lg animate-bounce"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>Halo Juragan! Ketuk Kamar 101 untuk terima penyewa pertamamu!</span>
          </button>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="pointer-events-none fixed top-16 left-0 right-0 z-50 flex justify-center px-4">
          <div className="rounded-2xl bg-cocoa-900/92 text-cream-50 px-4 py-2 text-xs font-extrabold shadow-cozy-lg">
            {toast}
          </div>
        </div>
      )}

      {/* Contextual Inspector (Bottom Sheet on Mobile, Side Drawer on Desktop) */}
      <InspectorPanel
        state={state}
        selection={selection}
        onClose={() => setSelection(null)}
        onSelect={setSelection}
        onUnlockRoom={handleUnlockRoom}
        onUpgradeFurniture={handleUpgradeFurniture}
        onRecruitTenant={handleRecruitTenant}
        onEvictTenant={handleEvictTenant}
        onUnlockFacility={handleUnlockFacility}
        onUpgradeFacility={handleUpgradeFacility}
        onHireManager={handleHireManager}
        onUpgradeUtility={handleUpgradeUtility}
      />

      {/* Bottom Dock Navigation (hidden on mobile when Bottom Sheet is open) */}
      <div className={selection ? 'hidden md:block' : 'block'}>
        <BottomDock
          state={state}
          onOpenChat={() => {
            soundManager.unlock();
            soundManager.playTap();
            setSelection(null);
            setActiveModal('chat');
          }}
          onOpenMissions={() => {
            soundManager.unlock();
            soundManager.playTap();
            setSelection(null);
            setActiveModal('missions');
          }}
          onOpenReports={() => {
            soundManager.unlock();
            soundManager.playTap();
            setSelection(null);
            setActiveModal('reports');
          }}
          onOpenUtility={() => {
            soundManager.unlock();
            soundManager.playTap();
            setActiveModal(null);
            setSelection({ kind: 'utility', id: 'electric' });
          }}
          onResetCamera={() => {
            soundManager.unlock();
            soundManager.playTap();
            setResetCameraSignal((s) => s + 1);
          }}
        />
      </div>

      {/* Modals */}
      {activeModal === 'chat' && (
        <ChatModal
          chats={state.chats}
          onReply={handleReplyChat}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'missions' && (
        <MissionModal
          missions={state.missions}
          onClaim={handleClaimMission}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'reports' && (
        <ReportModal
          state={state}
          onExchangeHearts={handleExchangeHearts}
          onResetGame={handleResetGame}
          onClose={() => setActiveModal(null)}
        />
      )}

      {offlineSummary && (
        <OfflineModal summary={offlineSummary} onClaim={handleClaimOffline} />
      )}
    </main>
  );
}
