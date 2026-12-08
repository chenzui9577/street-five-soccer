// main.js — Street Five-a-Side: boots the game, runs the frame loop and wires pause, mute and restart keys.
import { CANVAS_W, CANVAS_H } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { Match } from './match.js';
import { Renderer } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('court');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');
const sound = new SoundBank();
const input = new Input(canvas);
const match = new Match(sound);
const renderer = new Renderer(ctx);

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
if (shotMode) applyShot(match, shotMode);
window.__streetFive = { match, version: '1.0.0' };

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (input.hit('m')) { sound.muted = !sound.muted; }
  // Screenshot scenes are posed, not played: keep the composed frame frozen exactly as set up.
  if (!shotMode) match.update(dt, input);
  else match.particles.update(dt * 0.25);
  renderer.draw(match);
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
