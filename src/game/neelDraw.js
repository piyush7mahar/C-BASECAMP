import { BIRD_SIZE, WORLD_HEIGHT, clamp, flightPose, obstacleBox, snap } from './neelGame.js';

const LEVEL_PTS = [[0, 74], [12, 57], [19, 39], [28, 64], [38, 30], [43, 42], [52, 63], [62, 41], [69, 51], [80, 32], [89, 48], [100, 70]];
const SNOW = Array.from({ length: 32 }, (_, i) => ({
  x: ((i * 139 + 71) % 317) / 317, y: (i * 57 + 31) % WORLD_HEIGHT,
  speed: 7 + (i % 5) * 3.6, drift: (i % 3) * 1.4 + 3, size: i % 7 === 0 ? 3 : 2,
}));
const STARS = Array.from({ length: 18 }, (_, i) => (
  [((i * 137 + 81) % 179) / 179, 10 + (i * 43) % 112, i % 5 === 0 ? 3 : 2]
));

function fill(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height));
}

function ridge(ctx, width, yBase, amplitude, offset, color, snow, seed) {
  const period = width + 72;
  for (let tile = -1; tile <= 1; tile++) {
    const xOrigin = tile * period - offset;
    const pts = LEVEL_PTS.map(([px, py], i) => [
      snap(xOrigin + px * period / 100, 5),
      snap(yBase + (py + (i * seed % 15)) * amplitude, 4),
    ]);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], WORLD_HEIGHT);
    ctx.lineTo(...pts[0]);
    for (let k = 1; k < pts.length; k++) {
      const [ax, ay] = pts[k - 1];
      const [bx, by] = pts[k];
      const dx = bx - ax;
      const count = Math.max(1, Math.round(dx / 7));
      for (let i = 1; i <= count; i++) {
        const x = snap(ax + (dx * i) / count, 3);
        ctx.lineTo(x, snap(ay + ((by - ay) * (i - 1)) / count, 4));
        ctx.lineTo(x, snap(ay + ((by - ay) * i) / count, 4));
      }
      ctx.lineTo(bx, by);
    }
    ctx.lineTo(pts.at(-1)[0], WORLD_HEIGHT);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();

    if (!snow) continue;
    for (let k = 1; k < pts.length - 1; k++) {
      const [x, y] = pts[k];
      if (y + 7 >= pts[k - 1][1] || y + 7 >= pts[k + 1][1]) continue;
      // Stair-step crests keeping each snow cap inside the darker ridge.
      for (let j = 0; j < 4; j++) {
        const spread = 3 + j * 2 + seed % 3;
        fill(ctx, j === 3 ? '#a8a6c1' : snow, x - (j * 2), y + j * 5 + 3, spread * 2, 5);
      }
      fill(ctx, '#9498b4', x + 4, y + 20, 11, 4);
    }
  }
}

// Only one set of ridge tiles is retained. Resize rebuilds the tiles;
// animation blits them at an integer offset rather than rebuilding paths.
let tileWidth = 0;
const ridgeTiles = new Map();
function drawRidge(ctx, width, yBase, amplitude, offset, color, snow, seed) {
  const doc = ctx.canvas?.ownerDocument;
  if (!doc) { ridge(ctx, width, yBase, amplitude, offset, color, snow, seed); return; }
  const period = Math.ceil(width + 72);
  if (tileWidth !== width) {
    tileWidth = width;
    ridgeTiles.clear();
  }
  if (!ridgeTiles.has(seed)) {
    const tile = doc.createElement('canvas');
    tile.width = period;
    tile.height = WORLD_HEIGHT;
    const tileCtx = tile.getContext('2d');
    if (!tileCtx) { ridge(ctx, width, yBase, amplitude, offset, color, snow, seed); return; }
    ridge(tileCtx, width, yBase, amplitude, 0, color, snow, seed);
    ridgeTiles.set(seed, tile);
  }
  const tile = ridgeTiles.get(seed);
  ctx.imageSmoothingEnabled = false;
  const x = snap(offset) % period;
  ctx.drawImage(tile, -x, 0);
  ctx.drawImage(tile, period - x, 0);
}

function clouds(ctx, width, time, calm) {
  for (let i = 0; i < 4; i++) {
    const field = width + 200;
    const stride = calm ? 0 : time * (i + 1) * 2.1;
    const x = snap(((width * (.92 + i * .34) - stride) % field + field) % field - 88);
    const y = [67, 104, 131, 91][i];
    fill(ctx, '#4a4779', x, y + 6, 62, 10);
    fill(ctx, '#61588b', x + 9, y + 1, 42, 10);
    fill(ctx, '#79739a', x + 19, y - 5, 20, 8);
    fill(ctx, '#706794', x + 3, y + 2, 18, 5);
    fill(ctx, '#353b66', x + 18, y + 15, 51, 4);
  }
}

function flowers(ctx, width, time, calm) {
  for (let i = 0; i < 7; i++) {
    const space = width + 100;
    const x = snap(((i * width * .24 + 20 - (calm ? 0 : time * 12)) % space + space) % space - 30);
    const y = 352 - (i * 7) % 15;
    fill(ctx, '#3f7275', x, y - 8, 2, 8);
    fill(ctx, '#427586', x + 1, y - 4, 4, 2);
    fill(ctx, i % 2 ? '#ddaacc' : '#d3b6f1', x - 3, y - 13, 8, 4);
    fill(ctx, '#e2c597', x - 1, y - 14, 4, 6);
  }
}

