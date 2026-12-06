// THE TIDEKEEPER'S HUT — render: paints one scene on a 2D canvas.
// Every word on screen goes through drawText so the text audit can prove
// no label is cut or overlapping. Nothing here loads over the network.
function drawText(ctx, str, x, y, font, color, align) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function textWidth(ctx, str, font) {
  ctx.font = font;
  return ctx.measureText(str).width;
}

// Word-wrap a dialogue line into at most two lines that fit maxWidth.
function wrapDialogue(ctx, line, font, maxWidth) {
  const words = line.split(' ');
  const lines = [];
  let cur = '';
  for (let i = 0; i < words.length; i++) {
    const next = cur === '' ? words[i] : cur + ' ' + words[i];
    if (textWidth(ctx, next, font) <= maxWidth || cur === '') {
      cur = next;
    } else {
      lines.push(cur);
      cur = words[i];
    }
  }
  if (cur !== '') lines.push(cur);
  return lines.slice(0, 2);
}

function paintSky(ctx, rng, cfg) {
  const g = ctx.createLinearGradient(0, 0, 0, 330);
  g.addColorStop(0, cfg.palette.skyTop);
  g.addColorStop(0.55, cfg.palette.skyMid);
  g.addColorStop(1, cfg.palette.skyHorizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 330);
  // Stars in the violet top.
  ctx.fillStyle = 'rgba(245,233,208,0.85)';
  for (let i = 0; i < 46; i++) {
    const sx = rng.range(0, 1280);
    const sy = rng.range(0, 130);
    const sr = rng.range(0.6, 1.8);
    ctx.fillRect(sx, sy, sr, sr);
  }
  // Low sun over the sea.
  ctx.fillStyle = '#f2c96a';
  ctx.beginPath();
  ctx.arc(1010, 300, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(242,201,106,0.35)';
  ctx.beginPath();
  ctx.arc(1010, 300, 52, 0, Math.PI * 2);
  ctx.fill();
}

function paintSea(ctx, rng, cfg) {
  ctx.fillStyle = cfg.palette.sea;
  ctx.fillRect(0, 330, 1280, 90);
  ctx.fillStyle = cfg.palette.seaLight;
  for (let i = 0; i < 14; i++) {
    const sy = 340 + i * 6;
    const sw = rng.range(60, 260);
    const sx = rng.range(0, 1280 - sw);
    ctx.fillRect(sx, sy, sw, 2);
  }
  // Distant headland, dark against the sunset.
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.lineTo(180, 352);
  ctx.lineTo(360, 420);
  ctx.closePath();
  ctx.fill();
}

function paintHutFrame(ctx, cfg) {
  // Wall planks behind everything.
  ctx.fillStyle = cfg.palette.wood;
  ctx.fillRect(0, 0, 1280, 580);
  ctx.fillStyle = cfg.palette.woodDark;
  for (let x = 0; x < 1280; x += 86) {
    ctx.fillRect(x, 0, 3, 580);
  }
  // Floor planks.
  ctx.fillStyle = cfg.palette.floor;
  ctx.fillRect(0, 520, 1280, 60);
  ctx.fillStyle = cfg.palette.woodDark;
  for (let y = 532; y < 580; y += 16) {
    ctx.fillRect(0, y, 1280, 2);
  }
  // Roof beam across the top.
  ctx.fillStyle = cfg.palette.woodDark;
  ctx.fillRect(0, 78, 1280, 14);
}

function paintWindow(ctx, cfg) {
  // Big open window to the sea: the scene's focal point.
  const x = 90;
  const y = 92;
  const w = 430;
  const h = 330;
  ctx.fillStyle = cfg.palette.woodDark;
  ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
  // Sky and sea show through the window.
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, cfg.palette.skyTop);
  g.addColorStop(0.6, cfg.palette.skyMid);
  g.addColorStop(1, cfg.palette.skyHorizon);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, 240);
  ctx.fillStyle = cfg.palette.sea;
  ctx.fillRect(x, y + 240, w, h - 240);
  // Sun inside the window.
  ctx.fillStyle = '#f2c96a';
  ctx.beginPath();
  ctx.arc(x + 300, y + 190, 26, 0, Math.PI * 2);
  ctx.fill();
  // Mullions.
  ctx.fillStyle = cfg.palette.woodDark;
  ctx.fillRect(x + w / 2 - 4, y, 8, h);
  ctx.fillRect(x, y + h / 2 - 4, w, 8);
}

