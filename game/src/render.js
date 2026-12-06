// render.js — paints the whole night market in canvas code: no images, no network.
// Warm lamp-orange against deep night-blue, one clear focal point: the big lantern.
'use strict';

const GOLD = '#ffd76a';
const CREAM = '#fff3d6';
const INK = '#241a12';

// ---------- helpers ----------

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// ---------- the painted scene ----------

function drawScene(ctx, state) {
  const W = CONFIG.width, H = CONFIG.sceneHeight;
  const lit = state.lightLevel;

  // Night sky.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#070b24');
  sky.addColorStop(0.55, '#14224e');
  sky.addColorStop(1, '#233a66');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Stars, twinkling on the seeded clock.
  for (let i = 0; i < STAR_SEEDS.length; i++) {
    const s = STAR_SEEDS[i];
    const tw = 0.45 + 0.35 * Math.sin(state.time * 1.7 + i * 2.1);
    ctx.globalAlpha = tw;
    ctx.fillStyle = '#dfe8ff';
    ctx.fillRect(s[0] * W, s[1] * H, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;

  // Moon, top left.
  const moon = ctx.createRadialGradient(150, 82, 8, 150, 82, 62);
  moon.addColorStop(0, 'rgba(255,244,200,0.9)');
  moon.addColorStop(0.35, 'rgba(255,244,200,0.28)');
  moon.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(80, 12, 140, 140);
  ctx.fillStyle = '#ffedbb';
  ellipse(ctx, 150, 82, 30, 30);
  ctx.fill();
  ctx.fillStyle = '#e8d49a';
  ellipse(ctx, 141, 74, 6, 6); ctx.fill();
  ellipse(ctx, 159, 90, 4, 4); ctx.fill();

  // Distant rooftops, dark silhouettes.
  ctx.fillStyle = '#0c1430';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.lineTo(0, 300); ctx.lineTo(70, 268); ctx.lineTo(140, 300); ctx.lineTo(210, 300);
  ctx.lineTo(280, 262); ctx.lineTo(350, 300); ctx.lineTo(430, 300); ctx.lineTo(500, 272);
  ctx.lineTo(570, 300); ctx.lineTo(760, 300); ctx.lineTo(830, 266); ctx.lineTo(900, 300);
  ctx.lineTo(980, 300); ctx.lineTo(1050, 270); ctx.lineTo(1130, 300); ctx.lineTo(1200, 300);
  ctx.lineTo(1280, 272); ctx.lineTo(1280, 330); ctx.closePath();
  ctx.fill();
  // A few far windows, warm.
  ctx.fillStyle = 'rgba(255,190,90,0.75)';
  for (const wx of [95, 300, 520, 860, 1080]) {
    ctx.fillRect(wx, 306, 10, 12);
  }

  drawStringLights(ctx, state);
  drawAwning(ctx, state);
  drawGround(ctx, state);
  drawCounter(ctx, state);
  drawChest(ctx, state);
  drawJarOnCounter(ctx, state);
  drawKeeper(ctx, state);
  drawBigLantern(ctx, state);
  drawFireflies(ctx, state);
  drawFireflyStream(ctx, state);

  // Light: when the lantern burns, warm glow spills over the whole scene;
  // while it is dark, a cool night veil hangs over it.
  if (lit > 0.01) {
    const glow = ctx.createRadialGradient(640, 250, 40, 640, 250, 560);
    glow.addColorStop(0, 'rgba(255,190,90,' + (0.34 * lit).toFixed(3) + ')');
    glow.addColorStop(0.6, 'rgba(255,160,70,' + (0.14 * lit).toFixed(3) + ')');
    glow.addColorStop(1, 'rgba(255,160,70,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    // Warm pool of light on the ground.
    ctx.fillStyle = 'rgba(255,190,100,' + (0.20 * lit).toFixed(3) + ')';
    ellipse(ctx, 640, 492, 260, 26);
    ctx.fill();
  }
  const veil = (1 - lit) * 0.20;
  if (veil > 0.005) {
    ctx.fillStyle = 'rgba(8,12,38,' + veil.toFixed(3) + ')';
    ctx.fillRect(0, 0, W, H);
  }

  drawHotspotOverlays(ctx, state);
  if (state.ending) drawEndingBanner(ctx);
  drawTitle(ctx);
}

function drawTitle(ctx) {
  ctx.save();
  ctx.font = '600 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,215,106,0.92)';
  ctx.fillText('— THE LAST LIGHT OF PASAR MALAM —', 640, 22);
  ctx.restore();
}

function drawStringLights(ctx, state) {
  const lit = state.lightLevel;
  ctx.save();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, 52);
  ctx.quadraticCurveTo(640, 108, 1240, 52);
  ctx.stroke();
  // Seven small paper lanterns on the string; they brighten once the big one burns.
  const rng = makeSeededRandom(11);
  for (let i = 0; i < 7; i++) {
    const t = 0.08 + i * 0.14;
    const x = 40 + t * 1200;
    const y = 52 + Math.sin(t * Math.PI) * 26 + 8;
    const on = 0.35 + 0.65 * lit;
    ctx.fillStyle = 'rgba(255,150,60,' + (0.16 * on).toFixed(3) + ')';
    ellipse(ctx, x, y + 14, 26, 26);
    ctx.fill();
    ctx.fillStyle = i % 2 ? '#e0574a' : '#f2a541';
    ellipse(ctx, x, y + 14, 13, 16);
    ctx.fill();
    ctx.fillStyle = '#7a2d20';
    ctx.fillRect(x - 13, y + 6, 26, 2);
    ctx.fillRect(x - 13, y + 20, 26, 2);
    void rng;
  }
  ctx.restore();
}

function drawAwning(ctx, state) {
  // Striped canopy with a batik-ish diamond band, spanning the stall.
  ctx.save();
  const stripes = ['#a63a2e', '#c96a3b', '#2e6f6a', '#d9a441', '#a63a2e', '#2e6f6a'];
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = stripes[i % stripes.length];
    const x = 90 + i * 91.7;
    ctx.beginPath();
    ctx.moveTo(x, 128);
    ctx.lineTo(x + 91.7, 128);
    ctx.lineTo(x + 91.7, 178);
    ctx.lineTo(x + 45.8, 196);
    ctx.lineTo(x, 178);
    ctx.closePath();
    ctx.fill();
  }
  // Diamond band.
  ctx.fillStyle = 'rgba(255,243,214,0.85)';
  for (let i = 0; i < 12; i++) {
    const x = 90 + i * 91.7 + 45.8;
    ctx.beginPath();
    ctx.moveTo(x, 138); ctx.lineTo(x + 9, 147); ctx.lineTo(x, 156); ctx.lineTo(x - 9, 147);
    ctx.closePath();
    ctx.fill();
  }
  // Wooden beam the big lantern hangs from.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(60, 118, 1160, 10);
  ctx.restore();
}

function drawGround(ctx, state) {
  ctx.save();
  ctx.fillStyle = '#1b140f';
  ctx.fillRect(0, 470, 1280, 50);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 16; i++) {
    const x = i * 82 + 20;
    ellipse(ctx, x, 492, 30, 7);
    ctx.fill();
  }
  // Crates and a basket on the ground, right side.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(1100, 448, 52, 52);
  ctx.fillRect(1156, 462, 44, 38);
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 2;
  ctx.strokeRect(1100, 448, 52, 52);
  ctx.strokeRect(1156, 462, 44, 38);
  ctx.fillStyle = '#7a5a34';
  ellipse(ctx, 130, 470, 34, 14);
  ctx.fill();
  ctx.restore();
}