function drawSnow(ctx, width, time, calm) {
  const count = calm ? 7 : width < 420 ? 19 : 32;
  for (let i = 0; i < count; i++) {
    const p = SNOW[i];
    const x = ((p.x * width - time * p.drift) % width + width) % width;
    const y = (p.y + time * p.speed) % WORLD_HEIGHT;
    fill(ctx, i % 3 ? '#c0d2ed75' : '#d6e6fcd9', snap(x), snap(y), p.size, p.size);
  }
}

function bugBox(ctx, item, width) {
  const { left, top, width: w, height: h } = obstacleBox(item, width);
  const x = snap(left), y = snap(top);
  fill(ctx, '#101020', x + 3, y + 4, w, h);
  fill(ctx, '#df93b7', x, y, w, h);
  fill(ctx, '#311c3b', x + 2, y + 2, w - 4, h - 4);
  fill(ctx, '#a06396', x + 2, y + 2, w - 4, 2);
  fill(ctx, '#df93b7', x + 5, y + 5, 3, 3);
  fill(ctx, '#df93b7', x + w - 8, y + h - 8, 3, 3);
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe6f3';
  ctx.fillText('[ ' + item.label + ' ]', x + w / 2, y + h / 2 + 1);
}

function drawNeel(ctx, bird, state, width, mode, ambience, calm) {
  const pose = flightPose(state, mode, ambience, calm);
  const x = snap(state.x * width - BIRD_SIZE / 2);
  const bob = mode === 'intro' && !calm ? snap(Math.sin(ambience * 3) * 2) : 0;
  const y = snap(state.y - BIRD_SIZE / 2) + bob;
  const wingY = pose === 'FLAP' || pose === 'MOVE UP' ? -6 : pose === 'MOVE DOWN' ? 5 : 0;
  if (pose !== 'IDLE' && pose !== 'GAME OVER') {
    // The existing monal is reused as the body; add a three-frame pixel wing.
    fill(ctx, '#302442', x + 11, y + 18 + wingY, 16, 9);
    fill(ctx, '#aa82c3', x + 8, y + 17 + wingY, 12, 6);
    fill(ctx, '#d5aae5', x + 6, y + 19 + wingY, 5, 5);
  }
  if (bird?.complete && bird?.naturalWidth) {
    ctx.imageSmoothingEnabled = false;
    const down = pose === 'GAME OVER' ? 5 : pose === 'MOVE DOWN' || pose === 'HIT' ? 2 : 0;
    ctx.drawImage(bird, x, y + down, BIRD_SIZE + 2, BIRD_SIZE);
  } else {
    fill(ctx, '#8461a8', x + 6, y + 15, 24, 15);
    fill(ctx, '#6abfaa', x + 22, y + 9, 9, 13);
    fill(ctx, '#f2f6ff', x + 24, y + 4, 5, 6);
    fill(ctx, '#f2c36e', x + 31, y + 11, 4, 3);
  }
  if (pose === 'HIT' && !calm) {
    fill(ctx, '#ffb99c', x + 5, y - 5, 4, 4);
    fill(ctx, '#ffcdac', x + 32, y - 2, 3, 3);
    fill(ctx, '#ffb99c', x + 38, y + 18, 3, 3);
  }
}

export function drawFlight(ctx, width, flight, mode, ambientTime, calm, bird) {
  const time = clamp(ambientTime, 0, 3600);
  const camera = mode === 'running' && flight.hit && !calm ? snap(Math.sin(flight.hitTime * 80) * 4) : 0;
  const scroll = calm ? 0 : time;
  ctx.save();
  ctx.translate(camera, 0);
  fill(ctx, '#1d1d3c', -8, 0, width + 16, WORLD_HEIGHT);
  fill(ctx, '#252550', -8, 60, width + 16, 75);
  fill(ctx, '#332f5a', -8, 135, width + 16, 40);
  for (const [x, y, n] of STARS) fill(ctx, n === 3 ? '#d6c4ea' : '#a7a7cb', snap(x * width), y, n, n);
  fill(ctx, '#d0c0e4', width * .79, 32, 24, 15);
  fill(ctx, '#d0c0e4', width * .79 + 4, 27, 16, 24);
  fill(ctx, '#b2a4cf', width * .79 + 3, 42, 19, 4);
  clouds(ctx, width, time, calm);
  drawRidge(ctx, width, 119, 1.16, (scroll * 2.4) % (width + 72), '#464772', '#8e94b6', 5);
  drawRidge(ctx, width, 157, 1.56, (scroll * 5.8 + 34) % (width + 72), '#343a65', '#bac2dc', 7);
  drawRidge(ctx, width, 202, 1.42, (scroll * 8.3 + 87) % (width + 72), '#293952', '#8ca6b6', 11);
  fill(ctx, '#253a4c', -8, 336, width + 16, 24);
  fill(ctx, '#294853', -8, 348, width + 16, 12);
  flowers(ctx, width, time, calm);
  drawSnow(ctx, width, time, calm);
  for (const obstacle of flight.obstacles) bugBox(ctx, obstacle, width);
  drawNeel(ctx, bird, flight, width, mode, time, calm);
  if (flight.hit && mode === 'running' && !calm && flight.hitTime < .13) {
    fill(ctx, '#ff9bb42e', -8, 0, width + 16, WORLD_HEIGHT);
  }
  ctx.restore();
}
