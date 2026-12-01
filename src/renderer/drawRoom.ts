import { formatRupiah } from '../engine/economy';
import { RoomState } from '../engine/types';
import {
  OUTLINE_25D,
  drawBox25D,
  drawVectorLock,
  drawVectorPill,
} from './draw25d';
import { fillStrokeRoundRect } from './drawHelpers';

export function drawRoom(
  ctx: CanvasRenderingContext2D,
  room: RoomState,
  isSelected: boolean,
  animTime: number,
  nightAlpha: number,
) {
  const { x, y, w, h } = room.bounds;
  const isBlockA = room.block === 'A';
  const sideWallW = 14;
  const floorY = y + Math.round(h * 0.43);

  ctx.save();

  // Room palette
  const backWallColor = isBlockA ? '#FFF5E8' : '#F2FAF4';
  const sideWallColor = isBlockA ? '#ECD8C0' : '#D5E9DA';
  const floorTopColor = isBlockA ? '#EBCAA7' : '#D4E6D8';
  const floorSlabFront = isBlockA ? '#C69972' : '#95BA9E';
  const accentColor = isBlockA ? '#D96B4B' : '#4E8C68';

  // Outer room frame + 2.5D recessed interior
  fillStrokeRoundRect(ctx, x, y, w, h, 8, backWallColor, OUTLINE_25D, 2.2);

  // Left angled perspective inner wall (gives unmistakable 2.5D cutaway depth!)
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 2);
  ctx.lineTo(x + sideWallW, y + 10);
  ctx.lineTo(x + sideWallW, floorY + 6);
  ctx.lineTo(x + 2, y + h - 8);
  ctx.closePath();
  ctx.fillStyle = sideWallColor;
  ctx.fill();
  ctx.strokeStyle = 'rgba(74, 54, 41, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Perspective trapezoid floor surface
  ctx.beginPath();
  ctx.moveTo(x + sideWallW, floorY);
  ctx.lineTo(x + w - 2, floorY);
  ctx.lineTo(x + w - 2, y + h - 8);
  ctx.lineTo(x + 2, y + h - 8);
  ctx.closePath();
  ctx.fillStyle = floorTopColor;
  ctx.fill();

  // Floor plank perspective lines
  ctx.strokeStyle = isBlockA ? 'rgba(150, 96, 56, 0.17)' : 'rgba(68, 114, 82, 0.16)';
  ctx.lineWidth = 1;
  for (let py = floorY + 13; py < y + h - 10; py += 13) {
    const t = (py - floorY) / Math.max(1, y + h - 8 - floorY);
    const leftX = x + sideWallW * (1 - t) + 2;
    ctx.beginPath();
    ctx.moveTo(leftX, py);
    ctx.lineTo(x + w - 3, py);
    ctx.stroke();
  }

  // Thick 2.5D cutaway floor slab rim along bottom of room
  ctx.fillStyle = floorSlabFront;
  ctx.fillRect(x + 2, y + h - 8, w - 4, 6);
  ctx.strokeStyle = OUTLINE_25D;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + h - 8);
  ctx.lineTo(x + w - 2, y + h - 8);
  ctx.stroke();

  // Subtle ambient occlusion gradient along wall-floor crease
  const aoGrad = ctx.createLinearGradient(0, floorY - 4, 0, floorY + 10);
  aoGrad.addColorStop(0, 'rgba(46, 33, 25, 0.12)');
  aoGrad.addColorStop(1, 'rgba(46, 33, 25, 0)');
  ctx.fillStyle = aoGrad;
  ctx.fillRect(x + sideWallW, floorY, w - sideWallW - 2, 10);

  // Baseboard molding
  ctx.strokeStyle = isBlockA ? '#D2A984' : '#A9CCB2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + sideWallW, floorY);
  ctx.lineTo(x + w - 2, floorY);
  ctx.stroke();

  if (!room.unlocked) {
    ctx.fillStyle = 'rgba(255, 247, 237, 0.72)';
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

    ctx.strokeStyle = 'rgba(74, 54, 41, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(x + 12, y + 10, w - 24, h - 20);
    ctx.setLineDash([]);

    drawVectorPill(ctx, x + 42, y + 18, 'none', `Kamar ${room.id}`, '#FDECD8', OUTLINE_25D, 9.5, '#C9A581');
    drawVectorLock(ctx, x + w / 2, y + h / 2 - 12, 24);
    drawVectorPill(
      ctx,
      x + w / 2,
      y + h / 2 + 28,
      'coin',
      `Buka ${formatRupiah(room.unlockCost)}`,
      '#D96B4B',
      '#FFFDF9',
      10,
    );
  } else {
    // 2.5D Recessed Back Window with sill
    const winX = x + 78;
    const winY = y + 12;
    const winW = 48;
    const winH = 34;
    const windowSky = nightAlpha > 0.35 ? '#263455' : '#BEE6F7';
    // Window recess shadow
    fillStrokeRoundRect(ctx, winX - 2, winY - 2, winW + 4, winH + 4, 5, '#D9C2A8', OUTLINE_25D, 1.8);
    fillStrokeRoundRect(ctx, winX, winY, winW, winH, 4, windowSky, OUTLINE_25D, 1.5);
    // Window mullion bars
    ctx.strokeStyle = '#FFFDF9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY + 1);
    ctx.lineTo(winX + winW / 2, winY + winH - 1);
    ctx.moveTo(winX + 1, winY + winH / 2);
    ctx.lineTo(winX + winW - 1, winY + winH / 2);
    ctx.stroke();
    // 3D window sill
    drawBox25D(ctx, winX - 4, winY + winH, winW + 8, 5, 3, 2, '#FFFDF9', '#E6D4C0', '#C9B29A', OUTLINE_25D, 1.2);

    // Warm interior lamp glow at night
    if (nightAlpha > 0.15) {
      const grad = ctx.createRadialGradient(
        x + w / 2,
        y + h * 0.45,
        8,
        x + w / 2,
        y + h * 0.45,
        w * 0.62,
      );
      grad.addColorStop(0, `rgba(255, 224, 138, ${0.36 * nightAlpha})`);
      grad.addColorStop(1, 'rgba(255, 224, 138, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
    }

    // Draw the 5 2.5D Furniture Slots (Levels 1..5)
    drawWardrobe25D(ctx, x + 16, y + 18, room.furniture.wardrobe);
    drawCooling25D(ctx, x + 136, y + 11, room.furniture.cooling, animTime);
    drawBathroom25D(ctx, x + w - 58, y + 16, room.furniture.bathroom);
    drawBed25D(ctx, x + 14, floorY + 12, room.furniture.bed, isBlockA);
    drawDesk25D(ctx, x + 108, floorY + 8, room.furniture.desk);

    // Room number badge
    drawVectorPill(ctx, x + 28, y + 14, 'none', room.id, accentColor, '#FFFDF9', 9.5);
    if (!room.tenantId) {
      drawVectorPill(ctx, x + w / 2, y + h - 18, 'none', '+ Cari Penyewa', '#FFFDF9', '#C05336', 9.5, '#E88565');
    }
  }

  // Selection highlight frame
  if (isSelected) {
    fillStrokeRoundRect(
      ctx,
      x - 3,
      y - 3,
      w + 6,
      h + 6,
      10,
      'rgba(245, 158, 11, 0.08)',
      '#F59E0B',
      3.5,
    );
  }

  ctx.restore();
}