function drawCounter(ctx, state) {
  ctx.save();
  // Wooden stall counter, left and centre.
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(110, 445, 680, 75);
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(110, 445, 680, 12);
  ctx.strokeStyle = '#4a2f1c';
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(110 + i * 113, 457);
    ctx.lineTo(110 + i * 113, 520);
    ctx.stroke();
  }
  // Spice sacks and small jars on the counter.
  drawSpiceSack(ctx, 420, 445, '#b5532e');
  drawSpiceSack(ctx, 478, 445, '#c98a2e');
  ctx.fillStyle = '#3f6f5a';
  roundRect(ctx, 520, 412, 26, 33, 5); ctx.fill();
  ctx.fillStyle = '#7a4a8a';
  roundRect(ctx, 700, 418, 24, 27, 5); ctx.fill();
  // Hanging baskets, left edge.
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(60, 210); ctx.lineTo(60, 250); ctx.stroke();
  ctx.fillStyle = '#9a7a44';
  ellipse(ctx, 60, 262, 26, 18); ctx.fill();
  ctx.restore();
}

function drawSpiceSack(ctx, x, baseY, colour) {
  ctx.save();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x - 26, baseY);
  ctx.quadraticCurveTo(x - 30, baseY - 34, x, baseY - 38);
  ctx.quadraticCurveTo(x + 30, baseY - 34, x + 26, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(x - 12, baseY - 40, 24, 5);
  ctx.restore();
}

