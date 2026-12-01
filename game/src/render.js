// render.js — every picture in Sagebrush Seasons, drawn in code on one
// canvas: sky, beds, crops at each growth stage, the gardener with the
// watering can, the season calendar, the inventories and the shop.

import { CROPS, CROP_LIST, stageOfPlot, stageName } from './crops.js';
import { SEASONS, seasonOfDay, dayInSeason, DAYS_PER_SEASON } from './seasons.js';
import { PLOT_COLS, PLOT_ROWS, HARVEST_GOAL, COMPOST_PRICE, scoreOf } from './state.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

// Geometry shared with input.js (hit testing uses the same rects).
export function plotRect(i) {
  const col = i % PLOT_COLS;
  const row = Math.floor(i / PLOT_COLS);
  return { x: 32 + col * 210, y: 124 + row * 142, w: 196, h: 128 };
}
export function seedSlotRect(i) {
  return { x: 32 + i * 204, y: 552, w: 190, h: 104 };
}
export const HARVEST_RECT = { x: 848, y: 552, w: 162, h: 104 };
export const SHOP_BUTTON = { x: 1024, y: 552, w: 224, h: 48 };
export const COMPOST_BUTTON = { x: 1024, y: 608, w: 224, h: 48 };
export const END_DAY_BUTTON = { x: 1128, y: 8, w: 120, h: 40 };
export const MUTE_BUTTON = { x: 1088, y: 8, w: 32, h: 40 };
export const GARDENER_RECT = { x: 876, y: 124, w: 372, h: 412 };
export const SUMMARY_RECT = { x: 390, y: 220, w: 500, h: 260 };

