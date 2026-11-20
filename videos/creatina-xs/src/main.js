// Creatina+ XS™ — motor de motion graphics determinista (9:16, 1080x1920).
// Todo se calcula a partir del tiempo t: window.renderFrame(t) dibuja el frame exacto.
// render.mjs recorre los frames con Playwright y los codifica con ffmpeg.

const TL = await (await fetch('timeline.json')).json();
const C = await (await fetch('copy.json')).json();

const W = 1080, H = 1920;
const BEAT = 60 / TL.bpm;
const B = (n) => n * BEAT;
const DUR = B(TL.totalBeats);

// ───────────────────────── utilidades ─────────────────────────
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
const E = {
  lin: (p) => p,
  outCubic: (p) => 1 - Math.pow(1 - p, 3),
  inCubic: (p) => p * p * p,
  inOutCubic: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  outQuint: (p) => 1 - Math.pow(1 - p, 5),
  outExpo: (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)),
  inExpo: (p) => (p <= 0 ? 0 : Math.pow(2, 10 * p - 10)),
  outBack: (p, s = 1.9) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2),
};
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const COL = { volt: [212, 255, 58], hot: [255, 110, 40], ice: [70, 225, 255], white: [245, 247, 242] };
const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mixc = (a, b, p) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];

const SCN = Object.fromEntries(TL.scenes.map((s) => [s.id, { t0: B(s.from), t1: B(s.to) }]));
const sceneAccent = { hook: 'volt', triple: 'volt', hero: 'volt', rehook: 'white', creatine: 'volt', hmb: 'hot', electro: 'ice', claim: 'volt', list: 'volt', payoff: 'volt', cta: 'volt' };
function accentAt(t) {
  let prev = COL.volt, cur = COL.volt, start = -1;
  for (const s of TL.scenes) if (t >= B(s.from)) { prev = cur; cur = COL[sceneAccent[s.id]]; start = B(s.from); }
  return mixc(prev, cur, E.outCubic(seg(t, start, start + 0.3)));
}
const cue = TL.cues;
const impacts = cue.impact.map(B);
const bigImpacts = cue.bigImpact.map(B);
const hits = cue.hit.map(B);

// ───────────────────────── DOM ─────────────────────────
const stage = document.getElementById('stage');
const hud = document.getElementById('hud');
const world = document.getElementById('world');
const flashEl = document.getElementById('flash');
const bg = document.getElementById('bg').getContext('2d');
const over = document.getElementById('over').getContext('2d');
const fx = document.getElementById('fx').getContext('2d');
const grainCtx = document.getElementById('grain').getContext('2d');
const productEl = document.getElementById('product');

function el(tag, cls, parent, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  parent.appendChild(e);
  return e;
}
function scene(id) { const d = el('div', 'scene', stage); d.dataset.id = id; return d; }
function txt(parent, html, cls, size) { const e = el('div', 't ' + cls, parent, html); e.style.fontSize = size + 'px'; return e; }

// Ajusta el tamaño de fuente para que el texto quepa en maxW (texto medido ya con la fuente cargada).
function fit(e, maxW, maxSize, minSize = 30) {
  let s = maxSize; e.style.fontSize = s + 'px';
  let w = e.offsetWidth;
  if (w > maxW) { s = Math.floor((s * maxW) / w); e.style.fontSize = s + 'px'; while (e.offsetWidth > maxW && s > minSize) { s -= 2; e.style.fontSize = s + 'px'; } }
  return s;
}
// Apila elementos centrados alrededor de cy. items: [el, gapDespués]
function stack(items, cy) {
  const hs = items.map(([e]) => e.offsetHeight);
  const total = hs.reduce((a, b) => a + b, 0) + items.slice(0, -1).reduce((a, [, g]) => a + (g || 0), 0);
  let y = cy - total / 2;
  items.forEach(([e, g], i) => { e._y = y + hs[i] / 2; e.style.top = e._y + 'px'; y += hs[i] + (g || 0); });
}
function place(e, x, y) { e._x = x; e._y = y; e.style.left = x + 'px'; e.style.top = y + 'px'; }

// Aplica transformaciones/efectos a un elemento centrado (.t)
function set(e, o = {}) {
  const { x = 0, y = 0, s = 1, sx, sy, r = 0, op = 1, blur = 0, ca = 0, glow = null, clip = null, skew = 0 } = o;
  if (op <= 0.001) { e.style.visibility = 'hidden'; return; }
  e.style.visibility = 'visible';
  e.style.transform = `translate(-50%,-50%) translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(3)}deg) skewX(${skew.toFixed(2)}deg) scale(${(sx ?? s).toFixed(4)},${(sy ?? s).toFixed(4)})`;
  e.style.opacity = op.toFixed(3);
  e.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
  const sh = [];
  if (ca > 0.2) sh.push(`${ca.toFixed(1)}px 0 0 rgba(255,40,95,0.85)`, `${(-ca).toFixed(1)}px 0 0 rgba(40,225,255,0.85)`);
  if (glow) sh.push(`0 0 ${glow.r}px ${rgba(glow.c, glow.a)}`);
  e.style.textShadow = sh.length ? sh.join(',') : 'none';
  e.style.clipPath = clip != null ? `inset(-20% ${clip}% -20% 0)` : 'none';
}
const hide = (e) => { e.style.visibility = 'hidden'; };