function drawChest(ctx, state) {
  const x = 170, y = 355, w = 200, h = 90;
  ctx.save();
  // Body.
  ctx.fillStyle = '#5a3418';
  roundRect(ctx, x, y + 34, w, h - 34, 6);
  ctx.fill();
  ctx.fillStyle = '#7a4a26';
  roundRect(ctx, x + 6, y + 40, w - 12, h - 46, 4);
  ctx.fill();
  // Brass bands.
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(x + 34, y + 34, 12, h - 34);
  ctx.fillRect(x + w - 46, y + 34, 12, h - 34);
  if (!state.chestOpen) {
    // Closed lid + padlock.
    ctx.fillStyle = '#6b4226';
    roundRect(ctx, x, y, w, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(x + 6, y + 30, w - 12, 8);
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(x + 34, y, 12, 34);
    ctx.fillRect(x + w - 46, y, 12, 34);
    // Padlock.
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 46, 13, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#e8b64c';
    roundRect(ctx, x + w / 2 - 14, y + 44, 28, 24, 4);
    ctx.fill();
    ctx.fillStyle = '#7a5a10';
    ellipse(ctx, x + w / 2, y + 56, 3.5, 5);
    ctx.fill();
  } else {
    // Open lid, swung up, and the tea tin glowing inside.
    ctx.fillStyle = 'rgba(255,200,90,0.5)';
    ellipse(ctx, x + w / 2, y + 40, 78, 14);
    ctx.fill();
    ctx.fillStyle = '#6b4226';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 34);
    ctx.lineTo(x + 40, y - 52);
    ctx.lineTo(x + w - 8, y - 52);
    ctx.lineTo(x + w - 8, y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(x + 40, y - 52, w - 48, 8);
    // The keeper's last tin of tea.
    ctx.fillStyle = '#2e6f6a';
    roundRect(ctx, x + w / 2 - 22, y + 6, 44, 30, 4);
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.fillRect(x + w / 2 - 22, y + 6, 44, 8);
    ctx.fillStyle = CREAM;
    ctx.font = '700 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('TEA', x + w / 2, y + 30);
  }
  ctx.restore();
}

function drawJarOnCounter(ctx, state) {
  if (state.jarTaken) return;
  const x = 566, y = 418;
  ctx.save();
  // Soft glow so the pickup reads as clickable.
  const pulse = 0.5 + 0.3 * Math.sin(state.time * 2.4);
  ctx.fillStyle = 'rgba(180,255,120,' + (0.20 * pulse).toFixed(3) + ')';
  ellipse(ctx, x, y, 40, 40);
  ctx.fill();
  drawJarIcon(ctx, x, y, 46, 1);
  ctx.restore();
}

// The jar icon, shared by the counter pickup and the inventory slot.
function drawJarIcon(ctx, cx, cy, size, glow) {
  const s = size / 46;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  // Glass jar.
  ctx.fillStyle = 'rgba(220,240,255,0.28)';
  roundRect(ctx, -15, -14, 30, 34, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  roundRect(ctx, -15, -14, 30, 34, 9);
  ctx.stroke();
  // Lid.
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(-13, -19, 26, 7);
  // Fireflies inside.
  const dots = [[-7, 2], [5, -4], [0, 8], [8, 8], [-3, -8]];
  for (const d of dots) {
    ctx.fillStyle = 'rgba(190,255,110,' + glow.toFixed(2) + ')';
    ellipse(ctx, d[0], d[1], 3.2, 3.2);
    ctx.fill();
  }
  ctx.restore();
}

// The brass key icon, shared by the inventory slot.
function drawKeyIcon(ctx, cx, cy, size) {
  const s = size / 46;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.6);
  ctx.scale(s, s);
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  // Bow.
  ctx.beginPath(); ctx.arc(-12, 0, 8, 0, Math.PI * 2); ctx.stroke();
  // Shaft.
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(18, 0); ctx.stroke();
  // Teeth.
  ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(10, 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(17, 0); ctx.lineTo(17, 9); ctx.stroke();
  ctx.restore();
}

function drawKeeper(ctx, state) {
  const cx = 960, feetY = 515;
  ctx.save();
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, cx, feetY + 2, 62, 10);
  ctx.fill();
  // Round body + apron (silhouette: round man, wide hat).
  ctx.fillStyle = '#2e7f7a';
  ellipse(ctx, cx, 428, 66, 78);
  ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  roundRect(ctx, cx - 44, 392, 88, 96, 18);
  ctx.fill();
  ctx.strokeStyle = '#2e7f7a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 44, 392); ctx.lineTo(cx - 30, 470);
  ctx.moveTo(cx + 44, 392); ctx.lineTo(cx + 30, 470);
  ctx.stroke();
  // Apron pocket + a sprig of herbs.
  ctx.strokeStyle = '#b09a6a';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 16, 440, 32, 22);
  ctx.strokeStyle = '#5a8a3a';
  ctx.beginPath(); ctx.moveTo(cx - 4, 440); ctx.lineTo(cx - 4, 428); ctx.stroke();
  // Arms: one holds the unlit wick, one rests.
  ctx.strokeStyle = '#f0c08a';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 58, 400); ctx.lineTo(cx - 88, 442); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 58, 398); ctx.lineTo(cx + 84, 430); ctx.stroke();
  // The unlit wick in his hand.
  ctx.strokeStyle = '#d9c9a0';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - 88, 442); ctx.lineTo(cx - 96, 408); ctx.stroke();
  ctx.fillStyle = '#3a2a1a';
  ellipse(ctx, cx - 96, 404, 4, 6);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#f0c08a';
  ellipse(ctx, cx, 330, 34, 36);
  ctx.fill();
  // Moustache + smile.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - 16, 342); ctx.quadraticCurveTo(cx, 350, cx + 16, 342); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 8, 352); ctx.quadraticCurveTo(cx, 358, cx + 8, 352); ctx.stroke();
  // Eyes.
  ctx.fillStyle = '#241a12';
  ellipse(ctx, cx - 13, 326, 3, 4); ctx.fill();
  ellipse(ctx, cx + 13, 326, 3, 4); ctx.fill();
  // Wide straw hat.
  ctx.fillStyle = '#d9b36a';
  ctx.beginPath();
  ctx.moveTo(cx - 62, 306);
  ctx.quadraticCurveTo(cx, 268, cx + 62, 306);
  ctx.quadraticCurveTo(cx, 318, cx - 62, 306);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b58a3a';
  ctx.beginPath();
  ctx.moveTo(cx - 62, 306);
  ctx.quadraticCurveTo(cx, 318, cx + 62, 306);
  ctx.lineTo(cx + 40, 312);
  ctx.quadraticCurveTo(cx, 320, cx - 40, 312);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx - 62, 306); ctx.quadraticCurveTo(cx, 268, cx + 62, 306); ctx.stroke();
  // When the lantern burns, he smiles wider: a little warm light on his face.
  if (state.lightLevel > 0.4) {
    ctx.fillStyle = 'rgba(255,200,110,0.18)';
    ellipse(ctx, cx, 330, 36, 38);
    ctx.fill();
  }
  ctx.restore();
}