const SAGE = '#4e6e44';
const SAGE_DARK = '#3d5a3a';
const CREAM = '#f6eeda';
const TERRA = '#b5654a';
const GOLD = '#e8b93c';
const INK = '#2c2c22';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCoin(ctx, x, y, r) {
  ctx.fillStyle = GOLD;
  ellipse(ctx, x, y, r, r);
  ctx.fillStyle = '#b98a1d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r - 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#8a6410';
  ctx.font = `bold ${Math.round(r)}px Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('C', x, y + 1);
}

function drawMiniCrop(ctx, key, x, y, s) {
  const crop = CROPS[key];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (key === 'radish') {
    ctx.fillStyle = crop.fruit;
    ellipse(ctx, 0, 4, 9, 8);
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(-6, -12);
    ctx.moveTo(0, -2);
    ctx.lineTo(0, -14);
    ctx.moveTo(0, -2);
    ctx.lineTo(6, -12);
    ctx.stroke();
  } else if (key === 'carrot') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(-7, -2);
    ctx.lineTo(7, -2);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(-7, -12);
    ctx.moveTo(0, -2);
    ctx.lineTo(0, -14);
    ctx.moveTo(0, -2);
    ctx.lineTo(7, -12);
    ctx.stroke();
  } else if (key === 'pumpkin') {
    ctx.fillStyle = crop.fruit;
    ellipse(ctx, 0, 4, 12, 9);
    ctx.fillStyle = crop.fruitDark;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(0, 13);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.fillRect(-2, -8, 4, 5);
  } else {
    ctx.fillStyle = crop.fruit;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ellipse(ctx, Math.cos(a) * 8, Math.sin(a) * 8 - 2, 4, 4);
    }
    ctx.fillStyle = crop.fruitDark;
    ellipse(ctx, 0, -2, 6, 6);
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(0, 14);
    ctx.stroke();
  }
  ctx.restore();
}

/** A crop at a growth stage, drawn centred at (cx, cy) on its plot. */
export function drawCrop(ctx, key, stage, cx, cy) {
  const crop = CROPS[key];
  ctx.save();
  ctx.translate(cx, cy);
  if (stage === 0) {
    ctx.fillStyle = '#e8d9a0';
    ellipse(ctx, -12, 6, 3, 2);
    ellipse(ctx, 0, 8, 3, 2);
    ellipse(ctx, 12, 6, 3, 2);
    ctx.fillStyle = '#c9a86a';
    ctx.font = '11px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('seeds', 0, 24);
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(0, -8);
    ctx.stroke();
    leaf(ctx, 0, -4, 18, -0.7, crop.leaf);
    leaf(ctx, 0, -4, 18, 0.7, crop.leaf);
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(0, -18);
    ctx.stroke();
    leaf(ctx, 0, -6, 24, -0.9, crop.leaf);
    leaf(ctx, 0, -6, 24, -0.5, crop.leafDark);
    leaf(ctx, 0, -6, 24, 0.5, crop.leaf);
    leaf(ctx, 0, -6, 24, 0.9, crop.leafDark);
    if (key === 'pumpkin') {
      ctx.fillStyle = crop.fruit;
      ellipse(ctx, 0, 10, 10, 7);
    } else if (key === 'sunflower') {
      ctx.fillStyle = crop.fruit;
      ellipse(ctx, 0, -22, 7, 7);
    } else if (key === 'radish') {
      ctx.fillStyle = crop.fruit;
      ellipse(ctx, 0, 10, 6, 4);
    }
  } else {
    if (key === 'radish') {
      ctx.strokeStyle = crop.leafDark;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(-8, -26);
      ctx.moveTo(0, 4);
      ctx.lineTo(0, -30);
      ctx.moveTo(0, 4);
      ctx.lineTo(8, -26);
      ctx.stroke();
      leaf(ctx, -6, -18, 16, -0.8, crop.leaf);
      leaf(ctx, 6, -18, 16, 0.8, crop.leaf);
      ctx.fillStyle = crop.fruit;
      ellipse(ctx, 0, 10, 17, 14);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ellipse(ctx, -6, 4, 5, 3);
    } else if (key === 'carrot') {
      ctx.strokeStyle = crop.leafDark;
      ctx.lineWidth = 3;
      for (let a = -0.9; a <= 0.9; a += 0.45) {
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.lineTo(Math.sin(a) * 16, -26 - Math.abs(a) * 6);
        ctx.stroke();
      }
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.moveTo(-11, -2);
      ctx.lineTo(11, -2);
      ctx.lineTo(0, 20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = crop.fruitDark;
      ctx.fillRect(-8, 2, 16, 2);
      ctx.fillRect(-5, 8, 10, 2);
    } else if (key === 'pumpkin') {
      ctx.strokeStyle = crop.leafDark;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.quadraticCurveTo(-14, -6, -22, -16);
      ctx.stroke();
      leaf(ctx, -12, -8, 22, -0.6, crop.leaf);
      leaf(ctx, -4, -2, 20, 0.7, crop.leafDark);
      ctx.fillStyle = crop.fruit;
      ellipse(ctx, 2, 8, 26, 19);
      ctx.strokeStyle = crop.fruitDark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, -8);
      ctx.quadraticCurveTo(-14, 8, -10, 24);
      ctx.moveTo(12, -8);
      ctx.quadraticCurveTo(16, 8, 12, 24);
      ctx.stroke();
      ctx.fillStyle = '#6d8a3f';
      ctx.fillRect(0, -12, 5, 8);
    } else {
      ctx.strokeStyle = crop.leafDark;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(0, -26);
      ctx.stroke();
      leaf(ctx, 0, -2, 22, -0.9, crop.leaf);
      leaf(ctx, 0, 2, 22, 0.9, crop.leafDark);
      ctx.fillStyle = crop.fruit;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ellipse(ctx, Math.cos(a) * 15, -34 + Math.sin(a) * 15, 8, 8);
      }
      ctx.fillStyle = crop.fruitDark;
      ellipse(ctx, 0, -34, 11, 11);
      ctx.fillStyle = '#5a3a12';
      ellipse(ctx, -3, -37, 2, 2);
      ellipse(ctx, 4, -32, 2, 2);
      ellipse(ctx, -4, -30, 2, 2);
    }
  }
  ctx.restore();
}

function drawSnail(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c9a06a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8643c';
  ctx.beginPath();
  ctx.arc(-2, -6, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a4526';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-2, -6, 5, 0, Math.PI * 1.5);
  ctx.stroke();
  ctx.strokeStyle = '#c9a06a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, -4);
  ctx.lineTo(14, -12);
  ctx.moveTo(12, -4);
  ctx.lineTo(16, -10);
  ctx.stroke();
  ctx.restore();
}

/** The gardener, feet at (x, y), holding the watering can out to the left. */
export function drawGardener(ctx, x, y, scale, watering, goldenCan = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // boots and legs
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-16, -52, 13, 50);
  ctx.fillRect(3, -52, 13, 50);
  ctx.fillStyle = '#3d2716';
  ctx.fillRect(-18, -6, 17, 8);
  ctx.fillRect(1, -6, 17, 8);
  // shirt and apron
  ctx.fillStyle = '#7a9b6d';
  roundRect(ctx, -24, -118, 48, 70, 10);
  ctx.fill();
  ctx.fillStyle = TERRA;
  roundRect(ctx, -20, -96, 40, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#8f4520';
  ctx.fillRect(-20, -96, 40, 6);
  // head
  ctx.fillStyle = '#e8b88a';
  ellipse(ctx, 0, -138, 17, 18);
  ctx.fillStyle = '#2c2c22';
  ellipse(ctx, -6, -140, 2, 2);
  ellipse(ctx, 6, -140, 2, 2);
  ctx.strokeStyle = '#7a4526';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -130, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // straw hat
  ctx.fillStyle = '#e8c96a';
  ellipse(ctx, 0, -152, 30, 7);
  ctx.fillStyle = '#d9b84a';
  ctx.beginPath();
  ctx.arc(0, -154, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = TERRA;
  ctx.fillRect(-15, -158, 30, 5);
  // arm reaching left, holding the watering can
  ctx.strokeStyle = '#7a9b6d';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -108);
  ctx.lineTo(-52, -92);
  ctx.stroke();
  ctx.fillStyle = '#e8b88a';
  ellipse(ctx, -54, -91, 7, 7);
  drawWateringCan(ctx, -78, -96, watering, goldenCan);
  // other arm resting
  ctx.strokeStyle = '#7a9b6d';
  ctx.beginPath();
  ctx.moveTo(18, -108);
  ctx.lineTo(26, -66);
  ctx.stroke();
  ctx.fillStyle = '#e8b88a';
  ellipse(ctx, 26, -64, 7, 7);
  ctx.restore();
}

function drawWateringCan(ctx, x, y, watering, goldenCan = false) {
  ctx.save();
  ctx.translate(x, y);
  if (watering) ctx.rotate(-0.18);
  const canBody = goldenCan ? '#e8b93c' : '#5b8fb0';
  const canDark = goldenCan ? '#b98a1d' : '#4a7a99';
  // body
  ctx.fillStyle = canBody;
  roundRect(ctx, -20, -16, 40, 32, 8);
  ctx.fill();
  ctx.fillStyle = canDark;
  ctx.fillRect(-20, -16, 40, 8);
  // spout pointing down-left
  ctx.strokeStyle = canBody;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, -4);
  ctx.lineTo(-38, 6);
  ctx.stroke();
  // rose head
  ctx.fillStyle = canDark;
  ellipse(ctx, -40, 8, 7, 5);
  // handle
  ctx.strokeStyle = '#3d5a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(22, 0, 12, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  // water drops when tilted
  if (watering) {
    ctx.fillStyle = '#7fc4e8';
    ellipse(ctx, -40, 20, 3, 5);
    ellipse(ctx, -34, 30, 3, 5);
    ellipse(ctx, -44, 32, 2, 4);
  }
  ctx.restore();
}

function drawWeatherIcon(ctx, weather, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (weather === 'Sunny') {
    ctx.fillStyle = GOLD;
    ellipse(ctx, 0, 0, 10, 10);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
      ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
      ctx.stroke();
    }
  } else if (weather === 'Cloudy') {
    ctx.fillStyle = '#e8e8e8';
    ellipse(ctx, -6, 2, 10, 7);
    ellipse(ctx, 6, 0, 11, 8);
    ellipse(ctx, 0, -4, 9, 6);
  } else {
    ctx.fillStyle = '#b8c8d8';
    ellipse(ctx, -6, -2, 10, 7);
    ellipse(ctx, 6, -4, 11, 8);
    ctx.strokeStyle = '#5b8fb0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, 8);
    ctx.lineTo(-12, 16);
    ctx.moveTo(0, 8);
    ctx.lineTo(-2, 16);
    ctx.moveTo(10, 8);
    ctx.lineTo(8, 16);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCalendar(ctx, state) {
  const season = seasonOfDay(state.day);
  ctx.fillStyle = '#efe6c8';
  roundRect(ctx, 16, 60, 1248, 58, 10);
  ctx.fill();
  ctx.fillStyle = SAGE_DARK;
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SEASON', 30, 78);
  ctx.fillText('CALENDAR', 30, 96);
  const cellW = 34;
  const pitch = 37;
  const x0 = 170;
  SEASONS.forEach((s, si) => {
    const gx = x0 + si * 7 * pitch;
    ctx.fillStyle = s.deep;
    ctx.font = 'bold 12px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.name.toUpperCase(), gx + 3 * pitch + cellW / 2, 70);
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const dayNum = si * DAYS_PER_SEASON + d + 1;
      const cx = gx + d * pitch;
      const cy = 78;
      const isToday = dayNum === state.day;
      const isPast = dayNum < state.day;
      ctx.fillStyle = isToday ? GOLD : isPast ? '#d8cba4' : s.color;
      roundRect(ctx, cx, cy, cellW, 30, 6);
      ctx.fill();
      if (isToday) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        roundRect(ctx, cx, cy, cellW, 30, 6);
        ctx.stroke();
      }
      ctx.fillStyle = isToday ? INK : '#ffffff';
      ctx.font = `${isToday ? 'bold ' : ''}13px Verdana, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(dayNum), cx + cellW / 2, cy + 16);
    }
  });
  ctx.fillStyle = SAGE_DARK;
  ctx.font = '12px Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${season.name} · day ${dayInSeason(state.day)} of 7`, 1252, 70);
}

