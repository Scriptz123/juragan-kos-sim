import { UtilityMetrics, UtilityState } from '../engine/types';
import {
  OUTLINE_25D,
  drawBox25D,
  drawDynamicShadow,
  drawVectorBolt,
  drawVectorPill,
} from './draw25d';
import { fillStrokeRoundRect } from './drawHelpers';

export function drawUtilities(
  ctx: CanvasRenderingContext2D,
  utilities: UtilityState,
  metrics: UtilityMetrics,
  selectedKind: 'electric' | 'water' | null,
  animTime: number,
  sunVec: { dx: number; dy: number; alpha: number },
) {
  drawElectricStation25D(
    ctx,
    utilities.electricBounds,
    utilities.electricLevel,
    metrics,
    selectedKind === 'electric',
    animTime,
    sunVec,
  );
  drawWaterTower25D(
    ctx,
    utilities.waterBounds,
    utilities.waterLevel,
    metrics,
    selectedKind === 'water',
    animTime,
    sunVec,
  );
}

function drawElectricStation25D(
  ctx: CanvasRenderingContext2D,
  bounds: { x: number; y: number; w: number; h: number },
  level: number,
  metrics: UtilityMetrics,
  isSelected: boolean,
  animTime: number,
  sunVec: { dx: number; dy: number; alpha: number },
) {
  const { x, y, w, h } = bounds;
  const overload = metrics.electricOverload;
  const pulse = overload ? 0.5 + 0.5 * Math.sin(animTime * 9) : 0;

  ctx.save();
  drawDynamicShadow(ctx, x, y, w, h, sunVec.dx * 0.7, sunVec.dy * 0.7, sunVec.alpha);

  // 2.5D Utility concrete pad
  drawBox25D(
    ctx,
    x,
    y,
    w,
    h,
    9,
    7,
    overload ? '#FECACA' : '#FEF3C7',
    overload ? `rgba(254, 226, 226, ${0.9 + 0.1 * pulse})` : '#FEF9E7',
    overload ? '#F87171' : '#E5D3B3',
    overload ? '#DC2626' : OUTLINE_25D,
    overload ? 2.6 : 2.1,
  );

  // 3D Transformer box + ceramic insulators on top
  drawBox25D(ctx, x + 10, y + 22, 34, 42, 7, 5, '#E2E8F0', '#CBD5E1', '#94A3B8');
  ctx.fillStyle = '#64748B';
  ctx.fillRect(x + 16, y + 14, 5, 7);
  ctx.fillRect(x + 28, y + 14, 5, 7);
  drawVectorBolt(ctx, x + 27, y + 43, 18, overload ? '#EF4444' : '#F59E0B', OUTLINE_25D);

  // Usage bar
  const ratio = Math.min(1, metrics.electricUsed / Math.max(1, metrics.electricCapacity));
  fillStrokeRoundRect(ctx, x + 56, y + 36, 60, 10, 4, '#E2E8F0', OUTLINE_25D, 1.2);
  ctx.fillStyle = overload ? '#EF4444' : ratio > 0.8 ? '#F59E0B' : '#22C55E';
  ctx.fillRect(x + 57, y + 37, 58 * ratio, 8);

  ctx.fillStyle = OUTLINE_25D;
  ctx.font = '800 10px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Gardu Lv.${level}`, x + 56, y + 28);
  ctx.font = '700 9.5px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = overload ? '#B91C1C' : '#64748B';
  ctx.fillText(`${metrics.electricUsed}/${metrics.electricCapacity}W`, x + 56, y + 60);

  if (overload) {
    drawVectorPill(ctx, x + w / 2, y - 2, 'bolt', 'OVERLOAD!', '#DC2626', '#FFFDF9', 9.5);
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
      3.2,
    );
  }
  ctx.restore();
}

function drawWaterTower25D(
  ctx: CanvasRenderingContext2D,
  bounds: { x: number; y: number; w: number; h: number },
  level: number,
  metrics: UtilityMetrics,
  isSelected: boolean,
  animTime: number,
  sunVec: { dx: number; dy: number; alpha: number },
) {
  const { x, y, w, h } = bounds;
  const overload = metrics.waterOverload;
  const pulse = overload ? 0.5 + 0.5 * Math.sin(animTime * 9) : 0;

  ctx.save();
  drawDynamicShadow(ctx, x, y, w, h, sunVec.dx * 0.7, sunVec.dy * 0.7, sunVec.alpha);

  drawBox25D(
    ctx,
    x,
    y,
    w,
    h,
    9,
    7,
    overload ? '#FECACA' : '#DBEAFE',
    overload ? `rgba(254, 226, 226, ${0.9 + 0.1 * pulse})` : '#EFF8FF',
    overload ? '#F87171' : '#BFDBFE',
    overload ? '#DC2626' : OUTLINE_25D,
    overload ? 2.6 : 2.1,
  );

  // 3D Steel tower legs + cross brace
  ctx.strokeStyle = OUTLINE_25D;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 54);
  ctx.lineTo(x + 13, y + 72);
  ctx.moveTo(x + 40, y + 54);
  ctx.lineTo(x + 45, y + 72);
  ctx.moveTo(x + 16, y + 63);
  ctx.lineTo(x + 42, y + 63);
  ctx.stroke();

  // 3D Shaded Cylindrical Toren Tank
  const tankGrad = ctx.createLinearGradient(x + 13, 0, x + 45, 0);
  if (level >= 4) {
    tankGrad.addColorStop(0, '#7DD3FC');
    tankGrad.addColorStop(0.55, '#38BDF8');
    tankGrad.addColorStop(1, '#0284C7');
  } else {
    tankGrad.addColorStop(0, '#FDBA74');
    tankGrad.addColorStop(0.55, '#FB923C');
    tankGrad.addColorStop(1, '#EA580C');
  }
  fillStrokeRoundRect(ctx, x + 13, y + 18, 32, 38, 9, '#FB923C', OUTLINE_25D, 1.8);
  ctx.fillStyle = tankGrad;
  ctx.beginPath();
  ctx.roundRect(x + 14, y + 19, 30, 36, 8);
  ctx.fill();

  // 3D Top cap ellipse
  ctx.fillStyle = level >= 4 ? '#BAE6FD' : '#FED7AA';
  ctx.strokeStyle = OUTLINE_25D;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(x + 29, y + 20, 14, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  fillStrokeRoundRect(ctx, x + 22, y + 12, 14, 6, 3, '#475569', OUTLINE_25D, 1.3);

  // Usage bar
  const ratio = Math.min(1, metrics.waterUsed / Math.max(1, metrics.waterCapacity));
  fillStrokeRoundRect(ctx, x + 54, y + 36, 62, 10, 4, '#E2E8F0', OUTLINE_25D, 1.2);
  ctx.fillStyle = overload ? '#EF4444' : ratio > 0.8 ? '#F59E0B' : '#0EA5E9';
  ctx.fillRect(x + 55, y + 37, 60 * ratio, 8);

  ctx.fillStyle = OUTLINE_25D;
  ctx.font = '800 10px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Toren Lv.${level}`, x + 54, y + 28);
  ctx.font = '700 9.5px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = overload ? '#B91C1C' : '#64748B';
  ctx.fillText(`${metrics.waterUsed}/${metrics.waterCapacity}L`, x + 54, y + 60);

  if (overload) {
    drawVectorPill(ctx, x + w / 2, y - 2, 'drop', 'AIR KURANG!', '#DC2626', '#FFFDF9', 9.5);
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
      3.2,
    );
  }
  ctx.restore();
}
