import { formatRupiah } from '../engine/economy';
import { FacilityState } from '../engine/types';
import { drawPillLabel, fillStrokeRoundRect } from './drawHelpers';

const OUTLINE = '#5C4638';

const FACILITY_THEMES: Record<
  FacilityState['id'],
  { awningA: string; awningB: string; wall: string; floor: string; badge: string }
> = {
  warkop: {
    awningA: '#D96B4B',
    awningB: '#FFF7ED',
    wall: '#FFF5E4',
    floor: '#EBD3B5',
    badge: '#C05336',
  },
  laundry: {
    awningA: '#3B9AD9',
    awningB: '#EFF8FF',
    wall: '#F0F9FF',
    floor: '#D6ECFA',
    badge: '#0284C7',
  },
  minimarket: {
    awningA: '#E58E26',
    awningB: '#38A169',
    wall: '#FFFDF5',
    floor: '#F2EFE6',
    badge: '#2F855A',
  },
  gym: {
    awningA: '#4E8C68',
    awningB: '#E2F3E8',
    wall: '#F4F9F5',
    floor: '#DCE7DF',
    badge: '#2F6F4E',
  },
};

export function drawFacility(
  ctx: CanvasRenderingContext2D,
  fac: FacilityState,
  isSelected: boolean,
  animTime: number,
  nightAlpha: number,
) {
  const { x, y, w, h } = fac.bounds;
  const theme = FACILITY_THEMES[fac.id];

  ctx.save();

  // Drop shadow
  ctx.fillStyle = 'rgba(68, 50, 39, 0.12)';
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 6, w, h, 12);
  ctx.fill();

  // Main building body
  fillStrokeRoundRect(ctx, x, y, w, h, 12, theme.wall, OUTLINE, 2.5);

  // Interior floor (bottom 62%)
  const floorY = y + 58;
  ctx.fillStyle = theme.floor;
  ctx.fillRect(x + 3, floorY, w - 6, h - 61);

  // Striped awning along top
  const stripeCount = 6;
  const stripeW = (w - 8) / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? theme.awningA : theme.awningB;
    ctx.fillRect(x + 4 + i * stripeW, y + 4, stripeW, 22);
  }
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 4, y + 4, w - 8, 22);

  if (!fac.unlocked) {
    ctx.fillStyle = 'rgba(255, 247, 237, 0.78)';
    ctx.fillRect(x + 3, y + 28, w - 6, h - 31);

    drawPillLabel(ctx, x + w / 2, y + 58, fac.shortName, '#FDECD8', OUTLINE, 11.5, '#D4B395');
    drawPillLabel(
      ctx,
      x + w / 2,
      y + 104,
      `Bangun • ${formatRupiah(fac.unlockCost)}`,
      theme.badge,
      '#FFFDF9',
      11,
      OUTLINE,
    );
    ctx.fillStyle = '#7A6355';
    ctx.font = '600 10px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Ketuk untuk buka usaha!', x + w / 2, y + 138);
  } else {
    // Night interior warm glow
    if (nightAlpha > 0.15) {
      const grad = ctx.createRadialGradient(
        x + w / 2,
        y + h / 2,
        10,
        x + w / 2,
        y + h / 2,
        w * 0.65,
      );
      grad.addColorStop(0, `rgba(255, 225, 140, ${0.32 * nightAlpha})`);
      grad.addColorStop(1, 'rgba(255, 225, 140, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x + 3, y + 26, w - 6, h - 29);
    }

    // Specific cutaway equipment by facility type
    drawFacilityInterior(ctx, fac, animTime);

    // Manager chibi behind counter if hired
    if (fac.hasManager) {
      drawManagerSprite(ctx, x + w / 2, y + 60, theme.badge);
    }

    // Active serving progress bars
    fac.serving.forEach((s, idx) => {
      const spot = fac.serviceSpots[idx % fac.serviceSpots.length];
      const pct = Math.max(0, Math.min(1, 1 - s.remainingSec / s.totalSec));
      const bw = 34;
      const bh = 6;
      fillStrokeRoundRect(ctx, spot.x - bw / 2, spot.y - 34, bw, bh, 3, '#FFF7ED', OUTLINE, 1.2);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(spot.x - bw / 2 + 1, spot.y - 33, (bw - 2) * pct, bh - 2);
    });

    // Title pill on awning
    drawPillLabel(ctx, x + w / 2, y + 16, fac.shortName, theme.badge, '#FFFDF9', 10.5, OUTLINE);

    // Queue badge if anyone waiting
    if (fac.queue.length > 0) {
      drawPillLabel(
        ctx,
        x + w - 30,
        y + 42,
        `Antre: ${fac.queue.length}`,
        '#FEF3C7',
        '#B45309',
        9.5,
        '#F59E0B',
      );
    }
  }

  if (isSelected) {
    fillStrokeRoundRect(
      ctx,
      x - 3,
      y - 3,
      w + 6,
      h + 6,
      14,
      'rgba(245, 158, 11, 0.08)',
      '#F59E0B',
      3.5,
    );
  }

  ctx.restore();
}

