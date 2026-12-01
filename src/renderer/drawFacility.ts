import { formatRupiah } from '../engine/economy';
import { FacilityState } from '../engine/types';
import {
  OUTLINE_25D,
  drawBox25D,
  drawDynamicShadow,
  drawVectorPill,
  drawVectorStar,
} from './draw25d';
import { fillStrokeRoundRect } from './drawHelpers';

const FACILITY_THEMES: Record<
  FacilityState['id'],
  {
    awningA: string;
    awningB: string;
    roofTop: string;
    sideWall: string;
    wall: string;
    floor: string;
    badge: string;
  }
> = {
  warkop: {
    awningA: '#D96B4B',
    awningB: '#FFF7ED',
    roofTop: '#E9967A',
    sideWall: '#D9BEA3',
    wall: '#FFF5E4',
    floor: '#EBD3B5',
    badge: '#C05336',
  },
  laundry: {
    awningA: '#3B9AD9',
    awningB: '#EFF8FF',
    roofTop: '#7CC2EC',
    sideWall: '#BDD8EB',
    wall: '#F0F9FF',
    floor: '#D6ECFA',
    badge: '#0284C7',
  },
  minimarket: {
    awningA: '#E58E26',
    awningB: '#38A169',
    roofTop: '#F0B35E',
    sideWall: '#D4CFC2',
    wall: '#FFFDF5',
    floor: '#F2EFE6',
    badge: '#2F855A',
  },
  gym: {
    awningA: '#4E8C68',
    awningB: '#E2F3E8',
    roofTop: '#78B591',
    sideWall: '#B8CEBF',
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
  sunVec: { dx: number; dy: number; alpha: number },
) {
  const { x, y, w, h } = fac.bounds;
  const theme = FACILITY_THEMES[fac.id];
  const depthX = 12;
  const depthY = 10;

  ctx.save();

  // Dynamic sun ground shadow
  drawDynamicShadow(ctx, x, y, w, h, sunVec.dx, sunVec.dy, sunVec.alpha);

  // 2.5D Extruded building shell (roof top + right side wall + front cutaway)
  drawBox25D(
    ctx,
    x,
    y,
    w,
    h,
    depthX,
    depthY,
    theme.roofTop,
    theme.wall,
    theme.sideWall,
    OUTLINE_25D,
    2.4,
  );

  // Interior recessed perspective floor
  const floorY = y + 58;
  ctx.fillStyle = theme.floor;
  ctx.fillRect(x + 3, floorY, w - 6, h - 66);
  // Thick 2.5D front floor lip
  ctx.fillStyle = theme.sideWall;
  ctx.fillRect(x + 2, y + h - 8, w - 4, 6);

  // Sloped 2.5D Striped Awning with overhang shadow
  ctx.fillStyle = 'rgba(46, 33, 25, 0.16)';
  ctx.fillRect(x + 2, y + 29, w - 4, 6);

  const stripeCount = 6;
  const stripeW = (w - 4) / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? theme.awningA : theme.awningB;
    ctx.beginPath();
    ctx.moveTo(x + 2 + i * stripeW, y + 4);
    ctx.lineTo(x + 2 + (i + 1) * stripeW, y + 4);
    ctx.lineTo(x - 1 + (i + 1) * stripeW, y + 28);
    ctx.lineTo(x - 1 + i * stripeW, y + 28);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = OUTLINE_25D;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 4, w - 2, 24);

  if (!fac.unlocked) {
    ctx.fillStyle = 'rgba(255, 247, 237, 0.78)';
    ctx.fillRect(x + 3, y + 30, w - 6, h - 33);

    drawVectorPill(ctx, x + w / 2, y + 60, 'none', fac.shortName, '#FDECD8', OUTLINE_25D, 11, '#D4B395');
    drawVectorPill(
      ctx,
      x + w / 2,
      y + 104,
      'coin',
      `Bangun ${formatRupiah(fac.unlockCost)}`,
      theme.badge,
      '#FFFDF9',
      10.5,
    );
    ctx.fillStyle = '#7A6355';
    ctx.font = '700 10px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Ketuk untuk buka usaha', x + w / 2, y + 140);
  } else {
    if (nightAlpha > 0.15) {
      const grad = ctx.createRadialGradient(
        x + w / 2,
        y + h / 2,
        10,
        x + w / 2,
        y + h / 2,
        w * 0.65,
      );
      grad.addColorStop(0, `rgba(255, 225, 140, ${0.34 * nightAlpha})`);
      grad.addColorStop(1, 'rgba(255, 225, 140, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x + 3, y + 28, w - 6, h - 31);
    }

    drawFacilityInterior25D(ctx, fac, animTime);

    if (fac.hasManager) {
      drawManagerSprite25D(ctx, x + w / 2, y + 58, theme.badge);
    }

    // Active serving progress bars
    fac.serving.forEach((s, idx) => {
      const spot = fac.serviceSpots[idx % fac.serviceSpots.length];
      const pct = Math.max(0, Math.min(1, 1 - s.remainingSec / s.totalSec));
      const bw = 36;
      const bh = 6;
      fillStrokeRoundRect(ctx, spot.x - bw / 2, spot.y - 36, bw, bh, 3, '#FFF7ED', OUTLINE_25D, 1.2);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(spot.x - bw / 2 + 1, spot.y - 35, (bw - 2) * pct, bh - 2);
    });

    drawVectorPill(ctx, x + w / 2, y + 16, 'none', fac.shortName, theme.badge, '#FFFDF9', 10.5);

    if (fac.queue.length > 0) {
      drawVectorPill(
        ctx,
        x + w - 34,
        y + 42,
        'none',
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
      10,
      'rgba(245, 158, 11, 0.08)',
      '#F59E0B',
      3.5,
    );
  }

  ctx.restore();
}

function drawFacilityInterior25D(
  ctx: CanvasRenderingContext2D,
  fac: FacilityState,
  animTime: number,
) {
  const { x, y, w } = fac.bounds;

  if (fac.id === 'warkop') {
    // 2.5D Coffee counter + espresso machine
    drawBox25D(ctx, x + 22, y + 68, w - 48, 20, 8, 6, '#D9A06C', '#B87B4B', '#8F5B33');
    drawBox25D(ctx, x + 36, y + 55, 22, 13, 5, 4, '#64748B', '#475569', '#334155');
    // Warm steam puff
    const steamY = y + 48 - ((animTime * 10) % 8);
    ctx.strokeStyle = 'rgba(217, 107, 75, 0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + 47, steamY + 6);
    ctx.lineTo(x + 47, steamY);
    ctx.stroke();

    // 2.5D Cafe tables
    for (const tx of [x + 48, x + 102, x + 156]) {
      drawBox25D(ctx, tx - 13, y + 118, 26, 14, 6, 5, '#EBC094', '#D29864', '#AB7242');
    }
  } else if (fac.id === 'laundry') {
    // 3 2.5D Washing machines
    for (let i = 0; i < 3; i++) {
      const mx = x + 24 + i * 54;
      const my = y + 54;
      drawBox25D(ctx, mx, my, 38, 38, 7, 5, '#FFFFFF', '#F1F5F9', '#CBD5E1');
      ctx.fillStyle = '#BAE6FD';
      ctx.strokeStyle = OUTLINE_25D;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(mx + 19, my + 22, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const a = animTime * (fac.serving.length > 0 ? 5.5 : 1.2) + i;
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath();
      ctx.arc(mx + 19 + Math.cos(a) * 5, my + 22 + Math.sin(a) * 5, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    drawBox25D(ctx, x + 44, y + 122, 118, 14, 7, 5, '#BFDBFE', '#93C5FD', '#60A5FA');
  } else if (fac.id === 'minimarket') {
    // 2.5D Checkout counter + tiered snack racks
    drawBox25D(ctx, x + 18, y + 64, 72, 20, 7, 5, '#68D391', '#38A169', '#276749');
    for (let i = 0; i < 2; i++) {
      const rx = x + 110 + i * 44;
      drawBox25D(ctx, rx, y + 54, 32, 46, 6, 5, '#FEF9C3', '#FEF08A', '#EAB308');
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(rx + 4, y + 61, 10, 7);
      ctx.fillStyle = '#3B82F6';
      ctx.fillRect(rx + 17, y + 61, 10, 7);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(rx + 4, y + 74, 23, 7);
      ctx.fillStyle = '#F97316';
      ctx.fillRect(rx + 4, y + 87, 23, 7);
    }
  } else if (fac.id === 'gym') {
    // 2 2.5D Treadmills + yoga mats
    for (let i = 0; i < 2; i++) {
      const tx = x + 24 + i * 62;
      drawBox25D(ctx, tx, y + 64, 42, 22, 7, 5, '#64748B', '#475569', '#334155');
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(tx + 4, y + 67, 34, 14);
      drawBox25D(ctx, tx + 32, y + 50, 8, 16, 4, 3, '#CBD5E1', '#94A3B8', '#64748B');
    }
    drawBox25D(ctx, x + 150, y + 64, 36, 18, 5, 4, '#F9A8D4', '#F472B6', '#DB2777');
    drawBox25D(ctx, x + 150, y + 96, 36, 18, 5, 4, '#93C5FD', '#60A5FA', '#2563EB');
  }
}

function drawManagerSprite25D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  badgeColor: string,
) {
  ctx.fillStyle = badgeColor;
  ctx.strokeStyle = OUTLINE_25D;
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

  ctx.fillStyle = '#2E2119';
  ctx.beginPath();
  ctx.arc(x, y - 6, 8, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = OUTLINE_25D;
  ctx.fillRect(x - 3.5, y - 4, 2, 2);
  ctx.fillRect(x + 1.5, y - 4, 2, 2);

  drawVectorStar(ctx, x + 12, y - 10, 11, '#FACC15');
}