function drawHud(ctx, state) {
  ctx.fillStyle = SAGE_DARK;
  ctx.fillRect(0, 0, VIEW_W, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Sagebrush Seasons', 24, 29);
  drawCoin(ctx, 330, 28, 13);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px Verdana, sans-serif';
  ctx.fillText(`${state.coins}`, 350, 29);
  ctx.fillStyle = '#cfe8c0';
  ctx.font = '16px Verdana, sans-serif';
  ctx.fillText(`Score ${scoreOf(state)}`, 430, 29);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px Verdana, sans-serif';
  ctx.textAlign = 'center';
  const season = seasonOfDay(state.day);
  ctx.fillText(`Day ${state.day} · ${season.name}`, 800, 29);
  drawWeatherIcon(ctx, state.weather, 950, 28);
  ctx.fillStyle = '#ffffff';
  ctx.font = '16px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.weather, 968, 29);
  // mute button
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, MUTE_BUTTON.x, MUTE_BUTTON.y, MUTE_BUTTON.w, MUTE_BUTTON.h, 8);
  ctx.fill();
  ctx.fillStyle = SAGE_DARK;
  ctx.font = 'bold 16px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? 'X' : 'M', MUTE_BUTTON.x + 16, MUTE_BUTTON.y + 21);
  // end day button
  ctx.fillStyle = GOLD;
  roundRect(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h, 8);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = 'bold 16px Verdana, sans-serif';
  ctx.fillText('End Day', END_DAY_BUTTON.x + 60, END_DAY_BUTTON.y + 21);
}