// Animaciones reutilizables → devuelven props para set()
const A = {
  slam(t, t0, d = 0.22) { const p = seg(t, t0, t0 + d), q = E.outExpo(p); return { s: lerp(1.85, 1, q), op: clamp(p * 5), blur: (1 - q) * 16, ca: (1 - q) * 22 }; },
  rise(t, t0, d = 0.35, dy = 110) { const p = seg(t, t0, t0 + d), q = E.outExpo(p); return { y: (1 - q) * dy, op: clamp(p * 3), blur: (1 - q) * 12 }; },
  pop(t, t0, d = 0.4) { const p = seg(t, t0, t0 + d); return { s: p <= 0 ? 0.2 : lerp(0.2, 1, E.outBack(p)), op: clamp(p * 4) }; },
  wipe(t, t0, d = 0.32) { const p = seg(t, t0, t0 + d), q = E.outExpo(p); return { clip: (1 - q) * 100, x: (1 - q) * 50, op: p > 0 ? 1 : 0, blur: (1 - q) * 6 }; },
  type(e, full, t, t0, cps = 38) { const n = Math.floor(clamp((t - t0) * cps, 0, full.length)); e.textContent = full.slice(0, n) + (n < full.length && n > 0 ? '▌' : ''); return { op: t >= t0 ? 1 : 0 }; },
  exitUp(t, t0, d = 0.22) { const p = seg(t, t0, t0 + d), q = E.inCubic(p); return { y: -q * 260, op: 1 - q, blur: q * 18 }; },
  exitZoom(t, t0, d = 0.25) { const p = seg(t, t0, t0 + d), q = E.inCubic(p); return { s: 1 + q * 1.4, op: 1 - q, blur: q * 20 }; },
  exitLeft(t, t0, d = 0.22) { const p = seg(t, t0, t0 + d), q = E.inCubic(p); return { x: -q * 900, op: 1 - q * 0.9, blur: q * 22 }; },
};
// combina props: suma traslaciones, multiplica escala y opacidad, suma blur/ca
function cmb(...ps) {
  const o = { x: 0, y: 0, s: 1, op: 1, blur: 0, ca: 0 };
  for (const p of ps) {
    if (!p) continue;
    o.x += p.x || 0; o.y += p.y || 0; o.s *= p.s ?? 1; o.op *= p.op ?? 1; o.blur += p.blur || 0; o.ca += p.ca || 0;
    if (p.clip != null) o.clip = p.clip; if (p.r != null) o.r = (o.r || 0) + p.r; if (p.glow) o.glow = p.glow; if (p.skew) o.skew = p.skew; if (p.sx) o.sx = p.sx; if (p.sy) o.sy = p.sy;
  }
  return o;
}
const glowOf = (c, a = 0.55, r = 40) => ({ c, a, r });

// ───────────────────────── packshot ─────────────────────────
// El packshot oficial DEBE venir del repositorio de descargas para IBO de Amway (DCS VIII).
// Se muestra SIN editar: solo se escala/posiciona. Si tiene fondo transparente se muestra libre;
// si es opaco (fondo blanco) se presenta dentro de una tarjeta blanca.
let productMode = 'missing';
await new Promise((resolve) => {
  const img = new Image();
  img.onload = () => {
    const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
    const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
    const corners = [[0, 0], [cv.width - 1, 0], [0, cv.height - 1], [cv.width - 1, cv.height - 1]];
    const transparent = corners.every(([x, y]) => cx.getImageData(x, y, 1, 1).data[3] < 20);
    productMode = transparent ? 'alpha' : 'card';
    productEl.className = productMode;
    productEl.appendChild(img);
    resolve();
  };
  img.onerror = () => {
    productMode = 'missing'; productEl.className = 'missing';
    productEl.className = 'emblem';
    productEl.innerHTML = `<svg width="560" height="560" viewBox="0 0 560 560"><defs>
      <linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7ffcc"/><stop offset=".42" stop-color="#d4ff3a"/><stop offset="1" stop-color="#6f9a00"/></linearGradient>
      <linearGradient id="hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      <g><rect x="205" y="20" width="150" height="520" rx="34" fill="url(#pg)"/><rect x="20" y="205" width="520" height="150" rx="34" fill="url(#pg)"/></g>
      <g opacity=".9"><rect x="218" y="34" width="124" height="160" rx="26" fill="url(#hl)"/><rect x="34" y="217" width="492" height="62" rx="26" fill="url(#hl)"/></g>
      <rect x="205" y="20" width="150" height="520" rx="34" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>
      <rect x="20" y="205" width="520" height="150" rx="34" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/></svg>`;
    console.warn('packshot no encontrado → modo emblema');
    resolve();
  };
  img.src = '../assets/packshot.png?v=' + Date.now();
});
// Foto lifestyle oficial (opcional): se usa en el CTA, sin editar, dentro de un marco.
let lifestyleEl = null;
await new Promise((resolve) => {
  const img = new Image();
  img.onload = () => { lifestyleEl = el('div', 'photo', stage); lifestyleEl.appendChild(img); resolve(); };
  img.onerror = () => resolve();
  img.src = '../assets/lifestyle.png?v=' + Date.now();
});

// ───────────────────────── construcción de escenas ─────────────────────────
await document.fonts.load('400 100px Anton');
await Promise.all([500, 600, 700, 800, 900].map((w) => document.fonts.load(`${w} 40px Archivo`)));
await document.fonts.load('700 40px "JetBrains Mono"');
await document.fonts.ready;

const S = {};