function drawBed25D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  level: number,
  isBlockA: boolean,
) {
  const topBlankets = ['#F7C4A5', '#F0987A', '#7FC49B', '#7EB7E8', '#E5B95C'];
  const frontBlankets = ['#E8A47C', '#D96B4B', '#589C73', '#4E8CC4', '#C49435'];
  const sideBlankets = ['#C98660', '#B54E33', '#3F7A57', '#386E9E', '#9E7322'];
  const idx = Math.min(4, level - 1);

  // Ground contact shadow
  ctx.fillStyle = 'rgba(46, 33, 25, 0.16)';
  ctx.fillRect(x + 2, y + 48, 76, 6);

  if (level === 1) {
    // Kasur Busa Lipat (low 2.5D mat)
    drawBox25D(ctx, x, y + 32, 64, 14, 10, 8, '#FFFDF9', '#F0E4D4', '#D6C4B0');
    drawBox25D(ctx, x + 18, y + 31, 46, 14, 10, 8, topBlankets[idx], frontBlankets[idx], sideBlankets[idx]);
    drawBox25D(ctx, x + 4, y + 29, 13, 6, 6, 5, '#FFFDF9', '#FDECD8', '#E6D0B8');
  } else if (level === 2) {
    // Dipan Kayu Single
    drawBox25D(ctx, x - 2, y + 28, 70, 18, 10, 8, '#D9A172', '#B57B4C', '#8F5B33');
    drawBox25D(ctx, x + 2, y + 24, 62, 12, 9, 7, '#FFFDF9', '#EFE4D6', '#D4C5B4');
    drawBox25D(ctx, x + 20, y + 23, 44, 13, 9, 7, topBlankets[idx], frontBlankets[idx], sideBlankets[idx]);
    drawBox25D(ctx, x + 6, y + 21, 13, 6, 6, 4, '#FFFDF9', '#F6EAE0', '#DFCEBE');
  } else if (level === 3) {
    // Springbed Nyaman + headboard 3D
    drawBox25D(ctx, x - 3, y + 12, 8, 34, 6, 5, '#C48B5B', '#9E683D', '#7C4F2B');
    drawBox25D(ctx, x + 2, y + 26, 70, 20, 11, 9, '#FFFDF9', '#EAE0D2', '#CFC3B4');
    drawBox25D(ctx, x + 22, y + 25, 50, 20, 11, 9, topBlankets[idx], frontBlankets[idx], sideBlankets[idx]);
    drawBox25D(ctx, x + 7, y + 21, 13, 6, 6, 4, '#FFFDF9', '#F6EAE0', '#DFCEBE');
  } else if (level === 4) {
    // Queen Bed Hotel
    const headCol = isBlockA ? '#8C5B3A' : '#4E7D5D';
    drawBox25D(ctx, x - 4, y + 8, 9, 38, 7, 5, '#A6724E', headCol, '#443227');
    drawBox25D(ctx, x + 2, y + 24, 74, 22, 12, 10, '#FFFDF9', '#ECE3D8', '#D1C6B8');
    drawBox25D(ctx, x + 24, y + 23, 52, 22, 12, 10, topBlankets[idx], frontBlankets[idx], sideBlankets[idx]);
    // Hotel bed runner
    drawBox25D(ctx, x + 58, y + 22, 12, 23, 12, 10, '#FEF3C7', '#FDE68A', '#D9B959');
    drawBox25D(ctx, x + 8, y + 19, 14, 6, 7, 5, '#FFFDF9', '#F6EAE0', '#DFCEBE');
  } else {
    // King Bed Sultan + 3D canopy posts
    drawBox25D(ctx, x - 4, y + 6, 9, 40, 7, 5, '#7A543E', '#5C3D2E', '#3D271C');
    drawBox25D(ctx, x + 2, y + 22, 76, 24, 13, 10, '#FFFDF9', '#ECE3D8', '#D1C6B8');
    drawBox25D(ctx, x + 24, y + 21, 54, 24, 13, 10, topBlankets[idx], frontBlankets[idx], sideBlankets[idx]);
    drawBox25D(ctx, x + 60, y + 20, 12, 25, 13, 10, '#FFF7CC', '#FDE047', '#CA8A04');
    drawBox25D(ctx, x + 8, y + 17, 15, 6, 7, 5, '#FFFDF9', '#F6EAE0', '#DFCEBE');
    // Gold canopy finials
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = OUTLINE_25D;
    ctx.lineWidth = 1.2;
    for (const [px, py] of [
      [x - 1, y + 4],
      [x + 76, y + 18],
    ]) {
      ctx.beginPath();
      ctx.arc(px, py, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function drawCooling25D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  level: number,
  animTime: number,
) {
  if (level <= 2) {
    const cx = x + 16;
    const cy = y + 18;
    if (level === 2) {
      ctx.strokeStyle = OUTLINE_25D;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 10);
      ctx.lineTo(cx, cy + 25);
      ctx.stroke();
      drawBox25D(ctx, cx - 9, cy + 23, 18, 5, 4, 3, '#93C5FD', '#60A5FA', '#3B82F6');
    }
    ctx.fillStyle = '#E0F2FE';
    ctx.strokeStyle = OUTLINE_25D;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, level === 1 ? 10 : 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const angle = animTime * (level === 1 ? 6 : 11);
    ctx.strokeStyle = level === 1 ? '#0284C7' : '#2563EB';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a = angle + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 7.5, cy + Math.sin(a) * 7.5);
      ctx.stroke();
    }
  } else if (level === 3) {
    // 2.5D Air Cooler Sejuk
    drawBox25D(ctx, x + 6, y + 14, 18, 28, 6, 5, '#F0F9FF', '#BAE6FD', '#7DD3FC');
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(x + 9, y + 18, 12, 12);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(x + 10, y + 34, 10, 4);
  } else {
    // 2.5D Wall AC Inverter / Smart IoT AC
    drawBox25D(ctx, x - 4, y + 6, 36, 14, 6, 5, '#FFFFFF', '#F1F5F9', '#CBD5E1');
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y + 16);
    ctx.lineTo(x + 28, y + 16);
    ctx.stroke();

    ctx.fillStyle = level === 5 ? '#10B981' : '#38BDF8';
    ctx.beginPath();
    ctx.arc(x + 26, y + 11, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Cool airflow waves
    const waveOffset = (animTime * 16) % 10;
    ctx.strokeStyle = level === 5 ? 'rgba(16, 185, 129, 0.5)' : 'rgba(56, 189, 248, 0.5)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 2; i++) {
      const wy = y + 23 + ((waveOffset + i * 5) % 10);
      ctx.beginPath();
      ctx.moveTo(x + 2, wy);
      ctx.quadraticCurveTo(x + 14, wy + 3, x + 26, wy);
      ctx.stroke();
    }
  }
}

