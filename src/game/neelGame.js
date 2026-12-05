export const WORLD_HEIGHT = 360;
export const BIRD_X = 0.235;
export const FLIGHT_MIN_X = .105;
export const FLIGHT_MAX_X = .59;
export const BIRD_SIZE = 35;
export const FLIGHT_MIN_Y = 34;
export const FLIGHT_MAX_Y = 310;
export const BUGS = ['printf(', 'malloc()', 'NULL', 'SEGFAULT', 'while(1)', '&i', 'int *', '{}', ';', '->', 'int **ptr', 'if (x = )', 'return ;', 'scanf(', 'a[n+1]'];
export const FLIGHT_ERRORS = [
  'Segmentation fault in flight path.',
  'Unexpected pointer in the clouds.',
  'Bug encountered at altitude.',
  'printf("Watch the pointer!");',
  'Missing semicolon at the summit.',
];

export const snap = (value, step = 2) => Math.round(value / step) * step;
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function newFlight() {
  return {
    x: BIRD_X, y: 176, target: 176, vy: 0, elapsed: 0, distance: 0, score: 0, passCount: 0,
    spawnIn: 1.15, obstacles: [], hitTime: 0, hitCode: '', error: '', hit: false,
  };
}

export function aimFlight(state, y) {
  state.target = clamp(y, FLIGHT_MIN_Y, FLIGHT_MAX_Y);
}

export function obstacleBox(obstacle, width) {
  const bugWidth = Math.ceil((obstacle.label.length + 4) * 8.5 + 10);
  return { left: obstacle.x * width, top: obstacle.y - 15, width: bugWidth, height: 30 };
}

// An ellipse around the torso and a slightly inset obstacle, so a trailing
// feather and ornamental corners do not count as contact.
export function hitsObstacle(state, obstacle, width) {
  const box = obstacleBox(obstacle, width);
  const cx = state.x * width + 3;
  const cy = state.y + 3;
  const closestX = clamp(cx, box.left + 4, box.left + box.width - 4);
  const closestY = clamp(cy, box.top + 4, box.top + box.height - 4);
  return ((closestX - cx) / 11) ** 2 + ((closestY - cy) / 10) ** 2 < 1;
}

export function spawnPattern(state, random) {
  const label = () => BUGS[Math.floor(random() * BUGS.length)];
  const active = state.obstacles;
  const add = (x, y) => {
    if (active.length < 8) active.push({ x, y: clamp(y, 44, 302), label: label(), passed: false });
  };
  if (active.length >= 8) return;
  const choice = state.elapsed < 7 ? 0 : random();
  if (choice < .39 || active.length > 6) {
    const y = state.y + (random() < .69 ? (random() - .5) * 140 : (random() - .5) * 540);
    add(1.03, y);
    state.spawnIn = 1.33 + random() * .36;
  } else if (choice < .68) {
    // Same x, different y: the central gap always remains open.
    const opening = 110 + 120 * random();
    add(1.03, opening - 59);
    add(1.03, opening + 59);
    state.spawnIn = 1.85 + random() * .25;
  } else {
    // Stagger the second bug well behind the first; timing creates room
    // to advance through a clearance or fall back and realign.
    const firstY = 80 + 200 * random();
    add(1.03, firstY);
    add(1.38, firstY > 170 ? firstY - 105 : firstY + 105);
    state.spawnIn = 2.15 + random() * .28;
  }
  state.spawnIn -= Math.min(.46, state.elapsed * .009);
}

export function stepFlight(state, delta, direction, width, random = Math.random) {
  if (state.hit) {
    state.hitTime += delta;
    return;
  }
  state.elapsed += delta;
  const mx = direction?.x || 0;
  const my = direction?.y || 0;
  const diagonal = mx && my ? Math.SQRT1_2 : 1;
  const oldY = state.y;
  if (mx || my) {
    state.x = clamp(state.x + mx * 192 * diagonal * delta / width, FLIGHT_MIN_X, FLIGHT_MAX_X);
    state.y = clamp(state.y + my * 218 * diagonal * delta, FLIGHT_MIN_Y, FLIGHT_MAX_Y);
    state.target = state.y;
  } else {
    state.y += (state.target - state.y) * (1 - Math.exp(-18 * delta));
  }
  state.vy = (state.y - oldY) / delta;
  const pace = .28 + Math.min(.34, state.elapsed * .0057);
  state.distance += delta * (11 + pace * 14);
  state.spawnIn -= delta;
  if (state.spawnIn <= 0 && state.obstacles.length < 8) spawnPattern(state, random);
  for (const obstacle of state.obstacles) {
    obstacle.x -= pace * delta;
    if (hitsObstacle(state, obstacle, width)) {
      state.hit = true;
      state.hitCode = obstacle.label;
      state.error = FLIGHT_ERRORS[Math.floor(random() * FLIGHT_ERRORS.length)];
      break;
    }
    if (!obstacle.passed && obstacle.x * width + obstacleBox(obstacle, width).width < Math.min(BIRD_X, state.x) * width - BIRD_SIZE / 2) {
      obstacle.passed = true;
      state.passCount += 1;
    }
  }
  state.obstacles = state.obstacles.filter((obstacle) => obstacle.x * width + obstacleBox(obstacle, width).width > -12);
  state.score = Math.floor(state.distance) + state.passCount * 8;
}

export function flightPose(state, status, time, calm) {
  if (status === 'over') return 'GAME OVER';
  if (state.hit) return 'HIT';
  if (status !== 'running') return 'IDLE';
  if (state.vy < -38) return 'MOVE UP';
  if (state.vy > 38) return 'MOVE DOWN';
  return !calm && Math.floor(time * 8) % 4 === 1 ? 'FLAP' : 'FLY';
}
