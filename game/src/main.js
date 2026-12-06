// THE TIDEKEEPER'S HUT — main: canvas, loop, shots.
// ?shot=cover|dialogue|inventory|win stages one deterministic state for a
// screenshot and sets window.__shotReady when the first frame is painted.
// Without a shot param the game starts fresh and plays with mouse+keyboard.
(function () {
  const cfg = TIDE_CONFIG;
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || cfg.seed);
  let state;
  if (shot) {
    state = stageShot(shot, seed);
  } else {
    state = createWorld(seed);
  }
  const canvas = document.getElementById('game');
  canvas.width = cfg.width;
  canvas.height = cfg.height;
  const ctx = canvas.getContext('2d');
  let painted = false;
  function paint(t) {
    paintScene(ctx, cfg, state, t || 0);
    if (!painted) {
      painted = true;
      window.__shotReady = true;
    }
  }
  attachInput(canvas, cfg, state, function () {
    paint(performance.now());
  });
  function loop(t) {
    // Repaint for the glow pulse; cheap at 1280x720.
    paint(t);
    requestAnimationFrame(loop);
  }
  paint(0);
  if (shot) {
    // A staged shot is one static frame: no loop, so the render Ifin takes
    // is exactly the staged state.
    return;
  }
  requestAnimationFrame(loop);
})();
