// SUNPATCH — crop growth: stages, ripeness, and what a night of growth does.
import { CROPS, SOIL } from './config.js';

// Growth stages, 0..3: seed, sprout, growing, ripe. progress is in "watered nights".
export function stageOf(cropKey, progress) {
  const crop = CROPS[cropKey];
  if (progress >= crop.growDays) return 3;
  if (progress >= crop.growDays * 0.66) return 2;
  if (progress >= 1 || progress >= crop.growDays * 0.33) return 1;
  return 0;
}

export function isRipe(cropKey, progress) {
  return progress >= CROPS[cropKey].growDays;
}

// One night's growth for a planted plot: only if the bed was watered (or it rained).
// Tired soil grows slower. Returns the progress gained.
export function nightGrowth(plot, weather) {
  if (!plot.crop) return 0;
  const watered = plot.moisture > 0 || weather.freeWater;
  if (!watered) return 0;
  return SOIL[plot.soil].growth;
}

export function sellValue(cropKey, isStar) {
  const base = CROPS[cropKey].sellPrice;
  return isStar ? base * 2 : base;
}