function paintMara(ctx, cfg) {
  const m = cfg.mara;
  const cx = m.x + m.w / 2;
  // Amber cloak: a silhouette that reads at a glance.
  ctx.fillStyle = cfg.palette.cloak;
  ctx.beginPath();
  ctx.moveTo(cx - 52, m.y + m.h);
  ctx.lineTo(cx - 34, m.y + 70);
  ctx.lineTo(cx + 34, m.y + 70);
  ctx.lineTo(cx + 52, m.y + m.h);
  ctx.closePath();
  ctx.fill();
  // Cloak shade on one side.
  ctx.fillStyle = cfg.palette.cloakDark;
  ctx.beginPath();
  ctx.moveTo(cx + 8, m.y + 70);
  ctx.lineTo(cx + 34, m.y + 70);
  ctx.lineTo(cx + 52, m.y + m.h);
  ctx.lineTo(cx + 8, m.y + m.h);
  ctx.closePath();
  ctx.fill();
  // Head.
  ctx.fillStyle = cfg.palette.skin;
  ctx.beginPath();
  ctx.arc(cx, m.y + 42, 24, 0, Math.PI * 2);
  ctx.fill();
  // Wide-brim hat.
  ctx.fillStyle = cfg.palette.hat;
  ctx.beginPath();
  ctx.ellipse(cx, m.y + 26, 46, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 20, m.y - 2, 40, 26);
  // One arm pointing toward the door.
  ctx.strokeStyle = cfg.palette.cloakDark;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(cx + 30, m.y + 100);
  ctx.lineTo(cx + 78, m.y + 88);
  ctx.stroke();
}

function paintLantern(ctx, cfg, taken, t) {
  const hs = cfg.hotspots[0];
  const cx = hs.glow.x;
  const cy = hs.glow.y;
  const pulse = 1 + 0.08 * Math.sin(t / 500);
  // Glow.
  const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, hs.glow.r * pulse);
  g.addColorStop(0, 'rgba(255,217,122,0.55)');
  g.addColorStop(1, 'rgba(255,217,122,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, hs.glow.r * pulse, 0, Math.PI * 2);
  ctx.fill();
  if (taken) {
    // The hook hangs empty; a faint outline shows where it was.
    ctx.strokeStyle = 'rgba(217,164,65,0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  // Chain from the beam.
  ctx.strokeStyle = cfg.palette.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, 92);
  ctx.lineTo(cx, cy - 34);
  ctx.stroke();
  // Brass body.
  ctx.fillStyle = cfg.palette.brass;
  ctx.fillRect(cx - 22, cy - 34, 44, 62);
  ctx.fillStyle = cfg.palette.brassLight;
  ctx.fillRect(cx - 22, cy - 34, 44, 8);
  // Flame window.
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(cx - 12, cy - 18, 24, 34);
  ctx.fillStyle = '#f2c96a';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 2, 7, 12, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintChart(ctx, cfg, rng) {
  const hs = cfg.hotspots[1];
  const r = hs.rect;
  // Parchment.
  ctx.fillStyle = cfg.palette.parchment;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = cfg.palette.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  // Tide lines.
  ctx.strokeStyle = '#2e5a6e';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let px = 0; px <= r.w - 20; px += 8) {
      const py = r.y + 44 + row * 34 + Math.sin((px / 26) + row * 2) * 7;
      if (px === 0) ctx.moveTo(r.x + 10 + px, py);
      else ctx.lineTo(r.x + 10 + px, py);
    }
    ctx.stroke();
  }
  // Moon mark for the third bell.
  ctx.fillStyle = '#b97a24';
  ctx.beginPath();
  ctx.arc(r.x + r.w - 30, r.y + 26, 11, 0, Math.PI * 2);
  ctx.fill();
  drawText(ctx, 'III', r.x + r.w - 40, r.y + 30, 'bold 15px serif', cfg.palette.ink, 'left');
}