function drawDesk25D(ctx: CanvasRenderingContext2D, x: number, y: number, level: number) {
  const deskW = level >= 4 ? 52 : 42;
  const topCol = level === 1 ? '#F2D2B1' : level <= 3 ? '#D9A270' : '#966949';
  const frontCol = level === 1 ? '#D8AE84' : level <= 3 ? '#B87E4E' : '#734C32';
  const sideCol = level === 1 ? '#B88D64' : level <= 3 ? '#946036' : '#573722';

  // Desk shadow
  ctx.fillStyle = 'rgba(46, 33, 25, 0.14)';
  ctx.fillRect(x + 2, y + 38, deskW + 6, 5);

  // Desk 3D tabletop + legs
  ctx.fillStyle = sideCol;
  ctx.fillRect(x + 3, y + 26, 4, 14);
  ctx.fillRect(x + deskW - 7, y + 26, 4, 14);
  drawBox25D(ctx, x, y + 20, deskW, 8, 9, 7, topCol, frontCol, sideCol);

  if (level >= 2) {
    // 2.5D study lamp
    ctx.strokeStyle = OUTLINE_25D;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 9, y + 18);
    ctx.lineTo(x + 9, y + 11);
    ctx.stroke();
    ctx.fillStyle = '#FCD34D';
    ctx.beginPath();
    ctx.arc(x + 9, y + 11, 5, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
  }
  if (level === 3) {
    drawBox25D(ctx, x + 17, y + 8, 16, 10, 3, 2, '#E2E8F0', '#94A3B8', '#64748B');
  } else if (level === 4) {
    drawBox25D(ctx, x + 16, y + 5, 24, 13, 3, 2, '#475569', '#1E293B', '#0F172A');
    ctx.fillStyle = '#7DD3FC';
    ctx.fillRect(x + 18, y + 7, 20, 9);
  } else if (level === 5) {
    drawBox25D(ctx, x + 10, y + 4, 18, 12, 3, 2, '#475569', '#1E293B', '#0F172A');
    drawBox25D(ctx, x + 31, y + 4, 18, 12, 3, 2, '#475569', '#1E293B', '#0F172A');
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(x + 12, y + 6, 14, 8);
    ctx.fillStyle = '#F472B6';
    ctx.fillRect(x + 33, y + 6, 14, 8);
  }

  // 2.5D Chair
  const chairFront = level >= 4 ? '#475569' : '#D96B4B';
  const chairTop = level >= 4 ? '#64748B' : '#E88565';
  const chairSide = level >= 4 ? '#334155' : '#B54E33';
  drawBox25D(ctx, x + deskW / 2 - 8, y + 36, 16, 10, 5, 4, chairTop, chairFront, chairSide);
}

