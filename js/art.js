/** Storybook world. Scenery is painted first. Characters are always drawn after it, so a tree or crystal cannot hide Collins. */

const sprites = new Map();
export function setSprite(name, img) {
  if (img) sprites.set(name, img);
}
function sprite(name) {
  const img = sprites.get(name);
  return img && img.complete && img.naturalWidth ? img : null;
}

export function drawPropPicture(ctx, name, x, y, size) {
  const img = sprite('prop:' + name);
  if (!img) return false;
  ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
  return true;
}

const BG_FILE = {
  home: 'home', bus: 'bus', school: 'school', cave: 'cave',
  meadow: 'field', play: 'playground', night: 'night',
};

function coverRect(img, w, h, anchorY) {
  const ir = img.width / img.height;
  const vr = w / Math.max(1, h);
  if (ir > vr) {
    const dh = h;
    const dw = h * ir;
    return { dx: (w - dw) / 2, dy: 0, dw, dh };
  }
  const dw = w;
  const dh = w / ir;
  return { dx: 0, dy: (h - dh) * anchorY, dw, dh };
}

function drawCover(ctx, img, w, h, anchorY) {
  const r = coverRect(img, w, h, anchorY);
  ctx.drawImage(img, r.dx, r.dy, r.dw, r.dh);
  return r;
}

let cowSpot = null;
let moonSpot = null;
export function busCowSpot() { return cowSpot; }
export function nightMoonSpot() { return moonSpot; }

/** Inner glass only, in image fractions. Cows are clipped to this so they pass behind the frame. */
const BUS_GLASS = {
  port: { nx: 0.148, ny: 0.050, nw: 0.690, nh: 0.158 },
  land: { nx: 0.336, ny: 0.028, nw: 0.352, nh: 0.232 },
};
/** Center of the painted crescent, in image fractions. */
const PAINTED_MOON = {
  port: { nx: 0.769, ny: 0.059 },
  land: { nx: 0.627, ny: 0.069 },
};

function anchorKeeping(img, w, h, base, ny) {
  const ir = img.width / img.height;
  const vr = w / Math.max(1, h);
  if (ir > vr) return base;
  const dh = w / ir;
  const y = (h - dh) * base + dh * ny;
  if (y >= 40 && y <= h - 28) return base;
  const target = Math.min(42, Math.max(28, h * 0.08));
  const anchor = (target - dh * ny) / (h - dh);
  return Math.max(0, Math.min(1, anchor));
}

function clipRoundRect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
  ctx.clip();
}

function drawAmbient(ctx, area, w, h, t, reduced) {
  if (reduced) return;
  if (area === 'cave') {
    for (let i = 0; i < 10; i++) {
      const y = ((t * 14 + i * 70) % (h + 20)) - 10;
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath();
      ctx.arc(20 + hash(i + 2) * (w - 40), y, 2 + (i % 3), 0, 7);
      ctx.fill();
    }
    return;
  }
  if (area === 'bus' || area === 'night') return;
  for (let i = 0; i < 7; i++) {
    const x = ((hash(i + 5) * w + t * (10 + i)) % (w + 16)) - 8;
    const y = h * 0.2 + hash(i + 9) * h * 0.45 + Math.sin(t * 0.7 + i) * 8;
    ctx.fillStyle = i % 2 ? 'rgba(255, 170, 190, .55)' : 'rgba(255, 220, 130, .5)';
    ctx.beginPath();
    ctx.ellipse(x, y, 3.2, 2, t * 0.3 + i, 0, 7);
    ctx.fill();
  }
}

function drawPhotoBackground(ctx, area, w, h, t, reduced) {
  const name = BG_FILE[area] || 'home';
  const land = w >= h * 1.15;
  const img = sprite('bg:' + name + (land ? ':land' : ':port'));
  if (!img) return false;
  let anchor = area === 'bus' ? 0.42 : area === 'night' ? 0.62 : 0.8;
  if (area === 'bus') {
    const g = land ? BUS_GLASS.land : BUS_GLASS.port;
    anchor = anchorKeeping(img, w, h, anchor, g.ny + g.nh * 0.45);
  } else if (area === 'night') {
    const m = land ? PAINTED_MOON.land : PAINTED_MOON.port;
    anchor = anchorKeeping(img, w, h, anchor, m.ny);
  }
  const cover = drawCover(ctx, img, w, h, anchor);
  if (area === 'bus') drawBusCows(ctx, w, h, t, reduced, cover, land);
  else cowSpot = null;
  if (area === 'night') placePaintedMoon(cover, w, h, land);
  else moonSpot = null;
  if (area === 'night') drawPlacedStars(ctx, w, h);
  drawAmbient(ctx, area, w, h, t, reduced);
  return true;
}

function drawBusCows(ctx, w, h, t, reduced, cover, land) {
  const cow = sprite('char:cow');
  if (!cow) { cowSpot = null; return; }
  const g = land ? BUS_GLASS.land : BUS_GLASS.port;
  const glass = {
    x: cover.dx + cover.dw * g.nx,
    y: cover.dy + cover.dh * g.ny,
    w: cover.dw * g.nw,
    h: cover.dh * g.nh,
  };
  const x0 = Math.max(0, glass.x);
  const y0 = Math.max(0, glass.y);
  const x1 = Math.min(w, glass.x + glass.w);
  const y1 = Math.min(h, glass.y + glass.h);
  const vw = x1 - x0;
  const vh = y1 - y0;
  if (vw < 48 || vh < 24) { cowSpot = null; return; }
  ctx.save();
  clipRoundRect(ctx, x0, y0, vw, vh, Math.min(vw, vh) * 0.12);
  const ch = Math.max(22, Math.min(vh * 0.5, 70));
  const cw = ch * (cow.width / cow.height);
  const ground = y1 - ch - Math.max(5, vh * 0.16);
  const herd = [];
  for (let i = 0; i < 3; i++) {
    let x;
    if (reduced) {
      x = x0 + (vw - cw) * ((i + 0.5) / 3);
    } else {
      const span = glass.w + cw * 2.2;
      x = glass.x + ((i * span / 3 + t * (18 + i * 4)) % span) - cw;
    }
    ctx.drawImage(cow, x, ground, cw, ch);
    const visL = Math.max(x0, x);
    const visR = Math.min(x1, x + cw);
    herd.push({ x, y: ground, w: cw, h: ch, seen: Math.max(0, visR - visL) });
  }
  ctx.restore();
  let best = herd[0];
  for (const item of herd) if (item.seen > best.seen) best = item;
  if (best.seen < 16) { cowSpot = null; return; }
  const size = 64;
  const cx = Math.max(x0, Math.min(x1, best.x + best.w / 2));
  const cy = Math.max(y0, Math.min(y1, best.y + best.h / 2));
  let tx = cx - size / 2;
  let ty = cy - size / 2;
  if (vw >= size) tx = Math.max(x0, Math.min(x1 - size, tx));
  else tx = Math.max(4, Math.min(w - size - 4, tx));
  if (vh >= size) ty = Math.max(y0, Math.min(y1 - size, ty));
  else ty = Math.max(4, Math.min(h - size - 4, ty));
  cowSpot = { x: tx, y: ty, w: size, h: size };
}

function placePaintedMoon(cover, w, h, land) {
  const m = land ? PAINTED_MOON.land : PAINTED_MOON.port;
  const cx = cover.dx + cover.dw * m.nx;
  const cy = cover.dy + cover.dh * m.ny;
  const size = 64;
  if (cx < 16 || cy < 16 || cx > w - 16 || cy > h - 16) { moonSpot = null; return; }
  const x = Math.max(4, Math.min(w - size - 4, cx - size / 2));
  const y = Math.max(4, Math.min(h - size - 4, cy - size / 2));
  moonSpot = { x, y, w: size, h: size };
}

function drawPlacedStars(ctx, w, h) {
  const star = sprite('prop:star_sticker');
  const marks = (typeof window !== 'undefined' && window.__collinsStickers) || [];
  if (!star || !marks.length) return;
  marks.slice(0, 6).forEach((name, i) => {
    const x = 16 + (i % 3) * 36;
    const y = h * 0.62 + Math.floor(i / 3) * 36;
    ctx.drawImage(star, x, y, 32, 32);
  });
}

const INK = '#241433';
const SKIN = {
  collins: '#f6c9a8', mia: '#8d552f', sam: '#c68642', jo: '#f3c7a2', rio: '#e0ac7a', driver: '#c48a62',
};

