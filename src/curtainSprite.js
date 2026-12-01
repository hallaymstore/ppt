const sheet = new Image();

const cellWidth = 176;
const cellHeight = 256;
const points = [
  // Grip and shoulder coordinates in normalized sprite space.
  [.32,.50,.51,.49], [.31,.50,.50,.49], [.32,.51,.50,.51], [.31,.50,.50,.50],
  [.11,.47,.49,.48], [.12,.47,.50,.48], [.12,.47,.48,.48], [.11,.47,.49,.48],
];

function cord(ctx, start, bend, end, width) {
  ctx.beginPath();
  ctx.moveTo(...start);
  ctx.quadraticCurveTo(...bend, ...end);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#6c3511';
  ctx.lineWidth = width * 1.55;
  ctx.stroke();
  ctx.strokeStyle = '#ffd578';
  ctx.lineWidth = width;
  ctx.stroke();
}

export function paintCurtainGirl(canvas, width, height, { travel, phase, turn, seconds, effort }, performance) {
  if (!width || !height) return;
  if (!sheet.src) sheet.src = '/assets/curtain-girl.webp';
  const ratio = Math.min(devicePixelRatio, performance ? 1 : 1.5);
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (!sheet.complete || !sheet.naturalWidth) return;

  const rearward = phase === 'opening' || (phase === 'closed' && turn >= .5);
  const distance = rearward ? 1 - travel : travel;
  const step = phase === 'closed' ? 0 : Math.floor(distance * 12) % 4;
  const index = (rearward ? 4 : 0) + step;
  const edge = width * (.934 - .434 * travel);
  const size = Math.min(height * .57, width * .55, 310);
  const drawWidth = size * cellWidth / cellHeight;
  const x = edge - drawWidth * (.78 - .65 * turn);
  const y = height * .965 - size - Math.sin(distance * Math.PI * 6) ** 2 * size * .024;
  const [hx, hy, sx, sy] = points[index];
  const hand = [x + drawWidth * hx, y + size * hy];
  const shoulder = [x + drawWidth * sx, y + size * sy];
  const anchor = [edge, 0];
  const joint = turn < .5 ? shoulder : hand;
  const thickness = Math.max(1.8, size * .016);

  ctx.save();
  ctx.fillStyle = 'rgba(24, 4, 32, .42)';
  ctx.beginPath();
  ctx.ellipse(x + drawWidth * .53, height * .967, drawWidth * .31, size * .028, 0, 0, Math.PI * 2);
  ctx.fill();
  cord(ctx, anchor, [(edge + joint[0]) * .5 + size * .1 * (1 - effort), joint[1] * .54], joint, thickness);
  if (turn < .5) cord(ctx, shoulder, [shoulder[0] - size * .12, shoulder[1] - size * .01], hand, thickness);
  ctx.drawImage(sheet, index % 4 * cellWidth, Math.floor(index / 4) * cellHeight, cellWidth, cellHeight, x, y, drawWidth, size);
  const tail = [hand[0] - size * .07 + Math.sin(seconds * 15) * size * .012, hand[1] + size * .13];
  cord(ctx, [hand[0], hand[1] + size * .022], [hand[0] - size * .025, tail[1] - size * .025], tail, thickness);
  ctx.restore();
}
