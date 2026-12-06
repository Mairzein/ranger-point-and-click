// THE TIDEKEEPER'S HUT — world: pure game logic, no canvas, no DOM.
// The puzzle is solved from the story, never by combining everything:
//   read the tide chart (hint) -> the oak door is locked and dark
//   -> light it with the brass lantern -> the brass key fits -> the tide is open.
// Mara remembers: every dialogue line keys off the flags, so the same click
// says something different after you have done the thing.
function createWorld(seed) {
  return {
    seed: seed,
    takenLantern: false,
    readChart: false,
    doorLit: false,
    doorOpen: false,
    won: false,
    inventory: TIDE_CONFIG.startInventory.slice(),
    selected: null,
    dialogue: TIDE_CONFIG.dialogue.start,
    hovered: null,
    steps: 0,
  };
}

function hotspotById(id) {
  const list = TIDE_CONFIG.hotspots;
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) return list[i];
  }
  return null;
}

function hasItem(state, itemId) {
  return state.inventory.indexOf(itemId) !== -1;
}

// Click a hotspot with empty hands. Returns { ok, line }.
// After the win the win line stays: post-win clicks do not overwrite it.
function clickHotspot(state, id) {
  const hs = hotspotById(id);
  if (!hs) return { ok: false, line: state.dialogue };
  const d = TIDE_CONFIG.dialogue;
  if (state.won) {
    state.dialogue = d.win;
    return { ok: true, line: state.dialogue };
  }
  state.steps += 1;
  if (id === 'lantern') {
    if (!state.takenLantern) {
      state.takenLantern = true;
      state.inventory.push('lantern');
      state.dialogue = d.lanternTake;
    } else {
      state.dialogue = d.lanternAgain;
    }
    return { ok: true, line: state.dialogue };
  }
  if (id === 'chart') {
    if (!state.readChart) {
      state.readChart = true;
      state.dialogue = d.chartRead;
    } else {
      state.dialogue = d.chartAgain;
    }
    return { ok: true, line: state.dialogue };
  }
  if (id === 'door') {
    if (state.doorOpen) {
      state.dialogue = d.win;
    } else if (!state.doorLit) {
      state.dialogue = d.doorDark;
    } else {
      state.dialogue = d.doorLit;
    }
    return { ok: true, line: state.dialogue };
  }
  return { ok: false, line: state.dialogue };
}

// Pick an inventory item up (click again to put it away). Returns { ok }.
function selectItem(state, itemId) {
  if (!hasItem(state, itemId)) return { ok: false };
  state.selected = state.selected === itemId ? null : itemId;
  return { ok: true };
}

// Use an inventory item on a hotspot. Returns { ok, line, changed }.
function useItemOn(state, itemId, hotspotId) {
  const d = TIDE_CONFIG.dialogue;
  if (!hasItem(state, itemId)) return { ok: false, line: state.dialogue, changed: false };
  if (!hotspotById(hotspotId)) return { ok: false, line: state.dialogue, changed: false };
  if (state.won) {
    state.dialogue = d.win;
    return { ok: true, line: state.dialogue, changed: false };
  }
  state.steps += 1;
  state.selected = null;
  if (hotspotId === 'door') {
    if (state.doorOpen) {
      state.dialogue = d.win;
      return { ok: true, line: state.dialogue, changed: false };
    }
    if (itemId === 'lantern') {
      if (!state.doorLit) {
        state.doorLit = true;
        state.dialogue = d.doorLit;
        return { ok: true, line: state.dialogue, changed: true };
      }
      state.dialogue = d.doorLit;
      return { ok: true, line: state.dialogue, changed: false };
    }
    if (itemId === 'key') {
      if (!state.doorLit) {
        state.dialogue = d.keyDark;
        return { ok: true, line: state.dialogue, changed: false };
      }
      state.doorOpen = true;
      state.won = true;
      state.dialogue = d.win;
      return { ok: true, line: state.dialogue, changed: true };
    }
    state.dialogue = d.genericWrong;
    return { ok: true, line: state.dialogue, changed: false };
  }
  if (hotspotId === 'chart' && itemId === 'key') {
    state.dialogue = d.keyWrong;
    return { ok: true, line: state.dialogue, changed: false };
  }
  if (itemId === 'lantern') {
    state.dialogue = d.lanternWrong;
    return { ok: true, line: state.dialogue, changed: false };
  }
  state.dialogue = d.genericWrong;
  return { ok: true, line: state.dialogue, changed: false };
}

// Click a hotspot while holding a selected item: use it; else plain click.
function useSelectedOn(state, hotspotId) {
  if (!state.selected) return clickHotspot(state, hotspotId);
  return useItemOn(state, state.selected, hotspotId);
}

function dialogueLine(state) {
  return state.dialogue;
}

function restartWorld(state) {
  const fresh = createWorld(state.seed);
  const keys = Object.keys(fresh);
  for (let i = 0; i < keys.length; i++) state[keys[i]] = fresh[keys[i]];
  return state;
}

function snapshotWorld(state) {
  return JSON.stringify(state);
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    createWorld,
    hotspotById,
    hasItem,
    clickHotspot,
    selectItem,
    useItemOn,
    useSelectedOn,
    dialogueLine,
    restartWorld,
    snapshotWorld,
  };
}
