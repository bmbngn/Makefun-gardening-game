// SUNPATCH — all canvas drawing: the garden, the plants at every stage, the
// calendar, the inventories, and the watering can drawn at the cursor.
import { CONFIG, CROPS, CROP_ORDER, WEATHER, SOIL } from './config.js';
import { stageOf, isRipe } from './crops.js';
import { todayWeather, todayStar } from './state.js';

export const LAYOUT = {
  topH: 70,
  leftW: 252,
  rightX: 1028,
  grid: { x: 268, y: 92, cols: 4, rows: 3, gap: 12, w: 176, h: 192 },
  seedCard: { x: 12, y: 148, w: 228, h: 88, gap: 10 },
  toolBtn: { x: 1040, y: 148, w: 228, h: 64, gap: 10 },
  endDay: { x: 1040, y: 640, w: 228, h: 56 },
  well: { x: 1040, y: 560, w: 228, h: 56 },
};

export function plotRect(i) {
  const g = LAYOUT.grid;
  const col = i % g.cols;
  const row = Math.floor(i / g.cols);
  return {
    x: g.x + col * (g.w + g.gap),
    y: g.y + row * (g.h + g.gap),
    w: g.w,
    h: g.h,
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 'normal') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function leaf(ctx, x, y, s, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.5, s * 0.32, s * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One plant, drawn by crop and stage. Every crop is recognisable at every stage.
export function drawPlant(ctx, cropKey, stage, cx, baseY, s) {
  const crop = CROPS[cropKey];
  if (stage === 0) {
    // Seeds: three dots in the soil.
    ctx.fillStyle = '#d8c49a';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY - 6, 4, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  const stemH = stage === 1 ? 14 : stage === 2 ? 30 : 44;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - stemH);
  ctx.stroke();
  if (stage === 1) {
    leaf(ctx, cx - 8, baseY - 12, 12, crop.leaf, -0.7);
    leaf(ctx, cx + 8, baseY - 12, 12, crop.leaf, 0.7);
    return;
  }
  leaf(ctx, cx - 12, baseY - stemH * 0.5, 18, crop.leaf, -0.8);
  leaf(ctx, cx + 12, baseY - stemH * 0.6, 18, crop.leaf, 0.8);
  leaf(ctx, cx - 6, baseY - stemH, 16, crop.leaf, -0.4);
  leaf(ctx, cx + 6, baseY - stemH, 16, crop.leaf, 0.4);
  if (stage === 3) {
    if (cropKey === 'radish') {
      ctx.fillStyle = crop.color;
      ctx.beginPath(); ctx.arc(cx, baseY - 10, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(cx - 4, baseY - 14, 3, 0, Math.PI * 2); ctx.fill();
    } else if (cropKey === 'carrot') {
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.moveTo(cx - 10, baseY - 16); ctx.lineTo(cx + 10, baseY - 16);
      ctx.lineTo(cx, baseY + 6); ctx.closePath(); ctx.fill();
    } else if (cropKey === 'sunflower') {
      ctx.fillStyle = '#7a4a12';
      ctx.beginPath(); ctx.arc(cx, baseY - stemH - 8, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.color;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 17, baseY - stemH - 8 + Math.sin(a) * 17, 7, 4, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#5a3410';
      ctx.beginPath(); ctx.arc(cx, baseY - stemH - 8, 8, 0, Math.PI * 2); ctx.fill();
    } else {
      // pumpkin: a big round fruit on the soil
      ctx.fillStyle = crop.color;
      ctx.beginPath(); ctx.ellipse(cx, baseY - 12, 24, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c85a17';
      ctx.lineWidth = 2;
      for (const dx of [-10, 0, 10]) {
        ctx.beginPath(); ctx.arc(cx + dx * 0.4, baseY - 12, 12, -1.2, 1.2); ctx.stroke();
      }
    }
  }
}

function drawCan(ctx, x, y, s) {
  // A watering can, tilted as if pouring.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.15);
  ctx.fillStyle = '#3f7d9e';
  roundRect(ctx, -14 * s, -10 * s, 30 * s, 20 * s, 5 * s);
  ctx.fill();
  ctx.fillStyle = '#356b88';
  roundRect(ctx, 14 * s, -6 * s, 22 * s, 6 * s, 3 * s);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(36 * s, -2 * s, 5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#356b88';
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.arc(-16 * s, -2 * s, 10 * s, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#7ec8e8';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc((38 + i * 3) * s, (8 + i * 6) * s, 2.5 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPlot(ctx, state, i) {
  const plot = state.plots[i];
  const r = plotRect(i);
  const soil = SOIL[plot.soil];
  ctx.fillStyle = soil.color;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let k = 1; k <= 3; k++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + (r.h / 4) * k);
    ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 4) * k);
    ctx.stroke();
  }
  // Moisture: blue drops on a watered bed.
  if (plot.moisture > 0) {
    ctx.fillStyle = '#5db7e8';
    for (const [dx, dy] of [[-50, -60], [50, -60], [0, 60]]) {
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2 + dx, r.y + r.h / 2 + dy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 42;
  if (plot.crop) {
    const stage = stageOf(plot.crop, plot.progress);
    const ripe = isRipe(plot.crop, plot.progress);
    if (ripe) {
      ctx.fillStyle = 'rgba(255, 214, 64, 0.25)';
      roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 10);
      ctx.fill();
    }
    drawPlant(ctx, plot.crop, stage, cx, baseY, 1);
    text(ctx, CROPS[plot.crop].name, cx, r.y + 18, 15, '#fff', 'center', 'bold');
    if (ripe) {
      text(ctx, '★ READY ★', cx, r.y + r.h - 18, 14, '#ffd640', 'center', 'bold');
    } else {
      const total = CROPS[plot.crop].growDays;
      text(ctx, `grows ${Math.floor(plot.progress)}/${total}`, cx, r.y + r.h - 18, 13, '#e8dcc8', 'center');
    }
    if (plot.crop === todayStar(state)) {
      text(ctx, '★ STAR', cx, r.y + 38, 13, '#ffd640', 'center', 'bold');
    }
    if (plot.soil !== 'rich') {
      text(ctx, `soil: ${soil.name.toLowerCase()}`, cx, r.y + 58, 12, '#d8c49a', 'center');
    }
  } else {
    text(ctx, 'empty bed', cx, r.y + r.h / 2 - 6, 15, 'rgba(255,255,255,0.55)', 'center');
    text(ctx, 'click to plant', cx, r.y + r.h / 2 + 16, 13, 'rgba(255,255,255,0.4)', 'center');
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#2e4a2f';
  ctx.fillRect(0, 0, CONFIG.canvasW, LAYOUT.topH);
  text(ctx, '☀ SUNPATCH', 20, 26, 28, '#ffd640', 'left', 'bold');
  text(ctx, `${CONFIG.seasonName} · Day ${state.day} of ${CONFIG.daysInSeason}`, 20, 52, 14, '#cfe8c9');
  // Calendar strip: 7 day cells, weather + star crop, today highlighted.
  const cellW = 66, cellH = 50, gap = 6;
  const x0 = 330;
  for (let d = 0; d < CONFIG.daysInSeason; d++) {
    const day = state.calendar[d];
    const x = x0 + d * (cellW + gap);
    const y = 10;
    const isToday = day.day === state.day;
    const isPast = day.day < state.day;
    ctx.fillStyle = isToday ? '#ffd640' : isPast ? '#4a6b4a' : '#3c5a3c';
    roundRect(ctx, x, y, cellW, cellH, 8);
    ctx.fill();
    const fg = isToday ? '#2e4a2f' : '#e8f2e4';
    text(ctx, `Day ${day.day}`, x + cellW / 2, y + 13, 12, fg, 'center', 'bold');
    text(ctx, `${WEATHER[day.weather].icon} ${CROPS[day.star].name}`, x + cellW / 2, y + 32, 11, fg, 'center');
  }
  const w = todayWeather(state);
  text(ctx, `Today: ${w.name} ${w.icon} · Star crop: ${CROPS[todayStar(state)].name} ×2`, 850, 26, 15, '#fff', 'left', 'bold');
  text(ctx, 'Watered beds grow tonight · Rain waters free', 850, 50, 13, '#cfe8c9');
}

function drawSeedPanel(ctx, state) {
  ctx.fillStyle = '#f5efe0';
  roundRect(ctx, 0, LAYOUT.topH, LAYOUT.leftW, CONFIG.canvasH - LAYOUT.topH, 0);
  ctx.fill();
  text(ctx, `🪙 ${state.shop.coins} coins`, 16, 100, 22, '#7a4a12', 'left', 'bold');
  text(ctx, `Earned: ${state.shop.earned}`, 16, 126, 13, '#8a7a5a');
  text(ctx, 'SEEDS — click to pick, then click a bed', 16, 150, 12, '#5a4a30', 'left', 'bold');
  const c = LAYOUT.seedCard;
  CROP_ORDER.forEach((key, idx) => {
    const y = c.y + idx * (c.h + c.gap) + 14;
    const crop = CROPS[key];
    const selected = state.selectedSeed === key;
    ctx.fillStyle = selected ? '#ffe9a8' : '#fff';
    ctx.strokeStyle = selected ? '#e8a020' : '#d8cdb4';
    ctx.lineWidth = selected ? 3 : 1;
    roundRect(ctx, c.x, y, c.w, c.h, 10);
    ctx.fill(); ctx.stroke();
    drawPlant(ctx, key, 3, c.x + 34, y + c.h - 18, 0.8);
    text(ctx, crop.name, c.x + 62, y + 18, 17, '#3a2c18', 'left', 'bold');
    text(ctx, crop.desc, c.x + 62, y + 40, 12, '#7a6a4a');
    text(ctx, `own ${state.shop.seeds[key]} · ${crop.seedCost}🪙`, c.x + 62, y + 62, 13, '#5a4a30');
    ctx.fillStyle = '#2e7d32';
    roundRect(ctx, c.x + c.w - 62, y + c.h - 30, 52, 22, 6);
    ctx.fill();
    text(ctx, 'BUY', c.x + c.w - 36, y + c.h - 19, 12, '#fff', 'center', 'bold');
  });
  // Can gauge.
  const cy = c.y + 4 * (c.h + c.gap) + 30;
  text(ctx, `💧 Watering can: ${state.can}/${CONFIG.canCapacity}`, 16, cy, 15, '#2e6b8a', 'left', 'bold');
  ctx.fillStyle = '#d8e8f0';
  roundRect(ctx, 16, cy + 12, 220, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#3f9ed8';
  roundRect(ctx, 16, cy + 12, 220 * (state.can / CONFIG.canCapacity), 12, 6);
  ctx.fill();
  text(ctx, 'Refill free at the well (F)', 16, cy + 42, 12, '#7a6a4a');
  text(ctx, 'Keys: 1/2/3 tools · Q/W/E/R seeds', 16, cy + 66, 12, '#7a6a4a');
  text(ctx, 'Enter ends the day · P pause · M mute', 16, cy + 86, 12, '#7a6a4a');
}

function drawRightPanel(ctx, state) {
  const t = LAYOUT.toolBtn;
  const tools = [
    { key: 'plant', label: '🌱 Plant', hint: 'key 1' },
    { key: 'water', label: '💧 Water', hint: 'key 2' },
    { key: 'shovel', label: '🪓 Clear / compost', hint: 'key 3' },
  ];
  text(ctx, 'TOOLS', t.x, 100, 13, '#5a4a30', 'left', 'bold');
  tools.forEach((tool, idx) => {
    const y = t.y + idx * (t.h + t.gap);
    const sel = state.tool === tool.key;
    ctx.fillStyle = sel ? '#ffe9a8' : '#fff';
    ctx.strokeStyle = sel ? '#e8a020' : '#d8cdb4';
    ctx.lineWidth = sel ? 3 : 1;
    roundRect(ctx, t.x, y, t.w, t.h, 10);
    ctx.fill(); ctx.stroke();
    text(ctx, tool.label, t.x + 16, y + t.h / 2 - 8, 18, '#3a2c18', 'left', 'bold');
    text(ctx, tool.hint, t.x + t.w - 16, y + t.h / 2 - 8, 12, '#8a7a5a', 'right');
  });
  // Harvest basket.
  const hy = t.y + 3 * (t.h + t.gap) + 24;
  text(ctx, '🧺 HARVEST BASKET', t.x, hy, 13, '#5a4a30', 'left', 'bold');
  CROP_ORDER.forEach((key, idx) => {
    const y = hy + 20 + idx * 26;
    text(ctx, `${CROPS[key].plural}: ${state.shop.harvested[key]}`, t.x, y, 15, '#3a2c18');
  });
  text(ctx, `Total harvested: ${state.shop.soldCount}`, t.x, hy + 20 + 4 * 26, 14, '#7a6a4a');
  // Well + End Day.
  const w = LAYOUT.well;
  ctx.fillStyle = '#3f9ed8';
  roundRect(ctx, w.x, w.y, w.w, w.h, 10);
  ctx.fill();
  text(ctx, '⛲ Refill can (F)', w.x + w.w / 2, w.y + w.h / 2, 17, '#fff', 'center', 'bold');
  const e = LAYOUT.endDay;
  ctx.fillStyle = '#2e7d32';
  roundRect(ctx, e.x, e.y, e.w, e.h, 10);
  ctx.fill();
  text(ctx, '🌙 End Day (Enter)', e.x + e.w / 2, e.y + e.h / 2, 18, '#fff', 'center', 'bold');
  text(ctx, 'Crops grow overnight', e.x + e.w / 2, e.y + e.h + 22, 13, '#7a6a4a', 'center');
  text(ctx, 'on watered beds.', e.x + e.w / 2, e.y + e.h + 40, 13, '#7a6a4a', 'center');
}

function drawMessage(ctx, state) {
  ctx.fillStyle = '#2e4a2f';
  ctx.fillRect(0, CONFIG.canvasH - 38, CONFIG.canvasW, 38);
  text(ctx, state.message, 16, CONFIG.canvasH - 19, 15, '#fff');
  text(ctx, 'SUNPATCH · a make.fun gardening game', CONFIG.canvasW - 16, CONFIG.canvasH - 19, 12, '#9ab89a', 'right');
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.82)';
  ctx.fillRect(0, 0, CONFIG.canvasW, CONFIG.canvasH);
  text(ctx, '☀ SUNPATCH', CONFIG.canvasW / 2, 220, 72, '#ffd640', 'center', 'bold');
  text(ctx, 'Seven days. One garden. Grow the season star.', CONFIG.canvasW / 2, 290, 24, '#fff', 'center');
  text(ctx, 'Plant seeds · water the beds · harvest ripe crops · sell for coins', CONFIG.canvasW / 2, 330, 18, '#cfe8c9', 'center');
  text(ctx, 'Each day has a star crop worth DOUBLE — time your harvest for its day.', CONFIG.canvasW / 2, 360, 18, '#ffd640', 'center');
  text(ctx, 'Mouse or touch to play · keys 1/2/3 tools · Q/W/E/R seeds · Enter ends the day', CONFIG.canvasW / 2, 410, 16, '#e8f2e4', 'center');
  ctx.fillStyle = '#ffd640';
  roundRect(ctx, CONFIG.canvasW / 2 - 130, 450, 260, 60, 12);
  ctx.fill();
  text(ctx, '▶ Start planting', CONFIG.canvasW / 2, 481, 22, '#2e4a2f', 'center', 'bold');
  text(ctx, `Best score: ${state.best}`, CONFIG.canvasW / 2, 550, 15, '#cfe8c9', 'center');
}

function drawSummary(ctx, state) {
  const s = state.daySummary;
  ctx.fillStyle = 'rgba(20, 40, 20, 0.78)';
  ctx.fillRect(0, 0, CONFIG.canvasW, CONFIG.canvasH);
  ctx.fillStyle = '#f5efe0';
  roundRect(ctx, 390, 230, 500, 300, 16);
  ctx.fill();
  text(ctx, `Night ${s.day} — the garden slept`, 640, 280, 26, '#2e4a2f', 'center', 'bold');
  text(ctx, `${s.weather} · ${s.grew} beds grew · ${s.ripe} crops ripe now`, 640, 330, 18, '#5a4a30', 'center');
  text(ctx, `Coins: ${state.shop.coins} · Harvested: ${state.shop.soldCount}`, 640, 370, 18, '#5a4a30', 'center');
  text(ctx, `Tomorrow: Day ${s.nextDay} — star crop ${CROPS[state.calendar[s.nextDay - 1].star].name} ×2`, 640, 410, 17, '#2e7d32', 'center', 'bold');
  ctx.fillStyle = '#2e7d32';
  roundRect(ctx, 520, 450, 240, 52, 10);
  ctx.fill();
  text(ctx, '▶ Next day', 640, 477, 20, '#fff', 'center', 'bold');
}

function drawFestival(ctx, state) {
  const f = state.festival;
  ctx.fillStyle = '#2e4a2f';
  ctx.fillRect(0, 0, CONFIG.canvasW, CONFIG.canvasH);
  text(ctx, '🎉 HARVEST FESTIVAL 🎉', CONFIG.canvasW / 2, 150, 48, '#ffd640', 'center', 'bold');
  text(ctx, 'The season is over — the village weighs your harvest.', CONFIG.canvasW / 2, 205, 20, '#fff', 'center');
  text(ctx, `Score: ${f.score}`, CONFIG.canvasW / 2, 300, 40, '#fff', 'center', 'bold');
  text(ctx, `Rating: ${f.rating}`, CONFIG.canvasW / 2, 355, 26, '#ffd640', 'center', 'bold');
  text(ctx, `Coins earned: ${state.shop.earned}  ·  Crops harvested: ${state.shop.soldCount}`, CONFIG.canvasW / 2, 410, 19, '#cfe8c9', 'center');
  CROP_ORDER.forEach((key, idx) => {
    text(ctx, `${CROPS[key].plural}: ${state.shop.harvested[key]}`, CONFIG.canvasW / 2 - 180 + idx * 130, 460, 17, '#fff', 'center');
  });
  ctx.fillStyle = '#ffd640';
  roundRect(ctx, CONFIG.canvasW / 2 - 130, 520, 260, 60, 12);
  ctx.fill();
  text(ctx, '↻ Play again (R)', CONFIG.canvasW / 2, 551, 22, '#2e4a2f', 'center', 'bold');
  text(ctx, `Best score: ${state.best}`, CONFIG.canvasW / 2, 620, 15, '#cfe8c9', 'center');
}

export function render(ctx, state, input) {
  // Backdrop: sky, sun, fence, grass.
  const sky = ctx.createLinearGradient(0, 0, 0, CONFIG.canvasH);
  sky.addColorStop(0, '#a8d8e8');
  sky.addColorStop(0.5, '#cfe8c9');
  sky.addColorStop(1, '#8fbf6f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CONFIG.canvasW, CONFIG.canvasH);
  ctx.fillStyle = '#ffd640';
  ctx.beginPath(); ctx.arc(1180, 40, 26, 0, Math.PI * 2); ctx.fill();
  // Soil field behind the beds.
  ctx.fillStyle = '#7a5a38';
  roundRect(ctx, LAYOUT.grid.x - 14, LAYOUT.grid.y - 14, 4 * LAYOUT.grid.w + 3 * LAYOUT.grid.gap + 28, 3 * LAYOUT.grid.h + 2 * LAYOUT.grid.gap + 28, 16);
  ctx.fill();

  drawTopBar(ctx, state);
  // Side panels sit on a cream card.
  ctx.fillStyle = '#f5efe0';
  ctx.fillRect(0, LAYOUT.topH, LAYOUT.leftW, CONFIG.canvasH - LAYOUT.topH - 38);
  ctx.fillRect(LAYOUT.rightX, LAYOUT.topH, CONFIG.canvasW - LAYOUT.rightX, CONFIG.canvasH - LAYOUT.topH - 38);
  drawSeedPanel(ctx, state);
  drawRightPanel(ctx, state);
  for (let i = 0; i < state.plots.length; i++) drawPlot(ctx, state, i);
  drawMessage(ctx, state);

  // The watering can in hand: follows the cursor while the water tool is out.
  if (state.tool === 'water' && state.screen === 'playing' && input.mouse.inside) {
    drawCan(ctx, input.mouse.x, input.mouse.y - 8, 1);
  }

  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'summary') drawSummary(ctx, state);
  else if (state.screen === 'festival') drawFestival(ctx, state);
  else if (state.screen === 'paused') {
    ctx.fillStyle = 'rgba(20, 40, 20, 0.6)';
    ctx.fillRect(0, 0, CONFIG.canvasW, CONFIG.canvasH);
    text(ctx, 'Paused — press P to keep gardening', CONFIG.canvasW / 2, 400, 28, '#fff', 'center', 'bold');
  }
}
