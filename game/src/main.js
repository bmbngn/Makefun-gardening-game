// SUNPATCH — game loop, click handling, screens, and the debug/staging API.
// Screens: title → playing → summary → playing … → festival.
import { CONFIG, CROPS, CROP_ORDER } from './config.js';
import { render, plotRect, LAYOUT } from './render.js';
import { makeInput, keyAction } from './input.js';
import {
  newGame, doPlant, doWater, doHarvest, doCompost, doBuySeed, doRefill,
  endDay, dismissSummary,
} from './state.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = makeInput();
let state = newGame();
try {
  const best = Number(localStorage.getItem('sunpatch-best') || 0);
  if (best > 0) state.best = best;
} catch { /* storage unavailable: best stays 0 */ }

function saveBest() {
  try { localStorage.setItem('sunpatch-best', String(state.best)); } catch { /* ignore */ }
}

function say(msg) {
  state.message = msg;
}

function toCanvas(ev) {
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (CONFIG.canvasW / rect.width);
  const y = (ev.clientY - rect.top) * (CONFIG.canvasH / rect.height);
  return { x, y };
}

function inRect(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function plotAt(p) {
  for (let i = 0; i < state.plots.length; i++) {
    if (inRect(p, plotRect(i))) return i;
  }
  return -1;
}

function seedCardAt(p) {
  const c = LAYOUT.seedCard;
  for (let idx = 0; idx < CROP_ORDER.length; idx++) {
    const y = c.y + idx * (c.h + c.gap) + 14;
    if (inRect(p, { x: c.x, y, w: c.w, h: c.h })) return { idx, buy: p.x >= c.x + c.w - 62 && p.y >= y + c.h - 30 };
  }
  return null;
}

function toolAt(p) {
  const t = LAYOUT.toolBtn;
  const tools = ['plant', 'water', 'shovel'];
  for (let idx = 0; idx < tools.length; idx++) {
    if (inRect(p, { x: t.x, y: t.y + idx * (t.h + t.gap), w: t.w, h: t.h })) return tools[idx];
  }
  return null;
}

function click(p) {
  if (state.screen === 'title') {
    state.screen = 'playing';
    say('Pick a seed on the left, then click a bed to plant it.');
    sfx.day();
    return;
  }
  if (state.screen === 'summary') {
    dismissSummary(state);
    sfx.click();
    return;
  }
  if (state.screen === 'festival') {
    if (inRect(p, { x: CONFIG.canvasW / 2 - 130, y: 520, w: 260, h: 60 })) restart();
    return;
  }
  if (state.screen === 'paused') return;
  if (state.screen !== 'playing') return;

  // Tools.
  const tool = toolAt(p);
  if (tool) {
    state.tool = tool;
    say(tool === 'water' ? 'Watering can in hand — click a bed to water it.' : tool === 'shovel' ? 'Shovel out — click a bed to clear it or compost tired soil.' : 'Planting — pick a seed, then click a bed.');
    sfx.click();
    return;
  }
  // Well / End Day.
  if (inRect(p, LAYOUT.well)) { say(doRefill(state)); sfx.water(); return; }
  if (inRect(p, LAYOUT.endDay)) {
    const s = endDay(state);
    sfx.day();
    if (state.screen === 'festival') { saveBest(); }
    else say(`Night ${s.day} done — ${s.grew} beds grew.`);
    return;
  }
  // Seed cards: body selects, BUY buys.
  const card = seedCardAt(p);
  if (card) {
    const key = CROP_ORDER[card.idx];
    if (card.buy) { say(doBuySeed(state, key)); sfx.coin(); }
    else { state.selectedSeed = key; state.tool = 'plant'; say(`${CROPS[key].name} seed picked — click a bed to plant.`); sfx.click(); }
    return;
  }
  // Beds.
  const i = plotAt(p);
  if (i >= 0) {
    let msg;
    if (state.tool === 'plant') { msg = doPlant(state, i); sfx.plant(); }
    else if (state.tool === 'water') { msg = doWater(state, i); sfx.water(); }
    else {
      const plot = state.plots[i];
      if (plot.crop) { msg = doHarvest(state, i); sfx.harvest(); if (msg.includes('sold')) sfx.coin(); }
      else { msg = doCompost(state, i); sfx.click(); }
    }
    say(msg);
    if (msg.startsWith('No ') || msg.startsWith('Not ') || msg.startsWith('Can is') || msg.startsWith('Nothing') || msg.startsWith('That') || msg.startsWith('Already')) sfx.error();
  }
}

function restart() {
  const best = state.best;
  state = newGame();
  state.best = best;
  state.screen = 'playing';
  say('A new season begins — plant something!');
}

function onKey(code) {
  const a = keyAction(code);
  if (!a) return;
  if (a.type === 'pause') {
    if (state.screen === 'playing') state.screen = 'paused';
    else if (state.screen === 'paused') state.screen = 'playing';
    return;
  }
  if (a.type === 'tool') { state.tool = a.tool; return; }
  if (a.type === 'seed') { state.selectedSeed = a.seed; state.tool = 'plant'; return; }
  if (a.type === 'refill') { say(doRefill(state)); return; }
  if (a.type === 'compostMode') { state.tool = 'shovel'; return; }
  if (a.type === 'confirm') {
    if (state.screen === 'title') { state.screen = 'playing'; sfx.day(); }
    else if (state.screen === 'summary') { dismissSummary(state); sfx.click(); }
    else if (state.screen === 'playing') {
      const s = endDay(state);
      sfx.day();
      if (state.screen === 'festival') saveBest();
      else say(`Night ${s.day} done — ${s.grew} beds grew.`);
    }
    else if (state.screen === 'festival') restart();
  }
}

// The mute key needs its own handler: keyAction's mute branch above double-toggles,
// so handle M before the generic path.
function onKeyDown(ev) {
  if (ev.code === 'KeyM') {
    const m = toggleMute();
    say(m ? 'Sound off.' : 'Sound on.');
    return;
  }
  if (ev.code === 'KeyR' && state.screen === 'festival') { restart(); return; }
  onKey(ev.code);
}

canvas.addEventListener('mousemove', (ev) => {
  const p = toCanvas(ev);
  input.mouse.x = p.x; input.mouse.y = p.y; input.mouse.inside = true;
});
canvas.addEventListener('mouseleave', () => { input.mouse.inside = false; });
canvas.addEventListener('click', (ev) => click(toCanvas(ev)));
canvas.addEventListener('touchstart', (ev) => {
  ev.preventDefault();
  const t = ev.touches[0];
  const p = toCanvas(t);
  input.mouse.x = p.x; input.mouse.y = p.y; input.mouse.inside = true;
  click(p);
}, { passive: false });
window.addEventListener('keydown', onKeyDown);

function frame() {
  render(ctx, state, input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// --- staging + debug API for screenshots and the playtest ---
function stageCover() {
  state = newGame(7);
  state.best = 180;
  state.screen = 'playing';
  state.day = 3;
  // Mixed beds: ripe, growing, sprout, seed — every stage on screen.
  const setup = [
    ['pumpkin', 4, 2, 'rich'], ['sunflower', 3, 2, 'rich'], ['carrot', 2, 1, 'rich'], ['radish', 1, 2, 'ok'],
    ['carrot', 1, 2, 'rich'], ['sunflower', 1, 0, 'rich'], ['radish', 0, 0, 'rich'], ['pumpkin', 2, 2, 'poor'],
    ['sunflower', 3, 2, 'rich'], ['carrot', 2, 2, 'ok'], ['radish', 1, 1, 'rich'], ['pumpkin', 0, 0, 'rich'],
  ];
  setup.forEach(([crop, prog, moist, soil], i) => {
    state.plots[i] = { crop, progress: prog, moisture: moist, soil };
  });
  state.shop.coins = 34;
  state.shop.seeds = { radish: 3, carrot: 2, sunflower: 1, pumpkin: 0 };
  state.shop.harvested = { radish: 4, carrot: 2, sunflower: 1, pumpkin: 0 };
  state.shop.earned = 61;
  state.shop.soldCount = 7;
  state.tool = 'water';
  state.selectedSeed = 'pumpkin';
  input.mouse.x = 620; input.mouse.y = 380; input.mouse.inside = true;
  say('Day 3 — the pumpkin beds are ready. Water the sunflowers!');
}

function stagePlant() {
  state = newGame(11);
  state.screen = 'playing';
  state.day = 1;
  state.plots[0] = { crop: 'radish', progress: 0, moisture: 0, soil: 'rich' };
  state.plots[1] = { crop: 'carrot', progress: 1, moisture: 2, soil: 'rich' };
  state.tool = 'plant';
  state.selectedSeed = 'carrot';
  input.mouse.x = 640; input.mouse.y = 300; input.mouse.inside = true;
  say('Carrot seed picked — click a bed to plant.');
}

function stageNight() {
  state = newGame(13);
  state.screen = 'playing';
  state.day = 2;
  state.plots[0] = { crop: 'radish', progress: 1, moisture: 2, soil: 'rich' };
  state.plots[1] = { crop: 'carrot', progress: 1, moisture: 2, soil: 'rich' };
  state.plots[4] = { crop: 'sunflower', progress: 1, moisture: 2, soil: 'ok' };
  state.shop.coins = 18;
  endDay(state); // → summary screen
}

function stageFinal() {
  state = newGame(17);
  state.screen = 'playing';
  state.day = 7;
  state.shop.earned = 312;
  state.shop.coins = 96;
  state.shop.soldCount = 14;
  state.shop.harvested = { radish: 6, carrot: 4, sunflower: 3, pumpkin: 1 };
  state.plots[0] = { crop: 'pumpkin', progress: 4, moisture: 0, soil: 'poor' };
  state.plots[1] = { crop: 'sunflower', progress: 3, moisture: 0, soil: 'ok' };
  endDay(state); // → festival screen
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot === 'cover') stageCover();
else if (shot === 'plant') stagePlant();
else if (shot === 'night') stageNight();
else if (shot === 'final') stageFinal();

window.__garden = {
  state() {
    return {
      screen: state.screen,
      day: state.day,
      coins: state.shop.coins,
      earned: state.shop.earned,
      can: state.can,
      tool: state.tool,
      seed: state.selectedSeed,
      seeds: { ...state.shop.seeds },
      harvested: { ...state.shop.harvested },
      sold: state.shop.soldCount,
      plots: state.plots.map((p) => ({ crop: p.crop, progress: p.progress, moisture: p.moisture, soil: p.soil })),
      weather: state.calendar[state.day - 1].weather,
      star: state.calendar[state.day - 1].star,
      message: state.message,
      festival: state.festival || null,
    };
  },
  stage(name) {
    if (name === 'cover') stageCover();
    else if (name === 'plant') stagePlant();
    else if (name === 'night') stageNight();
    else if (name === 'final') stageFinal();
    return true;
  },
  click(x, y) { click({ x, y }); return true; },
  key(code) { onKeyDown({ code }); return true; },
  plotRect(i) { return plotRect(i); },
  layout() { return JSON.parse(JSON.stringify(LAYOUT)); },
  endDay() { return endDay(state); },
  forceRipe(i) { const p = state.plots[i]; if (p.crop) p.progress = CROPS[p.crop].growDays; return true; },
  restart() { restart(); return true; },
};