function drawPlots(ctx, state, now) {
  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    const r = plotRect(i);
    const hovered = state.hoverPlot === i;
    const soil = plot.moisture === 2 ? '#5f3d28' : plot.moisture === 1 ? '#7d5236' : '#a9805e';
    ctx.fillStyle = hovered ? '#d9c08a' : '#c9a86a';
    roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
    ctx.fill();
    ctx.fillStyle = soil;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    // furrows
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let f = 1; f < 4; f++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + (r.h / 4) * f);
      ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * f);
      ctx.stroke();
    }
    if (plot.crop) {
      const stage = stageOfPlot(plot);
      drawCrop(ctx, plot.crop, stage, r.x + r.w / 2, r.y + r.h / 2 + 8);
      // stage label, sized to its text so long names never spill out
      const label = `${CROPS[plot.crop].name} · ${stageName(stage)}`;
      ctx.font = '11px Verdana, sans-serif';
      const labelW = ctx.measureText(label).width + 14;
      ctx.fillStyle = 'rgba(44,44,34,0.85)';
      roundRect(ctx, r.x + 8, r.y + 8, labelW, 20, 5);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, r.x + 15, r.y + 19);
      if (stage === 3) {
        ctx.fillStyle = GOLD;
        roundRect(ctx, r.x + r.w - 78, r.y + 8, 70, 20, 5);
        ctx.fill();
        ctx.fillStyle = INK;
        ctx.font = 'bold 11px Verdana, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('HARVEST!', r.x + r.w - 43, r.y + 19);
      }
      if (plot.moisture === 2) {
        ctx.fillStyle = '#7fc4e8';
        ellipse(ctx, r.x + r.w - 16, r.y + r.h - 16, 6, 8);
      }
      if (plot.snail) drawSnail(ctx, r.x + r.w - 30, r.y + r.h - 26);
    } else if (hovered && state.tool === 'seed') {
      ctx.globalAlpha = 0.55;
      drawMiniCrop(ctx, state.selected, r.x + r.w / 2, r.y + r.h / 2, 2.2);
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(44,44,34,0.8)';
      ctx.font = '12px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Plant ${CROPS[state.selected].name}`, r.x + r.w / 2, r.y + r.h - 14);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.font = '12px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty bed', r.x + r.w / 2, r.y + r.h / 2);
    }
    // compost marker
    if (plot.compostToday) {
      ctx.fillStyle = '#6d8a3f';
      ctx.font = 'bold 11px Verdana, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('+compost', r.x + r.w - 8, r.y + r.h - 8);
    }
  }
  // watering droplets
  for (const d of state.droplets) {
    ctx.fillStyle = 'rgba(127,196,232,0.9)';
    ellipse(ctx, d.x, d.y, 3, 5);
  }
  void now;
}

