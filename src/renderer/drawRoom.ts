import { formatRupiah } from '../engine/economy';
import { RoomState } from '../engine/types';
import { drawPillLabel, fillStrokeRoundRect } from './drawHelpers';

const OUTLINE = '#5C4638';

export function drawRoom(
  ctx: CanvasRenderingContext2D,
  room: RoomState,
  isSelected: boolean,
  animTime: number,
  nightAlpha: number,
) {
  const { x, y, w, h } = room.bounds;
  const isBlockA = room.block === 'A';

  ctx.save();

  // Room wall & floor palette
  const wallColor = isBlockA ? '#FFF5E8' : '#F2FAF4';
  const floorColor = isBlockA ? '#F2D6B8' : '#DFECE2';
  const accentColor = isBlockA ? '#E88565' : '#65A379';

  // Outer room frame
  fillStrokeRoundRect(ctx, x, y, w, h, 10, wallColor, OUTLINE, 2.5);

  // Floor area (bottom 54%)
  const floorY = y + Math.round(h * 0.44);
  const floorH = h - Math.round(h * 0.44);
  ctx.fillStyle = floorColor;
  ctx.fillRect(x + 2, floorY, w - 4, floorH - 2);

  // Subtle wood floor planks
  ctx.strokeStyle = isBlockA ? 'rgba(165, 114, 72, 0.16)' : 'rgba(84, 130, 96, 0.14)';
  ctx.lineWidth = 1;
  for (let py = floorY + 14; py < y + h - 4; py += 14) {
    ctx.beginPath();
    ctx.moveTo(x + 3, py);
    ctx.lineTo(x + w - 3, py);
    ctx.stroke();
  }

  // Baseboard line
  ctx.strokeStyle = isBlockA ? '#D8B493' : '#B7D4BE';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 2, floorY);
  ctx.lineTo(x + w - 2, floorY);
  ctx.stroke();

  if (!room.unlocked) {
    // Cozy blueprint / locked room state
    ctx.fillStyle = 'rgba(255, 247, 237, 0.72)';
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

    // Subtle blueprint stripes
    ctx.strokeStyle = 'rgba(92, 70, 56, 0.1)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);
    ctx.setLineDash([]);

    // Room number badge
    drawPillLabel(ctx, x + 32, y + 18, `Kamar ${room.id}`, '#FDECD8', OUTLINE, 10, '#D4B395');

    // Padlock icon
    const cx = x + w / 2;
    const cy = y + h / 2 - 10;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy - 8, 9, Math.PI, 0);
    ctx.stroke();
    fillStrokeRoundRect(ctx, cx - 13, cy - 8, 26, 20, 5, '#F5B971', OUTLINE, 2);
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(cx, cy + 1, 3, 0, Math.PI * 2);
    ctx.fill();

    // Unlock price pill
    drawPillLabel(
      ctx,
      cx,
      cy + 30,
      `Buka • ${formatRupiah(room.unlockCost)}`,
      '#D96B4B',
      '#FFFDF9',
      10.5,
      OUTLINE,
    );
  } else {
    // Back window (glows warmly at night!)
    const winX = x + 78;
    const winY = y + 14;
    const winW = 48;
    const winH = 34;
    const windowSky = nightAlpha > 0.35 ? '#354269' : '#CBEAF7';
    fillStrokeRoundRect(ctx, winX, winY, winW, winH, 5, windowSky, OUTLINE, 2);
    ctx.strokeStyle = '#FFFDF9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY + 2);
    ctx.lineTo(winX + winW / 2, winY + winH - 2);
    ctx.moveTo(winX + 2, winY + winH / 2);
    ctx.lineTo(winX + winW - 2, winY + winH / 2);
    ctx.stroke();

    // Warm interior lamp glow at night
    if (nightAlpha > 0.15) {
      const grad = ctx.createRadialGradient(
        x + w / 2,
        y + h * 0.45,
        8,
        x + w / 2,
        y + h * 0.45,
        w * 0.6,
      );
      grad.addColorStop(0, `rgba(255, 226, 148, ${0.32 * nightAlpha})`);
      grad.addColorStop(1, 'rgba(255, 226, 148, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
    }

    // Draw the 5 Furniture Slots (Levels 1..5 visibly distinct!)
    drawWardrobe(ctx, x + 12, y + 20, room.furniture.wardrobe);
    drawCooling(ctx, x + 136, y + 12, room.furniture.cooling, animTime);
    drawBathroom(ctx, x + w - 58, y + 18, room.furniture.bathroom);
    drawBed(ctx, x + 14, floorY + 14, room.furniture.bed, isBlockA);
    drawDesk(ctx, x + 108, floorY + 10, room.furniture.desk);

    // Room number tag & occupancy badge
    drawPillLabel(ctx, x + 28, y + 14, room.id, accentColor, '#FFFDF9', 10, OUTLINE);
    if (!room.tenantId) {
      drawPillLabel(ctx, x + w / 2, y + h - 14, '+ Cari Penyewa', '#FFFDF9', '#C05336', 9.5, '#E88565');
    }
  }

  // Selection highlight
  if (isSelected) {
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3.5;
    fillStrokeRoundRect(ctx, x - 3, y - 3, w + 6, h + 6, 12, 'rgba(245, 158, 11, 0.08)', '#F59E0B', 3.5);
  }

  ctx.restore();
}

