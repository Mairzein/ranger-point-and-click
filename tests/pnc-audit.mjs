// THE TIDEKEEPER'S HUT — text audit. Run: node tests/pnc-audit.mjs
// Renders every shot plus live play through a mock canvas that records every
// fillText call, then proves: every text box sits fully inside 1280x720 with
// at least an 8px margin, and no two text boxes overlap. A mock is not a
// screenshot — Ifin's real renders are the final check — but a violation
// here is a defect for certain.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { TIDE_CONFIG } = require('../game/src/config.js');
globalThis.TIDE_CONFIG = TIDE_CONFIG;
const { makeRandom } = require('../game/src/random.js');
globalThis.makeRandom = makeRandom;
const W = require('../game/src/world.js');
globalThis.createWorld = W.createWorld;
globalThis.clickHotspot = W.clickHotspot;
globalThis.selectItem = W.selectItem;
globalThis.useItemOn = W.useItemOn;
const R = require('../game/src/render.js');
const S = require('../game/src/shots.js');

function fontSize(font) {
  const m = /(\d+(?:\.\d+)?)px/.exec(font || '');
  return m ? Number(m[1]) : 16;
}

function makeMockCtx() {
  const texts = [];
  const rects = [];
  // PELAJARAN Space E2 / P&C E1: canvas diam-diam mengabaikan NaN — mock lama
  // tidak memvalidasi koordinat, jadi fillRect(NaN) lolos semua cek dan pita
  // dialog hilang di render nyata. Mock ini sekarang MENOLAK koordinat
  // non-finite: setiap argumen numerik harus bilangan finite.
  let badCoords = 0;
  function finiteArgs(fn, args) {
    for (const a of args) {
      if (typeof a === 'number' && !Number.isFinite(a)) {
        badCoords++;
        console.log(`BAD COORD ${fn}: non-finite arg in [${args.join(', ')}]`);
      }
    }
  }
  let font = '16px sans-serif';
  let align = 'left';
  const gradient = { addColorStop() {} };
  const handler = {
    get(target, prop) {
      if (prop === 'font') return font;
      if (prop === 'textAlign') return align;
      if (prop === 'fillText') {
        return (str, x, y) => {
          finiteArgs('fillText', [x, y]);
          const size = fontSize(font);
          const w = String(str).length * size * 0.55;
          let x0 = x;
          if (align === 'center') x0 = x - w / 2;
          if (align === 'right') x0 = x - w;
          texts.push({ str: String(str), x0, x1: x0 + w, y0: y - size, y1: y + 4, font });
        };
      }
      if (prop === 'fillRect' || prop === 'strokeRect') {
        return (x, y, w, h) => {
          finiteArgs(prop, [x, y, w, h]);
          rects.push({ x, y, w, h });
        };
      }
      if (prop === 'arc') {
        return (x, y, r, a0, a1) => { finiteArgs('arc', [x, y, r, a0, a1]); };
      }
      if (prop === 'measureText') {
        return (str) => ({ width: String(str).length * fontSize(font) * 0.55 });
      }
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') {
        return () => gradient;
      }
      return () => {};
    },
    set(target, prop, value) {
      if (prop === 'font') font = value;
      if (prop === 'textAlign') align = value;
      return true;
    },
  };
  const ctx = new Proxy({}, handler);
  return { ctx, texts, rects, badCoords: () => badCoords };
}

let violations = 0;
let checked = 0;
function auditFrame(name, state, t) {
  const { ctx, texts, rects, badCoords } = makeMockCtx();
  R.paintScene(ctx, TIDE_CONFIG, state, t);
  checked += texts.length;
  // 0. Koordinat non-finite (NaN/undefined) = cacat — inilah yang membuat
  // pita dialog hilang: fillRect(NaN) diabaikan canvas tanpa error.
  if (badCoords() > 0) {
    violations += badCoords();
    console.log(`VIOLATION ${name}: ${badCoords()} non-finite coordinate(s)`);
  }
  // 0b. Pita dialog HARUS digambar: fillRect dengan geometri dialogueBox
  // (24,588,1232,60) di tiap frame, dan minimal satu baris teks di dalamnya.
  const db = TIDE_CONFIG.dialogueBox;
  const boxDrawn = rects.some((r) => r.x === db.x && r.y === db.y && r.w === db.w && r.h === db.h);
  if (!boxDrawn) {
    violations++;
    console.log(`VIOLATION ${name}: dialogue box (${db.x},${db.y},${db.w},${db.h}) never drawn`);
  }
  const textInBox = texts.some((b) => b.x0 >= db.x && b.x1 <= db.x + db.w && b.y0 >= db.y && b.y1 <= db.y + db.h);
  if (!textInBox) {
    violations++;
    console.log(`VIOLATION ${name}: no dialogue text inside dialogue box`);
  }
  for (const b of texts) {
    if (b.x0 < 8 || b.x1 > 1272 || b.y0 < 8 || b.y1 > 712) {
      violations++;
      console.log(`VIOLATION ${name}: "${b.str}" outside frame [${b.x0.toFixed(0)},${b.y0.toFixed(0)}]-[${b.x1.toFixed(0)},${b.y1.toFixed(0)}]`);
    }
  }
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i];
      const b = texts[j];
      const overlap = a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
      if (overlap) {
        violations++;
        console.log(`VIOLATION ${name}: "${a.str}" overlaps "${b.str}"`);
      }
    }
  }
  console.log(`== ${name}: ${texts.length} text boxes, 0 violations so far in this frame`);
}

for (const name of S.SHOT_NAMES) {
  const state = S.stageShot(name, TIDE_CONFIG.seed);
  auditFrame('shot ' + name, state, 0);
}

// Live play: fresh world, 10 seconds of glow pulses.
{
  const { createWorld } = require('../game/src/world.js');
  const state = createWorld(TIDE_CONFIG.seed);
  state.hovered = 'lantern';
  auditFrame('live play 10s', state, 10000);
  state.hovered = 'door';
  state.selected = 'key';
  auditFrame('live play selected', state, 10000);
}

console.log(`\nTOTAL TEXTS: ${checked} checked`);
console.log(`TOTAL VIOLATIONS: ${violations}`);
process.exit(violations === 0 ? 0 : 1);
