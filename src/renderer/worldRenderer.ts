import { WORLD_HEIGHT, WORLD_WIDTH } from '../engine/constants';
import { getUtilityMetrics } from '../engine/economy';
import { FloatingText, GameState, SelectionTarget } from '../engine/types';
import { CameraState } from './camera';
import {
  OUTLINE_25D,
  drawBox25D,
  drawDynamicShadow,
  drawVectorCoin,
  drawVectorHeart,
  drawVectorPill,
  getSunShadowVector,
} from './draw25d';
import { drawFacility } from './drawFacility';
import { fillStrokeRoundRect } from './drawHelpers';
import { drawRoom } from './drawRoom';
import { drawTenant } from './drawTenant';
import { drawUtilities } from './drawUtilities';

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

  let skyTop = '#CDECF9';
  let skyBottom = '#FFF4E4';
  if (nightAlpha > 0.3) {
    skyTop = '#1B253D';
    skyBottom = '#2F3E59';
  } else if (sunsetAlpha > 0.08) {
    skyTop = '#F29D79';
    skyBottom = '#FFE3C2';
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
  const sunVec = getSunShadowVector(state.timeMinutes);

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

  // 2. 2.5D Diorama Island Base (thick earthy soil rim underneath grass plateau!)
  fillStrokeRoundRect(ctx, 12, 26, WORLD_WIDTH - 24, WORLD_HEIGHT - 18, 28, '#9C7B5C', OUTLINE_25D, 3);
  fillStrokeRoundRect(ctx, 12, 12, WORLD_WIDTH - 24, WORLD_HEIGHT - 24, 28, '#D6ECD1', '#8FB88A', 3);

  // Subtle decorative lawn mounds
  ctx.fillStyle = '#C7E3C0';
  ctx.beginPath();
  ctx.ellipse(220, 720, 115, 18, 0, 0, Math.PI * 2);
  ctx.ellipse(860, 720, 130, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. 2.5D Jl. Melati Raya with raised 3D curbs (trotoar berkerb)
  drawBox25D(ctx, 28, 378, WORLD_WIDTH - 56, 102, 6, 4, '#F5EFE6', '#E8DFD1', '#C9BBA7', '#B5A38D', 2);
  // North & south raised sidewalk strips
  fillStrokeRoundRect(ctx, 30, 380, WORLD_WIDTH - 60, 16, 4, '#F5EFE6', '#C9BBA7', 1.2);
  fillStrokeRoundRect(ctx, 30, 462, WORLD_WIDTH - 60, 16, 4, '#F5EFE6', '#C9BBA7', 1.2);

  // Road center dashed lines
  ctx.strokeStyle = '#FFFDF9';
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 14]);
  ctx.beginPath();
  ctx.moveTo(56, 429);
  ctx.lineTo(WORLD_WIDTH - 56, 429);
  ctx.stroke();
  ctx.setLineDash([]);

  // 2.5D Median Planters (match A* obstacles at cols 8, 16, 24)
  for (const col of [8, 16, 24]) {
    const px = col * 32 + 16;
    const py = 13 * 32 + 16;
    drawBox25D(ctx, px - 13, py - 7, 26, 15, 5, 4, '#E8A57B', '#D28354', '#A85F36');
    ctx.fillStyle = '#5C986E';
    ctx.beginPath();
    ctx.arc(px - 5, py - 7, 6.5, 0, Math.PI * 2);
    ctx.arc(px + 5, py - 7, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#78B88C';
    ctx.beginPath();
    ctx.arc(px, py - 11, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  drawVectorPill(ctx, 562, 392, 'none', 'Jl. Melati Raya', '#FFFDF9', OUTLINE_25D, 9.5, '#C8B8A4');

  // 4. 2.5D Blok A (Kos Melati) & Blok B (Apartemen Anggrek) Buildings with 3D Roofs & Exterior Stairs
  drawBuilding25D(
    ctx,
    42,
    42,
    496,
    330,
    'Blok A - Kos Melati',
    '#D96B4B',
    '#FDECD8',
    '#DEC4AA',
    'terracotta',
    sunVec,
  );
  drawBuilding25D(
    ctx,
    590,
    42,
    496,
    330,
    'Blok B - Apartemen Anggrek',
    '#4E8C68',
    '#E3F2E7',
    '#BBD4C2',
    'modern',
    sunVec,
  );

  // 3D Exterior Staircases connecting Floor 1 and Floor 2 between blocks
  drawExteriorStairs25D(ctx, 544, 178, 38, 186);

  // 5. Draw all 8 cutaway rooms
  for (const room of state.rooms) {
    const isSel = selection?.kind === 'room' && selection.id === room.id;
    drawRoom(ctx, room, isSel, animTime, lighting.nightAlpha);
  }

  // 6. Draw 4 Commercial Facilities
  for (const fac of state.facilities) {
    const isSel = selection?.kind === 'facility' && selection.id === fac.id;
    drawFacility(ctx, fac, isSel, animTime, lighting.nightAlpha, sunVec);
  }

  // 7. Draw Utilities (Gardu Listrik & Toren Air)
  const metrics = getUtilityMetrics(state);
  const selectedUtility = selection?.kind === 'utility' ? selection.id : null;
  drawUtilities(ctx, state.utilities, metrics, selectedUtility, animTime, sunVec);

  // 8. Environmental 2.5D Props: Layered Trees & Anak Kos Parked Motorbikes!
  drawTree25D(ctx, 26, 366);
  drawTree25D(ctx, 1118, 366);
  drawTree25D(ctx, 28, 694);
  drawTree25D(ctx, 1116, 704);

  // Parked motorbikes along the southern yard (scales with tenant count, min 2)
  const bikeCount = Math.max(2, Math.min(5, state.tenants.length + 1));
  const bikeColors = ['#E88565', '#60A5FA', '#F472B6', '#34D399', '#FBBF24'];
  for (let i = 0; i < bikeCount; i++) {
    drawMotorbike25D(ctx, 140 + i * 74, 712, bikeColors[i % bikeColors.length]);
  }

  // 9. 2.5D Street Lamps along Jalan Melati
  const lampXs = [148, 378, 678, 910];
  for (const lx of lampXs) {
    // Lamp base pedestal
    drawBox25D(ctx, lx - 4, 380, 8, 6, 3, 2, '#94A3B8', '#64748B', '#475569');
    ctx.strokeStyle = OUTLINE_25D;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 380);
    ctx.lineTo(lx, 355);
    ctx.stroke();

    ctx.fillStyle = lighting.nightAlpha > 0.2 ? '#FDE047' : '#FFF7ED';
    ctx.strokeStyle = OUTLINE_25D;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(lx, 352, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 10. Draw Tenants sorted by Y depth
  const sortedTenants = [...state.tenants].sort((a, b) => a.y - b.y);
  for (const tenant of sortedTenants) {
    const isSel = selection?.kind === 'tenant' && selection.id === tenant.id;
    drawTenant(ctx, tenant, isSel, animTime);
  }

  // 11. Cozy Sunset / Night Atmosphere Overlay + Warm Lamp Halos
  if (lighting.sunsetAlpha > 0.01) {
    ctx.fillStyle = `rgba(249, 145, 87, ${lighting.sunsetAlpha})`;
    ctx.fillRect(12, 12, WORLD_WIDTH - 24, WORLD_HEIGHT - 24);
  }
  if (lighting.nightAlpha > 0.02) {
    ctx.fillStyle = `rgba(20, 30, 56, ${lighting.nightAlpha})`;
    ctx.fillRect(12, 12, WORLD_WIDTH - 24, WORLD_HEIGHT - 24);

    for (const lx of lampXs) {
      const halo = ctx.createRadialGradient(lx, 362, 4, lx, 362, 74);
      halo.addColorStop(0, `rgba(254, 240, 138, ${0.58 * lighting.nightAlpha})`);
      halo.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, 362, 74, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 12. Floating feedback texts with Custom Vector Icons (coin / heart, zero emoji)
  for (const flt of floatingTexts) {
    const progress = flt.life / flt.maxLife;
    const alpha = Math.max(0, 1 - progress);
    const riseY = flt.y - progress * 36;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '800 13px "Plus Jakarta Sans", system-ui, sans-serif';
    const textW = ctx.measureText(flt.text).width;
    const hasIcon = Boolean(flt.icon);
    const offset = hasIcon ? 9 : 0;

    if (flt.icon === 'coin') {
      drawVectorCoin(ctx, flt.x - textW / 2 - 4, riseY - 4, 13);
    } else if (flt.icon === 'heart') {
      drawVectorHeart(ctx, flt.x - textW / 2 - 4, riseY - 4, 13, '#F43F5E', OUTLINE_25D);
    }

    ctx.textAlign = 'center';
    ctx.strokeStyle = '#FFFDF9';
    ctx.lineWidth = 3.5;
    ctx.strokeText(flt.text, flt.x + offset, riseY);
    ctx.fillStyle = flt.color;
    ctx.fillText(flt.text, flt.x + offset, riseY);
    ctx.restore();
  }

  ctx.restore();
}

function drawBuilding25D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  roofColor: string,
  facadeColor: string,
  sideColor: string,
  roofStyle: 'terracotta' | 'modern',
  sunVec: { dx: number; dy: number; alpha: number },
) {
  const depthX = 16;
  const depthY = 12;

  // Dynamic sun shadow
  drawDynamicShadow(ctx, x, y, w, h, sunVec.dx * 1.15, sunVec.dy * 1.1, sunVec.alpha);

  // Main extruded 2.5D building body
  drawBox25D(ctx, x, y, w, h, depthX, depthY, roofColor, facadeColor, sideColor, OUTLINE_25D, 2.6);

  // 3D Roof Cap
  if (roofStyle === 'terracotta') {
    // Sloped Indonesian terracotta tile roof with ridge & tile ribs
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 6);
    ctx.lineTo(x + 12, y - 22);
    ctx.lineTo(x + w + 18, y - 22);
    ctx.lineTo(x + w + 10, y + 6);
    ctx.closePath();
    ctx.fillStyle = roofColor;
    ctx.fill();
    ctx.strokeStyle = OUTLINE_25D;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Corrugated tile lines
    ctx.strokeStyle = 'rgba(74, 54, 41, 0.24)';
    ctx.lineWidth = 1.5;
    for (let tx = x + 16; tx < x + w; tx += 26) {
      ctx.beginPath();
      ctx.moveTo(tx + 8, y - 20);
      ctx.lineTo(tx, y + 4);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    // Modern 2.5D rooftop parapet + rooftop garden strip
    drawBox25D(ctx, x - 6, y - 16, w + 12, 20, 14, 10, '#74B28B', roofColor, '#36694C', OUTLINE_25D, 2.4);
  }

  drawVectorPill(ctx, x + w / 2, y - 6, 'none', title, '#FFFDF9', OUTLINE_25D, 11.5);
}

function drawExteriorStairs25D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.save();
  // Landing platform at Floor 2
  drawBox25D(ctx, x, y, w, 12, 6, 4, '#E8D9C5', '#D2BE9F', '#B39B7A');
  // 8 stepped 2.5D risers down to Floor 1
  const steps = 8;
  const stepH = (h - 16) / steps;
  for (let i = 0; i < steps; i++) {
    const sy = y + 16 + i * stepH;
    drawBox25D(ctx, x + 2, sy, w - 4, stepH * 0.65, 5, 3, '#EFE4D4', '#D9C5AC', '#B8A084', OUTLINE_25D, 1.1);
  }
  // Metal handrail
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x + 4, y - 10);
  ctx.lineTo(x + 4, y + h);
  ctx.moveTo(x + w - 4, y - 10);
  ctx.lineTo(x + w - 4, y + h);
  ctx.stroke();
  ctx.restore();
}

function drawTree25D(ctx: CanvasRenderingContext2D, cx: number, baseY: number) {
  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(46, 33, 25, 0.16)';
  ctx.beginPath();
  ctx.ellipse(cx + 5, baseY + 3, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trunk
  drawBox25D(ctx, cx - 5, baseY - 24, 10, 24, 3, 2, '#A6724E', '#8C5B3A', '#6B4328');

  // 3 layered 2.5D foliage puffs
  const puffs = [
    { dx: -9, dy: -32, r: 15, col: '#4E8C68' },
    { dx: 9, dy: -31, r: 14, col: '#5C986E' },
    { dx: 0, dy: -42, r: 17, col: '#78B88C' },
  ];
  for (const p of puffs) {
    ctx.fillStyle = p.col;
    ctx.strokeStyle = OUTLINE_25D;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx + p.dx, baseY + p.dy, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawMotorbike25D(ctx: CanvasRenderingContext2D, x: number, y: number, bodyColor: string) {
  ctx.save();
  // Shadow
  ctx.fillStyle = 'rgba(46, 33, 25, 0.18)';
  ctx.beginPath();
  ctx.ellipse(x + 18, y + 15, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wheels
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = OUTLINE_25D;
  ctx.lineWidth = 1.4;
  for (const wx of [x + 6, x + 30]) {
    ctx.beginPath();
    ctx.arc(wx, y + 11, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Scooter body 2.5D
  drawBox25D(ctx, x + 5, y - 1, 24, 10, 5, 4, bodyColor, bodyColor, OUTLINE_25D, OUTLINE_25D, 1.4);
  // Seat
  drawBox25D(ctx, x + 7, y - 4, 13, 4, 4, 3, '#475569', '#334155', '#1E293B', OUTLINE_25D, 1.2);
  // Handlebar + headlight
  ctx.strokeStyle = OUTLINE_25D;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 27, y);
  ctx.lineTo(x + 30, y - 10);
  ctx.stroke();
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(x + 32, y - 8, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function hitTestWorld(
  worldX: number,
  worldY: number,
  state: GameState,
): SelectionTarget {
  for (let i = state.tenants.length - 1; i >= 0; i--) {
    const t = state.tenants[i];
    const dist = Math.hypot(worldX - t.x, worldY - (t.y - 16));
    if (dist <= 20) {
      return { kind: 'tenant', id: t.id };
    }
  }

  for (const room of state.rooms) {
    const b = room.bounds;
    if (worldX >= b.x && worldX <= b.x + b.w && worldY >= b.y && worldY <= b.y + b.h) {
      return { kind: 'room', id: room.id };
    }
  }

  for (const fac of state.facilities) {
    const b = fac.bounds;
    if (worldX >= b.x && worldX <= b.x + b.w && worldY >= b.y && worldY <= b.y + b.h) {
      return { kind: 'facility', id: fac.id };
    }
  }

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