function shadeHex(hex, amt) {
  if (typeof hex !== 'string' || hex[0] !== '#' || hex.length < 7) return 'rgba(60, 40, 32, .35)';
  const n = parseInt(hex.slice(1, 7), 16);
  const ch = (v) => Math.max(0, Math.min(255, v));
  const r = ch((n >> 16) + amt);
  const g = ch(((n >> 8) & 255) + amt);
  const b = ch((n & 255) + amt);
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

function outlined(ctx, fill, lw, draw) {
  ctx.beginPath();
  draw();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = Math.max(1, lw * 0.42);
  ctx.strokeStyle = shadeHex(fill, -46);
  ctx.stroke();
}

function ellipse(ctx, x, y, rx, ry, fill, lw) {
  rx = Math.max(0.5, rx);
  ry = Math.max(0.5, ry);
  let style = fill;
  if (typeof fill === 'string' && fill[0] === '#') {
    const g = ctx.createRadialGradient(x - rx * 0.35, y - ry * 0.4, Math.min(rx, ry) * 0.08, x + rx * 0.1, y + ry * 0.15, Math.max(rx, ry));
    g.addColorStop(0, shadeHex(fill, 48));
    g.addColorStop(0.55, fill);
    g.addColorStop(1, shadeHex(fill, -30));
    style = g;
  }
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = style;
  ctx.fill();
  ctx.lineWidth = Math.max(1, lw * 0.4);
  ctx.strokeStyle = shadeHex(fill, -50);
  ctx.stroke();
}

function box(ctx, x, y, w, h, r, fill, lw) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  let style = fill;
  if (typeof fill === 'string' && fill[0] === '#') {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, shadeHex(fill, 28));
    g.addColorStop(0.45, fill);
    g.addColorStop(1, shadeHex(fill, -26));
    style = g;
  }
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rr);
  ctx.fillStyle = style;
  ctx.fill();
  ctx.lineWidth = Math.max(1, lw * 0.4);
  ctx.strokeStyle = shadeHex(fill, -50);
  ctx.stroke();
}

