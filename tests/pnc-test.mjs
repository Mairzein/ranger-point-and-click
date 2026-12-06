// THE TIDEKEEPER'S HUT — logic tests. Run: node tests/pnc-test.mjs
// Loads the game's own classic scripts (config + world) via require, so the
// tests exercise the exact code the browser runs.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { TIDE_CONFIG } = require('../game/src/config.js');
globalThis.TIDE_CONFIG = TIDE_CONFIG;
const W = require('../game/src/world.js');

let pass = 0;
let fail = 0;
function check(name, cond) {
  if (cond) {
    pass++;
  } else {
    fail++;
    console.log('FAIL', name);
  }
}
function eq(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

const D = TIDE_CONFIG.dialogue;

// 1. Fresh world.
{
  const s = W.createWorld(20261207);
  check('fresh: inventory starts with exactly 2 objects', eq(s.inventory, ['key', 'chart']));
  check('fresh: dialogue is the start line', s.dialogue === D.start);
  check('fresh: not won, door closed', s.won === false && s.doorOpen === false);
  check('fresh: no flags set', !s.takenLantern && !s.readChart && !s.doorLit);
  check('fresh: steps 0', s.steps === 0);
}

// 2. Lantern hotspot.
{
  const s = W.createWorld(20261207);
  const r1 = W.clickHotspot(s, 'lantern');
  check('lantern: first click takes it', r1.ok && s.takenLantern);
  check('lantern: inventory grows to 3', eq(s.inventory, ['key', 'chart', 'lantern']));
  check('lantern: dialogue is take line', s.dialogue === D.lanternTake);
  const r2 = W.clickHotspot(s, 'lantern');
  check('lantern: second click remembers (different line)', r2.ok && s.dialogue === D.lanternAgain);
  check('lantern: inventory stays 3', s.inventory.length === 3);
}

// 3. Chart hotspot.
{
  const s = W.createWorld(20261207);
  W.clickHotspot(s, 'chart');
  check('chart: first click reads it', s.readChart && s.dialogue === D.chartRead);
  W.clickHotspot(s, 'chart');
  check('chart: second click remembers', s.dialogue === D.chartAgain);
}

// 4. Door locked and dark.
{
  const s = W.createWorld(20261207);
  W.clickHotspot(s, 'door');
  check('door: click while dark says locked+dark', s.dialogue === D.doorDark);
  check('door: still closed', !s.doorOpen && !s.won);
  const r = W.useItemOn(s, 'key', 'door');
  check('key on dark door: refused, still closed', r.ok && !s.doorOpen && s.dialogue === D.keyDark);
}

// 5. Light the door, then the key.
{
  const s = W.createWorld(20261207);
  W.clickHotspot(s, 'lantern');
  const r1 = W.useItemOn(s, 'lantern', 'door');
  check('lantern on door: lights it', r1.ok && r1.changed && s.doorLit && s.dialogue === D.doorLit);
  const r2 = W.useItemOn(s, 'key', 'door');
  check('key on lit door: opens + wins', r2.ok && r2.changed && s.doorOpen && s.won);
  check('win line shown', s.dialogue === D.win);
  W.clickHotspot(s, 'door');
  check('door after win: stays won', s.won && s.dialogue === D.win);
}

// 6. Full playthrough, story order.
{
  const s = W.createWorld(20261207);
  W.clickHotspot(s, 'chart');
  W.clickHotspot(s, 'lantern');
  W.useItemOn(s, 'lantern', 'door');
  W.useItemOn(s, 'key', 'door');
  check('playthrough: won', s.won && s.doorOpen);
  check('playthrough: 3 objects held', s.inventory.length === 3);
  check('playthrough: steps counted', s.steps === 4);
}

// 7. Wrong uses do not change the world.
{
  const s = W.createWorld(20261207);
  W.useItemOn(s, 'key', 'chart');
  check('key on chart: hint line, nothing changes', s.dialogue === D.keyWrong && !s.doorOpen);
  const unheld = W.useItemOn(s, 'lantern', 'chart');
  check('unheld item: refused, dialogue unchanged', !unheld.ok && s.dialogue === D.keyWrong);
  W.clickHotspot(s, 'lantern');
  W.useItemOn(s, 'lantern', 'chart');
  check('lantern on chart: no-light line', s.dialogue === D.lanternWrong);
  const r = W.useItemOn(s, 'key', 'lantern');
  check('key on lantern: generic refusal', r.ok && s.dialogue === D.genericWrong);
  const bad = W.useItemOn(s, 'rope', 'door');
  check('unknown item: refused', !bad.ok);
  const bad2 = W.useItemOn(s, 'key', 'window');
  check('unknown hotspot: refused', !bad2.ok);
}

// 8. Selection.
{
  const s = W.createWorld(20261207);
  check('select unknown item refused', !W.selectItem(s, 'rope').ok);
  W.selectItem(s, 'key');
  check('select key works', s.selected === 'key');
  W.selectItem(s, 'key');
  check('select again puts it away', s.selected === null);
  W.selectItem(s, 'key');
  const r = W.useSelectedOn(s, 'door');
  check('useSelectedOn uses the selected item', r.ok && s.dialogue === D.keyDark);
  check('use clears the selection', s.selected === null);
  const r2 = W.useSelectedOn(s, 'chart');
  check('useSelectedOn with empty hands clicks', r2.ok && s.dialogue === D.chartRead);
}

// 9. Determinism: same clicks, same world.
{
  const run = () => {
    const s = W.createWorld(20261207);
    W.clickHotspot(s, 'chart');
    W.clickHotspot(s, 'lantern');
    W.useItemOn(s, 'lantern', 'door');
    W.useItemOn(s, 'key', 'door');
    return W.snapshotWorld(s);
  };
  check('determinism: two identical runs', run() === run());
}

// 10. Restart.
{
  const s = W.createWorld(20261207);
  W.clickHotspot(s, 'lantern');
  W.useItemOn(s, 'lantern', 'door');
  W.useItemOn(s, 'key', 'door');
  check('before restart: won', s.won);
  W.restartWorld(s);
  check('restart: fresh again', !s.won && eq(s.inventory, ['key', 'chart']) && s.dialogue === D.start);
}

// 10b. Post-win clicks keep the win line.
{
  const s = W.createWorld(20261207);
  W.clickHotspot(s, 'lantern');
  W.useItemOn(s, 'lantern', 'door');
  W.useItemOn(s, 'key', 'door');
  check('post-win: won', s.won);
  W.clickHotspot(s, 'lantern');
  check('post-win click: win line stays', s.dialogue === D.win && s.won);
  W.clickHotspot(s, 'chart');
  check('post-win chart click: win line stays', s.dialogue === D.win && s.won);
  const stepsBefore = s.steps;
  W.clickHotspot(s, 'lantern');
  check('post-win clicks do not count steps', s.steps === stepsBefore);
}

// 11. Helpers.
{
  check('hotspotById unknown is null', W.hotspotById('window') === null);
  check('hotspotById door exists', W.hotspotById('door').label === 'Oak Door');
  check('clickHotspot unknown refused', !W.clickHotspot(W.createWorld(20261207), 'window').ok);
  const s = W.createWorld(20261207);
  check('dialogueLine returns current line', W.dialogueLine(s) === D.start);
}

// 12. Seeded random: same seed, same texture; empty pick fails fast.
{
  const { makeRandom } = require('../game/src/random.js');
  const a = makeRandom(20261207);
  const b = makeRandom(20261207);
  const seqA = [a.next(), a.next(), a.next(), a.rangeInt(0, 100)];
  const seqB = [b.next(), b.next(), b.next(), b.rangeInt(0, 100)];
  check('random: same seed gives same sequence', eq(seqA, seqB));
  const c = makeRandom(1);
  check('random: rangeInt stays in range', c.rangeInt(5, 5) === 5);
  let threw = false;
  try {
    c.pick([]);
  } catch (e) {
    threw = true;
  }
  check('random: pick([]) throws', threw);
}

// 13. Koordinat layout HARUS finite (pelajaran P&C E1 gate GAGAL): kunci
// `dialogue` ganda di config menimpa geometri kotak dengan baris-baris
// dialog, sehingga fillRect(NaN) diabaikan canvas dan pita dialog hilang
// di keempat screenshot. Cek ini menangkapnya sebelum render.
{
  const cfg = TIDE_CONFIG;
  const fin = (v) => typeof v === 'number' && Number.isFinite(v);
  const inFrame = (r) => r && typeof r === 'object' && fin(r.x) && fin(r.y) && fin(r.w) && fin(r.h)
    && r.x >= 0 && r.y >= 0 && r.x + r.w <= 1280 && r.y + r.h <= 720;
  let n = 0;
  const checkRect = (name, r) => {
    n++;
    check(`coords: ${name} finite + in frame`, inFrame(r));
  };
  checkRect('dialogueBox', cfg.dialogueBox);
  checkRect('inventory', cfg.inventory);
  checkRect('mara', cfg.mara);
  for (const hs of cfg.hotspots) {
    checkRect(`hotspot ${hs.id} rect`, hs.rect);
    n++;
    check(`coords: hotspot ${hs.id} glow finite`, fin(hs.glow.x) && fin(hs.glow.y) && fin(hs.glow.r));
  }
  check('coords: dialogueBox is geometry (x/y/w/h), not lines', cfg.dialogueBox && fin(cfg.dialogueBox.x) && fin(cfg.dialogueBox.w));
  check('coords: dialogue is 12 lines of text, not geometry', typeof cfg.dialogue.start === 'string' && Object.keys(cfg.dialogue).length === 12);
  check('coords: dialogueBox y 588-648, inventory y 656-712 (no overlap)', cfg.dialogueBox && cfg.dialogueBox.y + cfg.dialogueBox.h <= cfg.inventory.y);
  console.log(`coords: ${n} rects checked`);
}

console.log(`\nTOTAL: ${pass} pass, ${fail} fail`);
process.exit(fail === 0 ? 0 : 1);