function drawWardrobe25D(ctx: CanvasRenderingContext2D, x: number, y: number, level: number) {
  if (level === 1) {
    drawBox25D(ctx, x, y + 22, 30, 20, 7, 5, '#BFDBFE', '#93C5FD', '#60A5FA');
    drawBox25D(ctx, x - 1, y + 18, 32, 5, 7, 5, '#93C5FD', '#60A5FA', '#3B82F6');
  } else if (level === 2) {
    drawBox25D(ctx, x, y + 8, 34, 34, 7, 5, '#FCE1C2', '#F0C495', '#D4A16E');
    ctx.strokeStyle = OUTLINE_25D;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + 17, y + 8);
    ctx.lineTo(x + 17, y + 42);
    ctx.stroke();
  } else if (level === 3) {
    drawBox25D(ctx, x, y + 4, 38, 38, 8, 6, '#CFA073', '#B57B4C', '#8C5932');
    ctx.strokeStyle = OUTLINE_25D;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x + 19, y + 4);
    ctx.lineTo(x + 19, y + 42);
    ctx.stroke();
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(x + 15, y + 20, 2, 6);
    ctx.fillRect(x + 21, y + 20, 2, 6);
  } else if (level === 4) {
    drawBox25D(ctx, x, y + 2, 42, 40, 8, 6, '#F5E8DC', '#DFCBB8', '#C2AA93');
    fillStrokeRoundRect(ctx, x + 21, y + 5, 18, 34, 2, '#D9F1FA', OUTLINE_25D, 1.2);
  } else {
    drawBox25D(ctx, x, y + 2, 44, 40, 9, 6, '#7A5B47', '#5C4638', '#3D2C22');
    fillStrokeRoundRect(ctx, x + 3, y + 5, 38, 34, 2, '#FEF3C7', OUTLINE_25D, 1.2);
    ctx.fillStyle = '#E88565';
    ctx.fillRect(x + 7, y + 11, 7, 22);
    ctx.fillStyle = '#68B084';
    ctx.fillRect(x + 17, y + 11, 7, 22);
    ctx.fillStyle = '#63A4DB';
    ctx.fillRect(x + 27, y + 11, 7, 22);
  }
}

