// SUNPATCH — tuning and crop table. One place for every number the game balances on.
export const CONFIG = {
  title: 'SUNPATCH',
  subtitle: 'Seven days. One garden. Grow the season star.',
  seasonName: 'Autumn',
  daysInSeason: 7,
  plotsCols: 4,
  plotsRows: 3,
  startCoins: 20,
  startSeeds: { radish: 2, carrot: 1, sunflower: 0, pumpkin: 0 },
  canCapacity: 8,
  compostCost: 3,
  canvasW: 1280,
  canvasH: 800,
};

// Every crop: what it costs, how long it takes, what it pays, how thirsty it is.
// The tension: radish pays fast and small, pumpkin pays big but needs four watered nights.
export const CROPS = {
  radish: {
    name: 'Radish', plural: 'Radishes', key: '1',
    seedCost: 2, growDays: 1, sellPrice: 5, waterNeed: 1,
    color: '#e2543e', leaf: '#4d9b4d', desc: '1 day · quick cash',
  },
  carrot: {
    name: 'Carrot', plural: 'Carrots', key: '2',
    seedCost: 4, growDays: 2, sellPrice: 12, waterNeed: 1,
    color: '#f28c28', leaf: '#3f8f3f', desc: '2 days · steady',
  },
  sunflower: {
    name: 'Sunflower', plural: 'Sunflowers', key: '3',
    seedCost: 6, growDays: 3, sellPrice: 22, waterNeed: 2,
    color: '#f2c230', leaf: '#4d8f3a', desc: '3 days · tall gold',
  },
  pumpkin: {
    name: 'Pumpkin', plural: 'Pumpkins', key: '4',
    seedCost: 10, growDays: 4, sellPrice: 45, waterNeed: 2,
    color: '#e8722a', leaf: '#2f7d32', desc: '4 days · the big one',
  },
};
export const CROP_ORDER = ['radish', 'carrot', 'sunflower', 'pumpkin'];

// Weather: sunny dries beds out, cloudy holds moisture, rain waters everything free.
export const WEATHER = {
  sunny: { name: 'Sunny', icon: '☀', holdMoisture: false, freeWater: false },
  cloudy: { name: 'Cloudy', icon: '☁', holdMoisture: true, freeWater: false },
  rain: { name: 'Rain', icon: '☂', holdMoisture: true, freeWater: true },
};

// Soil: every harvest tires the bed one step; tired soil grows at half speed.
// Compost (3 coins) restores a bed to rich. Soil carries between days.
export const SOIL = {
  rich: { name: 'Rich', growth: 1, color: '#5a3d24' },
  ok: { name: 'Tired', growth: 0.5, color: '#6e4f30' },
  poor: { name: 'Spent', growth: 0.25, color: '#7d6242' },
};
export const SOIL_ORDER = ['rich', 'ok', 'poor'];