// HOOK
{
  const r = scene('hook');
  const l1 = txt(r, C.hook.l1, 'anton', 170), l2 = txt(r, C.hook.l2, 'anton volt', 340), l3 = txt(r, C.hook.l3, 'anton', 220);
  r.style.display = 'block';
  fit(l1, 880, 175); fit(l2, 900, 360); fit(l3, 920, 260);
  stack([[l1, 6], [l2, 10], [l3, 0]], 930);
  r.style.display = 'none';
  S.hook = { r, l1, l2, l3 };
}
// TRIPLE ACCIÓN
{
  const r = scene('triple');
  const eb = txt(r, '', 'mono volt', 40);
  const l1 = txt(r, C.triple.l1, 'anton volt', 330), l2 = txt(r, C.triple.l2, 'anton', 330);
  const chips = C.triple.chips.map((c) => txt(r, `<b>+</b><span>${c}</span>`, 'chip volt', 34));
  r.style.display = 'block';
  eb.textContent = C.triple.eyebrow; fit(l1, 900, 330); fit(l2, 900, 330);
  stack([[eb, 26], [l1, 34], [l2, 56], [chips[0], 22], [chips[2], 0]], 930);
  // chips 0 y 1 en la misma fila
  const rowY = chips[0]._y; const w0 = chips[0].offsetWidth, w1 = chips[1].offsetWidth, gap = 20, tot = w0 + w1 + gap;
  place(chips[0], 540 - tot / 2 + w0 / 2, rowY); place(chips[1], 540 + tot / 2 - w1 / 2, rowY);
  r.style.display = 'none';
  S.triple = { r, eb, l1, l2, chips };
}
// HERO
{
  const r = scene('hero');
  const title = txt(r, `CREATINA<span class="volt">+</span> <span class="volt" style="font-size:0.62em">${C.hero.brand}</span>`, 'anton', 170);
  const sub = txt(r, C.hero.sub, 'arch', 38); sub.style.fontWeight = 700; sub.style.color = 'rgba(245,247,242,0.9)';
  r.style.display = 'block'; fit(title, 900, 180); fit(sub, 900, 40);
  place(title, 540, 445); place(sub, 540, 1395);
  r.style.display = 'none';
  S.hero = { r, title, sub };
}
// RE-HOOK
{
  const r = scene('rehook');
  const l1 = txt(r, C.rehook.l1, 'anton', 260), l2 = txt(r, C.rehook.l2, 'anton volt', 260), em = txt(r, C.rehook.emoji, 'emoji', 170);
  r.style.display = 'block'; fit(l1, 900, 270); fit(l2, 900, 270);
  stack([[l1, 20], [l2, 40], [em, 0]], 930);
  r.style.display = 'none';
  S.rehook = { r, l1, l2, em };
}
// INGREDIENTES (5 g / 2 g / 772 mg)
function buildIngredient(id, d, colorCls) {
  const r = scene(id);
  const eb = txt(r, '', 'mono ' + colorCls, 38);
  const num = txt(r, `<span class="pre">${d.prefix || ''}</span><span class="n">0</span><span class="u" style="font-size:0.42em;margin-left:0.06em;text-transform:none">${d.unit}</span>`, 'anton ' + colorCls, 520);
  const l1 = d.l1 ? txt(r, d.l1, 'anton', 140) : null, l2 = d.l2 ? txt(r, d.l2, 'anton', 140) : null;
  const foot = d.foot ? txt(r, d.foot, 'arch', 36) : null;
  if (foot) { foot.style.fontWeight = 700; foot.style.color = 'rgba(245,247,242,0.75)'; foot.style.letterSpacing = '2px'; }
  const chips = (d.chips || []).map((c) => txt(r, `<span>${c}</span>`, 'chip ' + colorCls, 34));
  const claim = d.claim ? txt(r, d.claim, 'arch', 44) : null;
  if (claim) { claim.style.fontWeight = 800; }
  r.style.display = 'block';
  eb.textContent = d.eyebrow;
  // medir número con su valor final
  num.querySelector('.n').textContent = String(d.value);
  fit(num, 900, d.value >= 100 ? 400 : 560);
  if (l1) fit(l1, 880, 150); if (l2) fit(l2, 880, 150);
  const RING = 300, nh = num.offsetHeight, nextEl = l1 || chips[0];
  const ebGap = Math.max(70, RING + 95 - nh / 2 - eb.offsetHeight / 2), numGap = Math.max(70, RING + 60 - nh / 2 - (nextEl ? nextEl.offsetHeight / 2 : 0));
  const items = [[eb, ebGap], [num, numGap]];
  if (l1) items.push([l1, 6]); if (l2) items.push([l2, 22]);
  if (chips.length) items.push([chips[0], 30]);
  if (claim) items.push([claim, 0]);
  if (foot) items.push([foot, 0]);
  stack(items, 900);
  if (chips.length) {
    const ws = chips.map((c) => c.offsetWidth), gap = 18, tot = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
    let x = 540 - tot / 2; const y = chips[0]._y;
    chips.forEach((c, i) => { place(c, x + ws[i] / 2, y); x += ws[i] + gap; });
  }
  num.querySelector('.n').textContent = '0';
  r.style.display = 'none';
  return { r, eb, num, n: num.querySelector('.n'), l1, l2, foot, chips, claim, d };
}
S.creatine = buildIngredient('creatine', C.creatine, 'volt');
S.hmb = buildIngredient('hmb', C.hmb, 'hot');
S.electro = buildIngredient('electro', C.electro, 'ice');

// CLAIM (afirmación aprobada, textual)
{
  const r = scene('claim');
  const eb = txt(r, C.claim.eyebrow, 'arch volt', 48); eb.style.fontWeight = 900; eb.style.letterSpacing = '8px';
  // 7 renglones para que cada uno sea grande y legible
  const rows = [
    [C.claim.lines[0][0], ''], [C.claim.lines[0][1], 'volt'],
    ['APOYAR LA', ''], ['RECUPERACIÓN', 'volt'], [C.claim.lines[1][1], 'volt'],
    [C.claim.lines[2][0], ''], [C.claim.lines[2][1], 'volt'],
  ];
  const lines = rows.map(([s, c]) => txt(r, s, 'anton ' + c, 150));
  r.style.display = 'block';
  lines.forEach((l) => fit(l, 860, 152));
  stack([[eb, 18], [lines[0], 0], [lines[1], 22], [lines[2], 0], [lines[3], 0], [lines[4], 22], [lines[5], 0], [lines[6], 0]], 880);
  r.style.display = 'none';
  S.claim = { r, eb, lines };
}
// LIST
{
  const r = scene('list');
  const items = C.list.items.map((s) => {
    const html = s.startsWith('SIN ') ? `<span class="volt">SIN</span> ${s.slice(4)}` : `<span class="volt">${s}</span>`;
    return txt(r, html, 'anton', 132);
  });
  const mix = C.list.mix.map((s, i) => txt(r, s, 'anton' + (i ? ' volt' : ''), 104));
  r.style.display = 'block';
  items.forEach((e) => fit(e, 800, 136)); mix.forEach((e) => fit(e, 880, 108));
  stack([...items.map((e) => [e, 8]), [mix[0], 2], [mix[1], 0]].map(([e, g], i, a) => [e, i === items.length - 1 ? 46 : g]), 860);
  r.style.display = 'none';
  S.list = { r, items, mix };
}
// PAYOFF
{
  const r = scene('payoff');
  const title = txt(r, S.hero.title.innerHTML, 'anton', 170);
  const badges = C.payoff.badges.map((b) => txt(r, `<span class="big">${b.big}</span><span class="small">${b.small}</span>`, 'badge sm ' + b.color, 30));
  const pill = txt(r, C.payoff.pill, 'pill', 42);
  r.style.display = 'block'; fit(title, 900, 180);
  place(title, 540, 445);
  { const ws = badges.map((b) => b.offsetWidth), gap = 16, tot = ws.reduce((a, b) => a + b, 0) + gap * 2; let x = 540 - tot / 2;
    badges.forEach((b, i) => { place(b, x + ws[i] / 2, 1228); x += ws[i] + gap; }); }
  place(pill, 540, 1388);
  r.style.display = 'none';
  S.payoff = { r, title, badges, pill };
}
// CTA
{
  const r = scene('cta');
  const l1 = txt(r, C.cta.l1, 'anton', 130);
  const btn = txt(r, C.cta.l2, 'cta-btn', 118);
  const arrows = txt(r, `<svg width="120" height="110" viewBox="0 0 120 110"><path d="M10 10 L60 50 L110 10" fill="none" stroke="#d4ff3a" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 58 L60 98 L110 58" fill="none" stroke="#d4ff3a" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/></svg>`, '', 10);
  const tag = txt(r, C.cta.tag, 'arch', 54); tag.style.fontWeight = 900; tag.style.letterSpacing = '1px';
  const ai = txt(r, C.ai, 'arch', 24); ai.style.fontWeight = 600; ai.style.color = 'rgba(245,247,242,0.8)';
  r.style.display = 'block'; fit(l1, 880, 140); fit(btn, 880, 120);
  place(l1, 540, 872); place(btn, 540, 1058); place(arrows, 540, 1190); place(tag, 540, 1292); place(ai, 540, 1478);
  r.style.display = 'none';
  S.cta = { r, l1, btn, arrows, tag, ai };
}
// HUD persistente: divulgación IBO (DCS II(B)(3)(d)(i)) + nota FDA
const tagEl = el('div', '', hud, `<i></i>${C.disclosureTag}`); tagEl.id = 'tag';
const fdaEl = el('div', 'foot', hud, C.fda); fdaEl.style.top = '1392px';