function drawBed(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  level: number,
  isBlockA: boolean,
) {
  const blanketColors = ['#F3B391', '#E88565', '#68B084', '#63A4DB', '#D4A048'];
  const blanket = blanketColors[Math.min(4, level - 1)];

  if (level === 1) {
    // Kasur Busa Lipat
    fillStrokeRoundRect(ctx, x, y + 18, 66, 30, 5, '#FFFDF9', OUTLINE, 1.8);
    fillStrokeRoundRect(ctx, x + 16, y + 18, 50, 30, 5, blanket, OUTLINE, 1.5);
    fillStrokeRoundRect(ctx, x + 4, y + 22, 13, 20, 4, '#FFF7ED', OUTLINE, 1.4);
  } else if (level === 2) {
    // Dipan Kayu Single
    fillStrokeRoundRect(ctx, x - 2, y + 10, 72, 40, 5, '#C48B5B', OUTLINE, 1.8);
    fillStrokeRoundRect(ctx, x + 2, y + 14, 64, 32, 4, '#FFFDF9', OUTLINE, 1.5);
    fillStrokeRoundRect(ctx, x + 20, y + 14, 46, 32, 4, blanket, OUTLINE, 1.4);
    fillStrokeRoundRect(ctx, x + 5, y + 19, 14, 22, 4, '#FFFDF9', OUTLINE, 1.3);
  } else if (level === 3) {
    // Springbed Nyaman
    fillStrokeRoundRect(ctx, x - 2, y + 6, 76, 46, 6, '#A86F44', OUTLINE, 1.8);
    fillStrokeRoundRect(ctx, x + 2, y + 10, 68, 38, 5, '#FFFDF9', OUTLINE, 1.5);
    fillStrokeRoundRect(ctx, x + 22, y + 10, 48, 38, 5, blanket, OUTLINE, 1.4);
    fillStrokeRoundRect(ctx, x + 6, y + 13, 14, 14, 4, '#FFF7ED', OUTLINE, 1.3);
    fillStrokeRoundRect(ctx, x + 6, y + 30, 14, 14, 4, '#FFF7ED', OUTLINE, 1.3);
  } else if (level === 4) {
    // Queen Bed Hotel
    fillStrokeRoundRect(ctx, x - 3, y + 2, 80, 52, 7, isBlockA ? '#8C5B3A' : '#4E7D5D', OUTLINE, 2);
    fillStrokeRoundRect(ctx, x + 3, y + 6, 70, 44, 6, '#FFFDF9', OUTLINE, 1.5);
    fillStrokeRoundRect(ctx, x + 26, y + 6, 47, 44, 6, blanket, OUTLINE, 1.4);
    // Runner
    fillStrokeRoundRect(ctx, x + 54, y + 6, 12, 44, 2, '#FFE8B3', OUTLINE, 1.2);
    fillStrokeRoundRect(ctx, x + 6, y + 10, 16, 16, 4, '#FFFDF9', OUTLINE, 1.3);
    fillStrokeRoundRect(ctx, x + 6, y + 29, 16, 16, 4, '#FFFDF9', OUTLINE, 1.3);
  } else {
    // King Bed Sultan + gold trim & canopy posts
    fillStrokeRoundRect(ctx, x - 4, y, 84, 56, 8, '#5C3D2E', OUTLINE, 2);
    fillStrokeRoundRect(ctx, x + 2, y + 4, 74, 48, 6, '#FFFDF9', OUTLINE, 1.5);
    fillStrokeRoundRect(ctx, x + 24, y + 4, 52, 48, 6, blanket, OUTLINE, 1.4);
    fillStrokeRoundRect(ctx, x + 54, y + 4, 14, 48, 2, '#FFF3C4', OUTLINE, 1.2);
    // Pillows
    fillStrokeRoundRect(ctx, x + 6, y + 8, 16, 17, 4, '#FFFDF9', OUTLINE, 1.3);
    fillStrokeRoundRect(ctx, x + 6, y + 29, 16, 17, 4, '#FFFDF9', OUTLINE, 1.3);
    // Gold canopy corner dots
    ctx.fillStyle = '#F5C451';
    for (const [px, py] of [
      [x - 2, y + 2],
      [x + 78, y + 2],
      [x - 2, y + 54],
      [x + 78, y + 54],
    ]) {
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
}

function drawCooling(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  level: number,
  animTime: number,
) {
  if (level <= 2) {
    // Spinning desk / standing fan
    const cx = x + 16;
    const cy = y + 18;
    if (level === 2) {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 10);
      ctx.lineTo(cx, cy + 24);
      ctx.stroke();
      fillStrokeRoundRect(ctx, cx - 8, cy + 22, 16, 5, 2, '#7AA9C7', OUTLINE, 1.5);
    }
    ctx.fillStyle = '#E5F4FA';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, level === 1 ? 10 : 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Animated fan blades
    const angle = animTime * (level === 1 ? 6 : 10);
    ctx.strokeStyle = level === 1 ? '#5EA3C6' : '#3B82F6';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a = angle + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 7, cy + Math.sin(a) * 7);
      ctx.stroke();
    }
  } else if (level === 3) {
    // Air Cooler Sejuk
    fillStrokeRoundRect(ctx, x + 6, y + 12, 20, 30, 4, '#E0F2FE', OUTLINE, 1.8);
    fillStrokeRoundRect(ctx, x + 9, y + 16, 14, 14, 2, '#7DD3FC', OUTLINE, 1.2);
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(x + 11, y + 34, 10, 4);
  } else {
    // Wall AC Inverter (Lv 4) or Smart IoT AC (Lv 5)
    fillStrokeRoundRect(ctx, x - 4, y + 4, 38, 16, 5, '#FFFFFF', OUTLINE, 1.8);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 1, y + 15);
    ctx.lineTo(x + 29, y + 15);
    ctx.stroke();

    // LED indicator
    ctx.fillStyle = level === 5 ? '#10B981' : '#38BDF8';
    ctx.beginPath();
    ctx.arc(x + 28, y + 10, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Subtle cool airflow waves
    const waveOffset = (animTime * 16) % 10;
    ctx.strokeStyle = level === 5 ? 'rgba(16, 185, 129, 0.45)' : 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 2; i++) {
      const wy = y + 22 + ((waveOffset + i * 5) % 10);
      ctx.beginPath();
      ctx.moveTo(x + 4, wy);
      ctx.quadraticCurveTo(x + 15, wy + 3, x + 26, wy);
      ctx.stroke();
    }
  }
}

