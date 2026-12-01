// seasons.js — the four-season calendar, season growth speeds and weather.
// A garden year is 28 days: 7 days per season, Spring first.

export const SEASONS = [
  { name: 'Spring', color: '#7fae62', deep: '#4e7a3e', sky: '#cfe8c0', ground: '#9dbb7e' },
  { name: 'Summer', color: '#e0a83c', deep: '#a5761d', sky: '#ffe9a8', ground: '#c9b06a' },
  { name: 'Autumn', color: '#c96f3b', deep: '#8f4520', sky: '#f2c99b', ground: '#b98a5e' },
  { name: 'Winter', color: '#7fa8c9', deep: '#4d7396', sky: '#cdd9e8', ground: '#a9bcc9' },
];

export const DAYS_PER_SEASON = 7;
export const DAYS_PER_YEAR = 28;

/** Season object for a 1-based day number (1..28). */
export function seasonOfDay(day) {
  const index = Math.max(0, Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON)));
  return SEASONS[index];
}

/** Day number inside its season (1..7). */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Growth speed multiplier per season. */
export const SEASON_SPEED = {
  Spring: 1,
  Summer: 1.25,
  Autumn: 1,
  Winter: 0.5,
};

/** Roll tomorrow's weather: Sunny 50%, Cloudy 30%, Rainy 20%. */
export function rollWeather() {
  const roll = Math.random();
  if (roll < 0.5) return 'Sunny';
  if (roll < 0.8) return 'Cloudy';
  return 'Rainy';
}