function drawBathroom25D(ctx: CanvasRenderingContext2D, x: number, y: number, level: number) {
  const tileBg = level >= 4 ? '#E0F7FA' : '#E8F4F8';
  drawBox25D(ctx, x, y + 4, 46, 42, 6, 4, '#F0FAFC', tileBg, '#C8E1EB');

  if (level === 1) {
    // 3D Bak mandi + gayung merah
    drawBox25D(ctx, x + 5, y + 24, 20, 16, 5, 4, '#BAE6FD', '#60A5FA', '#3B82F6');
    drawBox25D(ctx, x + 29, y + 30, 10, 9, 3, 2, '#FCA5A5', '#EF4444', '#B91C1C');
  } else if (level === 2) {
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 40);
    ctx.lineTo(x + 14, y + 14);
    ctx.lineTo(x + 26, y + 14);
    ctx.stroke();
    drawBox25D(ctx, x + 22, y + 12, 10, 4, 3, 2, '#CBD5E1', '#94A3B8', '#64748B');
  } else if (level === 3) {
    drawBox25D(ctx, x + 5, y + 10, 15, 14, 4, 3, '#E0F2FE', '#BAE6FD', '#7DD3FC');
    drawBox25D(ctx, x + 25, y + 24, 15, 14, 4, 3, '#FFFFFF', '#E2E8F0', '#CBD5E1');
  } else if (level === 4) {
    drawBox25D(ctx, x + 5, y + 9, 13, 15, 4, 3, '#FFFFFF', '#E2E8F0', '#CBD5E1');
    ctx.fillStyle = '#F97316';
    ctx.fillRect(x + 10, y + 14, 4, 4);
    drawBox25D(ctx, x + 23, y + 9, 16, 31, 4, 3, 'rgba(186,230,253,0.7)', 'rgba(125,211,252,0.55)', 'rgba(56,189,248,0.5)', '#0284C7', 1.3);
  } else {
    drawBox25D(ctx, x + 5, y + 18, 34, 20, 6, 4, '#FFFFFF', '#E2E8F0', '#CBD5E1');
    fillStrokeRoundRect(ctx, x + 8, y + 21, 28, 12, 5, '#BAE6FD', '#38BDF8', 1.2);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x + 32, y + 14, 6, 5);
  }
}
