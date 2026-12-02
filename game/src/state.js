// SUNPATCH — game state: screens, the day loop, and the night's growth.
// Screens: title → playing → day summary (overlay) → festival (final) → title.
import { CONFIG, CROPS } from './config.js';
import { makePlots, plant as plotPlant, water as plotWater, harvest as plotHarvest, compost as plotCompost, dryOvernight } from './plots.js';
import { nightGrowth, isRipe, sellValue } from './crops.js';
import { makeCalendar, weatherOf, starOf } from './calendar.js';
import { makeShop, buySeed, useSeed, sellCrop, finalScore, ratingFor } from './shop.js';

export function newGame(seed = 20261201) {
  return {
    screen: 'title',
    day: 1,
    calendar: makeCalendar(seed),
    plots: makePlots(),
    shop: makeShop(),
    can: CONFIG.canCapacity,
    tool: 'plant',
    selectedSeed: 'radish',
    message: 'Welcome to Sunpatch!',
    daySummary: null,
    best: 0,
  };
}

export function todayWeather(state) {
  return weatherOf(state.calendar, state.day);
}

export function todayStar(state) {
  return starOf(state.calendar, state.day);
}

// --- player actions (return a message string or null) ---
export function doPlant(state, i) {
  const plot = state.plots[i];
  if (plot.crop) return 'That bed is already planted.';
  if (!useSeed(state.shop, state.selectedSeed)) return `No ${CROPS[state.selectedSeed].name} seeds — buy some!`;
  plotPlant(plot, state.selectedSeed);
  return `${CROPS[state.selectedSeed].name} planted. Water it!`;
}

export function doWater(state, i) {
  const plot = state.plots[i];
  if (!plot.crop) return 'Nothing planted here yet.';
  if (state.can <= 0) return 'Can is empty — refill at the well!';
  if (plotWater(plot, state.can) === 0) return 'Already soaked.';
  state.can -= 1;
  return 'Watered. It will grow tonight.';
}

export function doHarvest(state, i) {
  const plot = state.plots[i];
  if (!plot.crop) return 'Nothing to harvest here.';
  if (!isRipe(plot.crop, plot.progress)) return 'Not ripe yet — give it a night.';
  const cropKey = plotHarvest(plot);
  const value = sellValue(cropKey, cropKey === todayStar(state));
  sellCrop(state.shop, cropKey, value);
  return `${CROPS[cropKey].name} sold for ${value} coins${cropKey === todayStar(state) ? ' — STAR CROP ×2!' : ''}!`;
}

export function doCompost(state, i) {
  const plot = state.plots[i];
  if (state.shop.coins < CONFIG.compostCost) return 'Compost costs 3 coins.';
  if (!plotCompost(plot)) return 'That soil is already rich.';
  state.shop.coins -= CONFIG.compostCost;
  return 'Soil restored to rich.';
}

export function doBuySeed(state, cropKey) {
  if (!buySeed(state.shop, cropKey)) return `Not enough coins for ${CROPS[cropKey].name} seeds.`;
  return `Bought a ${CROPS[cropKey].name} seed.`;
}

export function doRefill(state) {
  if (state.can >= CONFIG.canCapacity) return 'Can is already full.';
  state.can = CONFIG.canCapacity;
  return 'Can refilled at the well.';
}

// --- the day ends: crops grow on watered beds, weather turns, next day dawns ---
export function endDay(state) {
  const weather = todayWeather(state);
  let grew = 0;
  let ripe = 0;
  for (const plot of state.plots) {
    const g = nightGrowth(plot, weather);
    if (g > 0) {
      plot.progress = Math.min(plot.progress + g, CROPS[plot.crop].growDays);
      grew++;
      if (isRipe(plot.crop, plot.progress)) ripe++;
    }
    dryOvernight(plot, weather);
  }
  state.can = CONFIG.canCapacity;
  const summary = {
    day: state.day,
    grew,
    ripe,
    weather: weather.name,
    nextDay: state.day + 1,
  };
  state.daySummary = summary;
  if (state.day >= CONFIG.daysInSeason) {
    state.screen = 'festival';
    const score = finalScore(state.shop);
    state.best = Math.max(state.best, score);
    state.festival = { score, rating: ratingFor(score) };
  } else {
    state.day += 1;
    state.screen = 'summary';
  }
  return summary;
}

export function dismissSummary(state) {
  state.daySummary = null;
  state.screen = 'playing';
}
