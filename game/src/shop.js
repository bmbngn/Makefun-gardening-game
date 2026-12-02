// SUNPATCH — the seed shop and the harvest basket: coins in, crops out.
import { CONFIG, CROPS, CROP_ORDER } from './config.js';

export function makeShop() {
  return {
    coins: CONFIG.startCoins,
    seeds: { ...CONFIG.startSeeds },
    harvested: { radish: 0, carrot: 0, sunflower: 0, pumpkin: 0 },
    earned: 0,
    soldCount: 0,
  };
}

export function buySeed(shop, cropKey) {
  const cost = CROPS[cropKey].seedCost;
  if (shop.coins < cost) return false;
  shop.coins -= cost;
  shop.seeds[cropKey] += 1;
  return true;
}

export function useSeed(shop, cropKey) {
  if (shop.seeds[cropKey] <= 0) return false;
  shop.seeds[cropKey] -= 1;
  return true;
}

export function sellCrop(shop, cropKey, value) {
  shop.coins += value;
  shop.earned += value;
  shop.soldCount += 1;
  shop.harvested[cropKey] += 1;
}

export function totalHarvested(shop) {
  return CROP_ORDER.reduce((n, k) => n + shop.harvested[k], 0);
}

// Final score: coins earned selling plus 10 per crop harvested.
export function finalScore(shop) {
  return shop.earned + totalHarvested(shop) * 10;
}

export function ratingFor(score) {
  if (score >= 400) return 'MASTER GARDENER';
  if (score >= 250) return 'GREEN THUMB';
  if (score >= 120) return 'STEADY GROWER';
  return 'SPROUT';
}
