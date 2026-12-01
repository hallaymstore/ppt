export function paintCurtainRope(canvas, actor, width, height, { travel, turn, seconds, effort }, performance) {
  if (!width || !height) return;
  const ratio = Math.min(devicePixelRatio, performance ? 1 : 1.5);
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,width,height);
  const edge = width * (.934 - .434 * travel);
  const size = Math.min(height * .61, width * .53, 296);
  const actorWidth = size * 300 / 370;
  const x = edge - actorWidth * (.79 - .48 * turn);
  const y = height * .991 - size;
  if (actor) {
    actor.style.width = actorWidth + 'px';
    actor.style.height = size + 'px';
    actor.style.transform = 'translate3d('+x+'px,'+y+'px,0)';
  }
  const gripX = x + actorWidth * .28;
  const gripY = y + size * (.51 + .016 * Math.sin(seconds * 9));
  ctx.beginPath();
  ctx.moveTo(edge,0);
  ctx.quadraticCurveTo((edge + gripX) * .5 + size * .12 * (1-effort), gripY*.51, gripX,gripY);
  ctx.quadraticCurveTo(gripX-size*.04,gripY+size*.045,gripX-size*.056,gripY+size*.102);
  ctx.lineWidth = Math.max(2.5,size*.021);
  ctx.strokeStyle = '#6e401f';
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineWidth *= .58;
  ctx.strokeStyle = '#ffda83';
  ctx.stroke();
}
