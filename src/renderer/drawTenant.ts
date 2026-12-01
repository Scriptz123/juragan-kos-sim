import { TenantState } from '../engine/types';
import { fillStrokeRoundRect } from './drawHelpers';

const OUTLINE = '#443227';

export function drawTenant(
  ctx: CanvasRenderingContext2D,
  tenant: TenantState,
  isSelected: boolean,
  animTime: number,
) {
  const { x, y, appearance, activity } = tenant;
  const isWalking = tenant.path.length > 0;
  const bounce = isWalking ? Math.abs(Math.sin(tenant.walkCycle)) * 3.5 : Math.sin(animTime * 2.4 + x) * 0.8;

  ctx.save();
  ctx.translate(x, y);

  // Selection ring beneath feet
  if (isSelected) {
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 2, 14, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Soft ground shadow
  ctx.fillStyle = 'rgba(68, 50, 39, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bounce);

  // Legs
  const legSwing = isWalking ? Math.sin(tenant.walkCycle) * 3 : 0;
  ctx.fillStyle = appearance.pants;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-5, -8 + legSwing * 0.4, 4, 9, 2);
  ctx.roundRect(1, -8 - legSwing * 0.4, 4, 9, 2);
  ctx.fill();
  ctx.stroke();

  // Torso (cozy chibi sweater/shirt)
  fillStrokeRoundRect(ctx, -8, -19, 16, 13, 5, appearance.shirt, OUTLINE, 1.7);

  // Head
  ctx.fillStyle = appearance.skin;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, -27, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair styles
  ctx.fillStyle = appearance.hair;
  if (appearance.hairStyle === 'hijab') {
    ctx.fillStyle = appearance.accent;
    ctx.beginPath();
    ctx.arc(0, -27, 10.2, Math.PI * 0.78, Math.PI * 2.22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = appearance.skin;
    ctx.beginPath();
    ctx.arc(0, -26, 7.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (appearance.hairStyle === 'bun') {
    ctx.beginPath();
    ctx.arc(0, -37, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -29, 9.5, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
  } else if (appearance.hairStyle === 'bob') {
    ctx.beginPath();
    ctx.arc(0, -28, 9.8, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, -30, 9.4, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
  }

  // Cute chibi eyes & blush
  const eyeOffset = tenant.facing === 'right' ? 1 : -1;
  if (activity === 'tidur') {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, -26);
    ctx.lineTo(-1.5, -26);
    ctx.moveTo(1.5, -26);
    ctx.lineTo(4, -26);
    ctx.stroke();
    // Floating Zzz
    ctx.fillStyle = '#6366F1';
    ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('zZ', 9, -36 - (Math.sin(animTime * 3) + 1) * 2);
  } else {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-3 + eyeOffset, -26, 1.4, 0, Math.PI * 2);
    ctx.arc(3 + eyeOffset, -26, 1.4, 0, Math.PI * 2);
    ctx.fill();
    // Rosy cheeks
    ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
    ctx.beginPath();
    ctx.arc(-5.5 + eyeOffset, -24, 1.8, 0, Math.PI * 2);
    ctx.arc(5.5 + eyeOffset, -24, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Speech bubble above head
  if (tenant.speechBubble) {
    drawSpeechBubble(ctx, tenant.speechBubble.text, tenant.speechBubble.tone);
  }

  ctx.restore();
}

function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  text: string,
  tone: 'normal' | 'happy' | 'warn',
) {
  ctx.save();
  ctx.font = '700 10px "Plus Jakarta Sans", system-ui, sans-serif';
  const metrics = ctx.measureText(text);
  const padX = 8;
  const bw = Math.min(180, metrics.width + padX * 2);
  const bh = 22;
  const bx = -bw / 2;
  const by = -66;

  const bg = tone === 'warn' ? '#FEF2F2' : tone === 'happy' ? '#ECFDF5' : '#FFFDF9';
  const border = tone === 'warn' ? '#EF4444' : tone === 'happy' ? '#10B981' : '#5C4638';
  const textCol = tone === 'warn' ? '#B91C1C' : '#2E2119';

  fillStrokeRoundRect(ctx, bx, by, bw, bh, 8, bg, border, 1.6);

  // Speech tail
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(-4, by + bh - 1);
  ctx.lineTo(0, by + bh + 5);
  ctx.lineTo(4, by + bh - 1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = textCol;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, by + bh / 2 + 0.5, bw - 8);
  ctx.restore();
}
