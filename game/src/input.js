// THE TIDEKEEPER'S HUT — input: mouse and keyboard into world actions.
// Hover a hotspot and the cursor answers back (pointer + brighter glow);
// click an inventory item, then a hotspot, to use it. Keys: 1/2/3 click a
// hotspot, Tab cycles items, E/Enter uses the selected item on the hovered
// hotspot, Esc puts the item away, R restarts after the win.
function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

function hotspotAt(cfg, px, py) {
  for (let i = 0; i < cfg.hotspots.length; i++) {
    if (pointInRect(px, py, cfg.hotspots[i].rect)) return cfg.hotspots[i].id;
  }
  return null;
}

function inventorySlotAt(cfg, state, px, py) {
  const inv = cfg.inventory;
  const slotW = 150;
  const slotH = 40;
  for (let i = 0; i < 4; i++) {
    const sx = inv.x + 150 + i * (slotW + 10);
    const sy = inv.y + 8;
    if (pointInRect(px, py, { x: sx, y: sy, w: slotW, h: slotH })) {
      return state.inventory[i] || null;
    }
  }
  return null;
}

// Mouse position in canvas pixels (canvas is 1280x720, CSS-scaled),
// clamped to the canvas so a mouse leaving the edge cannot hover outside.
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (canvas.width / rect.width);
  const y = (event.clientY - rect.top) * (canvas.height / rect.height);
  return {
    x: Math.max(0, Math.min(canvas.width, x)),
    y: Math.max(0, Math.min(canvas.height, y)),
  };
}

function attachInput(canvas, cfg, state, onChange) {
  canvas.addEventListener('mousemove', function (event) {
    const p = canvasPoint(canvas, event);
    const hit = hotspotAt(cfg, p.x, p.y);
    const item = hit ? null : inventorySlotAt(cfg, state, p.x, p.y);
    state.hovered = hit;
    canvas.style.cursor = hit || item ? 'pointer' : 'default';
    onChange();
  });
  canvas.addEventListener('click', function (event) {
    const p = canvasPoint(canvas, event);
    const hit = hotspotAt(cfg, p.x, p.y);
    if (hit) {
      useSelectedOn(state, hit);
      onChange();
      return;
    }
    const item = inventorySlotAt(cfg, state, p.x, p.y);
    if (item) {
      selectItem(state, item);
      onChange();
    }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === '1' || event.key === '2' || event.key === '3') {
      const idx = Number(event.key) - 1;
      useSelectedOn(state, cfg.hotspots[idx].id);
      onChange();
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      if (state.inventory.length === 0) return;
      const cur = state.inventory.indexOf(state.selected);
      const next = state.inventory[(cur + 1) % state.inventory.length];
      selectItem(state, next);
      onChange();
      return;
    }
    if (event.key === 'e' || event.key === 'E' || event.key === 'Enter') {
      if (state.selected && state.hovered) {
        useSelectedOn(state, state.hovered);
        onChange();
      }
      return;
    }
    if (event.key === 'Escape') {
      state.selected = null;
      onChange();
      return;
    }
    if ((event.key === 'r' || event.key === 'R') && state.won) {
      restartWorld(state);
      onChange();
    }
  });
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { pointInRect, hotspotAt, inventorySlotAt, canvasPoint, attachInput };
}
