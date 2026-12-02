const rightHandGrip = { Laylo: [.60, .43], Zebo: [.63, .42], Aziz: [.61, .43], Jasur: [.62, .43] };

export function paintCurtainRope(canvas, actor, width, height, { travel, seconds, effort, facing = 1 }, performance, character) {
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
  const grip = rightHandGrip[character];
  const actorWidth = size * (character === 'Laylo' ? 176 / 256 : 150 / 210);
  const x = edge - actorWidth * .5;
  const y = height * .991 - size;
  if (actor) {
    actor.style.width = actorWidth + 'px';
    actor.style.height = size + 'px';
    actor.style.transform = 'translate3d('+x+'px,'+y+'px,0)';
  }
  const gripX = x + actorWidth * (facing === 1 ? grip[0] : 1-grip[0]);
  const gripY = y + size * (grip[1] + .008 * Math.sin(seconds * 7) * effort);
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
