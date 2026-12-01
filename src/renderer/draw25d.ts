import { fillStrokeRoundRect } from './drawHelpers';

export const OUTLINE_25D = '#4A3629';

export type VectorIconType = 'heart' | 'bolt' | 'drop' | 'coin' | 'star' | 'lock' | 'none';

/**
 * Draws an oblique 2.5D box/prism with front, extruded top, and extruded right-side faces.
 * Gives furniture, buildings, counters, and machinery authentic 3D thickness.
 */
export function drawBox25D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  depthX: number,
  depthY: number,
  topColor: string,
  frontColor: string,
  sideColor: string,
  stroke = OUTLINE_25D,
  lineWidth = 1.5,
) {
  ctx.save();
  ctx.lineJoin = 'round';

  // Top face (angled back-right by +depthX, -depthY)
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + depthX, y - depthY);
  ctx.lineTo(x + w + depthX, y - depthY);
  ctx.lineTo(x + w, y);
  ctx.closePath();
  ctx.fillStyle = topColor;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  // Right side face
  ctx.beginPath();
  ctx.moveTo(x + w, y);
  ctx.lineTo(x + w + depthX, y - depthY);
  ctx.lineTo(x + w + depthX, y + h - depthY);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fillStyle = sideColor;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  // Front face
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.fillStyle = frontColor;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws a directional ground shadow projected from sun angle (shifts left in morning, right in afternoon).
 */
export function drawDynamicShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sunOffsetX: number,
  sunOffsetY: number,
  alpha = 0.16,
) {
  ctx.save();
  ctx.fillStyle = `rgba(46, 33, 25, ${alpha})`;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w + sunOffsetX, y + h + sunOffsetY);
  ctx.lineTo(x + sunOffsetX, y + h + sunOffsetY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Computes sun shadow vector from in-game time (0..1440 minutes).
 */
export function getSunShadowVector(timeMinutes: number): { dx: number; dy: number; alpha: number } {
  const hour = (timeMinutes % 1440) / 60;
  if (hour < 6 || hour > 19.5) {
    return { dx: 8, dy: 8, alpha: 0.12 };
  }
  // Morning (6..12) casts shadow left (-dx); afternoon (12..19) casts shadow right (+dx)
  const norm = (hour - 12.5) / 6.5; // -1..+1
  return {
    dx: norm * 16,
    dy: 8 + Math.abs(norm) * 5,
    alpha: 0.18 - Math.abs(norm) * 0.04,
  };
}

/* ---------- CUSTOM VECTOR CANVAS ICONS (ZERO EMOJI) ---------- */

export function drawVectorHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill = '#F43F5E',
  stroke = OUTLINE_25D,
) {
  const s = size * 0.5;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, s * 0.85);
  ctx.bezierCurveTo(-s * 1.15, s * 0.15, -s * 1.15, -s * 0.85, -s * 0.45, -s * 0.85);
  ctx.bezierCurveTo(-s * 0.15, -s * 0.85, 0, -s * 0.55, 0, -s * 0.35);
  ctx.bezierCurveTo(0, -s * 0.55, s * 0.15, -s * 0.85, s * 0.45, -s * 0.85);
  ctx.bezierCurveTo(s * 1.15, -s * 0.85, s * 1.15, s * 0.15, 0, s * 0.85);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawVectorBolt(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill = '#F59E0B',
  stroke = OUTLINE_25D,
) {
  const s = size * 0.5;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(s * 0.15, -s);
  ctx.lineTo(-s * 0.65, s * 0.1);
  ctx.lineTo(-s * 0.05, s * 0.1);
  ctx.lineTo(-s * 0.25, s);
  ctx.lineTo(s * 0.65, -s * 0.15);
  ctx.lineTo(s * 0.05, -s * 0.15);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawVectorDrop(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill = '#38BDF8',
  stroke = OUTLINE_25D,
) {
  const s = size * 0.5;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.bezierCurveTo(s * 0.8, -s * 0.1, s * 0.85, s * 0.85, 0, s * 0.95);
  ctx.bezierCurveTo(-s * 0.85, s * 0.85, -s * 0.8, -s * 0.1, 0, -s);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawVectorCoin(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
) {
  const r = size * 0.5;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = '#FACC15';
  ctx.fill();
  ctx.strokeStyle = OUTLINE_25D;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
  ctx.strokeStyle = '#CA8A04';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

export function drawVectorStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill = '#FACC15',
) {
  const outer = size * 0.5;
  const inner = outer * 0.45;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = OUTLINE_25D;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

export function drawVectorLock(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
) {
  const s = size * 0.5;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = OUTLINE_25D;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -s * 0.35, s * 0.52, Math.PI, 0);
  ctx.stroke();

  drawBox25D(
    ctx,
    -s * 0.78,
    -s * 0.32,
    s * 1.56,
    s * 1.2,
    3,
    2.5,
    '#FCD34D',
    '#F59E0B',
    '#D97706',
    OUTLINE_25D,
    1.6,
  );
  ctx.fillStyle = OUTLINE_25D;
  ctx.beginPath();
  ctx.arc(0, s * 0.25, s * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws a crisp tactile 2.5D pill badge with an optional vector icon on the left (zero emoji!).
 */
export function drawVectorPill(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  icon: VectorIconType,
  text: string,
  bgColor: string,
  textColor: string,
  fontSize = 10.5,
  strokeColor = OUTLINE_25D,
) {
  ctx.save();
  ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  const textW = ctx.measureText(text).width;
  const hasIcon = icon !== 'none';
  const iconSpace = hasIcon ? fontSize + 5 : 0;
  const padX = 8;
  const h = fontSize + 8;
  const w = textW + iconSpace + padX * 2;
  const left = cx - w / 2;
  const top = cy - h / 2;

  // Tactile bottom shadow lip
  fillStrokeRoundRect(ctx, left, top + 2, w, h, h / 2, 'rgba(46, 33, 25, 0.25)');
  fillStrokeRoundRect(ctx, left, top, w, h, h / 2, bgColor, strokeColor, 1.5);

  if (hasIcon) {
    const icx = left + padX + fontSize * 0.45;
    if (icon === 'bolt') drawVectorBolt(ctx, icx, cy, fontSize * 0.95, '#FDE047', OUTLINE_25D);
    else if (icon === 'drop') drawVectorDrop(ctx, icx, cy, fontSize * 0.95, '#7DD3FC', OUTLINE_25D);
    else if (icon === 'heart') drawVectorHeart(ctx, icx, cy, fontSize * 0.95, '#FB7185', OUTLINE_25D);
    else if (icon === 'coin') drawVectorCoin(ctx, icx, cy, fontSize * 0.95);
    else if (icon === 'star') drawVectorStar(ctx, icx, cy, fontSize * 0.95);
  }

  ctx.fillStyle = textColor;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, left + padX + iconSpace, cy + 0.5);
  ctx.restore();
}
