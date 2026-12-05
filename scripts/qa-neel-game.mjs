import assert from 'node:assert/strict';
import { aimFlight, BIRD_X, FLIGHT_MAX_X, FLIGHT_MAX_Y, FLIGHT_MIN_X, FLIGHT_MIN_Y, flightPose, hitsObstacle, newFlight, obstacleBox, spawnPattern, stepFlight } from '../src/game/neelGame.js';
import { drawFlight } from '../src/game/neelDraw.js';

const width = 590;
const tick = (state, times, direction = 0, random = () => .5) => {
  for (let i = 0; i < times; i++) stepFlight(state, 1 / 60, direction, width, random);
};
const fresh = newFlight();
assert.equal(fresh.score, 0);
assert.equal(flightPose(fresh, 'intro', 0, false), 'IDLE');
aimFlight(fresh, -400);
assert.equal(fresh.target, FLIGHT_MIN_Y);
tick(fresh, 3);
assert.equal(flightPose(fresh, 'running', .02, false), 'MOVE UP');
aimFlight(fresh, 999);
assert.equal(fresh.target, FLIGHT_MAX_Y);
tick(fresh, 3);
assert.equal(flightPose(fresh, 'running', .02, false), 'MOVE DOWN');
assert.equal(flightPose(newFlight(), 'running', .18, false), 'FLAP');
assert.equal(flightPose(newFlight(), 'running', .18, true), 'FLY');

const crash = newFlight();
tick(crash, 255);
assert.equal(crash.hit, true, 'centered flight meets the one deliberately centered deterministic obstacle');
assert.equal(flightPose(crash, 'running', 0, false), 'HIT');
assert.equal(flightPose(crash, 'over', 0, false), 'GAME OVER');
assert.ok(crash.error && crash.hitCode && crash.score > 0);
const frozen = crash.score;
tick(crash, 30);
assert.equal(crash.score, frozen, 'score cannot increase after contact');
assert.ok(crash.hitTime >= .38);

const safe = newFlight();
tick(safe, 85);
aimFlight(safe, FLIGHT_MIN_Y);
tick(safe, 190);
assert.equal(safe.hit, false, 'steering around the first approach avoids contact');
assert.ok(safe.passCount >= 1);
assert.ok(safe.score > 60);

const sample = { x: BIRD_X + 9 / width, y: fresh.y, label: 'NULL' };
assert.equal(hitsObstacle(fresh, sample, width), true);
sample.y = fresh.y - 32;
assert.equal(hitsObstacle(fresh, sample, width), false);
sample.x = BIRD_X + 18 / width;
sample.y = fresh.y;
assert.equal(hitsObstacle(fresh, sample, width), false, 'the outer artwork/corners are not oversized hit targets');
assert.ok(obstacleBox({ x: 0, y: 0, label: 'int **ptr' }, width).width > obstacleBox(sample, width).width);

const fourWay = newFlight();
fourWay.spawnIn = 999;
tick(fourWay, 60, { x: 1, y: -1 });
assert.ok(fourWay.x > .4 && fourWay.y < 40);
tick(fourWay, 44, { x: 1, y: 0 });
assert.equal(fourWay.x, FLIGHT_MAX_X);
tick(fourWay, 66, { x: -1, y: 1 });
assert.ok(fourWay.x < .37 && fourWay.y > 185);
tick(fourWay, 64, { x: -1, y: 1 });
assert.equal(fourWay.x, FLIGHT_MIN_X);
assert.equal(fourWay.y, FLIGHT_MAX_Y);
const resting = [fourWay.x, fourWay.y];
tick(fourWay, 15);
assert.deepEqual([fourWay.x, fourWay.y], resting, 'releasing a direction stops movement immediately');
const toward = newFlight();
const outbound = { x: BIRD_X + 20 / width, y: toward.y + 3, label: 'NULL' };
assert.equal(hitsObstacle(toward, outbound, width), false);
toward.x += 20 / width;
assert.equal(hitsObstacle(toward, outbound, width), true, 'collision follows horizontal bird position');

const pair = newFlight();
pair.elapsed = 15;
spawnPattern(pair, () => .5);
assert.equal(pair.obstacles.length, 2);
assert.equal(pair.obstacles[0].x, pair.obstacles[1].x);
const [upper, lower] = pair.obstacles;
assert.ok(lower.y - upper.y >= 100, 'paired gate keeps a generous mobile opening');
const middle = (upper.y + lower.y) / 2;
for (const o of pair.obstacles) o.x = BIRD_X;
pair.y = middle;
assert.equal(pair.obstacles.some((item) => hitsObstacle(pair, item, 260)), false, 'minimum game width retains a clear route');
const stagger = newFlight();
stagger.elapsed = 15;
spawnPattern(stagger, () => .85);
assert.equal(stagger.obstacles.length, 2);
assert.ok(stagger.obstacles[1].x > stagger.obstacles[0].x && Math.abs(stagger.obstacles[1].y-stagger.obstacles[0].y) >= 95);

const long = newFlight();
const samples = [0.91, 0.92, 0.51, 0.68];
let idx = 0;
const rng = () => samples[idx++ % samples.length];
for (let n = 0; n < 18000; n++) {
  aimFlight(long, FLIGHT_MIN_Y);
  stepFlight(long, 1 / 60, 0, width, rng);
  assert.ok(long.obstacles.length <= 8);
}
assert.ok(long.elapsed > 290 && long.passCount > 100);
assert.ok(long.score > 6000);
assert.equal(long.hit, false);

const taps = newFlight();
aimFlight(taps, 120);
tick(taps, 16);
assert.ok(taps.y < 121);
aimFlight(taps, 250);
tick(taps, 18);
assert.ok(taps.y > 249);

let fills = 0;
let canvasCount = 0;
const mocking = () => Object.fromEntries(['save', 'restore', 'translate', 'beginPath', 'moveTo', 'lineTo', 'closePath', 'fill', 'fillText', 'drawImage', 'fillRect'].map((name) => [name, () => {}]));
const mock = mocking();
mock.canvas = { ownerDocument: { createElement() { canvasCount++; return { getContext: mocking }; } } };
mock.fillRect = () => { fills++; };
drawFlight(mock, 360, long, 'running', 87, false, null);
assert.equal(canvasCount, 3);
assert.ok(fills < 170, `renderer draws a bounded scene with ${fills} main-stage rectangles`);
const motionRectangles = fills;
fills = 0;
drawFlight(mock, 360, long, 'running', 88, true, null);
assert.ok(fills + 10 <= motionRectangles, 'reduced motion takes the lower snow budget');
assert.equal(canvasCount, 3, 'ridge layers are reused');
drawFlight(mock, 768, long, 'running', 88, false, null);
assert.equal(canvasCount, 6, 'ridge layers rebuild only on size change');
console.log('Neel runtime logic passed: four-way steering, release/bounds, fair single/paired/staggered patterns, visual states, hitbox, game-over selection, avoided collision, score/pass bonus, bounded long run, cached ridges, and reduced-motion renderer budget.');