function shadow(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(48, 32, 24, .18)';
  ctx.beginPath();
  ctx.ellipse(x, y, w * 0.34, w * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function blush(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = 'rgba(230, 90, 110, .35)';
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.65, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function eyes(ctx, y, s, mood, blink, lw) {
  const gap = s * 0.11;
  const r = mood === 'scared' ? s * 0.075 : s * 0.058;
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.4, lw * 0.7);
  if (mood === 'mad') {
    ctx.beginPath();
    ctx.moveTo(-gap - r, y - r * 0.2); ctx.lineTo(-gap + r, y - r * 1.1);
    ctx.moveTo(gap - r, y - r * 1.1); ctx.lineTo(gap + r, y - r * 0.2);
    ctx.stroke();
  } else if (mood === 'sad') {
    ctx.beginPath();
    ctx.moveTo(-gap - r, y - r * 1.3); ctx.lineTo(-gap + r, y - r * 0.5);
    ctx.moveTo(gap - r, y - r * 0.5); ctx.lineTo(gap + r, y - r * 1.3);
    ctx.stroke();
  }
  if (blink) {
    ctx.beginPath();
    ctx.moveTo(-gap - r, y); ctx.quadraticCurveTo(-gap, y + r * 0.4, -gap + r, y);
    ctx.moveTo(gap - r, y); ctx.quadraticCurveTo(gap, y + r * 0.4, gap + r, y);
    ctx.stroke();
    return;
  }
  for (const dx of [-1, 1]) {
    ellipse(ctx, gap * dx, y, r, r * 1.05, '#fffdf8', lw * 0.7);
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(gap * dx + r * 0.15, y + r * 0.1, r * 0.48, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(gap * dx - r * 0.15, y - r * 0.2, r * 0.22, 0, 7);
    ctx.fill();
  }
}

function mouth(ctx, y, s, mood, lw) {
  ctx.beginPath();
  ctx.lineWidth = Math.max(1.6, lw * 0.85);
  ctx.strokeStyle = mood === 'happy' || mood === 'calm' ? '#a33b4a' : INK;
  ctx.lineCap = 'round';
  const w = s * 0.09;
  if (mood === 'sad' || mood === 'notgood') ctx.arc(0, y + w * 0.85, w, Math.PI * 1.15, Math.PI * 1.85);
  else if (mood === 'mad') { ctx.moveTo(-w, y); ctx.lineTo(w, y + w * 0.15); }
  else if (mood === 'scared') { ctx.arc(0, y, w * 0.45, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill(); return; }
  else ctx.arc(0, y - w * 0.2, w, Math.PI * 0.12, Math.PI * 0.88);
  ctx.stroke();
}

function faceOn(ctx, y, s, mood, blink, lw) {
  eyes(ctx, y, s, mood, blink, lw);
  blush(ctx, -s * 0.14, y + s * 0.08, s * 0.045);
  blush(ctx, s * 0.14, y + s * 0.08, s * 0.045);
  mouth(ctx, y + s * 0.12, s, mood, lw);
}

function star(ctx, x, y, r, lw) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * (Math.PI * 2 / 5);
    const b = a + Math.PI / 5;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
    ctx.lineTo(x + Math.cos(b) * r * 0.42, y + Math.sin(b) * r * 0.42);
  }
  ctx.closePath();
  ctx.fillStyle = '#ffd45a';
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function hairBack(ctx, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, -s * 0.78, s * 0.25, Math.PI * 0.85, Math.PI * 0.15, true);
  ctx.fill();
}

export function drawLoosePack(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  drawSchoolPack(ctx, size, size * 1.25, size, 1);
  ctx.restore();
}

let schoolPackImg = null;
export function setSchoolPackImage(img) {
  schoolPackImg = img || null;
}

function drawSchoolPack(ctx, dw, dh, s, amt) {
  const scale = Math.max(0.15, amt);
  const bw = Math.max(28, dw * 0.52) * scale;
  const bh = bw * (142 / 104);
  const bx = -bw * 0.42;
  const by = -dh * 0.82;
  const img = schoolPackImg;
  if (img && img.complete && img.naturalWidth) {
    ctx.drawImage(img, 6, 34, 104, 142, bx, by, bw, bh);
    return;
  }
  ctx.save();
  ctx.strokeStyle = '#7a4ea8';
  ctx.lineWidth = Math.max(5, s * 0.05);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx + bw * 0.2, by + 6);
  ctx.lineTo(-dw * 0.28, by + bh * 0.55);
  ctx.moveTo(bx + bw * 0.8, by + 6);
  ctx.lineTo(dw * 0.28, by + bh * 0.55);
  ctx.stroke();
  ctx.fillStyle = '#b07ad4';
  ctx.strokeStyle = '#241433';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f3a0c0';
  ctx.beginPath();
  ctx.roundRect(bx + bw * 0.12, by + bh * 0.42, bw * 0.76, bh * 0.36, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffcf3f';
  ctx.beginPath();
  ctx.arc(bx + bw * 0.5, by + bh * 0.58, Math.max(3, bw * 0.08), 0, 7);
  ctx.fill();
  ctx.restore();
}

export function drawCharacter(ctx, kind, x, y, s, opt) {
  const o = opt || {};
  const mood = o.mood || 'happy';
  const t = o.t || 0;
  const reduced = !!o.reduced;
  const bob = o.swim
    ? (reduced ? 0 : Math.sin(t * 1.5) * 5.5)
    : (reduced ? 0 : Math.sin(t * (o.moving ? 8 : 2.2) + x * 0.015) * (o.moving ? 4.2 : 1.5));
  const sway = o.swim && !reduced ? Math.sin(t * 1.05) * 3 : 0;
  const phase = (t + (Math.abs(x) % 19) * 0.13) % 5.4;
  const blink = !reduced && phase > 5.15;
  const lw = Math.max(1.6, s * 0.028);
  const facing = o.facing || (o.dir < 0 ? 'left' : 'right');
  const frame = o.moving ? (o.step ? 1 : 0) : 0;
  // Kit drop-in: char:<kind>:<front|back|right>:<0|1>. Left uses the right frame, flipped.
  const posed = sprite('char:' + kind + ':' + facing + ':' + frame) || sprite('char:' + kind + ':' + facing);
  ctx.save();
  ctx.translate(x + sway, y + bob);
  const sit = o.seated ? sprite('char:' + kind + ':sit') : null;
  if (sit) {
    const tile = o.worldTile || s;
    const dh = tile * (kind === 'collins' ? 1.15 : 1.09);
    const dw = dh * (sit.width / sit.height);
    const ay = kind === 'collins' ? 0.62 : 0.96;
    if (facing === 'left') ctx.scale(-1, 1);
    ctx.drawImage(sit, -dw / 2, -dh * ay, dw, dh);
    ctx.restore();
    return;
  }
  if (!posed && facing === 'left') ctx.scale(-1, 1);
  else if (!posed && !o.facing && o.dir < 0) ctx.scale(-1, 1);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const photo = posed || sprite('char:' + kind);
  if (photo) {
    const VIS = { collins: 1.4, zebra: 1.7, mia: 1.4, bear: 1.5, cat: 0.9, driver: 1.7, teacher: 1.6 };
    const dh = o.worldTile && VIS[kind] && (posed || kind === 'teacher') ? o.worldTile * VIS[kind] : s;
    const dw = dh * (photo.width / photo.height);
    if (!posed) {
      ctx.fillStyle = 'rgba(40, 28, 20, .22)';
      ctx.beginPath();
      ctx.ellipse(0, 6, Math.max(18, dw * 0.34), Math.max(6, s * 0.055), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (o.glow) {
      ctx.strokeStyle = 'rgba(255, 208, 70, .95)';
      ctx.lineWidth = Math.max(3, s * 0.04);
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.5, dw * 0.55, s * 0.52, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (!reduced) ctx.scale(1, 1 + Math.sin(t * 1.7) * (o.moving ? 0.02 : 0.012));
    if (!reduced && o.moving) {
      ctx.rotate(Math.sin(t * 8) * 0.05);
      if (!posed) ctx.translate((frame ? 1 : -1) * Math.min(3, s * 0.03), 0);
    }
    if (o.pose === 'bed') ctx.translate(0, s * 0.06);
    ctx.drawImage(photo, -dw / 2, -dh, dw, dh);
    if (o.pose === 'wave') {
      ctx.strokeStyle = '#e7b08a';
      ctx.lineWidth = Math.max(4, s * 0.06);
      ctx.beginPath();
      ctx.moveTo(dw * 0.2, -dh * 0.55);
      ctx.quadraticCurveTo(dw * 0.55, -dh * 0.95, dw * 0.15, -dh * 1.05);
      ctx.stroke();
    }
    if (o.pose === 'rail') {
      ctx.strokeStyle = '#ffcf3f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(dw * 0.42, -dh * 0.15);
      ctx.lineTo(dw * 0.42, -dh * 0.85);
      ctx.stroke();
      ctx.strokeStyle = '#e7b08a';
      ctx.lineWidth = Math.max(4, s * 0.05);
      ctx.beginPath();
      ctx.moveTo(dw * 0.05, -dh * 0.5);
      ctx.lineTo(dw * 0.42, -dh * 0.62);
      ctx.stroke();
    }
    if (o.pack) drawSchoolPack(ctx, dw, dh, s, o.packAmt == null ? 1 : o.packAmt);
    ctx.restore();
    return;
  }
  shadow(ctx, 0, 5, s);
  if (o.glow) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 208, 70, .95)';
    ctx.lineWidth = Math.max(3, s * 0.045);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.5, s * 0.46, s * 0.52, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const pack = { s, mood, blink, lw };
  if (kind === 'collins') drawCollins(ctx, pack);
  else if (kind === 'zebra') drawHorse(ctx, pack, { body: '#f7f4ee', mane: '#2a241c', stripes: true, snout: '#fff' });
  else if (kind === 'unicorn') drawHorse(ctx, pack, { body: '#fffdf8', mane: '#ff7eb3', horn: true, snout: '#ffe0ea' });
  else if (kind === 'dolphin') drawDolphin(ctx, pack);
  else if (kind === 'elephant') drawElephant(ctx, pack);
  else if (kind === 'lion') drawLion(ctx, pack);
  else if (kind === 'driver') drawDriver(ctx, pack);
  else if (kind === 'cat') drawCat(ctx, pack);
  else drawKid(ctx, kind, pack);
  ctx.restore();
}

function drawCollins(ctx, p) {
  const { s, mood, blink, lw } = p;
  ctx.fillStyle = '#e23d4a';
  ctx.beginPath();
  ctx.moveTo(-s * 0.22, -s * 0.58);
  ctx.quadraticCurveTo(-s * 0.5, -s * 0.3, -s * 0.4, -s * 0.02);
  ctx.lineTo(s * 0.4, -s * 0.02);
  ctx.quadraticCurveTo(s * 0.5, -s * 0.3, s * 0.22, -s * 0.58);
  ctx.fill();
  ctx.strokeStyle = '#b42332';
  ctx.lineWidth = lw;
  ctx.stroke();
  box(ctx, -s * 0.13, -s * 0.24, s * 0.11, s * 0.2, 4, '#2a4ec4', lw);
  box(ctx, s * 0.02, -s * 0.24, s * 0.11, s * 0.2, 4, '#2a4ec4', lw);
  ellipse(ctx, -s * 0.07, -s * 0.04, s * 0.07, s * 0.035, '#e23d4a', lw);
  ellipse(ctx, s * 0.08, -s * 0.04, s * 0.07, s * 0.035, '#e23d4a', lw);
  box(ctx, -s * 0.22, -s * 0.62, s * 0.44, s * 0.42, s * 0.12, '#2f62d6', lw);
  ctx.fillStyle = '#ffd45a';
  ctx.fillRect(-s * 0.22, -s * 0.28, s * 0.44, Math.max(3, s * 0.035));
  star(ctx, 0, -s * 0.46, s * 0.09, lw * 0.8);
  box(ctx, -s * 0.34, -s * 0.58, s * 0.14, s * 0.12, 6, '#2f62d6', lw);
  box(ctx, s * 0.2, -s * 0.58, s * 0.14, s * 0.12, 6, '#2f62d6', lw);
  ellipse(ctx, -s * 0.28, -s * 0.44, s * 0.06, s * 0.05, SKIN.collins, lw);
  ellipse(ctx, s * 0.28, -s * 0.44, s * 0.06, s * 0.05, SKIN.collins, lw);
  hairBack(ctx, s, '#6b3a22');
  ellipse(ctx, 0, -s * 0.76, s * 0.2, s * 0.22, SKIN.collins, lw);
  ctx.fillStyle = '#6b3a22';
  ctx.beginPath();
  ctx.arc(0, -s * 0.84, s * 0.2, Math.PI, 0);
  ctx.quadraticCurveTo(s * 0.08, -s * 0.7, 0, -s * 0.72);
  ctx.quadraticCurveTo(-s * 0.08, -s * 0.7, -s * 0.2, -s * 0.84);
  ctx.fill();
  ellipse(ctx, -s * 0.2, -s * 0.7, s * 0.07, s * 0.08, '#6b3a22', lw * 0.6);
  ellipse(ctx, s * 0.2, -s * 0.7, s * 0.07, s * 0.08, '#6b3a22', lw * 0.6);
  ctx.fillStyle = '#e23d4a';
  ctx.beginPath();
  ctx.ellipse(s * 0.16, -s * 0.96, s * 0.07, s * 0.045, 0.4, 0, 7);
  ctx.ellipse(s * 0.05, -s * 0.98, s * 0.06, s * 0.04, -0.3, 0, 7);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw * 0.7;
  ctx.stroke();
  faceOn(ctx, -s * 0.78, s, mood, blink, lw);
}

function drawKid(ctx, kind, p) {
  const { s, mood, blink, lw } = p;
  const skin = SKIN[kind] || SKIN.sam;
  const shirt = kind === 'mia' ? '#ffcf3f' : kind === 'sam' ? '#2f9d6b' : kind === 'jo' ? '#7c4dff' : '#2f7de0';
  const hair = kind === 'mia' ? '#2a1810' : kind === 'sam' ? '#1a120e' : kind === 'jo' ? '#e15a28' : '#3a2418';
  const bottom = kind === 'mia' || kind === 'jo' ? shirt : '#2a3358';
  box(ctx, -s * 0.12, -s * 0.26, s * 0.1, s * 0.2, 4, bottom, lw);
  box(ctx, s * 0.02, -s * 0.26, s * 0.1, s * 0.2, 4, bottom, lw);
  ellipse(ctx, -s * 0.07, -s * 0.05, s * 0.065, s * 0.032, '#2a2140', lw);
  ellipse(ctx, s * 0.07, -s * 0.05, s * 0.065, s * 0.032, '#2a2140', lw);
  box(ctx, -s * 0.2, -s * 0.58, s * 0.4, s * 0.36, s * 0.12, shirt, lw);
  if (kind === 'mia' || kind === 'jo') {
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, -s * 0.28);
    ctx.lineTo(0, -s * 0.58);
    ctx.lineTo(s * 0.16, -s * 0.28);
    ctx.fill();
  }
  box(ctx, -s * 0.32, -s * 0.54, s * 0.12, s * 0.1, 5, shirt, lw);
  box(ctx, s * 0.2, -s * 0.54, s * 0.12, s * 0.1, 5, shirt, lw);
  ellipse(ctx, -s * 0.27, -s * 0.42, s * 0.05, s * 0.045, skin, lw);
  ellipse(ctx, s * 0.27, -s * 0.42, s * 0.05, s * 0.045, skin, lw);
  hairBack(ctx, s * 0.98, hair);
  ellipse(ctx, 0, -s * 0.74, s * 0.19, s * 0.2, skin, lw);
  ctx.fillStyle = hair;
  if (kind === 'mia') {
    ellipse(ctx, -s * 0.18, -s * 0.86, s * 0.09, s * 0.09, hair, lw * 0.7);
    ellipse(ctx, s * 0.18, -s * 0.86, s * 0.09, s * 0.09, hair, lw * 0.7);
    ctx.beginPath();
    ctx.arc(0, -s * 0.82, s * 0.16, Math.PI, 0);
    ctx.fill();
  } else if (kind === 'jo') {
    ctx.beginPath();
    ctx.arc(0, -s * 0.82, s * 0.18, Math.PI * 0.9, Math.PI * 0.1, true);
    ctx.quadraticCurveTo(s * 0.22, -s * 0.55, s * 0.08, -s * 0.62);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, -s * 0.8, s * 0.17, Math.PI, 0);
    ctx.fill();
  }
  faceOn(ctx, -s * 0.74, s * 0.95, mood, blink, lw);
}

function drawHorse(ctx, p, look) {
  const { s, mood, blink, lw } = p;
  const body = look.body;
  const mane = look.mane;
  ctx.strokeStyle = mane;
  ctx.lineWidth = lw + s * 0.02;
  ctx.beginPath();
  ctx.moveTo(-s * 0.18, -s * 0.46);
  ctx.quadraticCurveTo(-s * 0.4, -s * 0.28, -s * 0.22, -s * 0.1);
  ctx.stroke();
  const leg = (x, y) => {
    box(ctx, x, y, s * 0.08, s * 0.26, 3, body, lw);
    box(ctx, x - s * 0.01, y + s * 0.22, s * 0.1, s * 0.055, 2, look.horn ? '#ffd45a' : '#2a2140', lw * 0.8);
  };
  leg(-s * 0.2, -s * 0.36);
  leg(-s * 0.06, -s * 0.36);
  leg(s * 0.08, -s * 0.38);
  leg(s * 0.2, -s * 0.38);
  ellipse(ctx, s * 0.02, -s * 0.5, s * 0.26, s * 0.16, body, lw);
  if (look.stripes) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(s * 0.02, -s * 0.5, s * 0.26, s * 0.16, 0, 0, 7);
    ctx.clip();
    ctx.fillStyle = '#241433';
    for (let i = -2; i <= 2; i++) ctx.fillRect(s * 0.02 + i * s * 0.09, -s * 0.68, Math.max(3, s * 0.03), s * 0.36);
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(s * 0.02, -s * 0.5, s * 0.26, s * 0.16, 0, 0, 7);
    ctx.lineWidth = lw;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  ellipse(ctx, s * 0.22, -s * 0.64, s * 0.1, s * 0.12, body, lw);
  ellipse(ctx, s * 0.34, -s * 0.76, s * 0.14, s * 0.11, body, lw);
  if (look.stripes) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(s * 0.34, -s * 0.76, s * 0.14, s * 0.11, 0, 0, 7);
    ctx.clip();
    ctx.fillStyle = '#241433';
    ctx.fillRect(s * 0.28, -s * 0.88, s * 0.035, s * 0.22);
    ctx.fillRect(s * 0.36, -s * 0.88, s * 0.035, s * 0.22);
    ctx.restore();
  }
  ellipse(ctx, s * 0.46, -s * 0.74, s * 0.07, s * 0.05, look.snout, lw);
  ctx.fillStyle = '#241433';
  ctx.beginPath();
  ctx.arc(s * 0.5, -s * 0.74, s * 0.015, 0, 7);
  ctx.fill();
  if (look.horn) {
    const maneColors = ['#ff7eb3', '#c9a0ff', '#7ec8f8', '#ffd45a'];
    maneColors.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(s * (0.12 + i * 0.04), -s * (0.62 + i * 0.06), s * 0.07, s * 0.1, -0.6, 0, 7);
      ctx.fill();
    });
  } else {
    ctx.fillStyle = mane;
    ctx.beginPath();
    ctx.moveTo(s * 0.24, -s * 0.86);
    ctx.lineTo(s * 0.16, -s * 0.7);
    ctx.lineTo(s * 0.28, -s * 0.68);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.3, -s * 0.88);
    ctx.lineTo(s * 0.22, -s * 0.72);
    ctx.lineTo(s * 0.36, -s * 0.7);
    ctx.fill();
  }
  if (look.horn) {
    ctx.beginPath();
    ctx.moveTo(s * 0.3, -s * 0.84);
    ctx.lineTo(s * 0.36, -s * 0.96);
    ctx.lineTo(s * 0.42, -s * 0.84);
    ctx.closePath();
    ctx.fillStyle = '#ffd45a';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.7;
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(s * 0.32, -s * 0.78);
  eyes(ctx, 0, s * 0.7, mood, blink, lw);
  ctx.restore();
}