// ───────────────────────── fondo: partículas, brillos, rayos ─────────────────────────
const rnd = mulberry32(20261120);
const PN = 460;
const parts = Array.from({ length: PN }, () => ({
  x: rnd() * W, y: rnd() * H, z: 0.25 + rnd() * 0.95, vy: -(18 + rnd() * 120), sw: 0.4 + rnd() * 1.6, ph: rnd() * 6.28,
  r: 0.8 + rnd() * 3.2, accent: rnd() < 0.32, tw: rnd() * 6.28, ang: rnd() * 6.283,
}));
const plusDeco = Array.from({ length: 7 }, (_, i) => ({ x: rnd() * W, y: 200 + rnd() * 1500, L: 90 + rnd() * 220, vr: (rnd() - 0.5) * 0.6, ph: rnd() * 6.28, vy: -(8 + rnd() * 26) }));

function sumDecay(list, t, k) { let v = 0; for (const ti of list) if (t >= ti) v += Math.exp(-(t - ti) * k); return v; }
function beatPulse(t) { const ph = (t / BEAT) % 1; return Math.exp(-ph * 6); }

function drawPlus(ctx, cx, cy, L, thick, rot, fill, alpha, stroke = 0) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.globalAlpha = alpha;
  const h = thick / 2, a = L / 2;
  ctx.beginPath();
  ctx.moveTo(-h, -a); ctx.lineTo(h, -a); ctx.lineTo(h, -h); ctx.lineTo(a, -h); ctx.lineTo(a, h); ctx.lineTo(h, h);
  ctx.lineTo(h, a); ctx.lineTo(-h, a); ctx.lineTo(-h, h); ctx.lineTo(-a, h); ctx.lineTo(-a, -h); ctx.lineTo(-h, -h); ctx.closePath();
  if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = fill; ctx.stroke(); } else { ctx.fillStyle = fill; ctx.fill(); }
  ctx.restore();
}

function inScene(t, id, pre = 0, post = 0) { const s = SCN[id]; return t >= s.t0 - pre && t < s.t1 + post; }


// ───────────────────────── B-roll (Higgsfield · Kling 3.0 Pro, generado con IA) ─────────────────────────
// Fondos abstractos SIN personas, manos, textos ni producto (DCS VII). Se oscurecen para que el texto domine.
// Frames extraídos por render.mjs en out/broll/<clip>/0001.jpg… (24 fps).
const BROLL = [
  { scene: 'hook',     clip: 'powder',  off: 1.0, speed: 1.0,  bright: 0.72, sat: 1.0 },
  { scene: 'triple',   clip: 'energy',  off: 0.0, speed: 1.0,  bright: 0.52, sat: 0.9 },
  { scene: 'creatine', clip: 'powder',  off: 2.4, speed: 0.9,  bright: 0.62, sat: 1.0 },
  { scene: 'hmb',      clip: 'gym',     off: 0.2, speed: 1.0,  bright: 0.62, sat: 1.1 },
  { scene: 'electro',  clip: 'water',   off: 0.6, speed: 1.0,  bright: 0.62, sat: 1.1 },
  { scene: 'claim',    clip: 'gymwide', off: 0.0, speed: 1.0,  bright: 0.55, sat: 1.0 },
  { scene: 'list',     clip: 'energy',  off: 1.6, speed: 0.98, bright: 0.40, sat: 0.9 },
];
const BROLL_FPS = 24, BROLL_N = 121;
const brCache = new Map();
let brCurrent = null;
async function loadBroll(t) {
  brCurrent = null;
  const b = BROLL.find((x) => t >= SCN[x.scene].t0 && t < SCN[x.scene].t1); if (!b) return;
  const s = SCN[b.scene], lt = (t - s.t0) * b.speed + b.off;
  const f = Math.max(1, Math.min(BROLL_N, Math.floor(lt * BROLL_FPS) + 1));
  const key = `${b.clip}/${String(f).padStart(4, '0')}`;
  let img = brCache.get(key);
  if (!img) {
    img = new Image(); img.src = `../out/broll/${key}.jpg`;
    try { await img.decode(); } catch { return; }
    brCache.set(key, img); if (brCache.size > 24) brCache.delete(brCache.keys().next().value);
  }
  brCurrent = { img, b, p: (t - s.t0) / (s.t1 - s.t0), lt: t - s.t0 };
}
function drawBroll(ctx) {
  if (!brCurrent) return 0;
  const { img, b, p, lt } = brCurrent;
  const a = 1, z = 1.04 + p * 0.07, w = W * z, h = H * z; // corte duro en el beat
  ctx.save(); ctx.globalAlpha = a; ctx.filter = `brightness(${b.bright}) saturate(${b.sat}) contrast(1.12)`;
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h); ctx.restore(); ctx.filter = 'none';
  const lg = ctx.createLinearGradient(0, 0, 0, H);
  lg.addColorStop(0, 'rgba(0,0,0,0.38)'); lg.addColorStop(0.45, 'rgba(0,0,0,0.12)'); lg.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
  return a;
}