function drawBigLantern(ctx, state) {
  const cx = 640, cy = 250;
  ctx.save();
  // Cord from the beam.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, 128); ctx.lineTo(cx, cy - 105); ctx.stroke();
  // Sway, gentle.
  const sway = Math.sin(state.time * 0.7) * 3;
  ctx.translate(sway, 0);
  const lit = state.lightLevel;
  // Halo while lit.
  if (lit > 0.02) {
    const halo = ctx.createRadialGradient(cx, cy, 20, cx, cy, 190);
    halo.addColorStop(0, 'rgba(255,190,90,' + (0.55 * lit).toFixed(3) + ')');
    halo.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 200, cy - 200, 400, 400);
  }
  // Paper body: deep red-orange, bright gold when lit.
  const body = ctx.createLinearGradient(cx - 90, cy, cx + 90, cy);
  if (lit > 0.5) {
    body.addColorStop(0, '#ff9a3d');
    body.addColorStop(0.5, '#ffd76a');
    body.addColorStop(1, '#ff9a3d');
  } else {
    body.addColorStop(0, '#8a3a28');
    body.addColorStop(0.5, '#a84a34');
    body.addColorStop(1, '#8a3a28');
  }
  ctx.fillStyle = body;
  ellipse(ctx, cx, cy, 95, 105);
  ctx.fill();
  // Paper ribs.
  ctx.strokeStyle = lit > 0.5 ? 'rgba(160,60,20,0.55)' : 'rgba(40,10,5,0.55)';
  ctx.lineWidth = 3;
  for (const dx of [-62, -31, 0, 31, 62]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.abs(dx) * 0.9 + 18, 105, 0, -Math.PI / 2.2, Math.PI / 2.2);
    ctx.stroke();
  }
  // Caps.
  ctx.fillStyle = '#7a2d20';
  ctx.fillRect(cx - 34, cy - 112, 68, 12);
  ctx.fillRect(cx - 34, cy + 100, 68, 12);
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(cx - 34, cy - 112, 68, 4);
  // Tassel.
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy + 112); ctx.lineTo(cx, cy + 138); ctx.stroke();
  ctx.fillStyle = '#e0574a';
  ellipse(ctx, cx, cy + 144, 8, 12);
  ctx.fill();
  ctx.restore();
}

