import { WORLD_HEIGHT, WORLD_WIDTH } from '../engine/constants';
import { getUtilityMetrics } from '../engine/economy';
import { FloatingText, GameState, SelectionTarget } from '../engine/types';
import { CameraState } from './camera';
import { drawFacility } from './drawFacility';
import { drawPillLabel, fillStrokeRoundRect } from './drawHelpers';
import { drawRoom } from './drawRoom';
import { drawTenant } from './drawTenant';
import { drawUtilities } from './drawUtilities';

const OUTLINE = '#5C4638';

/**
 * Computes night darkness factor (0 = bright day, 0.52 = cozy evening/night)
 * and sunset warmth factor (0..1) from in-game minutes (0..1440).
 */
export function getDayNightLighting(timeMinutes: number): {
  nightAlpha: number;
  sunsetAlpha: number;
  skyTop: string;
  skyBottom: string;
} {
  const hour = (timeMinutes % 1440) / 60;
  let nightAlpha = 0;
  let sunsetAlpha = 0;

  if (hour >= 19.5 || hour < 5) {
    nightAlpha = 0.48;
  } else if (hour >= 17 && hour < 19.5) {
    const t = (hour - 17) / 2.5;
    nightAlpha = t * 0.48;
    sunsetAlpha = Math.sin(t * Math.PI) * 0.25;
  } else if (hour >= 5 && hour < 7) {
    const t = (hour - 5) / 2;
    nightAlpha = (1 - t) * 0.48;
    sunsetAlpha = Math.sin(t * Math.PI) * 0.16;
  }

  let skyTop = '#D7F1FB';
  let skyBottom = '#FFF4E4';
  if (nightAlpha > 0.3) {
    skyTop = '#1E2942';
    skyBottom = '#33415C';
  } else if (sunsetAlpha > 0.08) {
    skyTop = '#F4A27E';
    skyBottom = '#FFE4C4';
  }

  return { nightAlpha, sunsetAlpha, skyTop, skyBottom };
}

