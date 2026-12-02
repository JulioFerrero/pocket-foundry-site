// The tilt is drawn into the pixels: a picture turned by the browser has edges finer than its own pixels.
//   node art/button_icons.mjs   ->   public/icons/f-droid.png and obtainium.png
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const TILT = 10;
const GEM = 'm 109.8808,153.22596 c -0.73146,-0.38777 -5.00657,-2.75679 -25.032416,-13.87149 -5.57273,-3.09297 -10.93823,-6.06723 -11.92332,-6.60948 -2.23728,-1.23152 -2.58105,-1.53456 -2.58105,-2.27528 0,-0.3879 0.89293,-2.87231 2.98561,-8.30689 1.64209,-4.2644 3.09426,-8.0014 3.22705,-8.30444 0.3024,-0.69008 0.78972,-1.27621 1.26573,-1.52236 0.44558,-0.23042 11.58052,-4.29685 12.14814,-4.43644 0.61355,-0.1509 1.1428,0.13977 1.45487,0.79901 0.14976,0.31638 0.77213,1.94934 1.38303,3.6288 0.6109,1.67945 1.52036,4.16275 2.02104,5.51844 1.14709,3.10604 1.18992,3.54589 0.3912,4.01771 -0.2117,0.12505 -1.58874,0.66539 -3.06009,1.20075 -1.47136,0.53536 -2.87533,1.08982 -3.11993,1.23213 -0.56422,0.32826 -0.64913,0.83523 -0.20815,1.24273 0.17523,0.16193 3.00434,1.77571 6.28691,3.58618 9.174936,5.06035 8.665596,4.83136 9.277626,4.17097 0.29987,-0.32356 5.78141,-14.266 6.09596,-15.50521 0.1344,-0.5295 0.11969,-0.60308 -0.16695,-0.83519 -0.39165,-0.31714 -0.335,-0.33071 -3.93797,0.9431 -3.56937,1.26192 -3.90926,1.28864 -4.38744,0.34488 -0.25108,-0.49556 -4.095796,-11.05481 -4.334456,-11.90432 -0.15438,-0.5495 0.0344,-1.0717 0.49701,-1.37482 0.19228,-0.12598 2.990116,-1.19935 6.217406,-2.38526 4.78924,-1.75986 6.0081,-2.15842 6.63117,-2.16837 0.8037,-0.0128 0.90917,0.0424 15.64514,8.19599 1.02104,0.56495 1.56579,1.15961 1.56579,1.70925 0,0.21814 -3.6538,9.91011 -8.11957,21.53771 -6.2982,16.39877 -8.19916,21.21114 -8.4744,21.45338 -0.46789,0.41179 -0.8512,0.39392 -1.74794,-0.0815 z';

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
await page.setContent('<canvas id="c"></canvas>');
const pictures = await page.evaluate(({ GEM, TILT }) => {
  const canvas = document.getElementById('c');
  const c = canvas.getContext('2d', { willReadFrequently: true });
  const px = (x, y, colour) => {
    c.fillStyle = colour;
    c.fillRect(x, y, 1, 1);
  };
  const start = (size) => {
    canvas.width = canvas.height = size;
    // Chrome keeps a canvas on the graphics card until it is first read back, and blends a translucent pixel a level
    // off from how the processor does (art/badges.mjs has the same): one read before anything is drawn.
    c.getImageData(0, 0, size, size);
  };
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const SHADOW = 'rgba(0,0,0,0.42)';
  const BIG = 64;
  const SIZE = 50;
  const DROP = 3;
  const tone = (ramp, f, x, y) => {
    const at = Math.min(ramp.length - 1, Math.max(0, f));
    const i = Math.min(ramp.length - 2, Math.floor(at));
    const mix = Math.min(1, Math.max(0, (at - i - 0.5) * 2.6 + 0.5));
    return mix * 16 > BAYER[y & 3][x & 3] + 0.5 ? ramp[i + 1] : ramp[i];
  };
  const LIME = ['#f4ffb0', '#d4f76a', '#aeea00', '#8fc400', '#6f9a00', '#4f7000'];
  const STALK = ['#e2f97a', '#b4d820', '#8ab000', '#6a8a00', '#4a6200'];
  const BLUE = ['#b4dcff', '#5aa9f2', '#1976d2', '#1463be', '#0f52a6', '#0b3f88'];
  const EYE = ['#ffffff', '#e6efd4', '#c2d1a8'];
  const GROOVE = ['#0b3f94', '#072a6b'];
  const inBox = (u, v, x0, y0, x1, y1, r) => {
    if (u < x0 || u > x1 || v < y0 || v > y1) return false;
    const [cu, cv] = [Math.min(Math.max(u, x0 + r), x1 - r), Math.min(Math.max(v, y0 + r), y1 - r)];
    return (u - cu) ** 2 + (v - cv) ** 2 <= r * r;
  };
  const lean = (u, v, x0, y0, x1, y1, w) => {
    const side = (t, lo, hi) => (t < lo + w ? -(lo + w - t) / w : t > hi - w ? (t - (hi - w)) / w : 0);
    return side(u, x0, x1) * 0.7 + side(v, y0, y1);
  };
  const stalk = (u, v, tx, ty, bx, by) => {
    const bulb = Math.hypot(u - tx, v - ty);
    if (bulb < 0.75 && u < tx && v < ty) return { key: 'glint', colour: '#fbffd6' };
    if (bulb <= 2.1) return { key: 'bulb', ramp: STALK, f: 1.6 + ((u - tx + (v - ty)) / 2.1) * 1.5 };
    const along = Math.min(1, Math.max(0, ((u - tx) * (bx - tx) + (v - ty) * (by - ty)) / ((bx - tx) ** 2 + (by - ty) ** 2)));
    const [cu, cv] = [tx + (bx - tx) * along, ty + (by - ty) * along];
    if (Math.hypot(u - cu, v - cv) <= 1.25) return { key: 'stalk', ramp: STALK, f: 2 + ((u - cu + (v - cv)) / 1.25) * 1.3 };
    return null;
  };
  function robot(u, v) {
    for (const cx of [14.375, 33.625]) {
      const [du, dv] = [u - cx, v - 12.625];
      const far = Math.hypot(du, dv);
      if (Math.hypot(du + 1.2, dv + 1.2) < 1.0) return { key: 'eye-glint', colour: '#ffffff' };
      if (far <= 3.375) return { key: 'eye', ramp: EYE, f: 1.05 + ((du + dv) / 3.375) * 0.9 };
      if (far <= 4.5 && du + dv < 1.2) return { key: 'socket', ramp: LIME, f: 3.6 - (du + dv) * 0.12 };
    }
    if (inBox(u, v, 5, 6, 43, 19, 3)) {
      if (inBox(u, v, 8, 7.5, 16.5, 8.5, 0.5) || inBox(u, v, 18, 7.5, 19.6, 8.5, 0.5)) return { key: 'head-gleam', colour: LIME[0] };
      return { key: 'head', ramp: LIME, f: 2 + lean(u, v, 5, 6, 43, 19, 3.2) * 2 + ((v - 12.5) / 13) * 0.45 };
    }
    if (u > 6.2 && u < 41.8 && v >= 19 && v <= 20) return { key: 'seam', colour: '#0a2540' };
    if (inBox(u, v, 5, 20, 43, 46, 3)) {
      const far = Math.hypot(u - 24, v - 33);
      const cut = (a, b) => {
        const r = Math.hypot(a - 24, b - 33);
        return Math.abs(r - 9.55) <= 0.95 || (r >= 3.25 && r <= 6.25 && !(a < 24 && b > 31.4 && b < 34.4));
      };
      if (cut(u, v)) return { key: 'groove', ramp: GROOVE, f: cut(u - 0.9, v - 0.9) ? 0 : 1 };
      if (cut(u - 1, v - 1) && far < 12) return { key: 'lip', colour: '#63b0f6' };
      if (inBox(u, v, 8, 21.6, 14, 22.5, 0.45) || inBox(u, v, 15.4, 21.6, 16.8, 22.5, 0.45)) return { key: 'body-gleam', colour: BLUE[0] };
      return { key: 'body', ramp: BLUE, f: 2 + lean(u, v, 5, 20, 43, 46, 3.4) * 2.1 + ((v - 33) / 26) * 0.75 };
    }
    return stalk(u, v, 2.59, 2.5, 6.84, 8) ?? stalk(u, v, 45.41, 2.5, 41.16, 8);
  }

  // The original gem is one flat gradient: the facets are this drawing's own, laid inside the original's outline.
  const PURPLE = ['#f3e6ff', '#d9b8ff', '#bb8af5', '#9b62e6', '#7a45d0', '#5a2fb8', '#40209a', '#2c1474'];
  const gemPath = new Path2D(GEM);
  const [EX, EY] = [[0.9436, -0.3309], [0.3309, 0.9436]];
  function gem(u, v) {
    if (!c.isPointInPath(gemPath, u, v)) return null;
    const [g, h] = [(u - 70.4) * EX[0] + (v - 130.5) * EX[1], (u - 70.4) * EY[0] + (v - 130.5) * EY[1]];
    if (Math.abs(h) < 0.75) return { key: 'girdle', ramp: PURPLE, f: 0.6 + (g / 61) * 2.2 };
    if (h < 0) {
      const up = -h / 14.8;
      const [left, right] = [15 - 2.6 * up, 46 + 2.4 * up];
      if (Math.abs(g - left) < 0.7) return { key: 'crown-edge', ramp: PURPLE, f: 0.7 };
      if (Math.abs(g - right) < 0.7) return { key: 'crown-edge-2', ramp: PURPLE, f: 2.2 };
      if (g < left) return { key: 'bezel-left', ramp: PURPLE, f: 1.3 + up * 0.5 };
      if (g > right) return { key: 'bezel-right', ramp: PURPLE, f: 4.1 - up * 0.6 };
      const streak = g + h * 0.9;
      if (Math.abs(streak - 20) < 1.5 || Math.abs(streak - 24.5) < 0.6) return { key: 'table-gleam', ramp: PURPLE, f: 0.9 };
      return { key: 'table', ramp: PURPLE, f: 2.1 + ((g - 15) / 31) * 1.2 - up * 0.4 };
    }
    const down = h / 35.1;
    const foot = 30.7 + (g - 30.7) / Math.max(0.02, 1 - down);
    for (const [edge, f] of [[15, 1.6], [30.7, 2.6], [46, 5.4]]) {
      if (Math.abs(foot - edge) * (1 - down) < 0.65) return { key: `ridge-${edge}`, ramp: PURPLE, f: f + down * 1.2 };
    }
    if (foot < 15) return { key: 'pavilion-1', ramp: PURPLE, f: 2.9 + down * 1.6 };
    if (foot < 30.7) return { key: 'pavilion-2', ramp: PURPLE, f: 3.6 + down * 1.5 - ((foot - 15) / 15.7) * 0.5 };
    if (foot < 46) return { key: 'pavilion-3', ramp: PURPLE, f: 4.7 + down * 1.3 };
    return { key: 'pavilion-4', ramp: PURPLE, f: 6.3 + down * 0.9 };
  }

  const [cos, sin] = [Math.cos((TILT * Math.PI) / 180), Math.sin((TILT * Math.PI) / 180)];
  const MARKS = {
    'f-droid': [robot, [24, 23.25, 46.8], []],
    obtainium: [gem, [99.28, 127.0, 57.9], [[80.5, 116.5, 4], [121, 109.5, 2]]],
  };
  const out = {};
  for (const [name, [shape, box, sparkles]] of Object.entries(MARKS)) {
    start(BIG);
    const unit = box[2] / SIZE;
    const middle = (BIG - DROP) / 2;
    const onMark = (x, y) => {
      const [dx, dy] = [x - middle, y - middle];
      return [box[0] + (dx * cos + dy * sin) * unit, box[1] + (-dx * sin + dy * cos) * unit];
    };
    const cells = new Map();
    for (let y = 0; y < BIG; y++) {
      for (let x = 0; x < BIG; x++) {
        const votes = new Map();
        let empty = 0;
        for (let a = 0; a < 4; a++) {
          for (let b = 0; b < 4; b++) {
            const part = shape(...onMark(x + (b + 0.5) / 4, y + (a + 0.5) / 4));
            if (!part) empty++;
            else if (votes.has(part.key)) votes.get(part.key).count++;
            else votes.set(part.key, { count: 1, part });
          }
        }
        if (empty > 8) continue;
        const most = [...votes.values()].sort((m, n) => n.count - m.count)[0].part;
        const centre = shape(...onMark(x + 0.5, y + 0.5));
        const part = centre && centre.key === most.key ? centre : most;
        cells.set(`${x},${y}`, part.colour ?? tone(part.ramp, part.f, x, y));
      }
    }
    const rim = new Map();
    for (const key of cells.keys()) {
      const [x, y] = key.split(',').map(Number);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const [ox, oy] = [x + dx, y + dy];
        if (cells.has(`${ox},${oy}`) || rim.has(`${ox},${oy}`)) continue;
        const lit = (cells.has(`${ox + 1},${oy}`) || cells.has(`${ox},${oy + 1}`)) && !cells.has(`${ox - 1},${oy}`) && !cells.has(`${ox},${oy - 1}`);
        const near = cells.get(`${ox + 1},${oy}`) ?? cells.get(`${ox},${oy + 1}`) ?? cells.get(`${ox - 1},${oy}`) ?? cells.get(`${ox},${oy - 1}`);
        const level = lit ? 0.46 : 0.17;
        rim.set(`${ox},${oy}`, `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(near.slice(i, i + 2), 16) * level)).join(',')})`);
      }
    }
    for (const key of [...cells.keys(), ...rim.keys()]) {
      const [x, y] = key.split(',').map(Number);
      const under = `${x + DROP},${y + DROP}`;
      if (!cells.has(under) && !rim.has(under)) px(x + DROP, y + DROP, SHADOW);
    }
    for (const [key, colour] of [...rim, ...cells]) px(...key.split(',').map(Number), colour);
    for (const [u, v, reach] of sparkles) {
      const [du, dv] = [(u - box[0]) / unit, (v - box[1]) / unit];
      const [x, y] = [Math.round(middle + du * cos - dv * sin), Math.round(middle + du * sin + dv * cos)];
      for (let i = reach; i >= 1; i--) {
        for (const [dx, dy] of [[i, 0], [-i, 0], [0, i], [0, -i]]) px(x + dx, y + dy, ['#ffffff', '#ffffff', '#f3e6ff', '#d9b8ff'][i - 1]);
      }
      if (reach > 2) for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) px(x + dx, y + dy, '#f3e6ff');
      px(x, y, '#ffffff');
    }
    out[name] = canvas.toDataURL('image/png');
  }
  return out;
}, { GEM, TILT });
await browser.close();

await mkdir('public/icons', { recursive: true });
for (const [name, url] of Object.entries(pictures)) {
  const png = Buffer.from(url.split(',')[1], 'base64');
  await writeFile(`public/icons/${name}.png`, png);
  console.log(`public/icons/${name}.png  ${png.length} bytes`);
}