function drawBackground(t, acc) {
  const ctx = bg;
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  const g0 = ctx.createLinearGradient(0, 0, 0, H);
  g0.addColorStop(0, '#07080a'); g0.addColorStop(0.55, '#050506'); g0.addColorStop(1, '#0a0b0d');
  ctx.fillStyle = g0; ctx.fillRect(0, 0, W, H);
  const brA = drawBroll(ctx);

  const pulse = beatPulse(t);
  const imp = sumDecay(impacts, t, 5);
  const dim = inScene(t, 'rehook') ? 0.45 : 1;

  // brillo principal
  const gy = 860 + Math.sin(t * 0.7) * 60;
  const gx = 540 + Math.sin(t * 0.43) * 80;
  const inten = (0.30 + pulse * 0.10 + Math.min(imp, 1.5) * 0.18) * dim * (1 - 0.55 * brA);
  let g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 980);
  g.addColorStop(0, rgba(acc, inten)); g.addColorStop(0.45, rgba(acc, inten * 0.28)); g.addColorStop(1, rgba(acc, 0));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // contraluz frío arriba-izquierda
  g = ctx.createRadialGradient(140, 260, 0, 140, 260, 900);
  g.addColorStop(0, 'rgba(90,120,255,0.10)'); g.addColorStop(1, 'rgba(90,120,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // rayos de luz (producto)
  const lsS = lifestyleState(t);
  const useLs = lsS.op > productVis(t);
  const rayAmt = useLs ? lsS.op * 0.7 : productVis(t) * (inScene(t, 'hero') || inScene(t, 'payoff') ? 1 : 0.5);
  if (rayAmt > 0.01) {
    const ps = useLs ? { x: 540, y: lsS.y, s: 0.7 } : productState(t);
    ctx.save(); ctx.translate(ps.x, ps.y); ctx.rotate(t * 0.18); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const a0 = (i / 14) * Math.PI * 2, w = 0.07 + 0.05 * Math.sin(i * 3.1);
      const gr = ctx.createRadialGradient(0, 0, 80, 0, 0, 1300);
      gr.addColorStop(0, rgba(acc, 0.16 * rayAmt)); gr.addColorStop(1, rgba(acc, 0));
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1300, a0, a0 + w); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // sombra/luz de piso
    const fy = ps.y + (productMode === 'alpha' ? 300 : 420) * ps.s;
    const fg = ctx.createRadialGradient(ps.x, fy, 0, ps.x, fy, 380 * ps.s);
    fg.addColorStop(0, rgba(acc, 0.32 * rayAmt)); fg.addColorStop(1, rgba(acc, 0));
    ctx.save(); ctx.translate(0, 0); ctx.scale(1, 1); ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H); ctx.restore();
  }

  // "+" decorativos de contorno
  ctx.globalCompositeOperation = 'lighter';
  for (const p of plusDeco) {
    const y = ((p.y + p.vy * t) % (H + 400) + H + 400) % (H + 400) - 200;
    drawPlus(ctx, p.x, y, p.L, p.L * 0.34, p.ph + t * p.vr, rgba(acc, 1), 0.10 * dim * (1 - 0.6 * brA), 3);
  }

  // líneas de velocidad
  const speed = speedAt(t);
  if (speed > 0.02) {
    ctx.save(); ctx.translate(540, 900);
    for (let i = 0; i < 70; i++) {
      const a = hash(i) * Math.PI * 2, sp = 0.6 + hash(i + 50) * 1.4;
      const ph = (t * sp * 1.8 + hash(i + 9)) % 1;
      const r0 = 120 + ph * 1300, len = (90 + hash(i + 3) * 380) * (0.4 + speed);
      ctx.strokeStyle = i % 5 === 0 ? rgba(acc, 0.55 * speed) : `rgba(255,255,255,${0.32 * speed})`;
      ctx.lineWidth = 1.5 + hash(i + 7) * 3;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * (r0 + len), Math.sin(a) * (r0 + len)); ctx.stroke();
    }
    ctx.restore();
  }

  // partículas (polvo / chispas / burbujas)
  const bubbles = inScene(t, 'electro', 0.1, 0);
  let burst = 0; for (const bi of bigImpacts) if (t >= bi) burst += (1 - Math.exp(-(t - bi) * 3.2)) * 260;
  for (let i = 0; i < PN; i++) {
    const p = parts[i];
    const speedMul = 1 + speed * 3;
    let x = p.x + Math.sin(t * p.sw + p.ph) * 26 * p.z + Math.cos(p.ang) * burst * p.z;
    let y = p.y + p.vy * t * p.z * speedMul + Math.sin(p.ang) * burst * p.z;
    x = ((x % W) + W) % W; y = ((y % (H + 60)) + H + 60) % (H + 60) - 30;
    const tw = 0.55 + 0.45 * Math.sin(t * 3 + p.tw);
    if (bubbles && i % 3 === 0) {
      ctx.strokeStyle = rgba(acc, 0.35 * tw); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, p.r * 4 * p.z + 3, 0, 6.283); ctx.stroke();
    } else {
      ctx.fillStyle = p.accent ? rgba(acc, 0.85 * tw * p.z) : `rgba(255,255,255,${0.55 * tw * p.z})`;
      ctx.beginPath(); ctx.arc(x, y, p.r * p.z, 0, 6.283); ctx.fill();
    }
  }
  ctx.globalCompositeOperation = 'source-over';

  // anillo HUD para los contadores
  for (const id of ['creatine', 'hmb', 'electro']) {
    const s = SCN[id]; if (t < s.t0 || t >= s.t1) continue;
    const ing = S[id];
    const lt = t - s.t0, cy = ing.num._y;
    const k = E.outExpo(seg(lt, 0.05, 1.2)), out = 1 - E.inCubic(seg(t, s.t1 - 0.3, s.t1));
    const R = 300 * (0.85 + 0.15 * k);
    ctx.save(); ctx.translate(540, cy); ctx.globalAlpha = out * 0.8;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.283); ctx.stroke();
    ctx.strokeStyle = rgba(acc, 0.95); ctx.lineWidth = 10; ctx.shadowColor = rgba(acc, 0.9); ctx.shadowBlur = 30;
    ctx.beginPath(); ctx.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.rotate(t * 0.6); ctx.strokeStyle = rgba(acc, 0.35); ctx.lineWidth = 3; ctx.setLineDash([4, 18]);
    ctx.beginPath(); ctx.arc(0, 0, R + 24, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
    ctx.rotate(-t * 1.4);
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillStyle = rgba(acc, 0.8); ctx.fillRect(R + 16, -3, 18, 6); }
    ctx.restore();
  }
}

function speedAt(t) {
  let s = 0;
  if (inScene(t, 'claim')) s = 0.45 + 0.4 * sumDecay(hits.filter((h) => h < SCN.claim.t1), t, 4);
  if (inScene(t, 'list')) s = 0.35 + 0.6 * seg(t, B(48.75), B(51.75));
  s += 0.9 * sumDecay(bigImpacts, t, 3.5);
  for (const w of cue.whoosh.map(B)) s += 0.6 * Math.exp(-Math.pow((t - w - 0.12) / 0.12, 2));
  return clamp(s, 0, 1.4);
}