function drawDolphin(ctx, p) {
  const { s, mood, blink, lw } = p;
  ctx.beginPath();
  ctx.moveTo(-s * 0.22, -s * 0.42);
  ctx.lineTo(-s * 0.38, -s * 0.28);
  ctx.lineTo(-s * 0.38, -s * 0.56);
  ctx.closePath();
  ctx.fillStyle = '#2a8ec4';
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-s * 0.08, -s * 0.62);
  ctx.quadraticCurveTo(s * 0.05, -s * 0.95, s * 0.16, -s * 0.62);
  ctx.fillStyle = '#3aa6dc';
  ctx.fill();
  ctx.stroke();
  ellipse(ctx, s * 0.02, -s * 0.48, s * 0.3, s * 0.16, '#3aa6dc', lw);
  ellipse(ctx, s * 0.02, -s * 0.44, s * 0.16, s * 0.07, '#e9f7ff', lw * 0.5);
  ctx.beginPath();
  ctx.moveTo(s * 0.28, -s * 0.5);
  ctx.lineTo(s * 0.46, -s * 0.46);
  ctx.lineTo(s * 0.28, -s * 0.4);
  ctx.closePath();
  ctx.fillStyle = '#f7fbff';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw * 0.8;
  ctx.stroke();
  ctx.save();
  ctx.translate(-s * 0.02, -s * 0.5);
  eyes(ctx, 0, s * 0.55, mood, blink, lw);
  mouth(ctx, s * 0.06, s * 0.45, mood === 'sad' ? 'sad' : 'happy', lw);
  ctx.restore();
}

function drawElephant(ctx, p) {
  const { s, mood, blink, lw } = p;
  ellipse(ctx, -s * 0.22, -s * 0.62, s * 0.16, s * 0.18, '#f2b6c6', lw);
  ellipse(ctx, s * 0.22, -s * 0.62, s * 0.16, s * 0.18, '#f2b6c6', lw);
  ellipse(ctx, -s * 0.22, -s * 0.62, s * 0.11, s * 0.13, '#c9d4e4', lw * 0.5);
  ellipse(ctx, s * 0.22, -s * 0.62, s * 0.11, s * 0.13, '#c9d4e4', lw * 0.5);
  box(ctx, -s * 0.16, -s * 0.28, s * 0.1, s * 0.22, 4, '#9aadc4', lw);
  box(ctx, s * 0.06, -s * 0.28, s * 0.1, s * 0.22, 4, '#9aadc4', lw);
  ellipse(ctx, 0, -s * 0.46, s * 0.24, s * 0.2, '#9aadc4', lw);
  ellipse(ctx, s * 0.02, -s * 0.7, s * 0.18, s * 0.16, '#a9bbd2', lw);
  ctx.strokeStyle = '#8ea4c0';
  ctx.lineWidth = Math.max(5, s * 0.07);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(s * 0.08, -s * 0.58);
  ctx.quadraticCurveTo(s * 0.28, -s * 0.36, s * 0.08, -s * 0.22);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw * 0.7;
  ctx.stroke();
  ctx.save();
  ctx.translate(0, -s * 0.72);
  eyes(ctx, 0, s * 0.7, mood, blink, lw);
  ctx.restore();
}

function drawLion(ctx, p) {
  const { s, mood, blink, lw } = p;
  ctx.fillStyle = '#c9842a';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * s * 0.22, -s * 0.66 + Math.sin(a) * s * 0.2, s * 0.1, 0, 7);
    ctx.fill();
  }
  ellipse(ctx, 0, -s * 0.66, s * 0.26, s * 0.24, '#e39b32', lw);
  ellipse(ctx, 0, -s * 0.64, s * 0.15, s * 0.14, '#f6d7a2', lw);
  box(ctx, -s * 0.12, -s * 0.42, s * 0.24, s * 0.28, 8, '#e0a040', lw);
  ellipse(ctx, -s * 0.08, -s * 0.12, s * 0.06, s * 0.04, '#c9842a', lw * 0.6);
  ellipse(ctx, s * 0.08, -s * 0.12, s * 0.06, s * 0.04, '#c9842a', lw * 0.6);
  ctx.strokeStyle = '#e39b32';
  ctx.lineWidth = Math.max(3, s * 0.04);
  ctx.beginPath();
  ctx.moveTo(s * 0.08, -s * 0.2);
  ctx.quadraticCurveTo(s * 0.28, -s * 0.16, s * 0.22, -s * 0.02);
  ctx.stroke();
  ellipse(ctx, s * 0.22, -s * 0.02, s * 0.04, s * 0.04, '#c9842a', lw * 0.6);
  ctx.save();
  ctx.translate(0, -s * 0.68);
  eyes(ctx, 0, s * 0.72, mood, blink, lw);
  ctx.fillStyle = '#c47a4a';
  ctx.beginPath();
  ctx.arc(0, s * 0.04, s * 0.025, 0, 7);
  ctx.fill();
  ctx.restore();
}

