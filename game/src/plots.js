// SUNPATCH — the bed grid: 12 plots, each with a crop, moisture and soil.
import { CONFIG, SOIL_ORDER } from './config.js';

export function makePlots() {
  const plots = [];
  for (let i = 0; i < CONFIG.plotsCols * CONFIG.plotsRows; i++) {
    plots.push({ crop: null, progress: 0, moisture: 0, soil: 'rich' });
  }
  return plots;
}

export function plant(plot, cropKey) {
  if (plot.crop) return false;
  plot.crop = cropKey;
  plot.progress = 0;
  return true;
}

export function water(plot, can) {
  if (can <= 0) return 0;
  if (!plot.crop) return 0;
  if (plot.moisture >= 2) return 0; // already soaked
  plot.moisture = 2;
  return 1;
}

export function harvest(plot) {
  if (!plot.crop) return null;
  const cropKey = plot.crop;
  plot.crop = null;
  plot.progress = 0;
  plot.moisture = 0;
  // Every harvest tires the bed one step.
  const idx = SOIL_ORDER.indexOf(plot.soil);
  if (idx < SOIL_ORDER.length - 1) plot.soil = SOIL_ORDER[idx + 1];
  return cropKey;
}

export function compost(plot) {
  if (plot.soil === 'rich') return false;
  plot.soil = 'rich';
  return true;
}

// Overnight: moisture dries unless the weather holds it or it rained.
export function dryOvernight(plot, weather) {
  if (weather.freeWater) { plot.moisture = 2; return; }
  if (weather.holdMoisture) { plot.moisture = Math.max(0, plot.moisture - 1); return; }
  plot.moisture = 0;
}