// ───────────────────────── estado del producto ─────────────────────────
function productState(t) {
  const st = { x: 540, y: 900, s: 1, r: 0, op: 0, blur: 0 };
  const H0 = SCN.hero.t0, H1 = SCN.hero.t1, P0 = SCN.payoff.t0, CT0 = SCN.cta.t0, END = DUR;
  const base = productMode === 'missing' ? 0.95 : 1;
  if (t >= H0 && t < H1) {
    const p = seg(t, H0, H0 + 0.6), q = E.outBack(p, 1.4);
    st.y = lerp(1750, 905, q) + Math.sin((t - H0) * 2.2) * 8;
    st.s = base * lerp(0.7, 1, E.outExpo(p)) * (1 + (t - H0) * 0.012);
    st.r = lerp(-8, 0, E.outExpo(p));
    st.op = clamp(p * 6);
    st.blur = (1 - E.outExpo(p)) * 10;
    const xo = seg(t, H1 - 0.24, H1), xq = E.inCubic(xo);
    st.y -= xq * 900; st.blur += xq * 22; st.op *= 1 - xq;
  } else if (t >= P0 && t < END) {
    const p = seg(t, P0, P0 + 0.32), q = E.outExpo(p);
    const ps0 = productMode === 'alpha' ? 0.9 : 1;
    st.s = base * ps0 * lerp(1.7, 1, q); st.op = clamp(p * 6); st.blur = (1 - q) * 18;
    st.y = (productMode === 'alpha' ? 842 : 905) + Math.sin((t - P0) * 2.2) * 8;
    if (t >= CT0) {
      const c = E.outExpo(seg(t, CT0, CT0 + 0.55));
      st.y = lerp(st.y, 560, c); st.s *= lerp(1, 0.6, c);
      if (lifestyleEl) { const f2 = E.inCubic(seg(t, CT0, CT0 + 0.28)); st.op *= 1 - f2; st.blur += f2 * 10; }
    }
    const f = seg(t, END - 0.25, END); st.op *= 1 - f;
  }
  return st;
}
function productVis(t) { return productState(t).op; }
function lifestyleState(t) {
  const st = { y: 572, s: 1, r: 0, op: 0 };
  if (!lifestyleEl || t < SCN.cta.t0) return st;
  const t0 = SCN.cta.t0 + 0.1, p = seg(t, t0, t0 + 0.5);
  st.s = p <= 0 ? 0.5 : lerp(0.5, 1, E.outBack(p, 1.5));
  st.r = lerp(9, -3, E.outExpo(p)) + Math.sin(t * 1.1) * 1.2;
  st.y = 572 + Math.sin(t * 1.6) * 6 + (1 - E.outExpo(p)) * 60;
  st.op = clamp(p * 4) * (1 - seg(t, DUR - 0.25, DUR));
  st.s *= 1 + sumDecay([B(cue.finalHit)], t, 7) * 0.05;
  return st;
}
function updLifestyle(t) {
  if (!lifestyleEl) return;
  const st = lifestyleState(t);
  if (st.op <= 0.002) { lifestyleEl.style.display = 'none'; return; }
  lifestyleEl.style.display = 'block';
  lifestyleEl.style.top = st.y + 'px';
  lifestyleEl.style.transform = `translate(-50%,-50%) rotate(${st.r.toFixed(2)}deg) scale(${st.s.toFixed(4)})`;
  lifestyleEl.style.opacity = st.op.toFixed(3);
}

// ───────────────────────── overlays: "+" wipes ─────────────────────────
const plusWipes = [
  { t: B(4), c: COL.volt }, { t: B(22), c: COL.hot }, { t: B(28), c: COL.ice },
];
function drawOver(t) {
  const ctx = over; ctx.clearRect(0, 0, W, H);
  for (const w of plusWipes) {
    if (t < w.t - 0.26 || t > w.t + 0.24) continue;
    const p1 = seg(t, w.t - 0.26, w.t), p2 = seg(t, w.t, w.t + 0.24);
    const L = 30 + E.inExpo(p1) * 7200;
    const alpha = 1 - E.outCubic(p2);
    drawPlus(ctx, 540, 900, L, L * 0.36, (1 - E.outCubic(p1)) * -Math.PI / 2, rgba(w.c, 1), alpha);
  }
  // corte a negro antes del drop 2 (silencio)
  const g0 = B(51.75), g1 = B(52);
  if (t >= g0 && t < g1) { ctx.fillStyle = 'rgba(0,0,0,0.92)'; ctx.fillRect(0, 0, W, H); }
}

// ───────────────────────── grano / viñeta ─────────────────────────
const grains = Array.from({ length: 8 }, (_, k) => {
  const c = document.createElement('canvas'); c.width = 540; c.height = 960;
  const cx = c.getContext('2d'); const id = cx.createImageData(540, 960); const r = mulberry32(1000 + k);
  for (let i = 0; i < id.data.length; i += 4) { const v = (r() * 255) | 0; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  cx.putImageData(id, 0, 0); return c;
});
function drawFx(t, frame) {
  grainCtx.globalAlpha = 1; grainCtx.drawImage(grains[frame % grains.length], 0, 0);
  fx.clearRect(0, 0, W, H);
  const v = fx.createRadialGradient(540, 900, 520, 540, 960, 1250);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.72)');
  fx.fillStyle = v; fx.fillRect(0, 0, W, H);
  // barrido final a negro (loop limpio)
  const f = seg(t, DUR - 0.2, DUR); if (f > 0) { fx.fillStyle = `rgba(0,0,0,${f})`; fx.fillRect(0, 0, W, H); }
}

