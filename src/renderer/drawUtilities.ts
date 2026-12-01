import { UtilityMetrics, UtilityState } from '../engine/types';
import { drawPillLabel, fillStrokeRoundRect } from './drawHelpers';

const OUTLINE = '#5C4638';

export function drawUtilities(
  ctx: CanvasRenderingContext2D,
  utilities: UtilityState,
  metrics: UtilityMetrics,
  selectedKind: 'electric' | 'water' | null,
  animTime: number,
) {
  drawElectricStation(
    ctx,
    utilities.electricBounds,
    utilities.electricLevel,
    metrics,
    selectedKind === 'electric',
    animTime,
  );
  drawWaterTower(
    ctx,
    utilities.waterBounds,
    utilities.waterLevel,
    metrics,
    selectedKind === 'water',
    animTime,
  );
}

function drawElectricStation(
  ctx: CanvasRenderingContext2D,
  bounds: { x: number; y: number; w: number; h: number },
  level: number,
  metrics: UtilityMetrics,
  isSelected: boolean,
  animTime: number,
) {
  const { x, y, w, h } = bounds;
  const overload = metrics.electricOverload;
  const pulse = overload ? 0.5 + 0.5 * Math.sin(animTime * 9) : 0;

  ctx.save();
  fillStrokeRoundRect(
    ctx,
    x,
    y,
    w,
    h,
    10,
    overload ? `rgba(254, 226, 226, ${0.85 + 0.15 * pulse})` : '#FEF9E7',
    overload ? '#DC2626' : OUTLINE,
    overload ? 2.8 : 2.2,
  );

  // Transformer box
  fillStrokeRoundRect(ctx, x + 12, y + 20, 38, 44, 6, '#CBD5E1', OUTLINE, 1.8);
  // Lightning bolt
  ctx.fillStyle = overload ? '#EF4444' : '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(x + 33, y + 28);
  ctx.lineTo(x + 23, y + 43);
  ctx.lineTo(x + 31, y + 43);
  ctx.lineTo(x + 27, y + 56);
  ctx.lineTo(x + 39, y + 40);
  ctx.lineTo(x + 31, y + 40);
  ctx.closePath();
  ctx.fill();

  // Usage bar
  const ratio = Math.min(1, metrics.electricUsed / Math.max(1, metrics.electricCapacity));
  fillStrokeRoundRect(ctx, x + 58, y + 36, 58, 10, 4, '#E2E8F0', OUTLINE, 1.2);
  ctx.fillStyle = overload ? '#EF4444' : ratio > 0.8 ? '#F59E0B' : '#22C55E';
  ctx.fillRect(x + 59, y + 37, 56 * ratio, 8);

  // Labels
  ctx.fillStyle = OUTLINE;
  ctx.font = '800 10px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Gardu Lv.${level}`, x + 58, y + 29);
  ctx.font = '600 9.5px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = overload ? '#B91C1C' : '#64748B';
  ctx.fillText(`${metrics.electricUsed}/${metrics.electricCapacity}W`, x + 58, y + 60);

  if (overload) {
    drawPillLabel(ctx, x + w / 2, y + 2, '⚡ OVERLOAD!', '#DC2626', '#FFFDF9', 9.5, OUTLINE);
  }

  if (isSelected) {
    fillStrokeRoundRect(
      ctx,
      x - 3,
      y - 3,
      w + 6,
      h + 6,
      12,
      'rgba(245, 158, 11, 0.08)',
      '#F59E0B',
      3.2,
    );
  }
  ctx.restore();
}

function drawWaterTower(
  ctx: CanvasRenderingContext2D,
  bounds: { x: number; y: number; w: number; h: number },
  level: number,
  metrics: UtilityMetrics,
  isSelected: boolean,
  animTime: number,
) {
  const { x, y, w, h } = bounds;
  const overload = metrics.waterOverload;
  const pulse = overload ? 0.5 + 0.5 * Math.sin(animTime * 9) : 0;

  ctx.save();
  fillStrokeRoundRect(
    ctx,
    x,
    y,
    w,
    h,
    10,
    overload ? `rgba(254, 226, 226, ${0.85 + 0.15 * pulse})` : '#EFF8FF',
    overload ? '#DC2626' : OUTLINE,
    overload ? 2.8 : 2.2,
  );

  // Toren Air (classic Indonesian orange/blue penguin water tank!)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 54);
  ctx.lineTo(x + 15, y + 70);
  ctx.moveTo(x + 42, y + 54);
  ctx.lineTo(x + 47, y + 70);
  ctx.stroke();

  fillStrokeRoundRect(ctx, x + 15, y + 18, 32, 38, 10, level >= 4 ? '#38BDF8' : '#FB923C', OUTLINE, 1.8);
  // Lid
  fillStrokeRoundRect(ctx, x + 23, y + 13, 16, 6, 3, '#475569', OUTLINE, 1.4);

  // Usage bar
  const ratio = Math.min(1, metrics.waterUsed / Math.max(1, metrics.waterCapacity));
  fillStrokeRoundRect(ctx, x + 56, y + 36, 60, 10, 4, '#E2E8F0', OUTLINE, 1.2);
  ctx.fillStyle = overload ? '#EF4444' : ratio > 0.8 ? '#F59E0B' : '#0EA5E9';
  ctx.fillRect(x + 57, y + 37, 58 * ratio, 8);

  ctx.fillStyle = OUTLINE;
  ctx.font = '800 10px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Toren Lv.${level}`, x + 56, y + 29);
  ctx.font = '600 9.5px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = overload ? '#B91C1C' : '#64748B';
  ctx.fillText(`${metrics.waterUsed}/${metrics.waterCapacity}L`, x + 56, y + 60);

  if (overload) {
    drawPillLabel(ctx, x + w / 2, y + 2, '💧 AIR KURANG!', '#DC2626', '#FFFDF9', 9.5, OUTLINE);
  }

  if (isSelected) {
    fillStrokeRoundRect(
      ctx,
      x - 3,
      y - 3,
      w + 6,
      h + 6,
      12,
      'rgba(245, 158, 11, 0.08)',
      '#F59E0B',
      3.2,
    );
  }
  ctx.restore();
}
