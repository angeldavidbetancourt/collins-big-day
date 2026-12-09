import { lineSpeaker, lineText } from './phrases.js';

const PITCH = {
  Collins: 1.15, Zebra: 0.95, Dolphin: 1.28, Elephant: 0.78, Unicorn: 1.32,
  Lion: 0.74, Driver: 0.86, Mia: 1.18, Sam: 1.02, Jo: 1.22, Rio: 0.98,
};

let have = new Set();
let unlocked = false;
let muted = false;
let current = null;
let lastId = null;
let lastSpeaker = null;
let fast = false;
let mix = { voice: 1, music: 0.5, effects: 0.35, calm: false };

export function setFast(v) { fast = !!v; }
export function setMix(next) {
  mix = { ...mix, ...next };
  if (lullaby.master) lullaby.master.gain.value = musicGain();
}
export function setMuted(v) { muted = !!v; if (muted) stop(); }
export function isMuted() { return muted; }
export function lastSpoken() { return { id: lastId, speaker: lastSpeaker }; }

export async function loadClips() {
  try {
    const url = new URL('../assets/audio/clips.json', import.meta.url);
    const res = await fetch(url);
    if (!res.ok) return;
    const list = await res.json();
    have = new Set(list);
  } catch (e) { /* offline first boot before sw */ }
}

function fileFor(id, speaker) {
  const slug = (speaker || '').toLowerCase();
  const specific = `${id}__${slug}.mp3`;
  if (have.has(specific)) return specific;
  if (id === 'e_math2' && speaker === 'Unicorn' && have.has('e_math2_u.mp3')) return 'e_math2_u.mp3';
  const plain = `${id}.mp3`;
  if (have.has(plain)) return plain;
  return null;
}

export function unlock() {
  unlocked = true;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx && !unlock.ctx) {
      unlock.ctx = new Ctx();
      if (unlock.ctx.resume) unlock.ctx.resume();
    }
  } catch (e) { /* ignore */ }
  try { speechSynthesis.getVoices(); } catch (e) { /* ignore */ }
}

export function stop() {
  if (current) {
    current.pause();
    current = null;
  }
  try { speechSynthesis.cancel(); } catch (e) { /* ignore */ }
}

function tts(text, speaker) {
  return new Promise((resolve) => {
    if (fast || muted || !text) { resolve(); return; }
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.92;
      u.pitch = PITCH[speaker] || 1.05;
      u.volume = voiceGain();
      u.lang = 'en-US';
      const voices = speechSynthesis.getVoices();
      const en = voices.find((v) => /en(-|_)US/i.test(v.lang) && /samantha|karen|serena|female/i.test(v.name))
        || voices.find((v) => /en/i.test(v.lang));
      if (en) u.voice = en;
      u.onend = () => resolve();
      u.onerror = () => resolve();
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
      setTimeout(resolve, Math.min(8000, 600 + text.length * 55));
    } catch (e) { resolve(); }
  });
}

function pauseMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, fast ? 0 : ms));
}

export async function speak(id, speaker) {
  const text = lineText(id);
  const who = speaker || lineSpeaker(id);
  lastId = id;
  lastSpeaker = who;
  if (!text) return;
  if (fast) return;
  if (muted || !unlocked) return;
  stop();
  const file = fileFor(id, who);
  if (!file && text.includes('...')) {
    const parts = text.split('...');
    for (let i = 0; i < parts.length; i++) {
      const bit = parts[i].trim();
      if (bit) await tts(bit, who);
      if (i < parts.length - 1) await pauseMs(1400);
    }
    return;
  }
  if (!file) return tts(text, who);
  return new Promise((resolve) => {
    const audio = new Audio(new URL('../assets/audio/' + file, import.meta.url).href);
    current = audio;
    audio.volume = voiceGain();
    let done = false;
    const finish = () => { if (done) return; done = true; if (current === audio) current = null; resolve(); };
    const fallback = () => {
      if (current !== audio) return;
      tts(text, who).then(finish);
    };
    audio.onended = finish;
    audio.onerror = fallback;
    audio.play().catch(fallback);
    setTimeout(finish, 12000);
  });
}

let musicTimer = 0;
export function lullaby(on) {
  const ctx = unlock.ctx;
  if (!ctx || muted || fast) return;
  if (!on) {
    if (lullaby.stop) lullaby.stop();
    return;
  }
  if (musicTimer) return;
  const master = ctx.createGain();
  master.gain.value = musicGain();
  lullaby.master = master;
  master.connect(ctx.destination);
  const notes = [261.6, 293.7, 329.6, 392, 329.6, 293.7];
  let i = 0;
  const tick = () => {
    if (muted) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = notes[i % notes.length];
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.9, ctx.currentTime + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
    o.connect(g); g.connect(master);
    o.start(); o.stop(ctx.currentTime + 1.5);
    i++;
  };
  tick();
  musicTimer = setInterval(tick, 1600);
  lullaby.stop = () => { clearInterval(musicTimer); musicTimer = 0; lullaby.master = null; try { master.disconnect(); } catch (e) { /* ignore */ } };
}

function voiceGain() {
  if (muted) return 0;
  return 0.9 * mix.voice;
}
function musicGain() {
  if (muted) return 0;
  return 0.035 * mix.music * (mix.calm ? 0.45 : 1);
}
function fxGain() {
  if (muted) return 0;
  return 0.045 * mix.effects * (mix.calm ? 0.4 : 1);
}

export function chime() {
  const ctx = unlock.ctx;
  if (!ctx || muted || fast) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.value = 523.25;
  g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, fxGain()), ctx.currentTime + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
  o.connect(g); g.connect(ctx.destination);
  o.start(); o.stop(ctx.currentTime + 0.4);
}