function drawDriver(ctx, p) {
  const { s, mood, blink, lw } = p;
  box(ctx, -s * 0.12, -s * 0.28, s * 0.1, s * 0.22, 4, '#24325e', lw);
  box(ctx, s * 0.02, -s * 0.28, s * 0.1, s * 0.22, 4, '#24325e', lw);
  ellipse(ctx, -s * 0.07, -s * 0.05, s * 0.06, s * 0.03, '#1b1b22', lw);
  ellipse(ctx, s * 0.07, -s * 0.05, s * 0.06, s * 0.03, '#1b1b22', lw);
  box(ctx, -s * 0.22, -s * 0.58, s * 0.44, s * 0.36, 10, '#2f3d6b', lw);
  ctx.fillStyle = '#ffd45a';
  ctx.beginPath();
  ctx.arc(-s * 0.08, -s * 0.42, s * 0.02, 0, 7);
  ctx.arc(s * 0.08, -s * 0.42, s * 0.02, 0, 7);
  ctx.fill();
  ellipse(ctx, 0, -s * 0.74, s * 0.18, s * 0.19, SKIN.driver, lw);
  box(ctx, -s * 0.2, -s * 0.92, s * 0.4, s * 0.1, 3, '#2f3d6b', lw);
  ctx.fillStyle = '#24325e';
  ctx.fillRect(-s * 0.22, -s * 0.84, s * 0.44, s * 0.045);
  faceOn(ctx, -s * 0.74, s * 0.9, mood, blink, lw);
}

function drawCat(ctx, p) {
  const { s, mood, blink, lw } = p;
  ctx.strokeStyle = '#d98a3a';
  ctx.lineWidth = Math.max(3, s * 0.05);
  ctx.beginPath();
  ctx.moveTo(s * 0.1, -s * 0.28);
  ctx.quadraticCurveTo(s * 0.28, -s * 0.2, s * 0.18, -s * 0.05);
  ctx.stroke();
  ellipse(ctx, 0, -s * 0.32, s * 0.2, s * 0.16, '#f4a259', lw);
  ellipse(ctx, -s * 0.12, -s * 0.7, s * 0.05, s * 0.08, '#f4a259', lw);
  ellipse(ctx, s * 0.12, -s * 0.7, s * 0.05, s * 0.08, '#f4a259', lw);
  ellipse(ctx, -s * 0.12, -s * 0.68, s * 0.025, s * 0.04, '#f2b6c6', lw * 0.4);
  ellipse(ctx, s * 0.12, -s * 0.68, s * 0.025, s * 0.04, '#f2b6c6', lw * 0.4);
  ellipse(ctx, 0, -s * 0.52, s * 0.16, s * 0.14, '#f4a259', lw);
  ctx.save();
  ctx.translate(0, -s * 0.52);
  eyes(ctx, 0, s * 0.6, mood, blink, lw);
  ctx.fillStyle = '#e07a8a';
  ctx.beginPath();
  ctx.moveTo(0, s * 0.03);
  ctx.lineTo(-s * 0.02, s * 0.05);
  ctx.lineTo(s * 0.02, s * 0.05);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, lw * 0.45);
  ctx.beginPath();
  ctx.moveTo(-s * 0.04, s * 0.04); ctx.lineTo(-s * 0.16, s * 0.02);
  ctx.moveTo(-s * 0.04, s * 0.06); ctx.lineTo(-s * 0.16, s * 0.08);
  ctx.moveTo(s * 0.04, s * 0.04); ctx.lineTo(s * 0.16, s * 0.02);
  ctx.moveTo(s * 0.04, s * 0.06); ctx.lineTo(s * 0.16, s * 0.08);
  ctx.stroke();
  ctx.restore();
}

function hash(i) {
  const x = Math.sin(i * 127.1 + 3.3) * 43758.5453;
  return x - Math.floor(x);
}

function cloud(ctx, x, y, sc) {
  ctx.fillStyle = 'rgba(255,255,255,.94)';
  ctx.beginPath();
  ctx.ellipse(x, y, 26 * sc, 14 * sc, 0, 0, 7);
  ctx.ellipse(x + 20 * sc, y + 4 * sc, 18 * sc, 12 * sc, 0, 0, 7);
  ctx.ellipse(x - 18 * sc, y + 5 * sc, 16 * sc, 11 * sc, 0, 0, 7);
  ctx.fill();
}

function flower(ctx, x, y, color, r) {
  ctx.fillStyle = '#3d8f45';
  ctx.fillRect(x - 1, y, 2, r * 2.2);
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.75, r * 0.7, r * 0.45, a, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = '#ffe56a';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.42, 0, 7);
  ctx.fill();
}

function tree(ctx, x, y, s) {
  const lw = Math.max(1.5, s * 0.03);
  box(ctx, x - s * 0.06, y + s * 0.15, s * 0.12, s * 0.42, 3, '#8a5a3c', lw);
  ellipse(ctx, x, y, s * 0.28, s * 0.24, '#2f9a48', lw);
  ellipse(ctx, x + s * 0.12, y - s * 0.08, s * 0.18, s * 0.16, '#46b85a', lw);
  ellipse(ctx, x - s * 0.1, y - s * 0.02, s * 0.14, s * 0.12, '#67c86e', lw * 0.6);
}

function house(ctx, x, y, w, h, roof) {
  const lw = 2;
  box(ctx, x, y + h * 0.32, w, h * 0.68, 6, '#f6d7a8', lw);
  ctx.beginPath();
  ctx.moveTo(x - w * 0.06, y + h * 0.38);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w * 1.06, y + h * 0.38);
  ctx.closePath();
  ctx.fillStyle = roof;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.stroke();
  box(ctx, x + w * 0.62, y + h * 0.08, w * 0.12, h * 0.28, 2, '#c46a4a', lw);
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.78, y - h * 0.02, 8, 5, 0, 0, 7);
  ctx.ellipse(x + w * 0.88, y - h * 0.06, 6, 4, 0, 0, 7);
  ctx.fill();
  box(ctx, x + w * 0.14, y + h * 0.48, w * 0.2, h * 0.22, 3, '#cfefff', lw);
  box(ctx, x + w * 0.64, y + h * 0.48, w * 0.2, h * 0.22, 3, '#cfefff', lw);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.24, y + h * 0.48); ctx.lineTo(x + w * 0.24, y + h * 0.7);
  ctx.moveTo(x + w * 0.74, y + h * 0.48); ctx.lineTo(x + w * 0.74, y + h * 0.7);
  ctx.stroke();
  box(ctx, x + w * 0.4, y + h * 0.58, w * 0.2, h * 0.42, 3, '#8a5a3c', lw);
  ctx.fillStyle = '#ffd45a';
  ctx.beginPath();
  ctx.arc(x + w * 0.54, y + h * 0.8, 2.2, 0, 7);
  ctx.fill();
}

function grass(ctx, w, h, y0, base, deep, t, reduced) {
  const g = ctx.createLinearGradient(0, y0 - 30, 0, h);
  g.addColorStop(0, shadeHex(base, 28));
  g.addColorStop(0.35, base);
  g.addColorStop(1, deep);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, y0 + 18);
  ctx.quadraticCurveTo(w * 0.25, y0 - 28, w * 0.5, y0 + 4);
  ctx.quadraticCurveTo(w * 0.75, y0 + 26, w, y0 - 6);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();
  const blades = Math.min(90, Math.floor(w / 8));
  for (let i = 0; i < blades; i++) {
    const x = (hash(i + 4) * w);
    const y = y0 + 8 + hash(i + 9) * Math.max(12, h - y0 - 16);
    const sway = reduced ? 0 : Math.sin(t * 1.1 + i * 0.7) * 4;
    const tall = 10 + hash(i + 2) * 16;
    ctx.strokeStyle = hash(i) > 0.5 ? 'rgba(24, 92, 36, .35)' : 'rgba(90, 160, 60, .4)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sway, y - tall * 0.6, x + sway * 1.4, y - tall);
    ctx.stroke();
  }
  for (let i = 0; i < 40; i++) {
    const x = hash(i + 40) * w;
    const y = y0 + 24 + hash(i + 70) * Math.max(8, h - y0 - 36);
    ctx.fillStyle = hash(i + 3) > 0.6 ? 'rgba(255,255,255,.14)' : 'rgba(40, 90, 30, .12)';
    ctx.beginPath();
    ctx.ellipse(x, y, 2 + hash(i) * 3, 1.4, 0, 0, 7);
    ctx.fill();
  }
}

function path(ctx, w, h, y0) {
  ctx.fillStyle = '#e4c48a';
  ctx.beginPath();
  ctx.moveTo(w * 0.42, y0);
  ctx.quadraticCurveTo(w * 0.48, h * 0.75, w * 0.38, h);
  ctx.lineTo(w * 0.62, h);
  ctx.quadraticCurveTo(w * 0.7, h * 0.72, w * 0.58, y0);
  ctx.fill();
}

