// SUNPATCH — the season calendar: 7 days, one weather and one star crop per day.
// The star crop sells double on its day: the choice is what to plant now so it is
// ripe when its star day comes.
import { CONFIG, CROP_ORDER, WEATHER } from './config.js';
import { mulberry32, pick, shuffle } from './random.js';

const WEATHER_KEYS = ['sunny', 'sunny', 'cloudy', 'sunny', 'cloudy', 'rain', 'sunny'];

export function makeCalendar(seed) {
  const rng = mulberry32(seed);
  const days = [];
  const stars = shuffle(rng, CROP_ORDER.slice());
  for (let d = 0; d < CONFIG.daysInSeason; d++) {
    days.push({
      day: d + 1,
      weather: pick(rng, WEATHER_KEYS),
      star: stars[d % stars.length],
    });
  }
  // Day 1 is always gentle: sunny, star is the quick radish.
  days[0].weather = 'sunny';
  days[0].star = 'radish';
  return days;
}

export function weatherOf(calendar, day) {
  return WEATHER[calendar[day - 1].weather];
}

export function starOf(calendar, day) {
  return calendar[day - 1].star;
}