// ───────────────────────── cámara ─────────────────────────
function camera(t) {
  let a = 0;
  for (const ti of impacts) if (t >= ti) a += 16 * Math.exp(-(t - ti) * 11);
  for (const ti of bigImpacts) if (t >= ti) a += 26 * Math.exp(-(t - ti) * 8);
  for (const ti of hits) if (t >= ti) a += 8 * Math.exp(-(t - ti) * 14);
  if (inScene(t, 'list')) a += 10 * E.inCubic(seg(t, B(48.75), B(51.75)));
  const fr = Math.floor(t * 30);
  const sx = (hash(fr) - 0.5) * 2 * a, sy = (hash(fr + 99) - 0.5) * 2 * a, rz = (hash(fr + 7) - 0.5) * a * 0.06;
  let z = 1 + 0.045 * sumDecay(impacts, t, 9) + 0.06 * sumDecay(bigImpacts, t, 6);
  if (inScene(t, 'list')) z += 0.07 * E.inCubic(seg(t, B(48.75), B(51.75)));
  z += 0.012 * beatPulse(t);
  world.style.transform = `translate(${sx.toFixed(2)}px,${sy.toFixed(2)}px) rotate(${rz.toFixed(3)}deg) scale(${z.toFixed(4)})`;
  let fl = 0;
  const wipeT = plusWipes.map((w) => w.t);
  for (const ti of impacts) if (t >= ti && ti > 0 && !wipeT.some((w) => Math.abs(w - ti) < 1e-3)) fl += 0.3 * Math.exp(-(t - ti) * 18);
  for (const ti of bigImpacts) if (t >= ti) fl += 0.34 * Math.exp(-(t - ti) * 12);
  for (const ti of hits) if (t >= ti) fl += 0.16 * Math.exp(-(t - ti) * 20);
  flashEl.style.opacity = clamp(fl, 0, 0.9).toFixed(3);
}

// ───────────────────────── actualización de escenas ─────────────────────────
function vis(id, t, pre = 0, post = 0) { const on = inScene(t, id, pre, post); S[id].r.style.display = on ? 'block' : 'none'; return on; }

function updHook(t) {
  if (!vis('hook', t)) return;
  const { l1, l2, l3 } = S.hook, s = SCN.hook;
  const g = seg(t, B(2.9), B(3.6)) > 0 && t < B(3.6);
  const fr = Math.floor(t * 30);
  const gl = (k) => (g ? { x: (hash(fr * 3 + k) - 0.5) * 70, ca: 18 + hash(fr + k) * 20, skew: (hash(fr + k * 5) - 0.5) * 16 } : null);
  const ex = A.exitZoom(t, B(3.7), 0.18);
  const p0 = E.outCubic(seg(t, 0, 0.5));
  set(l1, cmb({ s: lerp(1.1, 1, p0), ca: (1 - p0) * 10 }, gl(1), ex));
  set(l2, cmb(A.slam(t, B(1)), { glow: glowOf(COL.volt, 0.6, 50) }, gl(2), ex));
  set(l3, cmb(A.slam(t, B(2)), gl(3), ex));
}
function updTriple(t) {
  if (!vis('triple', t)) return;
  const { eb, l1, l2, chips } = S.triple, t0 = SCN.triple.t0, t1 = SCN.triple.t1;
  const ex = A.exitUp(t, t1 - 0.22, 0.22);
  set(eb, cmb(A.type(eb, C.triple.eyebrow, t, t0 + 0.05), ex));
  set(l1, cmb(A.rise(t, t0 + 0.06, 0.35, 140), { glow: glowOf(COL.volt, 0.5, 46) }, ex));
  set(l2, cmb(A.rise(t, B(4.5), 0.35, 140), ex));
  chips.forEach((c, i) => set(c, cmb(A.pop(t, B(cue.pops[i])), ex)));
}
function updHero(t) {
  if (!vis('hero', t)) return;
  const { title, sub } = S.hero, t0 = SCN.hero.t0, t1 = SCN.hero.t1;
  const ex = A.exitUp(t, t1 - 0.24, 0.24);
  set(title, cmb(A.wipe(t, t0 + 0.12, 0.4), { s: 1 + (t - t0) * 0.01 }, ex));
  set(sub, cmb(A.rise(t, B(9), 0.4, 60), ex));
}
function updRehook(t) {
  if (!vis('rehook', t)) return;
  const { l1, l2, em } = S.rehook, t0 = SCN.rehook.t0, t1 = SCN.rehook.t1;
  const sq = seg(t, t1 - 0.18, t1), q = E.inCubic(sq);
  const ex = { sy: 1 - q * 0.85, sx: 1 + q * 0.25, y: q * 380, op: 1 - q, blur: q * 10 };
  set(l1, cmb(A.slam(t, t0 - 0.034), ex));
  set(l2, cmb(A.slam(t, t0 + 0.1), { glow: glowOf(COL.volt, 0.55, 46) }, ex));
  const bounce = Math.abs(Math.sin(((t - t0) / BEAT) * Math.PI)) * -40;
  set(em, cmb(A.pop(t, t0 + 0.25, 0.35), { y: bounce }, ex));
}
function updIngredient(id, t) {
  if (!vis(id, t)) return;
  const I = S[id], t0 = SCN[id].t0, t1 = SCN[id].t1, d = I.d;
  const tk = cue.ticks.find((k) => Math.abs(B(k[0]) - t0) < BEAT);
  const c0 = B(tk[0]), c1 = B(tk[1]);
  const val = Math.round(d.value * E.outCubic(seg(t, c0, c1)));
  I.n.textContent = String(val);
  const acc = accentAt(t);
  const isLast = id === 'electro';
  const ex = isLast ? A.exitZoom(t, t1 - 0.24, 0.24) : A.exitZoom(t, t1 - 0.3, 0.3);
  set(I.eb, cmb(A.type(I.eb, d.eyebrow, t, t0 + 0.04, 44), ex));
  const tickPunch = Math.exp(-((t - c0) % ((c1 - c0) / Math.max(1, Math.min(d.value, 14)))) * 30) * (t > c0 && t < c1 ? 0.04 : 0);
  set(I.num, cmb(A.slam(t, t0 - 0.034, 0.26), { s: 1 + tickPunch, glow: glowOf(acc, 0.65, 60) }, ex));
  if (I.l1) set(I.l1, cmb(A.wipe(t, t0 + BEAT * 1.0, 0.34), ex));
  if (I.l2) set(I.l2, cmb(A.wipe(t, t0 + BEAT * 1.5, 0.34), ex));
  if (I.foot) set(I.foot, cmb(A.rise(t, t0 + BEAT * 2.2, 0.4, 40), ex));
  I.chips.forEach((c, i) => set(c, cmb(A.pop(t, B(cue.pops[3 + i])), ex)));
  if (I.claim) set(I.claim, cmb(A.rise(t, B(31.5), 0.45, 50), ex));
}
function updClaim(t) {
  if (!vis('claim', t)) return;
  const { eb, lines } = S.claim, t0 = SCN.claim.t0, t1 = SCN.claim.t1;
  const starts = [t0 + 0.1, B(34.75), B(36.5), B(37), B(37.5), B(39), B(39.5)];
  set(eb, cmb(A.rise(t, t0, 0.3, 60), { glow: glowOf(COL.volt, 0.5, 30) }, A.exitLeft(t, t1 - 0.3, 0.22)));
  lines.forEach((l, i) => {
    const ex = A.exitLeft(t, t1 - 0.3 + i * 0.025, 0.22);
    const isAcc = l.classList.contains('volt');
    set(l, cmb(A.wipe(t, starts[i], 0.3), isAcc ? { glow: glowOf(COL.volt, 0.45, 40) } : null, ex));
  });
}
function updList(t) {
  if (!vis('list', t)) return;
  const { items, mix } = S.list, t1 = SCN.list.t1;
  const ex = A.exitZoom(t, B(51.6), 0.12);
  items.forEach((e, i) => {
    const t0 = B(44 + i), p = seg(t, t0, t0 + 0.2), q = E.outExpo(p);
    set(e, cmb({ x: (1 - q) * 700, op: clamp(p * 4), blur: (1 - q) * 20, ca: (1 - q) * 18 }, ex));
  });
  set(mix[0], cmb(A.rise(t, B(49), 0.35, 70), ex));
  set(mix[1], cmb(A.rise(t, B(49.5), 0.35, 70), { glow: glowOf(COL.volt, 0.45, 40) }, ex));
}
function updPayoff(t) {
  if (!vis('payoff', t)) return;
  const { title, badges, pill } = S.payoff, t0 = SCN.payoff.t0, t1 = SCN.payoff.t1;
  const ex = A.exitUp(t, t1 - 0.22, 0.22);
  set(title, cmb(A.wipe(t, t0 + 0.08, 0.36), ex));
  badges.forEach((b, i) => {
    const fl = Math.sin((t - t0) * 2 + i * 2) * 10;
    const sideX = (i === 1 ? 1 : -1) * 260;
    set(b, cmb(A.pop(t, B(cue.pops[6 + i]), 0.45), { y: fl }, { x: sideX * E.inCubic(seg(t, t1 - 0.25, t1)), op: 1 - E.inCubic(seg(t, t1 - 0.25, t1)) }));
  });
  set(pill, cmb(A.pop(t, B(54.5), 0.4), ex));
}
function updCta(t) {
  if (!vis('cta', t)) return;
  const { l1, btn, arrows, tag, ai } = S.cta, t0 = SCN.cta.t0;
  const pulse = 1 + 0.045 * beatPulse(t);
  const fin = sumDecay([B(cue.finalHit)], t, 7) * 0.08;
  set(l1, cmb(A.slam(t, t0 + 0.05), { s: 1 + fin }));
  set(btn, cmb(A.pop(t, t0 + BEAT * 0.75, 0.42), { s: pulse + fin }));
  e2(btn, t);
  const bob = Math.abs(Math.sin(((t - t0) / BEAT) * Math.PI)) * 22;
  set(arrows, cmb(A.rise(t, t0 + BEAT * 1.5, 0.3, -40), { y: bob }));
  set(tag, cmb(A.rise(t, t0 + BEAT * 2, 0.35, 40)));
  set(ai, cmb(A.rise(t, t0 + BEAT * 2.5, 0.35, 30)));
}
function e2(btn, t) { const g = 0.35 + 0.35 * beatPulse(t); btn.style.boxShadow = `0 0 ${(40 + 50 * g).toFixed(0)}px rgba(212,255,58,${g.toFixed(2)}), 0 18px 40px rgba(0,0,0,0.5)`; }

