import { WORLD_HEIGHT, WORLD_WIDTH } from '../engine/constants';

export interface CameraState {
  x: number; // World X at viewport center
  y: number; // World Y at viewport center
  zoom: number;
}

export const MIN_ZOOM = 0.45;
export const MAX_ZOOM = 2.4;

export function fitCameraToViewport(viewW: number, viewH: number): CameraState {
  const paddingX = viewW < 640 ? 24 : 56;
  const paddingY = viewH < 640 ? 120 : 140;
  const availW = Math.max(200, viewW - paddingX);
  const availH = Math.max(200, viewH - paddingY);
  const fitZoom = Math.min(availW / WORLD_WIDTH, availH / WORLD_HEIGHT);
  // On mobile portrait, zoom slightly closer so rooms look cozy and tappable
  const zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, viewW < 640 ? Math.max(fitZoom, 0.72) : fitZoom));
  return {
    x: WORLD_WIDTH / 2,
    y: WORLD_HEIGHT / 2 - 12,
    zoom,
  };
}

export function clampCamera(cam: CameraState): CameraState {
  const marginX = 240;
  const marginY = 180;
  return {
    x: Math.max(-marginX, Math.min(WORLD_WIDTH + marginX, cam.x)),
    y: Math.max(-marginY, Math.min(WORLD_HEIGHT + marginY, cam.y)),
    zoom: Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cam.zoom)),
  };
}

export function screenToWorld(
  screenX: number,
  screenY: number,
  viewW: number,
  viewH: number,
  cam: CameraState,
): { x: number; y: number } {
  return {
    x: (screenX - viewW / 2) / cam.zoom + cam.x,
    y: (screenY - viewH / 2) / cam.zoom + cam.y,
  };
}

export function zoomCameraAtPoint(
  cam: CameraState,
  newZoomRaw: number,
  screenX: number,
  screenY: number,
  viewW: number,
  viewH: number,
): CameraState {
  const newZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newZoomRaw));
  const before = screenToWorld(screenX, screenY, viewW, viewH, cam);
  const nextX = before.x - (screenX - viewW / 2) / newZoom;
  const nextY = before.y - (screenY - viewH / 2) / newZoom;
  return clampCamera({ x: nextX, y: nextY, zoom: newZoom });
}