export function renderWorld(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  cam: CameraState,
  state: GameState,
  selection: SelectionTarget,
  floatingTexts: FloatingText[],
  animTime: number,
) {
  const lighting = getDayNightLighting(state.timeMinutes);

  // 1. Sky backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 0, viewH);
  bgGrad.addColorStop(0, lighting.skyTop);
  bgGrad.addColorStop(1, lighting.skyBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, viewW, viewH);

  ctx.save();
  ctx.translate(viewW / 2, viewH / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);

  // 2. Cozy neighborhood ground island
  fillStrokeRoundRect(ctx, 12, 12, WORLD_WIDTH - 24, WORLD_HEIGHT - 24, 28, '#DCEFD8', '#A7CFA3', 3);

  // Subtle decorative lawn patches
  ctx.fillStyle = '#CFE7CA';
  ctx.beginPath();
  ctx.ellipse(220, 725, 110, 18, 0, 0, Math.PI * 2);
  ctx.ellipse(860, 725, 130, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. Jalan Melati (horizontal cobblestone promenade between housing & commercial row)
  fillStrokeRoundRect(ctx, 28, 378, WORLD_WIDTH - 56, 102, 16, '#EDE4D7', '#C8B8A4', 2.2);
  // Road center dashed lines
  ctx.strokeStyle = '#FFFDF9';
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 14]);
  ctx.beginPath();
  ctx.moveTo(56, 429);
  ctx.lineTo(WORLD_WIDTH - 56, 429);
  ctx.stroke();
  ctx.setLineDash([]);

  // Decorative median planters (match A* obstacles at cols 8, 16, 24)
  for (const col of [8, 16, 24]) {
    const px = col * 32 + 16;
    const py = 13 * 32 + 16;
    fillStrokeRoundRect(ctx, px - 13, py - 9, 26, 18, 6, '#D98E63', OUTLINE, 1.6);
    ctx.fillStyle = '#65A379';
    ctx.beginPath();
    ctx.arc(px - 5, py - 4, 6, 0, Math.PI * 2);
    ctx.arc(px + 5, py - 4, 6, 0, Math.PI * 2);
    ctx.arc(px, py - 8, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Street sign
  drawPillLabel(ctx, 560, 392, 'Jl. Melati Raya', '#FFFDF9', OUTLINE, 9.5, '#C8B8A4');

  // 4. Blok A (Kos Melati) & Blok B (Apartemen Anggrek) Building Shells + Roofs
  drawBuildingShell(ctx, 42, 42, 496, 330, 'Blok A • Kos Melati', '#D96B4B', '#FDECD8');
  drawBuildingShell(ctx, 590, 42, 496, 330, 'Blok B • Apartemen Anggrek', '#4E8C68', '#E3F2E7');

  // 5. Draw all 8 cutaway rooms
  for (const room of state.rooms) {
    const isSel = selection?.kind === 'room' && selection.id === room.id;
    drawRoom(ctx, room, isSel, animTime, lighting.nightAlpha);
  }

  // 6. Draw 4 Commercial Facilities
  for (const fac of state.facilities) {
    const isSel = selection?.kind === 'facility' && selection.id === fac.id;
    drawFacility(ctx, fac, isSel, animTime, lighting.nightAlpha);
  }

  // 7. Draw Utilities (Gardu Listrik & Toren Air)
  const metrics = getUtilityMetrics(state);
  const selectedUtility = selection?.kind === 'utility' ? selection.id : null;
  drawUtilities(ctx, state.utilities, metrics, selectedUtility, animTime);

  // 8. Decorative street lamps along Jalan Melati
  const lampXs = [148, 378, 678, 910];
  for (const lx of lampXs) {
    ctx.strokeStyle = '#5C4638';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 386);
    ctx.lineTo(lx, 360);
    ctx.stroke();

    ctx.fillStyle = lighting.nightAlpha > 0.2 ? '#FDE047' : '#FFF7ED';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(lx, 357, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 9. Draw Tenants sorted by Y depth so foreground characters overlap cleanly
  const sortedTenants = [...state.tenants].sort((a, b) => a.y - b.y);
  for (const tenant of sortedTenants) {
    const isSel = selection?.kind === 'tenant' && selection.id === tenant.id;
    drawTenant(ctx, tenant, isSel, animTime);
  }

  // 10. Cozy Sunset / Night Atmosphere Overlay + Warm Lamp Halos
  if (lighting.sunsetAlpha > 0.01) {
    ctx.fillStyle = `rgba(249, 145, 87, ${lighting.sunsetAlpha})`;
    ctx.fillRect(12, 12, WORLD_WIDTH - 24, WORLD_HEIGHT - 24);
  }
  if (lighting.nightAlpha > 0.02) {
    ctx.fillStyle = `rgba(22, 33, 62, ${lighting.nightAlpha})`;
    ctx.fillRect(12, 12, WORLD_WIDTH - 24, WORLD_HEIGHT - 24);

    // Warm golden street lamp pools at night
    for (const lx of lampXs) {
      const halo = ctx.createRadialGradient(lx, 366, 4, lx, 366, 68);
      halo.addColorStop(0, `rgba(254, 240, 138, ${0.55 * lighting.nightAlpha})`);
      halo.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, 366, 68, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 11. Floating feedback texts (+Rp, +❤️)
  for (const flt of floatingTexts) {
    const progress = flt.life / flt.maxLife;
    const alpha = Math.max(0, 1 - progress);
    const riseY = flt.y - progress * 34;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '800 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#FFFDF9';
    ctx.lineWidth = 3.5;
    ctx.strokeText(flt.text, flt.x, riseY);
    ctx.fillStyle = flt.color;
    ctx.fillText(flt.text, flt.x, riseY);
    ctx.restore();
  }

  ctx.restore();
}

function drawBuildingShell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  roofColor: string,
  facadeColor: string,
) {
  // Shadow
  ctx.fillStyle = 'rgba(68, 50, 39, 0.14)';
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 8, w, h, 14);
  ctx.fill();

  // Facade
  fillStrokeRoundRect(ctx, x, y, w, h, 14, facadeColor, OUTLINE, 2.8);

  // Slanted cozy roof header bar
  fillStrokeRoundRect(ctx, x - 6, y - 16, w + 12, 24, 9, roofColor, OUTLINE, 2.4);
  drawPillLabel(ctx, x + w / 2, y - 4, title, '#FFFDF9', OUTLINE, 11.5, OUTLINE);
}

export function hitTestWorld(
  worldX: number,
  worldY: number,
  state: GameState,
): SelectionTarget {
  // 1. Check tenants first (topmost interactive layer)
  for (let i = state.tenants.length - 1; i >= 0; i--) {
    const t = state.tenants[i];
    const dist = Math.hypot(worldX - t.x, worldY - (t.y - 16));
    if (dist <= 20) {
      return { kind: 'tenant', id: t.id };
    }
  }

  // 2. Rooms
  for (const room of state.rooms) {
    const b = room.bounds;
    if (worldX >= b.x && worldX <= b.x + b.w && worldY >= b.y && worldY <= b.y + b.h) {
      return { kind: 'room', id: room.id };
    }
  }

  // 3. Facilities
  for (const fac of state.facilities) {
    const b = fac.bounds;
    if (worldX >= b.x && worldX <= b.x + b.w && worldY >= b.y && worldY <= b.y + b.h) {
      return { kind: 'facility', id: fac.id };
    }
  }

  // 4. Utilities
  const eb = state.utilities.electricBounds;
  if (worldX >= eb.x && worldX <= eb.x + eb.w && worldY >= eb.y && worldY <= eb.y + eb.h) {
    return { kind: 'utility', id: 'electric' };
  }
  const wb = state.utilities.waterBounds;
  if (worldX >= wb.x && worldX <= wb.x + wb.w && worldY >= wb.y && worldY <= wb.y + wb.h) {
    return { kind: 'utility', id: 'water' };
  }

  return null;
}