function drawGardenerPanel(ctx, state, now) {
  const r = GARDENER_RECT;
  const season = seasonOfDay(state.day);
  ctx.fillStyle = state.night ? '#2e3d55' : season.sky;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  // fence
  ctx.fillStyle = state.night ? '#3a4a63' : '#c9a86a';
  ctx.fillRect(r.x + 12, r.y + 330, r.w - 24, 10);
  ctx.fillRect(r.x + 12, r.y + 356, r.w - 24, 10);
  for (let px = r.x + 22; px < r.x + r.w - 20; px += 34) {
    ctx.fillRect(px, r.y + 318, 10, 62);
  }
  // ground
  ctx.fillStyle = state.night ? '#24303f' : season.ground;
  ctx.fillRect(r.x, r.y + 372, r.w, 40);
  ctx.fillStyle = '#8a5a3b';
  ctx.fillRect(r.x, r.y + 372, r.w, 6);
  // sun / moon, top-left corner so it never covers the caption text
  if (state.night) {
    ctx.fillStyle = '#f2ead0';
    ellipse(ctx, r.x + 34, r.y + 40, 16, 16);
  } else {
    ctx.fillStyle = GOLD;
    ellipse(ctx, r.x + 34, r.y + 40, 16, 16);
  }
  if (state.shopOpen) {
    drawShop(ctx, state, r);
  } else {
    drawGardener(ctx, r.x + 210, r.y + 372, 1.05, state.watering, state.goldenCan);
    // gardener caption + selected tool
    ctx.fillStyle = state.night ? '#dfeaf2' : INK;
    ctx.font = 'bold 15px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sage, your gardener', r.x + r.w / 2, r.y + 24);
    ctx.font = '13px Verdana, sans-serif';
    ctx.fillStyle = state.night ? '#b8c8d8' : '#5a5a48';
    const toolText =
      state.tool === 'seed'
        ? `Holding ${CROPS[state.selected].name} seeds — click a bed to plant`
        : state.tool === 'compost'
          ? 'Holding compost — click a crop to feed it'
          : 'Holding the watering can — click a crop to water';
    ctx.fillText(toolText, r.x + r.w / 2, r.y + 44);
    // season order bar: deliver one of each listed crop before the season ends
    const obY = r.y + 58;
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    roundRect(ctx, r.x + 20, obY, r.w - 40, 36, 8);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = 'bold 11px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SEASON ORDER', r.x + 32, obY + 19);
    state.order.needed.forEach((key, i) => {
      const ix = r.x + 140 + i * 34;
      const done = state.order.done.includes(key);
      ctx.globalAlpha = done ? 1 : 0.45;
      drawMiniCrop(ctx, key, ix, obY + 18, 1.1);
      ctx.globalAlpha = 1;
      if (done) {
        ctx.strokeStyle = '#2f6e35';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ix - 7, obY + 18);
        ctx.lineTo(ix - 2, obY + 23);
        ctx.lineTo(ix + 8, obY + 10);
        ctx.stroke();
      }
    });
    ctx.fillStyle = state.goldenCan ? '#8a6410' : '#5a5a48';
    ctx.font = 'bold 11px Verdana, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(state.goldenCan ? 'Golden Can!' : 'Golden Can +15c', r.x + r.w - 30, obY + 19);
  }
  void now;
}

