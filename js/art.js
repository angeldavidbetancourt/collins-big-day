/** Soft storybook drawing. Characters are always painted after background props. */

const SKIN = {
  collins: '#f6c9a8', mia: '#8d552f', sam: '#c68642', jo: '#f2c7a5', rio: '#e0ac7a',
};

function shadow(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(40, 24, 60, .16)';
  ctx.beginPath();
  ctx.ellipse(x, y, w * 0.38, w * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function face(ctx, mood, s) {
  const y = -s * 0.62;
  ctx.fillStyle = '#2a241c';
  const eye = (dx) => {
    ctx.beginPath();
    if (mood === 'happy' || mood === 'calm') ctx.arc(-s * 0.16 * dx, y, s * 0.045, 0, 7);
    else if (mood === 'sad') ctx.arc(-s * 0.16 * dx, y + 2, s * 0.045, 0, 7);
    else if (mood === 'mad') { ctx.fillRect(-s * 0.2 * (dx > 0 ? 1 : -1) - 3, y - 2, 8, 3); return; }
    else if (mood === 'scared') ctx.arc(-s * 0.16 * dx, y, s * 0.06, 0, 7);
    else ctx.arc(-s * 0.16 * dx, y, s * 0.045, 0, 7);
    ctx.fill();
  };
  // eyes drawn in a simpler way
  ctx.beginPath();
  ctx.arc(-s * 0.13, y, mood === 'scared' ? s * 0.055 : s * 0.04, 0, 7);
  ctx.arc(s * 0.13, y, mood === 'scared' ? s * 0.055 : s * 0.04, 0, 7);
  ctx.fill();
  if (mood === 'sad' || mood === 'notgood') {
    ctx.strokeStyle = '#2a241c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, y + s * 0.16, s * 0.08, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  } else if (mood === 'mad') {
    ctx.strokeStyle = '#2a241c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-s * 0.1, y + s * 0.12); ctx.lineTo(s * 0.1, y + s * 0.08); ctx.stroke();
  } else if (mood === 'scared') {
    ctx.beginPath(); ctx.arc(0, y + s * 0.14, s * 0.05, 0, 7); ctx.fill();
  } else {
    ctx.strokeStyle = '#a33b4a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, y + s * 0.08, s * 0.09, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
}

function hairCollins(ctx, s) {
  ctx.fillStyle = '#6b3d22';
  ctx.beginPath(); ctx.arc(0, -s * 0.62, s * 0.28, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(-s * 0.22, -s * 0.48, s * 0.12, 0, 7); ctx.arc(s * 0.22, -s * 0.48, s * 0.12, 0, 7); ctx.fill();
  ctx.fillStyle = '#d92b2b';
  ctx.beginPath(); ctx.arc(s * 0.16, -s * 0.86, s * 0.08, 0, 7); ctx.arc(-s * 0.02, -s * 0.9, s * 0.07, 0, 7); ctx.fill();
}

export function drawCharacter(ctx, kind, x, y, s, opt) {
  const o = opt || {};
  const mood = o.mood || 'happy';
  const glow = o.glow;
  const t = o.t || 0;
  const bob = o.reduced ? 0 : Math.sin(t * 3 + x) * (o.moving ? 3 : 1.2);
  ctx.save();
  ctx.translate(x, y + bob);
  if (o.dir < 0) ctx.scale(-1, 1);
  shadow(ctx, 0, 4, s);
  if (glow) {
    ctx.strokeStyle = 'rgba(255, 208, 40, .95)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -s * 0.48, s * 0.58, 0, 7);
    ctx.stroke();
  }
  if (kind === 'collins') drawCollins(ctx, s, mood);
  else if (kind === 'zebra') drawZebra(ctx, s, mood);
  else if (kind === 'unicorn') drawUnicorn(ctx, s, mood);
  else if (kind === 'dolphin') drawDolphin(ctx, s, mood);
  else if (kind === 'elephant') drawElephant(ctx, s, mood);
  else if (kind === 'lion') drawLion(ctx, s, mood);
  else if (kind === 'driver') drawDriver(ctx, s, mood);
  else drawKid(ctx, kind, s, mood);
  ctx.restore();
}

function drawCollins(ctx, s, mood) {
  ctx.fillStyle = '#d92b2b';
  ctx.beginPath();
  ctx.moveTo(-s * 0.28, -s * 0.55);
  ctx.lineTo(-s * 0.42, -s * 0.05);
  ctx.lineTo(s * 0.42, -s * 0.05);
  ctx.lineTo(s * 0.28, -s * 0.55);
  ctx.fill();
  ctx.fillStyle = '#2447b8';
  round(ctx, -s * 0.22, -s * 0.62, s * 0.44, s * 0.42, 12);
  ctx.fillStyle = '#ffc531';
  ctx.fillRect(-s * 0.22, -s * 0.28, s * 0.44, 4);
  star(ctx, 0, -s * 0.42, s * 0.08);
  ctx.fillStyle = SKIN.collins;
  ctx.beginPath(); ctx.arc(0, -s * 0.72, s * 0.2, 0, 7); ctx.fill();
  hairCollins(ctx, s);
  face(ctx, mood, s);
  ctx.fillStyle = '#2447b8';
  round(ctx, -s * 0.16, -s * 0.08, s * 0.14, s * 0.16, 6); ctx.fill();
  round(ctx, s * 0.02, -s * 0.08, s * 0.14, s * 0.16, 6); ctx.fill();
}

function drawKid(ctx, kind, s, mood) {
  const skin = SKIN[kind] || SKIN.sam;
  const shirt = kind === 'mia' ? '#ffd028' : kind === 'sam' ? '#2f9d6b' : kind === 'jo' ? '#7c4dff' : '#2f7de0';
  const hair = kind === 'mia' ? '#2a1810' : kind === 'sam' ? '#1a1a1a' : kind === 'jo' ? '#d4552a' : '#3a2a22';
  ctx.fillStyle = shirt;
  round(ctx, -s * 0.2, -s * 0.58, s * 0.4, s * 0.36, 12); ctx.fill();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(0, -s * 0.7, s * 0.2, 0, 7); ctx.fill();
  ctx.fillStyle = hair;
  if (kind === 'mia') {
    ctx.beginPath(); ctx.arc(-s * 0.18, -s * 0.78, s * 0.12, 0, 7); ctx.arc(s * 0.18, -s * 0.78, s * 0.12, 0, 7); ctx.fill();
  } else if (kind === 'jo') {
    ctx.beginPath(); ctx.arc(0, -s * 0.78, s * 0.16, Math.PI, 0); ctx.arc(-s * 0.16, -s * 0.62, s * 0.08, 0, 7); ctx.arc(s * 0.16, -s * 0.62, s * 0.08, 0, 7); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0, -s * 0.78, s * 0.16, Math.PI, 0); ctx.fill();
  }
  face(ctx, mood, s);
  ctx.fillStyle = shirt;
  round(ctx, -s * 0.16, -s * 0.08, s * 0.13, s * 0.14, 5); ctx.fill();
  round(ctx, s * 0.03, -s * 0.08, s * 0.13, s * 0.14, 5); ctx.fill();
}

function drawZebra(ctx, s, mood) {
  ctx.fillStyle = '#fbfbf8';
  ctx.beginPath(); ctx.ellipse(0, -s * 0.38, s * 0.28, s * 0.2, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#26232b';
  for (const dx of [-0.12, 0, 0.12]) ctx.fillRect(s * dx - 2, -s * 0.52, 4, s * 0.28);
  ctx.fillStyle = '#fbfbf8';
  ctx.beginPath(); ctx.ellipse(s * 0.22, -s * 0.62, s * 0.14, s * 0.12, 0.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#26232b';
  ctx.beginPath(); ctx.ellipse(s * 0.3, -s * 0.6, s * 0.06, s * 0.05, 0, 0, 7); ctx.fill();
  face(ctx, mood, s * 0.7);
}

function drawUnicorn(ctx, s, mood) {
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(0, -s * 0.4, s * 0.26, s * 0.2, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(s * 0.2, -s * 0.62, s * 0.14, s * 0.12, 0.3, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd028';
  ctx.beginPath(); ctx.moveTo(s * 0.18, -s * 0.78); ctx.lineTo(s * 0.28, -s * 0.98); ctx.lineTo(s * 0.32, -s * 0.74); ctx.fill();
  ctx.fillStyle = '#ff6fb5';
  ctx.beginPath(); ctx.ellipse(-s * 0.02, -s * 0.55, s * 0.08, s * 0.16, -0.4, 0, 7); ctx.fill();
  face(ctx, mood, s * 0.65);
}

function drawDolphin(ctx, s, mood) {
  ctx.fillStyle = '#3aa0d8';
  ctx.beginPath(); ctx.ellipse(0, -s * 0.38, s * 0.32, s * 0.16, -0.2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(s * 0.22, -s * 0.5, s * 0.12, s * 0.1, 0.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(-s * 0.02, -s * 0.34, s * 0.12, s * 0.07, 0, 0, 7); ctx.fill();
  face(ctx, mood, s * 0.55);
}

function drawElephant(ctx, s, mood) {
  ctx.fillStyle = '#8ea4c8';
  ctx.beginPath(); ctx.ellipse(0, -s * 0.42, s * 0.26, s * 0.2, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(s * 0.16, -s * 0.66, s * 0.16, s * 0.14, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8ea4c8'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(s * 0.22, -s * 0.55); ctx.quadraticCurveTo(s * 0.42, -s * 0.2, s * 0.18, -s * 0.16); ctx.stroke();
  ctx.fillStyle = '#f2b6c6';
  ctx.beginPath(); ctx.ellipse(s * 0.2, -s * 0.7, s * 0.07, s * 0.05, 0, 0, 7); ctx.fill();
  face(ctx, mood, s * 0.6);
}

function drawLion(ctx, s, mood) {
  ctx.fillStyle = '#e0a040';
  ctx.beginPath(); ctx.arc(0, -s * 0.55, s * 0.28, 0, 7); ctx.fill();
  ctx.fillStyle = '#f6c98a';
  ctx.beginPath(); ctx.arc(0, -s * 0.52, s * 0.16, 0, 7); ctx.fill();
  ctx.fillStyle = '#e0a040';
  ctx.beginPath(); ctx.ellipse(0, -s * 0.28, s * 0.22, s * 0.14, 0, 0, 7); ctx.fill();
  face(ctx, mood, s * 0.7);
}

function drawDriver(ctx, s, mood) {
  ctx.fillStyle = '#2f3d6b';
  round(ctx, -s * 0.22, -s * 0.5, s * 0.44, s * 0.4, 10); ctx.fill();
  ctx.fillStyle = '#9b6a45';
  ctx.beginPath(); ctx.arc(0, -s * 0.62, s * 0.18, 0, 7); ctx.fill();
  ctx.fillStyle = '#2f3d6b';
  ctx.fillRect(-s * 0.16, -s * 0.78, s * 0.32, s * 0.08);
  face(ctx, mood, s * 0.75);
}

function round(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function star(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ffd028';
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * (Math.PI * 2 / 5);
    const b = a + Math.PI / 5;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.lineTo(Math.cos(b) * r * 0.45, Math.sin(b) * r * 0.45);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawBackground(ctx, area, w, h, t, reduced) {
  if (area === 'bus') {
    ctx.fillStyle = '#f0b429';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#c9842a';
    ctx.fillRect(0, h * 0.72, w, h);
    const wx = w * 0.08;
    const wy = 12;
    const ww = w * 0.84;
    const wh = Math.max(48, Math.min(h * 0.34, 120));
    ctx.fillStyle = '#8ecdf5';
    ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = '#6a4a22';
    ctx.lineWidth = 6;
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.fillStyle = '#ffe56a';
    ctx.beginPath();
    ctx.arc(wx + ww * 0.8, wy + 18, 12, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#67b35a';
    ctx.fillRect(wx, wy + wh - 16, ww, 16);
    const drift = reduced ? 40 : (t * 36) % (ww / 2);
    for (let i = 0; i < 4; i++) {
      const tx = wx + 16 + i * (ww / 4) - drift;
      if (tx < wx + 8 || tx > wx + ww - 28) continue;
      if (i % 2 === 0) {
        ctx.fillStyle = '#8d6a43';
        ctx.fillRect(tx + 8, wy + wh - 34, 6, 16);
        ctx.fillStyle = '#3fae5a';
        ctx.beginPath();
        ctx.arc(tx + 11, wy + wh - 36, 10, 0, 7);
        ctx.fill();
      } else {
        ctx.fillStyle = '#f7f4ee';
        ctx.beginPath();
        ctx.ellipse(tx + 14, wy + wh - 22, 12, 7, 0, 0, 7);
        ctx.fill();
        ctx.fillRect(tx + 6, wy + wh - 18, 3, 8);
        ctx.fillRect(tx + 18, wy + wh - 18, 3, 8);
        ctx.fillStyle = '#241433';
        ctx.beginPath();
        ctx.arc(tx + 22, wy + wh - 24, 1.4, 0, 7);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#fff';
    ctx.fillRect(wx + 30, wy + 16, 28, 16);
    ctx.fillRect(wx + ww * 0.45, wy + 20, 36, 14);
    return;
  }
  if (area === 'night') {
    ctx.fillStyle = '#2a2158';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f4f0c8';
    ctx.beginPath();
    ctx.arc(w * 0.86, 28, 14, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#6ea0d0';
    ctx.fillRect(w * 0.62, 16, Math.min(120, w * 0.22), 70);
    ctx.strokeStyle = '#241433';
    ctx.lineWidth = 3;
    ctx.strokeRect(w * 0.62, 16, Math.min(120, w * 0.22), 70);
    const wallW = Math.min(w * 0.5, 340);
    ctx.fillStyle = '#f6e7cf';
    ctx.fillRect(16, 16, wallW, 92);
    ctx.strokeRect(16, 16, wallW, 92);
    const marks = (typeof window !== 'undefined' && window.__collinsStickers) || [];
    marks.forEach((name, i) => {
      const sx = 28 + (i % 4) * 42;
      const sy = 28 + Math.floor(i / 4) * 36;
      if (sx + 34 > 16 + wallW) return;
      ctx.fillStyle = '#fff';
      ctx.fillRect(sx, sy, 34, 28);
      ctx.strokeRect(sx, sy, 34, 28);
      ctx.fillStyle = '#241433';
      ctx.font = '11px sans-serif';
      ctx.fillText(String(name).slice(0, 5), sx + 3, sy + 18);
    });
    ctx.fillStyle = '#c9842a';
    ctx.fillRect(w * 0.15, h * 0.62, Math.min(220, w * 0.4), 28);
    ctx.fillStyle = '#e7d3a1';
    ctx.fillRect(w * 0.15, h * 0.58, Math.min(220, w * 0.4), 16);
    ctx.fillStyle = '#d8c4a4';
    ctx.fillRect(0, h * 0.78, w, h);
    return;
  }
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  if (area === 'cave') {
    sky.addColorStop(0, '#063a4a'); sky.addColorStop(0.45, '#0e7490'); sky.addColorStop(1, '#d8fff4');
  } else if (area === 'meadow') {
    sky.addColorStop(0, '#7ec8f8'); sky.addColorStop(0.5, '#d9f3ff'); sky.addColorStop(1, '#b8f0c8');
  } else if (area === 'bus') {
    sky.addColorStop(0, '#9fd4ff'); sky.addColorStop(1, '#e7f6ff');
  } else {
    sky.addColorStop(0, '#5eb0f0'); sky.addColorStop(0.42, '#c5ecff'); sky.addColorStop(1, '#8fd18a');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  if (area !== 'cave') {
    ctx.fillStyle = '#ffe56a';
    ctx.beginPath(); ctx.arc(w * 0.84, h * 0.12, Math.min(36, w * 0.06), 0, 7); ctx.fill();
  }

  const groundY = h * 0.58;
  ctx.fillStyle = area === 'cave' ? '#e7d3a1' : '#63b85a';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.quadraticCurveTo(w * 0.5, groundY - 18, w, groundY);
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();

  if (area === 'home' || area === 'night') {
    ctx.fillStyle = area === 'night' ? '#2a2a38' : '#6d7380';
    ctx.fillRect(0, h - 30, w, 30);
    ctx.strokeStyle = '#f2e6a8'; ctx.setLineDash([10, 8]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(8, h - 15); ctx.lineTo(w - 8, h - 15); ctx.stroke();
    ctx.setLineDash([]);
  }

  if (!reduced) {
    const blades = 18;
    for (let i = 0; i < blades; i++) {
      const x = (i + 0.5) * (w / blades);
      const sway = Math.sin(t * 1.5 + i) * 3;
      ctx.strokeStyle = area === 'cave' ? 'rgba(120, 170, 140, .45)' : 'rgba(20, 90, 40, .35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, h - (area === 'home' || area === 'night' ? 34 : 8));
      ctx.quadraticCurveTo(x + sway, h * 0.72, x + sway * 1.4, h * 0.62);
      ctx.stroke();
    }
  }

  if (area === 'cave') {
    ctx.strokeStyle = 'rgba(255,255,240,.35)';
    ctx.lineWidth = 8;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(w * (0.3 + i * 0.2), 0);
      ctx.lineTo(w * (0.22 + i * 0.2), h * 0.5);
      ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const by = reduced ? 40 + i * 18 : 30 + ((t * 20 + i * 40) % (h * 0.5));
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.beginPath(); ctx.arc(40 + i * (w / 7), by, 5, 0, 7); ctx.fill();
    }
  }
}

export function drawProp(ctx, p) {
  const { kind, x, y, w, h } = p;
  ctx.save();
  if (kind === 'tree') {
    ctx.fillStyle = '#8a5a3c';
    ctx.fillRect(x + w * 0.42, y + h * 0.45, w * 0.16, h * 0.55);
    ctx.fillStyle = '#3fae5a';
    ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.38, w * 0.36, 0, 7); ctx.fill();
    ctx.fillStyle = '#54c06a';
    ctx.beginPath(); ctx.arc(x + w * 0.62, y + h * 0.28, w * 0.22, 0, 7); ctx.fill();
  } else if (kind === 'house' || kind === 'school') {
    ctx.fillStyle = kind === 'school' ? '#f4e2b0' : '#f6d7a8';
    round(ctx, x, y + h * 0.28, w, h * 0.72, 8);
    ctx.fillStyle = kind === 'school' ? '#e07a4a' : '#d4534a';
    ctx.beginPath();
    ctx.moveTo(x - 4, y + h * 0.34);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w + 4, y + h * 0.34);
    ctx.fill();
    ctx.fillStyle = '#fff4cc';
    ctx.fillRect(x + w * 0.15, y + h * 0.48, w * 0.18, h * 0.2);
    ctx.fillRect(x + w * 0.62, y + h * 0.48, w * 0.18, h * 0.2);
    ctx.fillStyle = '#8a5a3c';
    ctx.fillRect(x + w * 0.42, y + h * 0.62, w * 0.16, h * 0.36);
  } else if (kind === 'pillar') {
    ctx.fillStyle = '#d7efe8';
    round(ctx, x, y, w, h, 8);
    ctx.fillStyle = '#f2fff8';
    ctx.fillRect(x + 4, y + 6, 6, h - 12);
  } else if (kind === 'rock') {
    ctx.fillStyle = '#7d6b86';
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * 0.6, w / 2, h / 2, 0, 0, 7); ctx.fill();
  } else if (kind === 'rainbow') {
    const colors = ['#ff5d7a', '#ffb020', '#ffe56a', '#5dce7a', '#5eb0f0', '#7c6bff'];
    colors.forEach((c, i) => {
      ctx.strokeStyle = c; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h, w * 0.48 - i * 7, Math.PI, 0);
      ctx.stroke();
    });
  } else if (kind === 'swing') {
    ctx.strokeStyle = '#8a5a3c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 10, y); ctx.lineTo(x + 10, y + h); ctx.moveTo(x + w - 10, y); ctx.lineTo(x + w - 10, y + h); ctx.moveTo(x + 10, y + 8); ctx.lineTo(x + w - 10, y + 8); ctx.stroke();
    ctx.strokeStyle = '#444'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w / 2 - 10, y + 8); ctx.lineTo(x + w / 2 - 10, y + h * 0.62); ctx.moveTo(x + w / 2 + 10, y + 8); ctx.lineTo(x + w / 2 + 10, y + h * 0.62); ctx.stroke();
    ctx.fillStyle = '#e2554a';
    round(ctx, x + w / 2 - 16, y + h * 0.6, 32, 10, 4);
  } else if (kind === 'slide') {
    ctx.fillStyle = '#3aa0d8';
    ctx.beginPath();
    ctx.moveTo(x, y + 10); ctx.lineTo(x + w * 0.45, y + 10); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w * 0.2, y + h); ctx.fill();
    ctx.fillStyle = '#ffd028';
    ctx.fillRect(x, y, 28, 14);
  } else if (kind === 'moon') {
    ctx.fillStyle = '#f4f0c8';
    ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2, 0, 7); ctx.fill();
  }
  ctx.restore();
}

export function butterfly(ctx, x, y, t, reduced) {
  const wing = reduced ? 0.4 : 0.25 + Math.abs(Math.sin(t * 6)) * 0.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ff7ad1';
  ctx.beginPath(); ctx.ellipse(-8, 0, 8, 6 * wing + 4, -0.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#7ad1ff';
  ctx.beginPath(); ctx.ellipse(8, 0, 8, 6 * wing + 4, 0.4, 0, 7); ctx.fill();
  ctx.restore();
}