function drawDesk(ctx: CanvasRenderingContext2D, x: number, y: number, level: number) {
  const deskW = level >= 4 ? 54 : 44;
  const deskColor = level === 1 ? '#E6C29F' : level <= 3 ? '#C89262' : '#7B5438';
  fillStrokeRoundRect(ctx, x, y + 14, deskW, 24, 4, deskColor, OUTLINE, 1.8);

  if (level >= 2) {
    // Warm study lamp
    ctx.fillStyle = '#FCD34D';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(x + 9, y + 14, 5, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
  }
  if (level === 3) {
    // Laptop
    fillStrokeRoundRect(ctx, x + 17, y + 6, 16, 11, 2, '#CBD5E1', OUTLINE, 1.4);
  } else if (level === 4) {
    // Monitor WFH
    fillStrokeRoundRect(ctx, x + 16, y + 4, 24, 14, 2, '#334155', OUTLINE, 1.5);
    ctx.fillStyle = '#7DD3FC';
    ctx.fillRect(x + 18, y + 6, 20, 10);
  } else if (level === 5) {
    // Dual Monitor Studio Setup + mini plant
    fillStrokeRoundRect(ctx, x + 10, y + 3, 18, 13, 2, '#1E293B', OUTLINE, 1.4);
    fillStrokeRoundRect(ctx, x + 30, y + 3, 18, 13, 2, '#1E293B', OUTLINE, 1.4);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(x + 12, y + 5, 14, 9);
    ctx.fillStyle = '#F472B6';
    ctx.fillRect(x + 32, y + 5, 14, 9);
  }

  // Chair
  const chairColor = level >= 4 ? '#475569' : '#E88565';
  fillStrokeRoundRect(ctx, x + deskW / 2 - 8, y + 39, 16, 11, 4, chairColor, OUTLINE, 1.5);
}

function drawWardrobe(ctx: CanvasRenderingContext2D, x: number, y: number, level: number) {
  if (level === 1) {
    // Kontainer plastik
    fillStrokeRoundRect(ctx, x, y + 20, 32, 22, 4, '#93C5FD', OUTLINE, 1.6);
    fillStrokeRoundRect(ctx, x - 1, y + 17, 34, 6, 2, '#60A5FA', OUTLINE, 1.4);
  } else if (level === 2) {
    // Rak gantung kain
    fillStrokeRoundRect(ctx, x, y + 6, 36, 38, 4, '#F5D0A9', OUTLINE, 1.6);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 6);
    ctx.lineTo(x + 18, y + 44);
    ctx.stroke();
  } else if (level === 3) {
    // Lemari kayu 2 pintu
    fillStrokeRoundRect(ctx, x, y + 2, 40, 42, 4, '#B97E4F', OUTLINE, 1.8);
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 2);
    ctx.lineTo(x + 20, y + 44);
    ctx.stroke();
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(x + 16, y + 20, 2, 6);
    ctx.fillRect(x + 22, y + 20, 2, 6);
  } else if (level === 4) {
    // Lemari sliding cermin
    fillStrokeRoundRect(ctx, x, y, 44, 44, 4, '#E7D5C3', OUTLINE, 1.8);
    fillStrokeRoundRect(ctx, x + 22, y + 3, 19, 38, 2, '#D9F1FA', OUTLINE, 1.3);
  } else {
    // Walk-in closet kaca + warm LED
    fillStrokeRoundRect(ctx, x, y, 48, 44, 5, '#5C4638', OUTLINE, 1.8);
    fillStrokeRoundRect(ctx, x + 3, y + 3, 42, 38, 3, '#FEF3C7', OUTLINE, 1.3);
    ctx.fillStyle = '#E88565';
    ctx.fillRect(x + 8, y + 10, 8, 22);
    ctx.fillStyle = '#68B084';
    ctx.fillRect(x + 19, y + 10, 8, 22);
    ctx.fillStyle = '#63A4DB';
    ctx.fillRect(x + 30, y + 10, 8, 22);
  }
}

