// THE TIDEKEEPER'S HUT — shots: deterministic staged states, one journey.
// The cover shows all five elements at once (painted scene + Mara + three
// glowing hotspots + dialogue + inventory with two objects). The other shots
// follow the same run, in order: read the chart, take the lantern, open the
// tide door. Every shot is one playthrough, never four different runs.
function stageShot(name, seed) {
  if (SHOT_NAMES.indexOf(name) === -1) {
    throw new Error('unknown shot: ' + name);
  }
  const state = createWorld(seed);
  if (name === 'cover') {
    // All five elements, nothing solved yet.
    return state;
  }
  if (name === 'dialogue') {
    // Mara has read the tide chart; the hint is on screen.
    clickHotspot(state, 'chart');
    state.hovered = 'door';
    return state;
  }
  if (name === 'inventory') {
    // The lantern is taken: three objects in the strip, one selected.
    clickHotspot(state, 'chart');
    clickHotspot(state, 'lantern');
    selectItem(state, 'lantern');
    state.hovered = 'door';
    return state;
  }
  if (name === 'win') {
    // Full playthrough: chart, lantern, light the door, key, tide open.
    clickHotspot(state, 'chart');
    clickHotspot(state, 'lantern');
    useItemOn(state, 'lantern', 'door');
    useItemOn(state, 'key', 'door');
    return state;
  }
}

const SHOT_NAMES = ['cover', 'dialogue', 'inventory', 'win'];
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { stageShot, SHOT_NAMES };
}