function paintDoor(ctx, cfg, state) {
  const hs = cfg.hotspots[2];
  const r = hs.rect;
  if (state.doorOpen) {
    // Open doorway: bright sea light and the way out.
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    g.addColorStop(0, '#ffe9a8');
    g.addColorStop(1, '#2e5a6e');
    ctx.fillStyle = g;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = cfg.palette.sea;
    ctx.fillRect(r.x, r.y + r.h - 90, r.w, 90);
    // The swung door panel, left edge.
    ctx.fillStyle = cfg.palette.doorWood;
    ctx.fillRect(r.x - 26, r.y + 20, 30, r.h - 20);
    ctx.strokeStyle = '#1c1410';
    ctx.lineWidth = 3;
    ctx.strokeRect(r.x - 26, r.y + 20, 30, r.h - 20);
    return;
  }
  // Oak planks.
  ctx.fillStyle = cfg.palette.doorWood;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.fillStyle = '#3a2415';
  for (let px = r.x + 48; px < r.x + r.w; px += 50) {
    ctx.fillRect(px, r.y, 3, r.h);
  }
  // Iron bands.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(r.x, r.y + 70, r.w, 12);
  ctx.fillRect(r.x, r.y + r.h - 90, r.w, 12);
  // Ring handle.
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(r.x + 34, r.y + r.h / 2, 16, 0, Math.PI * 2);
  ctx.stroke();
  // Keyhole: glows gold once the lantern lights it.
  const kx = r.x + r.w - 40;
  const ky = r.y + r.h / 2;
  if (state.doorLit) {
    ctx.fillStyle = 'rgba(255,217,122,0.5)';
    ctx.beginPath();
    ctx.arc(kx, ky, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(kx, ky - 4, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(kx - 3, ky, 6, 12);
}

function paintHotspotLabels(ctx, cfg, state, t) {
  for (let i = 0; i < cfg.hotspots.length; i++) {
    const hs = cfg.hotspots[i];
    const hovered = state.hovered === hs.id;
    const pulse = hovered ? 1 : 0.75 + 0.1 * Math.sin(t / 600 + i);
    const cx = hs.glow.x;
    const top = hs.rect.y - 12;
    // Glow ring around the hotspot.
    ctx.strokeStyle = 'rgba(255,217,122,' + pulse.toFixed(2) + ')';
    ctx.lineWidth = hovered ? 4 : 2;
    ctx.beginPath();
    ctx.arc(hs.glow.x, hs.glow.y, hs.glow.r * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    // Label pill above the hotspot, key hint inside the same pill.
    const label = hs.label + '  [' + hs.key + ']';
    const w = textWidth(ctx, label, 'bold 18px sans-serif') + 24;
    const x = cx - w / 2;
    const y = top - 22;
    ctx.fillStyle = hovered ? 'rgba(28,20,16,0.95)' : 'rgba(28,20,16,0.8)';
    ctx.fillRect(x, y, w, 26);
    ctx.strokeStyle = cfg.palette.glow;
    ctx.lineWidth = hovered ? 2 : 1;
    ctx.strokeRect(x, y, w, 26);
    drawText(ctx, label, cx, y + 19, 'bold 18px sans-serif', cfg.palette.text, 'center');
  }
}

function paintDialogue(ctx, cfg, state) {
  const d = cfg.dialogueBox;
  ctx.fillStyle = cfg.palette.dialogueBg;
  ctx.fillRect(d.x, d.y, d.w, d.h);
  ctx.strokeStyle = cfg.palette.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(d.x, d.y, d.w, d.h);
  const lines = wrapDialogue(ctx, state.dialogue, '20px sans-serif', d.w - 32);
  for (let i = 0; i < lines.length; i++) {
    drawText(ctx, lines[i], d.x + 16, d.y + 26 + i * 24, '20px sans-serif', cfg.palette.text, 'left');
  }
}

function paintInventory(ctx, cfg, state) {
  const inv = cfg.inventory;
  ctx.fillStyle = cfg.palette.inventoryBg;
  ctx.fillRect(inv.x, inv.y, inv.w, inv.h);
  ctx.strokeStyle = cfg.palette.slotBorder;
  ctx.lineWidth = 1;
  ctx.strokeRect(inv.x, inv.y, inv.w, inv.h);
  drawText(ctx, 'INVENTORY', inv.x + 16, inv.y + 36, 'bold 16px sans-serif', cfg.palette.textDim, 'left');
  const slotW = 150;
  const slotH = 40;
  for (let i = 0; i < 4; i++) {
    const sx = inv.x + 150 + i * (slotW + 10);
    const sy = inv.y + 8;
    const itemId = state.inventory[i] || null;
    const selected = itemId && state.selected === itemId;
    ctx.fillStyle = cfg.palette.slotBg;
    ctx.fillRect(sx, sy, slotW, slotH);
    ctx.strokeStyle = selected ? cfg.palette.winGold : cfg.palette.slotBorder;
    ctx.lineWidth = selected ? 3 : 1;
    ctx.strokeRect(sx, sy, slotW, slotH);
    if (itemId) {
      const item = cfg.items[itemId];
      drawText(ctx, item.short, sx + slotW / 2, sy + 27, 'bold 16px sans-serif', cfg.palette.text, 'center');
    }
  }
  if (state.selected) {
    const item = cfg.items[state.selected];
    drawText(ctx, 'Holding: ' + item.name + ' — click a hotspot to use it', inv.x + inv.w - 16, inv.y + 36, '15px sans-serif', cfg.palette.winGold, 'right');
  } else {
    drawText(ctx, 'Click an item, then a hotspot, to use it', inv.x + inv.w - 16, inv.y + 36, '15px sans-serif', cfg.palette.textDim, 'right');
  }
}

function paintTitle(ctx, cfg, state) {
  drawText(ctx, cfg.title, 24, 36, 'bold 28px serif', cfg.palette.text, 'left');
  drawText(ctx, cfg.controls, 1256, 36, '15px sans-serif', cfg.palette.textDim, 'right');
  if (state.hovered) {
    const hs = hotspotByIdLabel(cfg, state.hovered);
    drawText(ctx, hs, 24, 62, '15px sans-serif', cfg.palette.glow, 'left');
  }
}

function hotspotByIdLabel(cfg, id) {
  return (cfg.hoverHints && cfg.hoverHints[id]) || '';
}

function paintWin(ctx, cfg, state) {
  if (!state.won) return;
  ctx.fillStyle = 'rgba(16,32,26,0.88)';
  ctx.fillRect(290, 200, 700, 180);
  ctx.strokeStyle = cfg.palette.winGold;
  ctx.lineWidth = 3;
  ctx.strokeRect(290, 200, 700, 180);
  drawText(ctx, cfg.winTitle, 640, 272, 'bold 40px serif', cfg.palette.winGold, 'center');
  drawText(ctx, cfg.winSub, 640, 318, '20px sans-serif', cfg.palette.text, 'center');
}

// Paint the whole frame. t is milliseconds (glow pulse); fixed 0 for shots.
function paintScene(ctx, cfg, state, t) {
  const rng = makeRandom(cfg.seed);
  paintSky(ctx, rng, cfg);
  paintSea(ctx, rng, cfg);
  paintHutFrame(ctx, cfg);
  paintWindow(ctx, cfg);
  paintMara(ctx, cfg);
  paintLantern(ctx, cfg, state.takenLantern, t);
  paintChart(ctx, cfg, rng);
  paintDoor(ctx, cfg, state);
  paintHotspotLabels(ctx, cfg, state, t);
  paintDialogue(ctx, cfg, state);
  paintInventory(ctx, cfg, state);
  paintTitle(ctx, cfg, state);
  paintWin(ctx, cfg, state);
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    drawText,
    textWidth,
    wrapDialogue,
    paintScene,
    paintSky,
    paintSea,
    paintHutFrame,
    paintWindow,
    paintMara,
    paintLantern,
    paintChart,
    paintDoor,
    paintHotspotLabels,
    paintDialogue,
    paintInventory,
    paintTitle,
    paintWin,
  };
}
