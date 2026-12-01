import React, { useEffect, useRef } from 'react';
import { soundManager } from '../engine/audio';
import { FloatingText, GameState, SelectionTarget } from '../engine/types';
import {
  CameraState,
  clampCamera,
  fitCameraToViewport,
  screenToWorld,
  zoomCameraAtPoint,
} from '../renderer/camera';
import { hitTestWorld, renderWorld } from '../renderer/worldRenderer';

interface GameCanvasProps {
  stateRef: React.MutableRefObject<GameState>;
  floatingTextsRef: React.MutableRefObject<FloatingText[]>;
  selection: SelectionTarget;
  onSelect: (target: SelectionTarget) => void;
  resetCameraSignal: number;
  onTickFrame: (dtSec: number) => void;
}

interface PointerPos {
  x: number;
  y: number;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  stateRef,
  floatingTextsRef,
  selection,
  onSelect,
  resetCameraSignal,
  onTickFrame,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraRef = useRef<CameraState>({ x: 576, y: 384, zoom: 0.9 });
  const selectionRef = useRef<SelectionTarget>(selection);
  const keysRef = useRef<Set<string>>(new Set());

  // Pointer / multi-touch gesture tracking
  const activePointers = useRef<Map<number, PointerPos>>(new Map());
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const lastPinchDistRef = useRef<number | null>(null);

  selectionRef.current = selection;

  // Reset / fit camera on viewport change or user trigger
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    cameraRef.current = fitCameraToViewport(rect.width || window.innerWidth, rect.height || window.innerHeight);
  }, [resetCameraSignal]);

  // Keyboard WASD / Arrows & +/- zoom
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      keysRef.current.add(e.key.toLowerCase());
      if (e.key === '+' || e.key === '=') {
        cameraRef.current = clampCamera({ ...cameraRef.current, zoom: cameraRef.current.zoom * 1.12 });
      } else if (e.key === '-' || e.key === '_') {
        cameraRef.current = clampCamera({ ...cameraRef.current, zoom: cameraRef.current.zoom / 1.12 });
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main 60fps requestAnimationFrame loop (simulation + DPR-aware canvas render)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let animTime = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    cameraRef.current = fitCameraToViewport(
      canvas.clientWidth || window.innerWidth,
      canvas.clientHeight || window.innerHeight,
    );
    window.addEventListener('resize', resize);

    const frame = (now: number) => {
      const dtSec = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      animTime += dtSec;

      // Keyboard camera pan
      const panSpeed = (340 / cameraRef.current.zoom) * dtSec;
      const keys = keysRef.current;
      let panDx = 0;
      let panDy = 0;
      if (keys.has('w') || keys.has('arrowup')) panDy -= panSpeed;
      if (keys.has('s') || keys.has('arrowdown')) panDy += panSpeed;
      if (keys.has('a') || keys.has('arrowleft')) panDx -= panSpeed;
      if (keys.has('d') || keys.has('arrowright')) panDx += panSpeed;
      if (panDx !== 0 || panDy !== 0) {
        cameraRef.current = clampCamera({
          ...cameraRef.current,
          x: cameraRef.current.x + panDx,
          y: cameraRef.current.y + panDy,
        });
      }

      // Advance simulation & floating texts
      onTickFrame(dtSec);

      const floats = floatingTextsRef.current;
      for (let i = floats.length - 1; i >= 0; i--) {
        floats[i].life += dtSec;
        if (floats[i].life >= floats[i].maxLife) {
          floats.splice(i, 1);
        }
      }

      resize();
      const viewW = canvas.clientWidth || window.innerWidth;
      const viewH = canvas.clientHeight || window.innerHeight;
      renderWorld(
        ctx,
        viewW,
        viewH,
        cameraRef.current,
        stateRef.current,
        selectionRef.current,
        floats,
        animTime,
      );

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [floatingTextsRef, onTickFrame, stateRef]);

  // Unified Pointer Events: supports 1-finger touch pan, 2-finger pinch-to-zoom, mouse drag, & tap-to-select
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    soundManager.unlock();
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.current.size === 1) {
      dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
      lastPinchDistRef.current = null;
    } else if (activePointers.current.size === 2) {
      const pts = Array.from(activePointers.current.values());
      lastPinchDistRef.current = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (dragStartRef.current) dragStartRef.current.moved = true;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const prev = activePointers.current.get(e.pointerId);
    if (!prev) return;

    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.current.size === 1) {
      if (dragStartRef.current) {
        const totalDist = Math.hypot(
          e.clientX - dragStartRef.current.x,
          e.clientY - dragStartRef.current.y,
        );
        if (totalDist > 7) dragStartRef.current.moved = true;
      }
      if (dragStartRef.current?.moved) {
        cameraRef.current = clampCamera({
          ...cameraRef.current,
          x: cameraRef.current.x - dx / cameraRef.current.zoom,
          y: cameraRef.current.y - dy / cameraRef.current.zoom,
        });
      }
    } else if (activePointers.current.size === 2) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const pts = Array.from(activePointers.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;

      if (lastPinchDistRef.current && lastPinchDistRef.current > 0) {
        const scale = dist / lastPinchDistRef.current;
        const rect = canvas.getBoundingClientRect();
        cameraRef.current = zoomCameraAtPoint(
          cameraRef.current,
          cameraRef.current.zoom * scale,
          midX - rect.left,
          midY - rect.top,
          rect.width,
          rect.height,
        );
      }
      lastPinchDistRef.current = dist;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasSingleTap =
      activePointers.current.size === 1 && dragStartRef.current && !dragStartRef.current.moved;

    activePointers.current.delete(e.pointerId);
    if (activePointers.current.size < 2) {
      lastPinchDistRef.current = null;
    }

    if (wasSingleTap) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const worldPt = screenToWorld(
        e.clientX - rect.left,
        e.clientY - rect.top,
        rect.width,
        rect.height,
        cameraRef.current,
      );
      const hit = hitTestWorld(worldPt.x, worldPt.y, stateRef.current);
      if (hit) soundManager.playTap();
      onSelect(hit);
    }

    if (activePointers.current.size === 0) {
      dragStartRef.current = null;
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const factor = e.deltaY < 0 ? 1.1 : 0.91;
    cameraRef.current = zoomCameraAtPoint(
      cameraRef.current,
      cameraRef.current.zoom * factor,
      e.clientX - rect.left,
      e.clientY - rect.top,
      rect.width,
      rect.height,
    );
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      className="block w-full h-full touch-none select-none cursor-grab active:cursor-grabbing"
    />
  );
};
