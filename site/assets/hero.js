const stage = document.getElementById('stage');
const svg = document.getElementById('kv-svg');
const fx = document.getElementById('fx');
const ambient = document.getElementById('ambient');

const titlePi = svg.querySelector('#title2 .ch-pi');
const pressables = [...svg.querySelectorAll('.key, .codewin')];
const termwin = document.getElementById('sticker-termwin');
const mic = document.getElementById('sticker-mic');
const speaker = document.getElementById('sticker-speaker');
const CONFETTI_COLORS = ['#97e361', '#c49af5', '#ff9a52', '#fc819d', '#6ba8ff', '#ffdc73'];

let audioCtx = null, sequence = '';

function blip(freq = 620, dur = .07, type = 'square', gain = .045) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, audioCtx.currentTime);
    o.frequency.exponentialRampToValueAtTime(Math.max(90, freq * .72), audioCtx.currentTime + dur);
    g.gain.setValueAtTime(gain, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) {}
}
function chord(freqs) { freqs.forEach((f, i) => setTimeout(() => blip(f, .11, 'triangle', .04), i * 70)); }

function pct(clientX, clientY) {
  const r = stage.getBoundingClientRect();
  return { x: (clientX - r.left) / r.width * 100, y: (clientY - r.top) / r.height * 100 };
}
function center(el) {
  const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
  return { x: (r.left + r.width / 2 - s.left) / s.width * 100, y: (r.top + r.height / 2 - s.top) / s.height * 100 };
}
function bubble(x, y, text, color = '#97e361') {
  const el = document.createElement('div');
  el.className = 'bubble'; el.textContent = text;
  el.style.cssText = `left:${x}%;top:${y}%;background:${color}`;
  fx.appendChild(el); setTimeout(() => el.remove(), 1200);
}
function ripple(x, y) {
  const el = document.createElement('div');
  el.className = 'ripple'; el.style.cssText = `left:${x}%;top:${y}%`;
  fx.appendChild(el); setTimeout(() => el.remove(), 800);
}
// concentric sound waves for mic / speaker
function soundWave(c, color) {
  for (let i = 0; i < 3; i++) {
    const el = document.createElement('div');
    el.className = 'wave';
    el.style.cssText = `left:${c.x}%;top:${c.y}%;--wave-color:${color};animation-delay:${i * .16}s`;
    fx.appendChild(el); setTimeout(() => el.remove(), 1500);
  }
}
function press(el) {
  el.classList.remove('is-pressed'); void el.offsetWidth; el.classList.add('is-pressed');
  setTimeout(() => el.classList.remove('is-pressed'), 400);
}
// localized burst: 3.14 / fn / ctrl / code symbols / colored paper bits
function burst(c, glyphs, n = 12, spread = 6.5, withPaper = false) {
  for (let i = 0; i < n; i++) {
    const el = document.createElement('div');
    const isPaper = withPaper && i % 2 === 1;
    el.className = isPaper ? 'confetti paper' : 'confetti';
    if (!isPaper) el.textContent = glyphs[i % glyphs.length];
    const ang = Math.random() * Math.PI * 2, dist = 1.5 + Math.random() * spread;
    const ox = (Math.random() - .5) * 3.2, oy = (Math.random() - .5) * 3.2;
    el.style.cssText = `left:${(c.x + ox).toFixed(2)}%;top:${(c.y + oy).toFixed(2)}%;font-size:${(0.85 + Math.random() * .5).toFixed(2)}cqw;`
      + `color:${CONFETTI_COLORS[i % CONFETTI_COLORS.length]};`
      + `--dx:${(Math.cos(ang) * dist).toFixed(2)}vw;--dy:${(Math.sin(ang) * dist - 1.5).toFixed(2)}vh;`
      + `--rot:${((Math.random() - .5) * 420).toFixed(0)}deg;animation-delay:${(Math.random() * .12).toFixed(2)}s`;
    fx.appendChild(el); setTimeout(() => el.remove(), 1400);
  }
}
// π badge local confetti only around the badge
function piLocalFirework() {
  const c = center(titlePi);
  burst(c, ['3.14', 'fn', 'ctrl', '</>', '{ }', ';', '=>', '[]', '//', '()', '++'], 26, 7.5, true);
  bubble(c.x, c.y - 6, '3.14', '#97e361');
  chord([523, 659, 784, 1046]);
}