function drawFireflies(ctx, state) {
  const remaining = state.lanternLit ? 0.35 : 1; // most of them move into the lantern
  ctx.save();
  for (let i = 0; i < FIREFLY_SEEDS.length; i++) {
    const s = FIREFLY_SEEDS[i];
    const phase = state.time * 0.9 + i * 1.7;
    const x = s[0] * 1280 + wobble(phase) * 14;
    const y = s[1] * 520 + wobble(phase * 1.3 + 2) * 10;
    const a = (0.35 + 0.45 * Math.abs(Math.sin(phase))) * remaining;
    ctx.fillStyle = 'rgba(190,255,110,' + a.toFixed(3) + ')';
    ellipse(ctx, x, y, 3, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(190,255,110,' + (a * 0.25).toFixed(3) + ')';
    ellipse(ctx, x, y, 8, 8);
    ctx.fill();
  }
  ctx.restore();
}

// The moment of lighting: fireflies stream from the jar into the lantern.
function drawFireflyStream(ctx, state) {
  if (state.streamTime < 0) return;
  const t = Math.min(1, state.streamTime / 1.4);
  ctx.save();
  for (let i = 0; i < 16; i++) {
    const p = Math.min(1, Math.max(0, t * 1.3 - i * 0.04));
    const x = 566 + (640 - 566) * p + Math.sin(p * 12 + i) * 18 * (1 - p);
    const y = 418 + (250 - 418) * p * p - Math.sin(p * Math.PI) * 30;
    ctx.fillStyle = 'rgba(200,255,120,' + (0.22 * (1 - p * 0.4)).toFixed(3) + ')';
    ellipse(ctx, x, y, 11, 11);
    ctx.fill();
    ctx.fillStyle = 'rgba(200,255,120,' + (0.95 * (1 - p * 0.4)).toFixed(3) + ')';
    ellipse(ctx, x, y, 5, 5);
    ctx.fill();
  }
  ctx.restore();
}

// ---------- hotspot overlays: the glow + label that says "click me" ----------

function drawHotspotOverlays(ctx, state) {
  const pulse = 0.55 + 0.30 * Math.sin(state.time * 2.2);
  const ids = ['lantern', 'chest', 'keeper'];
  for (const id of ids) {
    const h = HOTSPOTS[id];
    const isHover = state.hovered === id;
    ctx.save();
    ctx.strokeStyle = isHover ? '#ffe9a8' : GOLD;
    ctx.globalAlpha = isHover ? 0.95 : pulse;
    ctx.lineWidth = isHover ? 4 : 3;
    ctx.setLineDash([12, 9]);
    ctx.lineDashOffset = -state.time * 22;
    if (h.kind === 'ellipse') {
      ctx.beginPath();
      ctx.ellipse(h.cx, h.cy, h.rx + 8, h.ry + 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      roundRect(ctx, h.x - 8, h.y - 8, h.w + 16, h.h + 16, 12);
      ctx.stroke();
    }
    ctx.restore();
    drawHotspotLabel(ctx, id, h);
  }
  if (!state.jarTaken) {
    const j = HOTSPOTS.jarPickup;
    ctx.save();
    ctx.strokeStyle = GOLD;
    ctx.globalAlpha = pulse;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 7]);
    ctx.lineDashOffset = -state.time * 22;
    ctx.beginPath();
    ctx.arc(j.cx, j.cy, j.r + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    drawHotspotLabel(ctx, 'jarPickup', j);
  }
}

function hotspotLabelPos(id) {
  if (id === 'lantern') return { x: 640, y: 384 };
  if (id === 'chest') return { x: 270, y: 330 };
  if (id === 'keeper') return { x: 960, y: 226 };
  return { x: 566, y: 372 }; // jarPickup
}

function drawHotspotLabel(ctx, id, h) {
  const pos = hotspotLabelPos(id);
  const text = '✦ ' + h.label;
  ctx.save();
  ctx.font = '700 19px Georgia, serif';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = 'rgba(20,12,6,0.82)';
  roundRect(ctx, pos.x - w / 2, pos.y - 15, w, 30, 15);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.5;
  roundRect(ctx, pos.x - w / 2, pos.y - 15, w, 30, 15);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, pos.x, pos.y + 1);
  ctx.restore();
}

