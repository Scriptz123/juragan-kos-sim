import { TenantState } from '../engine/types';
import { OUTLINE_25D } from './draw25d';
import { fillStrokeRoundRect } from './drawHelpers';

export function drawTenant(
  ctx: CanvasRenderingContext2D,
  tenant: TenantState,
  isSelected: boolean,
  animTime: number,
) {
  const { x, y, appearance, activity } = tenant;
  const isWalking = tenant.path.length > 0;
  const bounce = isWalking
    ? Math.abs(Math.sin(tenant.walkCycle)) * 3.8
    : Math.sin(animTime * 2.4 + x) * 0.8;

  ctx.save();
  ctx.translate(x, y);

  if (isSelected) {
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 2, 15, 6.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Soft 2.5D ground contact shadow
  ctx.fillStyle = 'rgba(46, 33, 25, 0.24)';
  ctx.beginPath();
  ctx.ellipse(2, 2.5, 10.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bounce);

  // Legs
  const legSwing = isWalking ? Math.sin(tenant.walkCycle) * 3 : 0;
  ctx.fillStyle = appearance.pants;
  ctx.strokeStyle = OUTLINE_25D;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-5, -8 + legSwing * 0.4, 4.2, 9, 2);
  ctx.roundRect(1, -8 - legSwing * 0.4, 4.2, 9, 2);
  ctx.fill();
  ctx.stroke();

  // Torso with subtle 2.5D right-side shade
  fillStrokeRoundRect(ctx, -8.5, -19.5, 17, 13.5, 5.5, appearance.shirt, OUTLINE_25D, 1.7);
  ctx.fillStyle = 'rgba(46, 33, 25, 0.14)';
  ctx.beginPath();
  ctx.roundRect(2, -18.5, 5.5, 11.5, 3);
  ctx.fill();

  // Head with subtle top-left specular highlight
  ctx.fillStyle = appearance.skin;
  ctx.strokeStyle = OUTLINE_25D;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, -27.5, 9.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair styles
  ctx.fillStyle = appearance.hair;
  if (appearance.hairStyle === 'hijab') {
    ctx.fillStyle = appearance.accent;
    ctx.beginPath();
    ctx.arc(0, -27.5, 10.3, Math.PI * 0.78, Math.PI * 2.22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = appearance.skin;
    ctx.beginPath();
    ctx.arc(0, -26.5, 7.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (appearance.hairStyle === 'bun') {
    ctx.beginPath();
    ctx.arc(0, -37.5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -29.5, 9.6, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
  } else if (appearance.hairStyle === 'bob') {
    ctx.beginPath();
    ctx.arc(0, -28.5, 9.9, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, -30.5, 9.5, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
  }

  // Hair sheen
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.ellipse(-3, -33, 3, 1.4, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Cute chibi eyes & blush
  const eyeOffset = tenant.facing === 'right' ? 1 : -1;
  if (activity === 'tidur') {
    ctx.strokeStyle = OUTLINE_25D;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, -26.5);
    ctx.lineTo(-1.5, -26.5);
    ctx.moveTo(1.5, -26.5);
    ctx.lineTo(4, -26.5);
    ctx.stroke();

    ctx.fillStyle = '#6366F1';
    ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('zZ', 9, -36 - (Math.sin(animTime * 3) + 1) * 2);
  } else {
    ctx.fillStyle = OUTLINE_25D;
    ctx.beginPath();
    ctx.arc(-3 + eyeOffset, -26.5, 1.45, 0, Math.PI * 2);
    ctx.arc(3 + eyeOffset, -26.5, 1.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
    ctx.beginPath();
    ctx.arc(-5.5 + eyeOffset, -24.5, 1.8, 0, Math.PI * 2);
    ctx.arc(5.5 + eyeOffset, -24.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  if (tenant.speechBubble) {
    drawSpeechBubble25D(ctx, tenant.speechBubble.text, tenant.speechBubble.tone);
  }

  ctx.restore();
}

function drawSpeechBubble25D(
  ctx: CanvasRenderingContext2D,
  text: string,
  tone: 'normal' | 'happy' | 'warn',
) {
  ctx.save();
  ctx.font = '700 10px "Plus Jakarta Sans", system-ui, sans-serif';
  const metrics = ctx.measureText(text);
  const padX = 9;
  const bw = Math.min(184, metrics.width + padX * 2);
  const bh = 22;
  const bx = -bw / 2;
  const by = -68;

  const bg = tone === 'warn' ? '#FEF2F2' : tone === 'happy' ? '#ECFDF5' : '#FFFDF9';
  const border = tone === 'warn' ? '#EF4444' : tone === 'happy' ? '#10B981' : OUTLINE_25D;
  const textCol = tone === 'warn' ? '#B91C1C' : '#2E2119';

  // Tactile bottom lip
  fillStrokeRoundRect(ctx, bx, by + 2.5, bw, bh, 8, 'rgba(46, 33, 25, 0.18)');
  fillStrokeRoundRect(ctx, bx, by, bw, bh, 8, bg, border, 1.6);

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
  ctx.fillText(text, 0, by + bh / 2 + 0.5, bw - 10);
  ctx.restore();
}