// ambient glyphs (kept)
const glyphs = ['π', '</>', '{ }', '0', '1', '∞', '3.14'];
for (let i = 0; i < 14; i++) {
  const g = document.createElement('span');
  g.className = 'amb-glyph'; g.textContent = glyphs[i % glyphs.length];
  g.style.cssText = `left:${4 + Math.random() * 92}%;top:${40 + Math.random() * 60}%;`
    + `--dur:${11 + Math.random() * 12}s;--delay:${-Math.random() * 14}s;`
    + `color:${CONFETTI_COLORS[i % CONFETTI_COLORS.length]}`;
  ambient.appendChild(g);
}

// title π badge: click -> local confetti around the badge only
titlePi.addEventListener('click', () => { piLocalFirework(); });

// keycaps + </> code window: fixed position, click bounce + local easter eggs (no toast)
const KEY_FX = {
  'OK':   { bubble: 'OK!',    color: '#97e361', glyphs: ['OK', '3.14', '✓'],      n: 10 },
  'R':    { bubble: 'R',      color: '#49d6a5', glyphs: ['R'],                   n: 8, onlyLetter: true },
  'P':    { bubble: 'P',      color: '#c49af5', glyphs: ['P'],                   n: 8, onlyLetter: true },
  'I':    { bubble: 'I',      color: '#c49af5', glyphs: ['I'],                   n: 8, onlyLetter: true },
  'sym':  { bubble: '{ }',    color: '#c49af5', glyphs: ['{ }', ';', '=>', 'fn'], n: 10 },
  'ox':   { bubble: 'alt',    color: '#ff9a52', glyphs: ['fn', 'ctrl', 'alt'],       n: 6, soft: true },
  '3':    { bubble: '3.14',   color: '#97e361', glyphs: ['3', '14', '3.14'],        n: 6, soft: true },
  '</>':  { bubble: '</>',    color: '#49d6a5', glyphs: ['</>', '{ }', ';', '=>', 'fn'], n: 12 },
};
pressables.forEach(el => {
  el.addEventListener('click', e => {
    press(el);
    const label = (el.dataset.label || '').split(' · ')[0];
    const fxDef = KEY_FX[label] || { bubble: label, color: '#97e361', glyphs: [], n: 0 };
    const c = center(el), p = e.detail ? pct(e.clientX, e.clientY) : c;
    bubble(c.x, c.y - 3, fxDef.bubble, fxDef.color);
    if (!fxDef.onlyLetter) ripple(p.x, p.y);
    blip(440 + Math.random() * 420, .06);
    if (fxDef.n) burst(c, fxDef.glyphs, fxDef.n, fxDef.onlyLetter ? 4.4 : (fxDef.soft ? 3.8 : 6), !fxDef.onlyLetter);
  });
});

// top-right >_ terminal: fixed, click -> light terminal symbol burst
termwin.addEventListener('click', () => {
  const c = center(termwin);
  bubble(c.x, c.y - 4, '>_', '#49d6a5');
  burst(c, ['>_', 'run', '--pi', ';'], 6, 3.8, true);
  blip(640, .05);
});

// bottom-right mic / speaker: fixed, click -> concentric sound waves
mic.addEventListener('click', () => {
  const c = center(mic);
  soundWave(c, '#97e361');
  bubble(c.x, c.y - 5, '♪', '#97e361');
  blip(660, .09, 'sine');
});
speaker.addEventListener('click', () => {
  const c = center(speaker);
  soundWave(c, '#ff9a52');
  bubble(c.x, c.y - 5, '♪', '#ff9a52');
  chord([440, 554, 659, 880]);
});

// keyboard shortcut for O→K (R/P/I only show their own letter when clicked)
window.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.target.closest('select,input,textarea,[contenteditable]')) return;
  const k = e.key.toUpperCase();
  if (k === 'O' || k === 'K') {
    sequence = (sequence + k).slice(-2);
    blip(440, .05);
    if (sequence === 'OK') {
      sequence = '';
      const ok = pressables.find(el => (el.dataset.label || '').startsWith('OK'));
      if (ok) ok.dispatchEvent(new MouseEvent('click'));
    }
  }
});

document.querySelector('.nav').addEventListener('click', event => {
  const dest = event.target.closest('a')?.dataset.to;
  if (dest === 'about' || dest === 'gallery') blip(dest === 'about' ? 620 : 760, .06, 'triangle');
});
