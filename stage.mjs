const INK = '#faf4e4';
const MINT = '#cbe8a7';
const AMBER = '#ffc883';
const MUTED = '#b9c5b6';
const DISPLAY = '"Bricolage Grotesque", system-ui, sans-serif';
const MONO = '"IBM Plex Mono", monospace';

function rounded(ctx, x, y, width, height, radius, fill, edge) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function write(ctx, text, x, y, { size = 23, color = INK, font = DISPLAY, weight = 700, align = 'left', max } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y, max);
}

function wrap(ctx, text, max, size) {
  ctx.font = `700 ${size}px ${DISPLAY}`;
  const lines = [''];
  for (const word of text.split(/\s+/)) {
    const last = lines.length - 1;
    const candidate = lines[last] ? `${lines[last]} ${word}` : word;
    if (lines[last] && ctx.measureText(candidate).width > max) lines.push(word);
    else lines[last] = candidate;
  }
  return lines;
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${url}`));
    image.src = url;
  });
}

const cast = {
  Mira: { clip: [105, 0, 415, 1024], x: 120, y: 151, h: 438, color: '#dfc9fa', mouth: [386, 158] },
  Patch: { clip: [826, 126, 630, 898], x: 945, y: 214, h: 375, color: MINT, mouth: [1124, 381] },
};

function drawActor(ctx, image, name, speaking, time, audioLevel, reducedMotion) {
  const actor = cast[name];
  const [sx, sy, width, height] = actor.clip;
  const scale = actor.h / height;
  const breathing = reducedMotion ? 0 : Math.sin(time * .0018 + (name === 'Patch' ? 2.5 : 0)) * (speaking ? 3.3 : 1.5);
  const center = actor.x + width * scale / 2;
  ctx.save();
  ctx.globalAlpha = speaking ? 1 : .88;
  ctx.drawImage(image, sx, sy, width, height, actor.x, actor.y + breathing, width * scale, actor.h);
  ctx.restore();

  if (speaking && !reducedMotion && audioLevel > .022) {
    const [mx, my] = actor.mouth;
    ctx.beginPath();
    ctx.ellipse(actor.x + (mx - sx) * scale, actor.y + breathing + (my - sy) * scale, name === 'Mira' ? 5 : 7, Math.min(name === 'Mira' ? 4 : 7, audioLevel * 19), -.1, 0, 2 * Math.PI);
    ctx.fillStyle = name === 'Mira' ? '#4b2638' : '#233723';
    ctx.fill();
  }

  rounded(ctx, center - 58, 546, 116, 34, 17, '#101715ef', speaking ? actor.color : '#516056');
  write(ctx, name.toUpperCase(), center, 568, { size: 16, color: speaking ? actor.color : MUTED, font: MONO, align: 'center' });
}

function drawBoard(ctx, episode, phase, time, remaining, reducedMotion) {
  const log = phase === 'LOG';
  const buffering = phase === 'BUFFER';
  const open = phase === 'STANDBY' || phase === 'OPEN' || log || buffering || !episode.candidates?.length;
  const solved = ['REVEAL', 'RESOLUTION', 'CLOSED'].includes(phase);
  const x = 367;
  const y = 151;
  const w = 546;
  rounded(ctx, x, y, w, 344, 18, '#10221de8', solved ? '#a2bf77' : '#93b5976b');
  const featureLabel = { CLUES: 'FIELD NOTES', THINK: 'INVESTIGATION', REVEAL: 'THE REVEAL', RESOLUTION: 'AFTER THE SIGNAL', CLOSED: 'TRANSMISSION ENDS' }[phase];
  write(ctx, log ? 'STATION LOG' : buffering ? 'INCOMING DISPATCH' : (episode.hook && featureLabel) || (solved ? 'CASE SOLVED' : 'LUNAR DISPATCH'), x + 26, y + 33, { color: solved ? MINT : AMBER, size: 16, font: MONO });
  write(ctx, log ? `PART ${episode.chapter} OF 6` : episode.topic.toUpperCase(), x + w - 26, y + 33, { color: MUTED, size: 15, font: MONO, align: 'right' });
  ctx.fillStyle = '#91ad8862';
  ctx.fillRect(x + 22, y + 49, w - 44, 1);

  if (open) {
    const title = log ? episode.logTitle : episode.title;
    const size = title.length > 49 ? 38 : 50;
    const lines = wrap(ctx, title, 468, size);
    lines.forEach((line, i) => write(ctx, line, 640, y + 144 - (lines.length - 1) * 20 + i * (size + 2), { size, align: 'center', weight: 800 }));
    for (let i = 0; i < 39; i++) {
      const pulse = reducedMotion ? 1 : .7 + .3 * Math.sin(time * .009 + i * .37);
      const height = 8 + 27 * pulse * Math.sin((i + 1) * Math.PI / 40) ** 2;
      ctx.fillStyle = i % 9 === 0 ? AMBER : '#94c18b';
      ctx.fillRect(410 + i * 12, 448 - height / 2, 4, height);
    }
    return;
  }

  write(ctx, episode.board, x + 26, y + 85, { color: INK, size: 25, max: w - 52 });
  const column = i => x + 215 + i * (episode.columns.length === 3 ? 120 : 156);
  episode.columns.forEach((name, i) => write(ctx, name, column(i), y + 121, { color: MUTED, size: 13, align: 'center', font: MONO }));
  episode.candidates.forEach(({ label, values }, row) => {
    const top = y + 134 + row * 51;
    const winner = solved && label === episode.answer;
    rounded(ctx, x + 22, top, w - 44, 41, 6, winner ? '#2b452b' : '#1e3028', winner ? MINT : '#2e493c');
    write(ctx, label, x + 36, top + 27, { color: winner ? MINT : INK, size: 21 });
    values.forEach((value, i) => write(ctx, `${value}${episode.unit ? ` ${episode.unit}` : ''}`, column(i), top + 27, { color: winner ? MINT : INK, size: 19, font: MONO, align: 'center' }));
  });
  if (phase === 'THINK') {
    write(ctx, `YOUR TURN   ${Math.max(0, Math.ceil(remaining / 1000))}s`, x + 26, y + 317, { color: AMBER, size: 16, font: MONO });
  } else if (solved) {
    write(ctx, `ANSWER   ${episode.answer.toUpperCase()}`, x + 26, y + 317, { color: MINT, size: 16, font: MONO });
  }
}

function drawCaption(ctx, beat) {
  if (!beat) return;
  const lines = wrap(ctx, beat.text, 1012, 28);
  const extra = beat.actor ? 26 : 0;
  const top = 699 - (lines.length * 34 + 28 + extra);
  rounded(ctx, 100, top, 1080, 699 - top, 14, '#0a100ff5', '#b8c9b44d');
  if (beat.actor) write(ctx, beat.actor.toUpperCase(), 128, top + 26, { color: cast[beat.actor].color, font: MONO, size: 16 });
  lines.forEach((line, i) => write(ctx, line, 128, top + 39 + extra + i * 34, { size: 28 }));
}

export async function createStage(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Canvas is unavailable');
  const [set, actors] = await Promise.all([loadImage('assets/station.webp'), loadImage('assets/cast.webp')]);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const shading = ctx.createLinearGradient(0, 0, 0, 720);
  shading.addColorStop(0, '#080f12b0');
  shading.addColorStop(.23, '#080f1200');
  shading.addColorStop(.7, '#080f1200');
  shading.addColorStop(1, '#080f12ad');

  return ({ episode, beat, running, remaining, time, audioLevel }) => {
    ctx.drawImage(set, 0, 0, 1280, 720);
    ctx.fillStyle = shading;
    ctx.fillRect(0, 0, 1280, 720);
    const phase = beat?.phase ?? 'STANDBY';
    drawBoard(ctx, episode, phase, time, remaining, motion.matches);
    for (const actor of Object.keys(cast)) drawActor(ctx, actors, actor, running && beat?.actor === actor, time, audioLevel, motion.matches);
    write(ctx, 'NIGHT SHIFT RELAY', 34, 52, { size: 26, weight: 800 });
    write(ctx, `CASE ${String(episode.seed + 1).padStart(3, '0')}`, 34, 76, { size: 14, color: MUTED, font: MONO });
    rounded(ctx, 1102, 27, 145, 37, 8, '#15201b', '#b6cb9f61');
    ctx.beginPath();
    ctx.arc(1126, 46, 4.5, 0, 2 * Math.PI);
    ctx.fillStyle = running ? MINT : AMBER;
    ctx.fill();
    write(ctx, running ? 'ON AIR' : 'STANDBY', 1141, 52, { size: 15, color: running ? MINT : AMBER, font: MONO });
    drawCaption(ctx, beat);
  };
}
