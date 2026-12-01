// crops.js — the four crops of Sagebrush Seasons: their schedules, prices
// and favourite seasons. Growth is measured in growth points; a crop is
// mature once its progress reaches its days-to-harvest.

export const CROP_LIST = ['radish', 'carrot', 'pumpkin', 'sunflower'];

export const CROPS = {
  radish: {
    key: 'radish',
    name: 'Radish',
    days: 2,
    seedPrice: 3,
    sellPrice: 6,
    favorite: 'Spring',
    leaf: '#3f8f46',
    leafDark: '#2f6e35',
    fruit: '#d94f5c',
    fruitDark: '#a83744',
    blurb: 'Quick and cheap, best in Spring.',
  },
  carrot: {
    key: 'carrot',
    name: 'Carrot',
    days: 3,
    seedPrice: 4,
    sellPrice: 9,
    favorite: 'Summer',
    leaf: '#5da24a',
    leafDark: '#437a35',
    fruit: '#e8822e',
    fruitDark: '#b85f16',
    blurb: 'Steady earner, loves the Summer sun.',
  },
  pumpkin: {
    key: 'pumpkin',
    name: 'Pumpkin',
    days: 5,
    seedPrice: 7,
    sellPrice: 16,
    favorite: 'Autumn',
    leaf: '#4d8a3f',
    leafDark: '#38682e',
    fruit: '#e07b28',
    fruitDark: '#a85414',
    blurb: 'Slow and heavy, ripens in Autumn.',
  },
  sunflower: {
    key: 'sunflower',
    name: 'Sunflower',
    days: 7,
    seedPrice: 10,
    sellPrice: 22,
    favorite: 'Summer',
    leaf: '#4d8a3f',
    leafDark: '#38682e',
    fruit: '#f2c230',
    fruitDark: '#8a5a1d',
    blurb: 'The long bet, tallest in Summer.',
  },
};

/** Stage index from growth progress: 0 seed, 1 sprout, 2 young, 3 mature. */
export function stageOfPlot(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS[plot.crop];
  if (plot.progress >= crop.days) return 3;
  const stage = Math.floor((plot.progress / crop.days) * 4);
  return Math.max(0, Math.min(3, stage));
}

export function isMature(plot) {
  return plot.crop !== null && stageOfPlot(plot) === 3;
}

export function stageName(stage) {
  return ['Seed', 'Sprout', 'Young', 'Mature'][stage] ?? '';
}