function drawBathroom(ctx: CanvasRenderingContext2D, x: number, y: number, level: number) {
  // Tiled bathroom nook on right side
  const tileBg = level >= 4 ? '#E0F7FA' : '#E8F4F8';
  fillStrokeRoundRect(ctx, x, y, 48, 46, 5, tileBg, OUTLINE, 1.6);

  if (level === 1) {
    // Bak mandi + gayung merah!
    fillStrokeRoundRect(ctx, x + 6, y + 22, 22, 18, 3, '#93C5FD', OUTLINE, 1.4);
    fillStrokeRoundRect(ctx, x + 30, y + 28, 10, 10, 3, '#EF4444', OUTLINE, 1.2);
  } else if (level === 2) {
    // Shower keramik
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 40);
    ctx.lineTo(x + 14, y + 12);
    ctx.lineTo(x + 26, y + 12);
    ctx.stroke();
    fillStrokeRoundRect(ctx, x + 22, y + 10, 10, 5, 2, '#94A3B8', OUTLINE, 1.2);
  } else if (level === 3) {
    // Shower + wastafel
    fillStrokeRoundRect(ctx, x + 5, y + 8, 16, 16, 3, '#BAE6FD', OUTLINE, 1.2);
    fillStrokeRoundRect(ctx, x + 26, y + 22, 16, 14, 5, '#FFFFFF', OUTLINE, 1.4);
  } else if (level === 4) {
    // Water heater + glass shower
    fillStrokeRoundRect(ctx, x + 6, y + 6, 14, 16, 3, '#FFFFFF', OUTLINE, 1.3);
    ctx.fillStyle = '#F97316';
    ctx.fillRect(x + 11, y + 10, 4, 4);
    fillStrokeRoundRect(ctx, x + 24, y + 6, 18, 34, 4, 'rgba(125, 211, 252, 0.5)', '#0284C7', 1.4);
  } else {
    // Bathtub spa minimalis
    fillStrokeRoundRect(ctx, x + 5, y + 14, 38, 24, 10, '#FFFFFF', OUTLINE, 1.8);
    fillStrokeRoundRect(ctx, x + 9, y + 18, 30, 16, 7, '#BAE6FD', '#7DD3FC', 1.2);
    // Gold faucet
    ctx.fillStyle = '#F5C451';
    ctx.fillRect(x + 34, y + 12, 6, 5);
  }
}