// ---------- dialogue + inventory ----------

function drawDialogue(ctx, state) {
  const y = CONFIG.dialogueY, h = CONFIG.dialogueHeight;
  ctx.save();
  ctx.fillStyle = '#171008';
  ctx.fillRect(0, y, 1280, h);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, y, 1280, 3);
  ctx.strokeStyle = 'rgba(255,215,106,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(10, y + 10, 1260, h - 20);
  // Speaker.
  ctx.fillStyle = GOLD;
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.speaker, 34, y + 34);
  // Line, wrapped to two lines at most.
  ctx.fillStyle = CREAM;
  ctx.font = '27px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue, 1210).slice(0, 2);
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], 34, y + 66 + i * 30);
  }
  ctx.restore();
}

function drawInventory(ctx, state) {
  const y = CONFIG.inventoryY, h = CONFIG.inventoryHeight;
  ctx.save();
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, y, 1280, h);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, y, 1280, 2);
  // "PACK" label.
  ctx.fillStyle = GOLD;
  ctx.font = '700 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('PACK', 24, y + 56);
  // Slots.
  for (const slot of INVENTORY_SLOTS) {
    const has = state.inventory.includes(slot.item);
    const selected = state.selectedItem === slot.item;
    ctx.fillStyle = has ? '#33261a' : '#1a120b';
    roundRect(ctx, slot.x, slot.y, slot.size, slot.size, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffe9a8' : 'rgba(255,215,106,0.55)';
    ctx.lineWidth = selected ? 4 : 2;
    roundRect(ctx, slot.x, slot.y, slot.size, slot.size, 10);
    ctx.stroke();
    if (has) {
      const cx = slot.x + slot.size / 2, cy = slot.y + slot.size / 2 - 8;
      if (slot.item === 'jar') drawJarIcon(ctx, cx, cy, 52, jarGlow(state));
      else drawKeyIcon(ctx, cx, cy, 52);
      ctx.fillStyle = CREAM;
      ctx.font = '16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[slot.item].short, cx, slot.y + slot.size - 6);
    } else {
      ctx.fillStyle = 'rgba(255,243,214,0.35)';
      ctx.font = '15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('— empty —', slot.x + slot.size / 2, slot.y + slot.size / 2 + 5);
    }
  }
  // Hint, right side: what to do with what you hold.
  ctx.fillStyle = 'rgba(255,243,214,0.85)';
  ctx.font = '18px Georgia, serif';
  ctx.textAlign = 'left';
  if (state.selectedItem) {
    ctx.fillText('Holding: ' + ITEMS[state.selectedItem].name + ' — click a hotspot to use it.', 320, y + 44);
    ctx.fillText(ITEMS[state.selectedItem].hint, 320, y + 70);
  } else {
    ctx.fillText('Click an item to hold it, then click a hotspot to use it there.', 320, y + 44);
    ctx.fillText('Talk to Bimo. Light the lantern. Open the chest.', 320, y + 70);
  }
  ctx.restore();
}

function drawEndingBanner(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,6,0.88)';
  ctx.fillRect(240, 44, 800, 56);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.strokeRect(240, 44, 800, 56);
  ctx.fillStyle = GOLD;
  ctx.font = '700 27px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(LINES.endingBanner, 640, 73);
  ctx.restore();
}

// The floating verb under the cursor: the cursor that says what answers back.
function drawCursorLabel(ctx, state) {
  if (!state.hovered || state.mouseX < 0) return;
  const verb = verbFor(state, state.hovered);
  ctx.save();
  ctx.font = '700 17px Georgia, serif';
  const w = ctx.measureText(verb).width + 20;
  let x = state.mouseX + 16;
  let y = state.mouseY + 18;
  if (x + w > 1270) x = state.mouseX - w - 12;
  if (y > 500) y = state.mouseY - 34;
  ctx.fillStyle = 'rgba(20,12,6,0.9)';
  roundRect(ctx, x, y, w, 28, 14);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, 28, 14);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(verb, x + 10, y + 15);
  ctx.restore();
}

function renderGame(ctx, state) {
  drawScene(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawCursorLabel(ctx, state);
}

if (typeof module !== 'undefined') module.exports = { renderGame, drawJarIcon, drawKeyIcon };