function drawShop(ctx, state, panel) {
  // mini gardener on the left, shop list on the right
  drawGardener(ctx, panel.x + 66, panel.y + 372, 0.62, state.watering, state.goldenCan);
  const lx = panel.x + 128;
  ctx.fillStyle = INK;
  ctx.font = 'bold 16px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEED SHOP  (B to close)', lx, panel.y + 26);
  ctx.font = '12px Verdana, sans-serif';
  ctx.fillStyle = '#5a5a48';
  ctx.fillText('Click a row to buy.', lx, panel.y + 46);
  CROP_LIST.forEach((key, i) => {
    const crop = CROPS[key];
    const y = panel.y + 66 + i * 62;
    const afford = state.coins >= crop.seedPrice;
    ctx.fillStyle = afford ? '#ffffff' : '#e8e0c8';
    roundRect(ctx, lx, y, 228, 52, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected === key ? GOLD : '#c9b98a';
    ctx.lineWidth = state.selected === key ? 3 : 1;
    roundRect(ctx, lx, y, 228, 52, 8);
    ctx.stroke();
    drawMiniCrop(ctx, key, lx + 26, y + 26, 1.4);
    ctx.fillStyle = INK;
    ctx.font = 'bold 14px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, lx + 48, y + 20);
    ctx.font = '12px Verdana, sans-serif';
    ctx.fillStyle = '#5a5a48';
    ctx.fillText(`${crop.days}d · sells ${crop.sellPrice}c`, lx + 48, y + 38);
    drawCoin(ctx, lx + 182, y + 26, 10);
    ctx.fillStyle = INK;
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(String(crop.seedPrice), lx + 195, y + 31);
  });
  const cy = panel.y + 66 + 4 * 62;
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, lx, cy, 228, 52, 8);
  ctx.fill();
  ctx.strokeStyle = '#c9b98a';
  ctx.lineWidth = 1;
  roundRect(ctx, lx, cy, 228, 52, 8);
  ctx.stroke();
  ctx.fillStyle = '#6d4a2a';
  ellipse(ctx, lx + 26, cy + 28, 12, 8);
  ctx.fillStyle = INK;
  ctx.font = 'bold 14px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Compost', lx + 48, cy + 20);
  ctx.font = '12px Verdana, sans-serif';
  ctx.fillStyle = '#5a5a48';
  ctx.fillText(`+1 growth · you have ${state.compost}`, lx + 48, cy + 38);
  drawCoin(ctx, lx + 182, cy + 26, 10);
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.fillText(String(COMPOST_PRICE), lx + 195, cy + 31);
}

export function shopRowRect(i) {
  // i: 0..3 crops, 4 compost — inside the gardener panel, shop list column.
  return { x: GARDENER_RECT.x + 128, y: GARDENER_RECT.y + 66 + i * 62, w: 228, h: 52 };
}