function drawFacilityInterior(
  ctx: CanvasRenderingContext2D,
  fac: FacilityState,
  animTime: number,
) {
  const { x, y, w } = fac.bounds;

  if (fac.id === 'warkop') {
    // Coffee counter + espresso machine + cozy wooden tables
    fillStrokeRoundRect(ctx, x + 22, y + 66, w - 44, 22, 5, '#B87B4B', OUTLINE, 1.8);
    fillStrokeRoundRect(ctx, x + 36, y + 54, 24, 14, 3, '#475569', OUTLINE, 1.4);
    // Warm steam puff
    const steamY = y + 48 - ((animTime * 10) % 8);
    ctx.strokeStyle = 'rgba(217, 107, 75, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 48, steamY + 5);
    ctx.lineTo(x + 48, steamY);
    ctx.stroke();

    // Cafe tables
    for (const tx of [x + 52, x + 106, x + 160]) {
      fillStrokeRoundRect(ctx, tx - 14, y + 118, 28, 18, 5, '#D8A373', OUTLINE, 1.5);
    }
  } else if (fac.id === 'laundry') {
    // 3 Washing machines with spinning drums!
    for (let i = 0; i < 3; i++) {
      const mx = x + 28 + i * 54;
      const my = y + 52;
      fillStrokeRoundRect(ctx, mx, my, 42, 42, 5, '#FFFFFF', OUTLINE, 1.8);
      ctx.fillStyle = '#BAE6FD';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(mx + 21, my + 24, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Spinning bubble inside drum
      const a = animTime * (fac.serving.length > 0 ? 5 : 1.2) + i;
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath();
      ctx.arc(mx + 21 + Math.cos(a) * 5, my + 24 + Math.sin(a) * 5, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Folding bench
    fillStrokeRoundRect(ctx, x + 46, y + 122, 120, 18, 4, '#93C5FD', OUTLINE, 1.5);
  } else if (fac.id === 'minimarket') {
    // Checkout counter + colorful snack shelves
    fillStrokeRoundRect(ctx, x + 20, y + 60, 74, 22, 4, '#38A169', OUTLINE, 1.8);
    // Snack racks
    for (let i = 0; i < 2; i++) {
      const rx = x + 114 + i * 44;
      fillStrokeRoundRect(ctx, rx, y + 54, 34, 48, 4, '#FEF3C7', OUTLINE, 1.6);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(rx + 5, y + 62, 10, 8);
      ctx.fillStyle = '#3B82F6';
      ctx.fillRect(rx + 18, y + 62, 10, 8);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(rx + 5, y + 76, 23, 8);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(rx + 5, y + 90, 23, 7);
    }
  } else if (fac.id === 'gym') {
    // 2 Treadmills + yoga mats
    for (let i = 0; i < 2; i++) {
      const tx = x + 28 + i * 62;
      fillStrokeRoundRect(ctx, tx, y + 58, 44, 28, 4, '#475569', OUTLINE, 1.6);
      fillStrokeRoundRect(ctx, tx + 4, y + 62, 36, 16, 2, '#1E293B', OUTLINE, 1);
      fillStrokeRoundRect(ctx, tx + 34, y + 52, 8, 12, 2, '#94A3B8', OUTLINE, 1.2);
    }
    // Yoga mats
    fillStrokeRoundRect(ctx, x + 154, y + 60, 38, 22, 4, '#F472B6', OUTLINE, 1.4);
    fillStrokeRoundRect(ctx, x + 154, y + 92, 38, 22, 4, '#60A5FA', OUTLINE, 1.4);
  }
}

function drawManagerSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  badgeColor: string,
) {
  // Cute manager chibi head + apron behind counter
  ctx.fillStyle = badgeColor;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x - 8, y + 2, 16, 12, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F4C9A8';
  ctx.beginPath();
  ctx.arc(x, y - 4, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair cap
  ctx.fillStyle = '#2E2119';
  ctx.beginPath();
  ctx.arc(x, y - 6, 8, Math.PI, 0);
  ctx.fill();

  // Eyes
  ctx.fillStyle = OUTLINE;
  ctx.fillRect(x - 3.5, y - 4, 2, 2);
  ctx.fillRect(x + 1.5, y - 4, 2, 2);

  // Star badge
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(x + 11, y - 9, 4, 0, Math.PI * 2);
  ctx.fill();
}