function scatterFlowers(ctx, w, h, y0, n, seed) {
  const colors = ['#ff8fab', '#ffd166', '#c9a0ff', '#fff6ea', '#ffb703', '#ff6b6b', '#7ec8f8'];
  for (let i = 0; i < n; i++) {
    const x = 12 + hash(seed + i) * (w - 24);
    const y = y0 + 14 + hash(seed + i + 20) * Math.max(10, h - y0 - 30);
    if (x > w * 0.4 && x < w * 0.62 && hash(seed + i + 8) > 0.35) continue;
    flower(ctx, x, y, colors[i % colors.length], 5 + hash(seed + i + 3) * 5);
  }
  for (let i = 0; i < Math.floor(n / 3); i++) {
    const x = 20 + hash(seed + 90 + i) * (w - 40);
    const y = y0 + 20 + hash(seed + 110 + i) * Math.max(8, h - y0 - 40);
    ctx.fillStyle = '#2f8f45';
    ctx.beginPath();
    ctx.ellipse(x, y, 16, 8, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#46b85a';
    ctx.beginPath();
    ctx.ellipse(x - 6, y - 4, 10, 7, 0, 0, 7);
    ctx.fill();
    flower(ctx, x + 4, y - 6, colors[i % colors.length], 4);
  }
}

function skyWash(ctx, w, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  stops.forEach((s) => g.addColorStop(s[0], s[1]));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function sun(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 214, 90, .35)';
  ctx.beginPath();
  ctx.arc(x, y, r * 1.8, 0, 7);
  ctx.fill();
  const core = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.2, x, y, r);
  core.addColorStop(0, '#fff6c8');
  core.addColorStop(1, '#f0b429');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fill();
  ctx.restore();
}

function road(ctx, w, h) {
  const y = h - 28;
  ctx.fillStyle = '#d9c7a4';
  ctx.fillRect(0, y - 5, w, 6);
  ctx.fillStyle = '#5c6570';
  ctx.fillRect(0, y, w, h - y);
  ctx.strokeStyle = '#f6e7a8';
  ctx.setLineDash([12, 10]);
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(8, y + 14);
  ctx.lineTo(w - 8, y + 14);
  ctx.stroke();
  ctx.setLineDash([]);
}

function cow(ctx, x, y, sc) {
  ellipse(ctx, x, y, 18 * sc, 10 * sc, '#fffdf8', 1.5);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, 17 * sc, 9 * sc, 0, 0, 7);
  ctx.clip();
  ctx.fillStyle = '#2a241c';
  ctx.beginPath();
  ctx.ellipse(x - 6 * sc, y, 6 * sc, 5 * sc, 0, 0, 7);
  ctx.ellipse(x + 7 * sc, y + 2 * sc, 4 * sc, 3.5 * sc, 0.4, 0, 7);
  ctx.fill();
  ctx.restore();
  ellipse(ctx, x + 16 * sc, y - 6 * sc, 7 * sc, 6 * sc, '#fffdf8', 1.3);
  ctx.strokeStyle = '#2a241c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 12 * sc, y - 11 * sc); ctx.lineTo(x + 10 * sc, y - 16 * sc);
  ctx.moveTo(x + 18 * sc, y - 11 * sc); ctx.lineTo(x + 20 * sc, y - 16 * sc);
  ctx.stroke();
  ctx.fillStyle = '#f2b6c6';
  ctx.beginPath();
  ctx.ellipse(x + 20 * sc, y - 4 * sc, 3 * sc, 2.2 * sc, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(x + 18 * sc, y - 7 * sc, 1.2 * sc, 0, 7);
  ctx.fill();
  ctx.strokeStyle = '#2a241c';
  ctx.beginPath();
  ctx.moveTo(x - 8 * sc, y + 8 * sc); ctx.lineTo(x - 8 * sc, y + 16 * sc);
  ctx.moveTo(x + 2 * sc, y + 8 * sc); ctx.lineTo(x + 2 * sc, y + 16 * sc);
  ctx.stroke();
}

function drawWindowWorld(ctx, x, y, w, h, t, reduced) {
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#7ec8f8');
  sky.addColorStop(1, '#e9f7ff');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  sun(ctx, x + w * 0.84, y + 22, 12);
  const cd = reduced ? 0 : (t * 18) % (w + 40);
  cloud(ctx, x + ((w * 0.25 - cd + w) % w), y + 28, 0.7);
  cloud(ctx, x + ((w * 0.62 - cd * 0.6 + w) % w), y + 18, 0.55);
  ctx.fillStyle = '#b7e39a';
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.58);
  ctx.quadraticCurveTo(x + w * 0.35, y + h * 0.36, x + w * 0.7, y + h * 0.55);
  ctx.quadraticCurveTo(x + w * 0.9, y + h * 0.48, x + w, y + h * 0.6);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.fill();
  ctx.fillStyle = '#67b35a';
  ctx.fillRect(x, y + h * 0.7, w, h * 0.3);
  ctx.strokeStyle = '#8a5a3c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.74);
  ctx.lineTo(x + w, y + h * 0.74);
  ctx.stroke();
  const span = w + 140;
  const off = reduced ? 30 : (t * 46) % span;
  for (let i = 0; i < 7; i++) {
    const px = x + w - ((off + i * (span / 7)) % span);
    if (px < x - 24 || px > x + w + 8) continue;
    const gy = y + h * 0.7;
    if (i % 3 === 0) cow(ctx, px, gy - 8, 0.85);
    else if (i % 3 === 1) tree(ctx, px, gy - 28, 26);
    else {
      box(ctx, px, gy - 22, 28, 18, 2, '#c4473a', 1.2);
      ctx.beginPath();
      ctx.moveTo(px - 2, gy - 20);
      ctx.lineTo(px + 14, gy - 34);
      ctx.lineTo(px + 30, gy - 20);
      ctx.closePath();
      ctx.fillStyle = '#6d4a32';
      ctx.fill();
    }
  }
}

function drawBus(ctx, w, h, t, reduced) {
  const wall = ctx.createLinearGradient(0, 0, 0, h);
  wall.addColorStop(0, '#f7cf62');
  wall.addColorStop(0.5, '#f0b429');
  wall.addColorStop(1, '#e09a2e');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#c9842a';
  ctx.fillRect(0, 0, w, 8);
  const m = 12;
  const wy = 18;
  const wh = Math.max(64, Math.min(h * 0.42, 210));
  const ww = w - m * 2;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(m, wy, ww, wh, 10);
  ctx.clip();
  drawWindowWorld(ctx, m, wy, ww, wh, t, reduced);
  ctx.restore();
  ctx.strokeStyle = '#6a4424';
  ctx.lineWidth = 6;
  ctx.strokeRect(m + 1, wy + 1, ww - 2, wh - 2);
  ctx.beginPath();
  ctx.moveTo(m + ww / 2, wy);
  ctx.lineTo(m + ww / 2, wy + wh);
  ctx.stroke();
  const seatY = wy + wh + 10;
  const seatH = Math.min(54, Math.max(28, h * 0.16));
  box(ctx, 18, seatY, Math.min(w * 0.3, 160), seatH, 10, '#c4473a', 2);
  box(ctx, w - 18 - Math.min(w * 0.3, 160), seatY, Math.min(w * 0.3, 160), seatH, 10, '#2f62d6', 2);
  const floorY = Math.min(h - 8, Math.max(seatY + seatH + 6, h * 0.78));
  ctx.fillStyle = '#c9842a';
  ctx.fillRect(0, floorY, w, h - floorY);
  ctx.strokeStyle = 'rgba(90, 50, 16, .35)';
  ctx.lineWidth = 2;
  for (let y = floorY + 10; y < h; y += 12) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 228, 160, .4)';
  ctx.fillRect(w * 0.42, floorY, w * 0.16, h - floorY);
  ctx.strokeStyle = '#f6e7a8';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.4, seatY);
  ctx.lineTo(w * 0.4, h);
  ctx.stroke();
}

function drawNight(ctx, w, h, t, reduced) {
  const floorY = Math.max(80, h * 0.58);
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, '#2a2754');
  wall.addColorStop(1, '#3c3a6e');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, floorY);
  for (let i = 0; i < 18; i++) {
    const x = hash(i) * w;
    const y = hash(i + 5) * (floorY - 20);
    const tw = reduced ? 0.8 : 0.55 + Math.sin(t * 0.8 + i) * 0.35;
    ctx.fillStyle = `rgba(255, 248, 220, ${0.35 + tw * 0.5})`;
    ctx.beginPath();
    ctx.arc(x, y, i % 4 === 0 ? 1.8 : 1.1, 0, 7);
    ctx.fill();
  }
  const winW = Math.min(150, w * 0.34);
  const winH = Math.min(110, floorY * 0.55);
  const winX = w - winW - 16;
  const winY = 16;
  ctx.fillStyle = '#142044';
  box(ctx, winX, winY, winW, winH, 8, '#142044', 3);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(winX + 4, winY + 4, winW - 8, winH - 8, 4);
  ctx.clip();
  ctx.fillStyle = '#1d3a66';
  ctx.fillRect(winX, winY, winW, winH);
  ctx.restore();
  ctx.fillStyle = '#f6e7cf';
  ctx.fillRect(winX - 8, winY + 8, 10, winH - 10);
  ctx.fillRect(winX + winW - 2, winY + 8, 10, winH - 10);
  const boardW = Math.min(w * 0.46, winX - 28, 280);
  if (boardW > 70) {
    box(ctx, 14, 14, boardW, Math.min(96, floorY - 28), 8, '#f3e6cf', 2.5);
    ctx.fillStyle = '#e7d3b0';
    ctx.fillRect(22, 22, boardW - 16, 8);
    const marks = (typeof window !== 'undefined' && window.__collinsStickers) || [];
    marks.forEach((name, i) => {
      if (i > 3) return;
      const sx = 28 + (i % 4) * 48;
      const sy = 40;
      if (sx + 36 > 14 + boardW) return;
      drawMini(ctx, name, sx + 16, sy + 16, 16);
    });
  }
  ctx.fillStyle = '#c9a27a';
  ctx.fillRect(0, floorY, w, h - floorY);
  ctx.strokeStyle = 'rgba(120, 80, 40, .25)';
  ctx.lineWidth = 2;
  for (let y = floorY + 14; y < h; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#e7c2c8';
  ctx.beginPath();
  ctx.ellipse(w * 0.55, floorY + (h - floorY) * 0.45, Math.min(90, w * 0.18), 16, 0, 0, 7);
  ctx.fill();
  const bedW = Math.min(240, w * 0.5);
  const bedX = 16;
  const bedTop = floorY - 8;
  box(ctx, bedX, bedTop - 28, bedW, 36, 8, '#f7f1e4', 2);
  box(ctx, bedX, bedTop - 6, bedW, 22, 6, '#6b8fd6', 2);
  box(ctx, bedX + 8, bedTop - 24, 36, 18, 6, '#fff', 1.5);
  ctx.fillStyle = '#e7d3a1';
  ctx.fillRect(bedX - 4, bedTop + 14, bedW + 8, 8);
}