function drawInventory(ctx, state) {
  // seed slots
  CROP_LIST.forEach((key, i) => {
    const crop = CROPS[key];
    const r = seedSlotRect(i);
    const selected = state.selected === key && state.tool === 'seed';
    ctx.fillStyle = selected ? '#fff3c8' : '#efe6c8';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? GOLD : '#c9b98a';
    ctx.lineWidth = selected ? 4 : 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    drawMiniCrop(ctx, key, r.x + 30, r.y + 34, 1.8);
    ctx.fillStyle = INK;
    ctx.font = 'bold 15px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, r.x + 56, r.y + 26);
    ctx.font = '13px Verdana, sans-serif';
    ctx.fillStyle = '#5a5a48';
    ctx.fillText(`Seeds: ${state.seeds[key]}`, r.x + 56, r.y + 48);
    ctx.fillText(`Key ${i + 1} · ${crop.seedPrice}c`, r.x + 56, r.y + 70);
    ctx.fillStyle = crop.favorite === seasonOfDay(state.day).name ? '#2f6e35' : '#8a7a5a';
    ctx.font = 'bold 12px Verdana, sans-serif';
    ctx.fillText(
      crop.favorite === seasonOfDay(state.day).name ? `★ in season!` : `likes ${crop.favorite}`,
      r.x + 56,
      r.y + 90,
    );
  });
  // harvest box
  const h = HARVEST_RECT;
  ctx.fillStyle = '#efe6c8';
  roundRect(ctx, h.x, h.y, h.w, h.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9b98a';
  ctx.lineWidth = 2;
  roundRect(ctx, h.x, h.y, h.w, h.h, 10);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('HARVEST', h.x + 12, h.y + 20);
  CROP_LIST.forEach((key, i) => {
    drawMiniCrop(ctx, key, h.x + 22 + i * 38, h.y + 44, 1.1);
    ctx.fillStyle = INK;
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(state.harvest[key]), h.x + 22 + i * 38, h.y + 68);
  });
  ctx.fillStyle = state.harvested >= HARVEST_GOAL ? '#2f6e35' : '#5a5a48';
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    state.harvested >= HARVEST_GOAL
      ? 'Master Gardener!'
      : `Goal: ${state.harvested}/${HARVEST_GOAL} harvests`,
    h.x + h.w / 2,
    h.y + 90,
  );
  // shop + compost buttons
  ctx.fillStyle = state.shopOpen ? TERRA : SAGE;
  roundRect(ctx, SHOP_BUTTON.x, SHOP_BUTTON.y, SHOP_BUTTON.w, SHOP_BUTTON.h, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.shopOpen ? 'Close Shop (B)' : 'Seed Shop (B)', SHOP_BUTTON.x + 112, SHOP_BUTTON.y + 25);
  ctx.fillStyle = '#6d4a2a';
  roundRect(ctx, COMPOST_BUTTON.x, COMPOST_BUTTON.y, COMPOST_BUTTON.w, COMPOST_BUTTON.h, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.fillText(`Compost x${state.compost} — use (C)`, COMPOST_BUTTON.x + 112, COMPOST_BUTTON.y + 25);
  // help / message line on a cream pill so it reads day and night
  ctx.font = '14px Verdana, sans-serif';
  const msgW = ctx.measureText(state.message).width + 28;
  ctx.fillStyle = '#efe6c8';
  roundRect(ctx, VIEW_W / 2 - msgW / 2, 676, msgW, 26, 13);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.fillText(state.message, VIEW_W / 2, 694);
}

function drawSummary(ctx, state) {
  if (!state.summary) return;
  ctx.fillStyle = 'rgba(30,40,25,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const r = SUMMARY_RECT;
  ctx.fillStyle = CREAM;
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 22px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.summary.title, r.x + r.w / 2, r.y + 44);
  ctx.font = '15px Verdana, sans-serif';
  state.summary.lines.forEach((line, i) => {
    ctx.fillText(line, r.x + r.w / 2, r.y + 84 + i * 26);
  });
  drawWeatherIcon(ctx, state.summary.weather, r.x + r.w / 2 - 60, r.y + 84 + state.summary.lines.length * 26 + 14);
  ctx.fillStyle = INK;
  ctx.font = '15px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Tomorrow: ${state.summary.weather}`, r.x + r.w / 2 - 40, r.y + 84 + state.summary.lines.length * 26 + 20);
  ctx.fillStyle = SAGE;
  roundRect(ctx, r.x + 170, r.y + r.h - 58, 160, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Continue', r.x + 250, r.y + r.h - 32);
}

function drawSnow(ctx, state, now) {
  if (!state.night) return;
  ctx.fillStyle = 'rgba(20,28,44,0.35)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const f of state.flakes) {
    const y = (f.y + now * f.speed * 0.02) % VIEW_H;
    const x = (f.x + Math.sin(now * 0.001 + f.phase) * 12 + VIEW_W) % VIEW_W;
    ellipse(ctx, x, y, f.r, f.r);
  }
}

function updateDroplets(state) {
  for (const d of state.droplets) {
    d.y += d.vy;
    d.life -= 0.05;
  }
  state.droplets = state.droplets.filter((d) => d.life > 0 && d.y < 560);
  if (state.watering && performance.now() > state.wateringUntil) state.watering = false;
}

/** Draw one frame of the whole game. */
export function drawGame(ctx, state, now) {
  updateDroplets(state);
  const season = seasonOfDay(state.day);
  // sky over the whole canvas
  ctx.fillStyle = state.night ? '#2e3d55' : season.sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawHud(ctx, state);
  drawCalendar(ctx, state);
  drawPlots(ctx, state, now);
  drawGardenerPanel(ctx, state, now);
  drawSnow(ctx, state, now);
  drawInventory(ctx, state);
  drawSummary(ctx, state);
}