function updProduct(t) {
  const ps = productState(t);
  if (ps.op <= 0.002) { productEl.style.display = 'none'; return; }
  productEl.style.display = 'block';
  productEl.style.left = ps.x + 'px'; productEl.style.top = ps.y + 'px';
  const ry = productMode === 'missing' ? Math.sin(t * 1.3) * 28 : 0, rr = productMode === 'missing' ? ps.r + Math.sin(t * 0.8) * 5 : ps.r;
  productEl.style.transform = `translate(-50%,-50%) perspective(1400px) rotateY(${ry.toFixed(2)}deg) rotate(${rr.toFixed(2)}deg) scale(${ps.s.toFixed(4)})`;
  productEl.style.opacity = ps.op.toFixed(3);
  productEl.style.filter = ps.blur > 0.05 ? `blur(${ps.blur.toFixed(2)}px)` : 'none';
}
function updHud(t) {
  // FDA visible mientras hay afirmaciones de estructura/función (†) y en el cierre
  const a = Math.max(seg(t, SCN.electro.t0, SCN.electro.t0 + 0.25) * (1 - seg(t, SCN.claim.t1 - 0.25, SCN.claim.t1)), seg(t, SCN.cta.t0 + BEAT * 2.2, SCN.cta.t0 + BEAT * 2.6));
  fdaEl.style.opacity = a.toFixed(3);
  fdaEl.style.top = inScene(t, 'cta') ? '1352px' : '1438px';
  tagEl.style.opacity = '1';
}

// ───────────────────────── frame ─────────────────────────
window.renderFrame = async (t) => {
  t = clamp(t, 0, DUR - 1e-6);
  await loadBroll(t);
  const frame = Math.round(t * TL.fps);
  const acc = accentAt(t);
  drawBackground(t, acc);
  updHook(t); updTriple(t); updHero(t); updRehook(t);
  updIngredient('creatine', t); updIngredient('hmb', t); updIngredient('electro', t);
  updClaim(t); updList(t); updPayoff(t); updCta(t);
  updProduct(t); updLifestyle(t); updHud(t);
  drawOver(t); drawFx(t, frame); camera(t);
};
window.__meta = { duration: DUR, fps: TL.fps, frames: Math.round(DUR * TL.fps), productMode, lifestyle: !!lifestyleEl };

// Vista previa en navegador (sin ?render): reproduce en bucle con el audio si existe.
const qs = new URLSearchParams(location.search);
if (qs.has('t')) await window.renderFrame(parseFloat(qs.get('t')));
else if (!qs.has('render')) {
  document.body.classList.add('preview');
  const fitPv = () => document.body.style.setProperty('--pv', Math.min(innerWidth / 1080, innerHeight / 1920) * 0.98);
  fitPv(); addEventListener('resize', fitPv);
  const audio = new Audio('../out/mix.wav'); audio.loop = true;
  let t0 = null;
  addEventListener('click', () => { audio.currentTime = 0; audio.play().catch(() => {}); t0 = performance.now(); });
  const loop = (now) => { if (t0 == null) t0 = now; const t = ((now - t0) / 1000) % DUR; window.renderFrame(t); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
} else await window.renderFrame(0);
window.__ready = true;