function drawMini(ctx, name, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  if (name === 'heart') {
    ctx.fillStyle = '#e25b4a';
    ctx.beginPath();
    ctx.arc(-r * 0.35, -r * 0.1, r * 0.4, 0, 7);
    ctx.arc(r * 0.35, -r * 0.1, r * 0.4, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, 0);
    ctx.lineTo(0, r * 0.7);
    ctx.lineTo(r * 0.7, 0);
    ctx.fill();
  } else if (name === 'apple') {
    ellipse(ctx, 0, 2, r * 0.55, r * 0.5, '#e25b4a', 1.2);
    ctx.strokeStyle = '#3d8f45';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.4);
    ctx.quadraticCurveTo(r * 0.3, -r * 0.8, r * 0.15, -r * 0.2);
    ctx.stroke();
  } else if (name === 'bus') {
    box(ctx, -r, -r * 0.4, r * 2, r, 3, '#ffd45a', 1.2);
    ctx.fillStyle = '#7ec8f8';
    ctx.fillRect(-r * 0.7, -r * 0.2, r * 0.5, r * 0.35);
    ctx.fillRect(r * 0.1, -r * 0.2, r * 0.5, r * 0.35);
  } else if (name === 'shell') {
    ellipse(ctx, 0, 0, r * 0.7, r * 0.5, '#f4e2c4', 1.2);
    ctx.strokeStyle = '#e0b48a';
    ctx.beginPath();
    ctx.arc(0, r * 0.2, r * 0.45, Math.PI, 0);
    ctx.stroke();
  } else if (name === 'star') {
    star(ctx, 0, 0, r * 0.7, 1);
  } else if (name === 'letter') {
    box(ctx, -r * 0.6, -r * 0.7, r * 1.2, r * 1.4, 3, '#fff', 1.2);
    ctx.fillStyle = INK;
    ctx.font = `700 ${Math.round(r)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('A', 0, r * 0.35);
  } else if (name === 'flower') {
    flower(ctx, 0, 0, '#ff8fab', r * 0.45);
  } else if (name === 'moon') {
    ctx.fillStyle = '#f4f0c8';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.6, 0, 7);
    ctx.fill();
  } else {
    ellipse(ctx, 0, 0, r * 0.4, r * 0.4, '#ffd45a', 1);
  }
  ctx.restore();
}

function drawCave(ctx, w, h, t, reduced) {
  skyWash(ctx, w, h, [[0, '#062838'], [0.28, '#0c6e86'], [0.5, '#128ea0'], [1, '#f3ddb8']]);
  const sand = h * 0.52;
  ctx.fillStyle = 'rgba(210, 245, 240, .18)';
  ctx.fillRect(0, sand - 10, w, 18);
  ctx.fillStyle = '#e7c98a';
  ctx.beginPath();
  ctx.moveTo(0, sand + 8);
  ctx.quadraticCurveTo(w * 0.5, sand - 16, w, sand + 6);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180, 140, 80, .35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const y = sand + 24 + i * 18;
    ctx.beginPath();
    ctx.moveTo(10, y);
    ctx.quadraticCurveTo(w * 0.5, y + 6, w - 10, y);
    ctx.stroke();
  }
  const crystal = (x, y, s, color) => {
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.lineTo(x + s * 0.45, y);
    ctx.lineTo(x, y + s * 0.15);
    ctx.lineTo(x - s * 0.45, y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  };
  crystal(w * 0.08, h * 0.18, 28, '#b9fff0');
  crystal(w * 0.16, h * 0.28, 18, '#d7c4ff');
  crystal(w * 0.9, h * 0.16, 26, '#9af0e0');
  crystal(w * 0.8, h * 0.3, 16, '#ffd0e8');
  ctx.strokeStyle = 'rgba(255,255,240,.28)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(w * (0.28 + i * 0.2), 0);
    ctx.lineTo(w * (0.22 + i * 0.18), sand);
    ctx.stroke();
  }
  const kelp = (x, lean) => {
    ctx.strokeStyle = 'rgba(20, 120, 90, .45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, sand + 10);
    const sway = reduced ? 0 : Math.sin(t * 0.8 + x) * 10;
    ctx.quadraticCurveTo(x + lean + sway, sand * 0.7, x + sway, sand * 0.35);
    ctx.stroke();
  };
  kelp(w * 0.12, -16);
  kelp(w * 0.22, 12);
  kelp(w * 0.84, -10);
  for (let i = 0; i < 14; i++) {
    const by = reduced ? 24 + i * 18 : (t * 10 + i * 46) % (sand - 8);
    const rad = 3 + (i % 4);
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    ctx.beginPath();
    ctx.arc(18 + hash(i) * (w - 36), by, rad, 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  for (let i = 0; i < 18; i++) {
    const x = hash(i + 30) * w;
    const y = sand + 16 + hash(i + 50) * Math.max(8, h - sand - 24);
    ctx.fillStyle = 'rgba(160, 120, 70, .28)';
    ctx.beginPath();
    ctx.ellipse(x, y, 2 + hash(i) * 4, 1.5, 0, 0, 7);
    ctx.fill();
  }
  for (let i = 0; i < 5; i++) {
    const x = 30 + hash(i + 12) * (w - 60);
    const y = sand + 30 + hash(i + 2) * Math.max(8, h - sand - 40);
    ellipse(ctx, x, y, 7, 5, i % 2 ? '#f4e2c4' : '#f7c9d4', 1);
  }
}

function daySky(ctx, area, w, h) {
  if (area === 'meadow') skyWash(ctx, w, h, [[0, '#8fd4ff'], [0.45, '#e5f6ff'], [0.7, '#d9f8c8']]);
  else if (area === 'play') skyWash(ctx, w, h, [[0, '#7ec8f8'], [0.55, '#fff1d0'], [1, '#b7e39a']]);
  else skyWash(ctx, w, h, [[0, '#6eb6f0'], [0.42, '#d7f1ff'], [0.72, '#c6ec9a']]);
}

export function drawBackground(ctx, area, w, h, t, reduced) {
  if (drawPhotoBackground(ctx, area, w, h, t, reduced)) return;
  cowSpot = null;
  moonSpot = null;
  if (area === 'bus') { drawBus(ctx, w, h, t, reduced); return; }
  if (area === 'night') { drawNight(ctx, w, h, t, reduced); return; }
  if (area === 'cave') { drawCave(ctx, w, h, t, reduced); return; }
  daySky(ctx, area, w, h);
  const ground = Math.min(h * 0.5, h - 48);
  sun(ctx, w * 0.86, Math.min(48, h * 0.12), Math.min(28, w * 0.05));
  const drift = reduced ? 0 : (t * 10) % (w + 80);
  cloud(ctx, ((w * 0.2 - drift) % (w + 60)) + 20, 36, 1);
  cloud(ctx, ((w * 0.55 - drift * 0.7) % (w + 60)) + 10, 58, 0.75);
  if (area === 'meadow') {
    const colors = ['#ff5d7a', '#ffb020', '#ffe56a', '#5dce7a', '#5eb0f0', '#7c6bff'];
    const cx = w * 0.42;
    const cy = ground + 8;
    colors.forEach((c, i) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w * 0.28, 150) - i * 8, Math.PI, 0);
      ctx.stroke();
    });
  }
  ctx.fillStyle = '#9ed08a';
  ctx.beginPath();
  ctx.moveTo(0, ground + 8);
  ctx.quadraticCurveTo(w * 0.3, ground - 50, w * 0.62, ground + 6);
  ctx.lineTo(w * 0.62, ground + 20);
  ctx.lineTo(0, ground + 20);
  ctx.fill();
  ctx.fillStyle = '#b7e39a';
  ctx.beginPath();
  ctx.moveTo(w * 0.4, ground + 10);
  ctx.quadraticCurveTo(w * 0.7, ground - 36, w, ground + 4);
  ctx.lineTo(w, ground + 22);
  ctx.lineTo(w * 0.4, ground + 22);
  ctx.fill();
  grass(ctx, w, h, ground, area === 'play' ? '#7dcc62' : '#6fbf58', '#3e8f3c', t, reduced);
  if (area !== 'play') path(ctx, w, h, ground);
  if (area === 'home') {
    house(ctx, 12, 8, Math.min(150, w * 0.38), Math.min(92, ground - 12), '#d4534a');
    tree(ctx, w * 0.48, 18, Math.min(70, ground * 0.7));
    tree(ctx, w * 0.68, 28, Math.min(58, ground * 0.6));
    box(ctx, w * 0.78, ground - 8, 18, 28, 2, '#8a5a3c', 1.5);
    box(ctx, w * 0.74, ground - 20, 28, 16, 3, '#f4e2c4', 1.5);
    road(ctx, w, h);
  } else if (area === 'school') {
    house(ctx, 16, 6, Math.min(180, w * 0.42), Math.min(100, ground - 8), '#e07a4a');
    ctx.fillStyle = '#e25b4a';
    ctx.fillRect(Math.min(180, w * 0.42) + 8, 10, 3, 28);
    ctx.fillStyle = '#ffd45a';
    ctx.beginPath();
    ctx.moveTo(Math.min(180, w * 0.42) + 11, 12);
    ctx.lineTo(Math.min(180, w * 0.42) + 28, 18);
    ctx.lineTo(Math.min(180, w * 0.42) + 11, 24);
    ctx.fill();
    tree(ctx, w * 0.72, 16, Math.min(64, ground * 0.65));
  } else if (area === 'meadow') {
    tree(ctx, 36, 10, Math.min(64, ground * 0.7));
  } else if (area === 'play') {
    ctx.strokeStyle = '#8a5a3c';
    ctx.lineWidth = 4;
    const sx = 16;
    const sy = 8;
    const sh = Math.min(70, ground - 8);
    ctx.beginPath();
    ctx.moveTo(sx + 8, sy); ctx.lineTo(sx + 8, sy + sh);
    ctx.moveTo(sx + 70, sy); ctx.lineTo(sx + 70, sy + sh);
    ctx.moveTo(sx + 8, sy + 6); ctx.lineTo(sx + 70, sy + 6);
    ctx.stroke();
    ctx.strokeStyle = '#5c6570';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx + 30, sy + 6); ctx.lineTo(sx + 30, sy + sh * 0.62);
    ctx.moveTo(sx + 48, sy + 6); ctx.lineTo(sx + 48, sy + sh * 0.62);
    ctx.stroke();
    box(ctx, sx + 22, sy + sh * 0.6, 34, 8, 3, '#e2554a', 1.5);
    const rx = Math.min(w * 0.68, w - 96);
    const top = 10;
    const bot = Math.min(ground - 6, top + 78);
    ctx.strokeStyle = '#8a5a3c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rx, top); ctx.lineTo(rx, bot);
    ctx.moveTo(rx + 16, top); ctx.lineTo(rx + 16, bot);
    for (let i = 1; i <= 3; i++) {
      const yy = top + ((bot - top) * i) / 4;
      ctx.moveTo(rx, yy); ctx.lineTo(rx + 16, yy);
    }
    ctx.stroke();
    ctx.fillStyle = '#3aa0d8';
    ctx.beginPath();
    ctx.moveTo(rx + 16, top + 6);
    ctx.lineTo(rx + 58, bot);
    ctx.lineTo(rx + 36, bot);
    ctx.lineTo(rx + 16, top + 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    box(ctx, rx - 4, top - 2, 28, 12, 3, '#ffd45a', 1.5);
    ctx.fillStyle = '#e7c98a';
    ctx.beginPath();
    ctx.ellipse(w * 0.55, ground + 30, Math.min(80, w * 0.16), 18, 0, 0, 7);
    ctx.fill();
  }
  if (area === 'home' || area === 'school' || area === 'meadow' || area === 'play') {
    const n = area === 'meadow' ? 28 : area === 'play' ? 16 : 18;
    scatterFlowers(ctx, w, h, ground + 6, n, area.length * 3);
    const bits = reduced ? 0 : 8;
    for (let i = 0; i < bits; i++) {
      const x = ((hash(i + 3) * w + t * (12 + i) ) % (w + 20)) - 10;
      const y = ground * 0.35 + hash(i + 11) * (h * 0.25) + Math.sin(t * 0.6 + i) * 6;
      ctx.fillStyle = i % 2 ? 'rgba(255, 180, 190, .55)' : 'rgba(255, 220, 120, .5)';
      ctx.beginPath();
      ctx.ellipse(x, y, 3, 2, t * 0.4 + i, 0, 7);
      ctx.fill();
    }
  }
}

export function drawProp() { /* Scenery lives in drawBackground so it can fill the sky. Characters paint on top. */ }

/** Painted thing that lives in the world. The invisible tap target sits on this same rectangle. */
const PROP_FOR = { flower: 'flower', mail: 'letter', shell: 'shell', ball: 'ball' };
const SPRITE_FIND = { cat: 'cat', puppy: 'puppy', bear: 'bear' };

function drawSpriteFind(ctx, find, name) {
  const img = sprite('char:' + name);
  if (!img) return;
  const h = find.h;
  const w = h * (img.width / img.height);
  const cx = find.x + find.w / 2;
  const foot = find.y + find.h - 2;
  ctx.save();
  ctx.fillStyle = 'rgba(40, 28, 20, .2)';
  ctx.beginPath();
  ctx.ellipse(cx, foot, Math.max(10, w * 0.32), 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(img, cx - w / 2, foot - h, w, h);
  ctx.restore();
}

export function drawWorldFind(ctx, find) {
  if (find.id === 'cow' || find.id === 'moon') return;
  const who = SPRITE_FIND[find.id];
  if (who) {
    drawSpriteFind(ctx, find, who);
    return;
  }
  const propName = PROP_FOR[find.id];
  const img = propName && sprite('prop:' + propName);
  if (img) {
    ctx.save();
    ctx.fillStyle = 'rgba(40, 28, 20, .16)';
    ctx.beginPath();
    ctx.ellipse(find.x + find.w / 2, find.y + find.h - 6, find.w * 0.28, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    const pad = 6;
    ctx.drawImage(img, find.x + pad, find.y + pad, find.w - pad * 2, find.h - pad * 2);
    ctx.restore();
    return;
  }
  const x = find.x;
  const y = find.y;
  const w = find.w;
  const h = find.h;
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(40, 24, 20, .12)';
  ctx.beginPath();
  ctx.ellipse(cx, y + h - 6, w * 0.28, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  if (find.id === 'flower') {
    flower(ctx, cx, cy + 4, '#ff7aa2', 16);
    flower(ctx, cx - 14, cy + 10, '#ffd166', 9);
    flower(ctx, cx + 14, cy + 8, '#fff', 8);
  } else if (find.id === 'mail') {
    box(ctx, cx - 22, cy - 12, 44, 28, 4, '#fff8ee', 1.4);
    ctx.strokeStyle = '#c4473a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy - 8);
    ctx.lineTo(cx, cy + 4);
    ctx.lineTo(cx + 18, cy - 8);
    ctx.stroke();
    ellipse(ctx, cx, cy - 2, 4, 4, '#e25b4a', 1);
  } else if (find.id === 'cow') {
    cow(ctx, cx - 6, cy + 4, 1.7);
  } else if (find.id === 'shell') {
    ellipse(ctx, cx, cy + 2, 22, 16, '#f6e2c4', 1.4);
    ctx.strokeStyle = '#e0b48a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy + 8, 12, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + 6, 7, Math.PI, 0);
    ctx.stroke();
  } else if (find.id === 'cat') {
    ctx.translate(cx, cy + h * 0.42);
    drawCat(ctx, { s: Math.min(56, h * 0.9), mood: 'happy', blink: false, lw: 1.5 });
  } else if (find.id === 'ball') {
    ellipse(ctx, cx, cy, 20, 20, '#e25b4a', 1.4);
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0.4, 2.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 3.6, 5.4);
    ctx.stroke();
  } else if (find.id === 'moon') {
    const g = ctx.createRadialGradient(cx - 4, cy - 4, 4, cx, cy, 20);
    g.addColorStop(0, '#fff8d8');
    g.addColorStop(1, '#f0e2a0');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(80, 70, 40, .18)';
    ctx.beginPath();
    ctx.arc(cx + 6, cy - 2, 4, 0, 7);
    ctx.arc(cx - 4, cy + 6, 3, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

export function butterfly(ctx, x, y, t, reduced) {
  const wing = reduced ? 0.55 : 0.3 + Math.abs(Math.sin(t * 5)) * 0.7;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ff7ad1';
  ctx.beginPath();
  ctx.ellipse(-7, 0, 8, 5 * wing + 3, -0.5, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#7ad1ff';
  ctx.beginPath();
  ctx.ellipse(7, 0, 8, 5 * wing + 3, 0.5, 0, 7);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.fillRect(-1, -4, 2, 8);
  ctx.restore();
}
