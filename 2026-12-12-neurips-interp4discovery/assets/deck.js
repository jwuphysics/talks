(function () {
'use strict';
const C = {
  bg: '#212121', panel: '#2B2B2B', rule: '#4A4A4A', white: '#FFFFFF', body: '#D9D9D9', sec: '#B7B7B7', dim: '#595959',
  mass: '#6D9EEB', metal: '#FFA600', sfr: '#62B17B', manifold: '#D6A1EE', feat: '#FF6361',
  navy: '#003F5C', indigo: '#58508D', magenta: '#BC5090', coral: '#FF6361', amber: '#FFA600',
  steel: '#8DB0CF', sage: '#C0DDA0', butter: '#FFE599', peach: '#F9CB9C', peri: '#C9DAF8', sky: '#8FC0E2', pink: '#FFA6C1',
};
const FONT = '"Nunito", "Helvetica Neue", Arial, sans-serif';
let TOTAL_MAIN = 0;
const MAIN_COUNT = () => TOTAL_MAIN;
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const f1 = x => (Math.round(x * 10) / 10).toString();
function svg(w, h, inner) { return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="overflow:visible">${inner}</svg>`; }
function smoothPath(pts) {
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d;
}
function T(x, y, s, size, fill, o) {
  o = o || {};
  return `<text x="${f1(x)}" y="${f1(y)}" font-size="${size}" fill="${fill || C.body}" text-anchor="${o.a || 'start'}" font-weight="${o.w || 400}"${o.it ? ' font-style="italic"' : ''} ${o.extra || ''}>${s}</text>`;
}
const ln = (x1, y1, x2, y2, col, sw, extra) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${col}" stroke-width="${sw}" ${extra || ''}/>`;
let uid = 0; const nid = p => `${p}${++uid}`;
function elbow(x1, y1, x2, y2, col, sw, xm) {
  const id = nid('a'); xm = xm == null ? (x1 + x2) / 2 : xm;
  return `<defs>${arrowDef(id, col)}</defs><path d="M${f1(x1)} ${f1(y1)}H${f1(xm)}V${f1(y2)}H${f1(x2)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round" marker-end="url(#${id})"/>`;
}
const arrowDef = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="10" markerHeight="10" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L10 5L0 10z" fill="${col}"/></marker>`;
function arrow(x1, y1, x2, y2, col, sw) { const id = nid('a'); return `<defs>${arrowDef(id, col)}</defs>` + ln(x1, y1, x2, y2, col, sw, `marker-end="url(#${id})"`).replace('marker-end', `stroke-linecap="round" marker-end`); }
const thumbURL = k => 'data:image/jpeg;base64,' + DATA.thumbs[k];
const frame = (k, x, y, s) => `<image href="${thumbURL(k)}" x="${f1(x)}" y="${f1(y)}" width="${f1(s)}" height="${f1(s)}" preserveAspectRatio="xMidYMid slice"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(s)}" height="${f1(s)}" fill="none" stroke="#fff" stroke-width="2"/>`;
const imgFrame = (name, x, y, s) => `<image href="${IMAGES[name]}" x="${f1(x)}" y="${f1(y)}" width="${f1(s)}" height="${f1(s)}" preserveAspectRatio="xMidYMid slice"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(s)}" height="${f1(s)}" fill="none" stroke="#fff" stroke-width="2"/>`;
const FNAME = { Z61: 'bulge fraction', Z256: 'disk formation', SL17: 'extreme lines', SL138: 'low densities', SL157: 'old stars', SL322: 'dwarf galaxies' };
const MSTAR = 'M<tspan font-size=".62em" dy=".22em">★</tspan><tspan dy="-.22em"></tspan>';
const ZGAS = 'Z';
const INTEG = f => `∫<tspan font-size=".5em" dy=".3em">0</tspan><tspan font-size=".5em" dy="-.85em">t</tspan><tspan font-size=".34em" dy=".1em">obs</tspan><tspan dy=".45em"> ${f}(t) dt</tspan>`;
function svgSteps(el) {
  const items = [...el.querySelectorAll('[data-s]')].map(e => {
    const r = e.dataset.s.split('-'), a = +r[0], b = r.length === 1 ? a : (r[1] === '' ? 1e9 : +r[1]);
    return { e, a, b };
  });
  const TR = 'opacity .6s ease, stroke-dashoffset 1.8s ease';
  let last = 0;
  const apply = (st, instant) => items.forEach(({ e, a, b }) => {
    const on = st >= a && st <= b;
    e.style.transition = instant ? 'none' : TR;
    if (!e.classList.contains('draw')) e.style.opacity = on ? 1 : 0;
    e.classList.toggle('on', on);
  });
  apply(-1, true);
  return {
    n: Math.max(0, ...items.map(i => i.a)),
    start() { apply(-1, true); requestAnimationFrame(() => requestAnimationFrame(() => apply(last))); },
    stop() { apply(-1, true); },
    step(st) { last = st; apply(st); },
    snap(st) { last = st; apply(st, true); },
  };
}
const DRAW_CSS = '<style>.draw{stroke-dasharray:1 1;stroke-dashoffset:1}.draw.on{stroke-dashoffset:0}</style>';
function oklab(hex) {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  const l = Math.cbrt(0.4122214708 * c[0] + 0.5363325363 * c[1] + 0.0514459929 * c[2]), m = Math.cbrt(0.2119034982 * c[0] + 0.6806995451 * c[1] + 0.1073969566 * c[2]), s = Math.cbrt(0.0883024619 * c[0] + 0.2817188376 * c[1] + 0.6299787005 * c[2]);
  return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
}
function fromOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
  return '#' + rgb.map(v => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)))).map(v => v.toString(16).padStart(2, '0')).join('');
}
const LAYERS = n => { const A = oklab('#5E7FB8'), B = oklab('#F7C9A0'); return Array.from({ length: n }, (_, i) => fromOklab(A.map((v, k) => v + (B[k] - v) * i / (n - 1)))); };
const FIG = {};
function videoURL(name) {
  const node = document.getElementById('video-' + name); if (!node) return null;
  if (node._url) return node._url;
  const bin = atob(node.textContent.trim()), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return (node._url = URL.createObjectURL(new Blob([out], { type: 'video/mp4' })));
}
function phBox(x, y, w, h, label, sub, size) {
  size = size || Math.max(22, Math.min(40, w / 12));
  return `<rect x="${f1(x + 2)}" y="${f1(y + 2)}" width="${f1(w - 4)}" height="${f1(h - 4)}" fill="#2A2A2A" stroke="${C.dim}" stroke-width="2.5" stroke-dasharray="12 10"/>` +
    T(x + w / 2, y + h / 2 + size * 0.15, label, size, C.sec, { a: 'middle', w: 700 }) +
    (sub ? T(x + w / 2, y + h / 2 + size * 1.35, sub, size * 0.62, C.dim, { a: 'middle', it: 1 }) : '');
}
FIG['placeholder'] = (el, w, h) => {
  const remote = el.dataset.videoUrl;
  const url = remote || (el.dataset.video && videoURL(el.dataset.video));
  if (url) {
    const v = document.createElement('video'); v.src = url; v.muted = true; v.playsInline = true; v.loop = true; v.preload = remote ? 'metadata' : 'auto';
    v.style.cssText = 'display:block;width:100%;height:100%;object-fit:cover;background:#000';
    v.addEventListener('loadeddata', () => { if (v.paused) v.currentTime = 0.5; }, { once: true });
    el.appendChild(v);
    return { start() { v.currentTime = 0; v.play().catch(() => {}); }, stop() { v.pause(); } };
  }
  el.innerHTML = svg(w, h, phBox(0, 0, w, h, el.dataset.label || 'placeholder', el.dataset.sub || '', +el.dataset.size || 0));
};
FIG['ph-grid'] = (el, w, h) => {
  const nx = +el.dataset.nx || 6, ny = +el.dataset.ny || 3, gap = 16;
  const s = Math.min((w - gap * (nx - 1)) / nx, (h - gap * (ny - 1)) / ny), x0 = (w - nx * s - gap * (nx - 1)) / 2, y0 = (h - ny * s - gap * (ny - 1)) / 2;
  let out = '';
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) out += phBox(x0 + i * (s + gap), y0 + j * (s + gap), s, s, el.dataset.label || 'Roman cutout', '', 22);
  out += T(x0, y0 - 14, el.dataset.tl || '', 24, C.sec);
  el.innerHTML = svg(w, h, out);
};
FIG['roman-grid'] = (el, w, h) => {
  const nx = 4, ny = 2, gap = 24, s = Math.min((w - gap * (nx - 1)) / nx, (h - gap * (ny - 1)) / ny);
  const x0 = (w - nx * s - gap * (nx - 1)) / 2, y0 = (h - ny * s - gap * (ny - 1)) / 2;
  let out = '', alt = '';
  for (let k = 0; k < nx * ny; k++) {
    const x = x0 + (k % nx) * (s + gap), y = y0 + Math.floor(k / nx) * (s + gap);
    out += imgFrame('roman-' + (k + 1), x, y, s);
    alt += imgFrame('ls-' + (k + 1), x, y, s);
  }
  if (el.dataset.alt !== 'ls') { el.innerHTML = svg(w, h, out); return; }
  el.innerHTML = svg(w, h, out + `<g data-s="1-">${alt}</g>`);
  return svgSteps(el);
};
FIG['spin'] = (el, w, h) => {
  const { n, P } = cloud(), NB = 24, { col, chunks } = colorBins(NB), D2R = Math.PI / 180;
  const mu = [0, 1, 2].map(k => { let s = 0; for (let i = 0; i < n; i++) s += P[3 * i + k]; return s / n; });
  const dpr = 1.5, cv = document.createElement('canvas');
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.cssText = `display:block;width:${w}px;height:${h}px`;
  el.appendChild(cv); const g = cv.getContext('2d');
  const sc = Math.min(w / 2.6, h / 2.2), cx = w / 2, cy = h / 2, pitch = 16 * D2R;
  let raf = 0; const t0 = performance.now();
  const draw = now => {
    const yaw = (30 + (now - t0) / 1000 * 12) * D2R, cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const pr = (m, z, s) => { m -= mu[0]; z -= mu[1]; s -= mu[2]; const x1 = m * cyw + s * syw, s1 = -m * syw + s * cyw; return [cx + x1 * sc, cy - (z * cp + s1 * sp) * sc]; };
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    g.globalAlpha = 0.22; const sz = 3.4, hs = sz / 2;
    for (const ch of chunks) for (let b = 0; b < NB; b++) { const L = ch[b]; if (!L.length) continue; g.fillStyle = col[b]; g.beginPath(); for (const i of L) { const q = pr(P[3 * i], P[3 * i + 1], P[3 * i + 2]); g.rect(q[0] - hs, q[1] - hs, sz, sz); } g.fill(); }
    g.globalAlpha = 1;
  };
  const loop = now => { draw(now); raf = requestAnimationFrame(loop); };
  draw(t0);
  return { start() { if (!raf && !matchMedia('(prefers-reduced-motion: reduce)').matches) raf = requestAnimationFrame(loop); }, stop() { cancelAnimationFrame(raf); raf = 0; } };
};
const PSI = [[0, 0], [0.12, 0.07], [0.25, 0.19], [0.38, 0.36], [0.48, 0.55], [0.56, 0.74], [0.62, 0.9], [0.67, 0.97], [0.71, 0.94], [0.76, 0.72], [0.81, 0.5], [0.845, 0.43], [0.875, 0.46], [0.905, 0.38], [0.95, 0.27], [1, 0.22]];
const PHI = [[0, 0], [0.15, 0.03], [0.3, 0.09], [0.45, 0.17], [0.56, 0.25], [0.64, 0.33], [0.7, 0.42], [0.76, 0.56], [0.81, 0.68], [0.86, 0.75], [0.9, 0.76], [0.95, 0.73], [1, 0.67]];
function histories(L, Tp, R, B, sw, o) {
  o = o || {};
  const X = t => L + t * (R - L), Y = v => B - v * (B - Tp);
  const curve = P => smoothPath(P.map(p => [X(p[0]), Y(p[1])]));
  const area = P => `${curve(P)}L${f1(X(1))} ${f1(B)}L${f1(X(0))} ${f1(B)}Z`;
  const dot = (P, col) => `<circle cx="${f1(X(1))}" cy="${f1(Y(P[P.length - 1][1]))}" r="${f1(sw * 1.9)}" fill="${col}"/>`;
  const yPsi = Y(PSI[PSI.length - 1][1]), yPhi = Y(PHI[PHI.length - 1][1]);
  const lab = o.labels !== false, fs = o.fs || 40;
  return {
    X, Y, yPsi, yPhi,
    axis: ln(L, B, R + 30, B, C.sec, 3) + ln(R, B, R, Math.min(yPsi, yPhi), C.sec, 2, 'stroke-dasharray="6 8"') +
      T(L, B + fs * 1.25, '<tspan font-style="italic">t</tspan> = 0', fs * 0.85, C.sec) + T((L + R) / 2, B + fs * 1.25, 'time', fs * 0.85, C.sec, { a: 'middle' }) +
      T(R, B + fs * 1.25, '<tspan font-style="italic">t</tspan><tspan font-size=".65em" dy=".3em">obs</tspan>', fs * 0.85, C.sec, { a: 'middle' }),
    psi: (attrs) => `<g ${attrs || ''}><path d="${curve(PSI)}" pathLength="1" class="${o.draw ? 'draw' : ''}" ${o.draw ? `data-s="${o.draw[0]}"` : ''} fill="none" stroke="${C.mass}" stroke-width="${sw}" stroke-linecap="round"/>${dot(PSI, C.mass)}${lab ? T(R + 28, yPsi + 13, 'star formation history', fs, C.mass, { w: 700 }) : ''}</g>`,
    phi: (attrs) => `<g ${attrs || ''}><path d="${curve(PHI)}" pathLength="1" class="${o.draw ? 'draw' : ''}" ${o.draw ? `data-s="${o.draw[1]}"` : ''} fill="none" stroke="${C.metal}" stroke-width="${sw}" stroke-linecap="round"/>${dot(PHI, C.metal)}${lab ? T(R + 28, yPhi + 13, 'chemical enrichment history', fs, C.metal, { w: 700 }) : ''}</g>`,
    areaPsi: attrs => `<path d="${area(PSI)}" fill="${C.mass}" opacity=".22" ${attrs || ''}/>`,
    areaPhi: attrs => `<path d="${area(PHI)}" fill="${C.metal}" opacity=".22" ${attrs || ''}/>`,
  };
}
const eq = (x, y, size, lhs, rhs, col, attrs) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${size}" fill="${col}" ${attrs || ''}><tspan font-weight="700">${lhs}</tspan><tspan fill="${C.sec}"> ∝ </tspan><tspan font-style="italic">${rhs}</tspan></text>`;
FIG['histories'] = (el, w, h) => {
  const mode = el.dataset.mode;
  const L = 60, R = Math.min(w - 700, 1080), Tp = 250, B = h - 90;
  const H = histories(L, Tp, R, B, 7, { draw: mode === 'grow' ? ['0-', '1-'] : null });
  let s = DRAW_CSS + H.axis;
  if (mode === 'grow') {
    s += H.psi() + H.phi('data-s="1-"');
  } else {
    s += `<g data-s="0"><g opacity=".22">${H.psi()}${H.phi()}</g>`;
    s += `<circle cx="${f1(R)}" cy="${f1(H.yPsi)}" r="13" fill="${C.mass}"/><circle cx="${f1(R)}" cy="${f1(H.yPhi)}" r="13" fill="${C.metal}"/>`;
    s += '</g>';
    s += `<g data-s="1-">${H.areaPsi()}${H.areaPhi()}<g>${H.psi()}${H.phi()}</g>`;
    s += eq(L + 10, 70, 58, 'Stellar mass', INTEG('Ψ'), C.mass) + eq(L + 10, 156, 58, 'Metallicity', INTEG('φ'), C.metal) + '</g>';
  }
  el.innerHTML = svg(w, h, s);
  return svgSteps(el);
};
function densityPanel(key, x, y, w, h, o) {
  o = o || {};
  const d = DATA.dens[key], fs = o.fs || 34;
  const X = v => x + (v - d.xr[0]) / (d.xr[1] - d.xr[0]) * w, Y = v => y + h - (v - d.yr[0]) / (d.yr[1] - d.yr[0]) * h;
  let s = `<image href="data:image/png;base64,${d.png}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" opacity="${o.op || 0.95}"/>`;
  s += ln(x, y + h, x + w, y + h, C.sec, 2.5) + ln(x, y, x, y + h, C.sec, 2.5);
  s += T(x + w / 2, y + h + fs * 1.4, o.xl || '', fs, o.xcol || C.body, { a: 'middle', w: 700 });
  s += T(x - fs * 0.8, y + h / 2, o.yl || '', fs, o.ycol || C.body, { a: 'middle', w: 700, extra: `transform="rotate(-90 ${f1(x - fs * 0.8)} ${f1(y + h / 2)})"` });
  if (o.ticks) {
    o.ticks.x.forEach(v => { s += ln(X(v), y + h, X(v), y + h + 10, C.sec, 2) + T(X(v), y + h + 36, v, 24, C.sec, { a: 'middle' }); });
    o.ticks.y.forEach(v => { s += ln(x - 10, Y(v), x, Y(v), C.sec, 2) + T(x - 16, Y(v) + 8, v, 24, C.sec, { a: 'end' }); });
  }
  if (o.med && d.med) s += `<path d="${smoothPath(d.med.filter(([a]) => a >= d.xr[0] && a <= d.xr[1]).map(([a, b]) => [X(a), Y(b)]))}" fill="none" stroke="${o.medCol || C.white}" stroke-width="5" stroke-linecap="round" ${o.medAttrs || ''}/>`;
  return { s, X, Y };
}
FIG['mzr-pair'] = (el, w, h) => {
  const lw = 640, L = 10, R = L + lw, Tp = 230, B = h - 110;
  const H = histories(L, Tp, R, B, 5, { labels: false, fs: 32 });
  let s = H.axis + H.areaPsi() + H.areaPhi() + H.psi() + H.phi();
  s += eq(L, 90, 50, 'Stellar mass', INTEG('Ψ'), C.mass) + eq(L, 172, 50, 'Metallicity', INTEG('φ'), C.metal);
  const pw = Math.min(820, h * 1.1), px = w - pw - 10, py = 20, ph = h - 140;
  const P = densityPanel('mzr', px, py, pw, ph, { xl: 'Stellar mass', yl: 'Metallicity', xcol: C.mass, ycol: C.metal, med: true, fs: 36 });
  s += `<g data-s="1-">${arrow(R + 70, h / 2 - 40, px - 90, h / 2 - 40, C.white, 4)}${P.s}</g>`;
  el.innerHTML = svg(w, h, s);
  return svgSteps(el);
};
FIG['predict-one'] = (el, w, h) => {
  const gs = Math.min(h - 60, 440), encW = 380, gap = 150, val = 300;
  const x0 = (w - (gs + gap + encW + gap + val)) / 2, cy = h / 2, encX = x0 + gs + gap, outX = encX + encW + gap;
  let s = imgFrame('wb19-galaxy', x0, cy - gs / 2, gs);
  s += arrow(x0 + gs + 30, cy, encX - 30, cy, C.white, 4);
  const bars = LAYERS(5), bw = 50, bg = (encW - bars.length * bw) / (bars.length - 1);
  bars.forEach((c, i) => { const bh = gs * 1.05 * (1 - i * 0.14); s += `<rect x="${f1(encX + i * (bw + bg))}" y="${f1(cy - bh / 2)}" width="${bw}" height="${f1(bh)}" rx="8" fill="${c}"/>`; });
  s += T(encX + encW / 2, cy + gs * 0.53 + 56, 'vision model', 40, C.body, { a: 'middle', w: 700 });
  s += arrow(encX + encW + 30, cy, outX - 30, cy, C.white, 4);
  s += T(outX, cy + 30, '9.18', 96, C.metal, { w: 800 });
  s += T(outX, cy + gs * 0.53 + 56, 'metallicity', 40, C.metal, { w: 700 });
  el.innerHTML = svg(w, h, s);
};
FIG['equation'] = (el, w, h) => {
  const is = Math.round(Math.min(240, h * 0.4));
  const img = name => `<img src="${IMAGES['sfnet-' + name]}" style="width:${is}px;height:${is}px;object-fit:cover;border:2px solid #fff;display:block">`;
  const cap = (t, col) => `<div style="width:0;justify-self:center;display:flex;justify-content:center"><span style="font-size:36px;font-weight:800;color:${col};white-space:nowrap">${t}</span></div>`;
  const row1 = [`<span style="color:${C.metal}">Metallicity</span> =`, '8.72', '+ 0.50 ·', img('Z61'), '− 0.59 ·', img('Z256')];
  const row2 = ['', cap('typical metallicity', C.sec), '', cap(FNAME.Z61, C.feat), '', cap(FNAME.Z256, C.feat)];
  el.innerHTML = `<div style="position:absolute;inset:0;display:grid;grid-template-columns:repeat(6,auto);column-gap:26px;row-gap:16px;align-content:center;justify-content:center;align-items:center;font-size:64px;font-weight:700;color:#fff;white-space:nowrap">` +
    row1.map(c => `<div style="justify-self:center">${c}</div>`).join('') + row2.map(c => c || '<div></div>').join('') + '</div>';
};
let CLOUD = null;
function cloud() {
  if (CLOUD) return CLOUD;
  const raw = Uint8Array.from(atob(DATA.cloud), c => c.charCodeAt(0)), u = new Uint16Array(raw.buffer), n = u.length / 4;
  const P = new Float32Array(n * 3), c = new Float32Array(n);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) P[3 * i + k] = u[4 * i + k] / 65535 * 2.2 - 1.1; c[i] = u[4 * i + 3] / 65535; }
  return (CLOUD = { n, P, c });
}
const IMG = {};
const thumbImg = k => { if (!IMG[k]) { const im = new Image(); im.src = thumbURL(k); IMG[k] = im; } return IMG[k]; };
function colorBins(NB) {
  const { n, c } = cloud();
  const stops = [[0, [143, 192, 226]], [0.5, [225, 225, 225]], [1, [255, 166, 193]]];
  const ramp = t => { for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) { const [a, A] = stops[i - 1], [b, B] = stops[i], q = (t - a) / (b - a); return A.map((v, k) => Math.round(v + (B[k] - v) * q)); } return stops[2][1]; };
  const col = Array.from({ length: NB }, (_, b) => `rgb(${ramp(b / (NB - 1)).join(',')})`);
  const r = rng(5), idx = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  const CH = 6, chunks = []; for (let k = 0; k < CH; k++) chunks.push(Array.from({ length: NB }, () => []));
  idx.forEach((i, k) => chunks[Math.floor(k / n * CH)][Math.min(NB - 1, Math.floor(c[i] * NB))].push(i));
  return { col, chunks };
}
FIG['manifold'] = (el, w, h) => {
  const { n, P } = cloud(), NB = 24, [NX, NY] = DATA.grid, D2R = Math.PI / 180;
  const { col, chunks } = colorBins(NB);
  Object.values(DATA.mosaic).flat().forEach(([, , k]) => thumbImg(k));
  const STATES = (el.dataset.states || 'd3').split(',').map(s => s.trim().split('+'));
  const dpr = 2, cv = document.createElement('canvas');
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.cssText = `display:block;width:${w}px;height:${h}px`;
  el.appendChild(cv); const g = cv.getContext('2d');
  const padT = 70, padB = 90, hh = (h - padT - padB) / 2.2, hw = Math.min(hh * NX / NY, w * 0.36), cx0 = w / 2 + 30, cy0 = padT + hh * 1.1;
  const CAM = {
    d3: { yaw: 38, pitch: 13, sx: hh * 0.78, sy: hh * 0.78, cx: cx0 - 20, cy: cy0 - 4, sway: 1 },
    mzr: { yaw: 0, pitch: 0, sx: hw, sy: hh, cx: cx0, cy: cy0, sway: 0 },
    sfms: { yaw: 0, pitch: 90, sx: hw, sy: hh, cx: cx0, cy: cy0, sway: 0 },
  };
  const OV = ['rel', 'cut', 'band', 'tiles'];
  const goal = st => { const [cam, ...o] = STATES[Math.max(0, Math.min(STATES.length - 1, st))]; const G = { camKey: cam }; OV.forEach(k => G[k] = o.includes(k) ? 1 : 0); return G; };
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, easeOut = t => 1 - Math.pow(1 - t, 3);
  let tgt = 0, cur = null, tween = null, raf = 0, last = 0;
  const t0 = performance.now();
  const snap = st => { const G = goal(st); cur = { cam: { ...CAM[G.camKey] }, camKey: G.camKey }; OV.forEach(k => cur[k] = G[k]); tween = null; };
  snap(0);
  function update(dt) {
    const G = goal(tgt); let busy = false;
    for (const k of OV) if (cur[k] > G[k]) { cur[k] = Math.max(G[k], cur[k] - dt / 0.6); busy = true; }
    if (busy) return;
    if (cur.camKey !== G.camKey) {
      if (!tween || tween.to !== G.camKey) tween = { from: { ...cur.cam }, to: G.camKey, t: 0 };
      tween.t = Math.min(1, tween.t + dt / 2.0);
      const e = ease(tween.t), A = tween.from, B = CAM[G.camKey];
      for (const key in B) cur.cam[key] = A[key] + (B[key] - A[key]) * e;
      if (tween.t >= 1) { cur.camKey = G.camKey; tween = null; }
      return;
    }
    for (const k of OV) if (cur[k] < G[k]) cur[k] = Math.min(G[k], cur[k] + dt / (k === 'tiles' ? 3.2 : 1.3));
  }
  const projector = (p, yawDeg) => {
    const cy = Math.cos(yawDeg * D2R), sy = Math.sin(yawDeg * D2R), cp = Math.cos(p.pitch * D2R), sp = Math.sin(p.pitch * D2R);
    return (m, z, s) => { const x1 = m * cy + s * sy, s1 = -m * sy + s * cy; return [p.cx + x1 * p.sx, p.cy - (z * cp + s1 * sp) * p.sy]; };
  };
  const font = (sz, wt, it) => `${it ? 'italic ' : ''}${wt || 700} ${sz}px ${FONT}`;
  const AX = [['Stellar mass', [1, 0, 0], C.mass], ['Metallicity', [0, 1, 0], C.metal], ['Star formation rate', [0, 0, 1], C.sfr]];
  function axes(pr) {
    const o = [-1.1, -1.1, -1.1], O = pr(...o);
    AX.forEach(([lab, d, colr]) => {
      const E = pr(...o.map((v, i) => v + d[i] * 2.22)), dx = E[0] - O[0], dy = E[1] - O[1], len = Math.hypot(dx, dy);
      const al = Math.min(1, Math.max(0, (len - 40) / 160)); if (al <= 0) return;
      const ux = dx / len, uy = dy / len;
      g.globalAlpha = al; g.strokeStyle = colr; g.fillStyle = colr; g.lineWidth = 3;
      g.beginPath(); g.moveTo(O[0], O[1]); g.lineTo(E[0] - ux * 10, E[1] - uy * 10); g.stroke();
      g.beginPath(); g.moveTo(E[0] + ux * 3, E[1] + uy * 3); g.lineTo(E[0] - ux * 17 - uy * 8, E[1] - uy * 17 + ux * 8); g.lineTo(E[0] - ux * 17 + uy * 8, E[1] - uy * 17 - ux * 8); g.closePath(); g.fill();
      g.font = font(36);
      if (Math.abs(ux) > 0.8) { g.textAlign = 'right'; g.fillText(lab, E[0], E[1] + 52); }
      else { g.textAlign = 'left'; const lx = E[0] + 22 + (Math.abs(uy) < 0.6 ? 6 : 0), ly = E[1] + (Math.abs(uy) < 0.6 ? 44 : 12); g.lineWidth = 8; g.strokeStyle = C.bg; g.strokeText(lab, lx, ly); g.fillText(lab, lx, ly); }
    });
    g.globalAlpha = 1;
  }
  function box(pr, a) {
    if (a <= 0.01) return;
    const v = [-1.1, 1.1], E = [];
    for (const x of v) for (const y of v) for (const z of v) { if (x < 0) E.push([[x, y, z], [1.1, y, z]]); if (y < 0) E.push([[x, y, z], [x, 1.1, z]]); if (z < 0) E.push([[x, y, z], [x, y, 1.1]]); }
    g.globalAlpha = 0.5 * a; g.strokeStyle = C.rule; g.lineWidth = 1.5; g.beginPath();
    E.forEach(([A, B]) => { const p = pr(...A), q = pr(...B); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); });
    g.stroke(); g.globalAlpha = 1;
  }
  const K = 10, TILE_COL = ['#FF6361', '#FFA600', '#8FC0E2', '#C0DDA0', '#D6A1EE', '#FFE599', '#6D9EEB', '#FFA6C1', '#90D3A5', '#E0D494'];
  let BLOBS = null;
  function tileBlobs() {
    if (BLOBS) return BLOBS;
    const r = rng(19); BLOBS = [];
    for (let k = 0, tries = 0; k < 10 && tries < 500; tries++) {
      const i = Math.floor(r() * n), cx = P[3 * i], cz = P[3 * i + 1];
      const a = 0.16 + r() * 0.16, b = a * (0.55 + r() * 0.4), rot = r() * Math.PI, p1 = r() * 6.3, p2 = r() * 6.3;
      const pts = Array.from({ length: 40 }, (_, t) => {
        const th = t / 40 * 2 * Math.PI, rr = 1 + 0.18 * Math.sin(2 * th + p1) + 0.1 * Math.sin(3 * th + p2);
        const x = a * rr * Math.cos(th), y = b * rr * Math.sin(th);
        return [cx + x * Math.cos(rot) - y * Math.sin(rot), cz + x * Math.sin(rot) + y * Math.cos(rot)];
      });
      if (pts.some(([x, z]) => Math.abs(x) > 1.0 || Math.abs(z) > 1.0)) continue;
      BLOBS.push({ col: TILE_COL[k % TILE_COL.length], pts }); k++;
    }
    return BLOBS;
  }
  function dots(pr, a, tv) {
    if (a <= 0.004) return;
    const sz = 4, hs = sz / 2;
    for (const ch of chunks) for (let b = 0; b < NB; b++) {
      const L = ch[b]; if (!L.length) continue;
      g.globalAlpha = tv > 0 ? a * 0.7 : a; g.fillStyle = tv > 0 ? '#8A8A8A' : col[b]; g.beginPath();
      for (const i of L) { const q = pr(P[3 * i], P[3 * i + 1], P[3 * i + 2]); g.rect(q[0] - hs, q[1] - hs, sz, sz); }
      g.fill();
    }
    if (tv > 0) {
      const hulls = tileBlobs();
      g.lineWidth = 4; g.lineJoin = 'round';
      hulls.forEach((H, r) => {
        const e = Math.max(0, Math.min(1, tv * (hulls.length + 2) - r)); if (e <= 0) return;
        const Q = H.pts.map(([m, z]) => pr(m, z, 0));
        g.globalAlpha = e; g.strokeStyle = H.col; g.beginPath();
        const n2 = Q.length, at = k => Q[((k % n2) + n2) % n2];
        g.moveTo(Q[0][0], Q[0][1]);
        for (let k = 0; k < n2; k++) {
          const p0 = at(k - 1), p1 = at(k), p2 = at(k + 1), p3 = at(k + 2);
          g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
        }
        g.closePath();
        g.stroke();
      });
    }
    g.globalAlpha = 1;
  }
  function mosaic(key, v, pr, from) {
    if (v <= 0.002) return;
    const cs = 2 * cur.cam.sx / NX;
    for (const [i, j, k] of DATA.mosaic[key]) {
      const ux = -1 + (i + 0.5) * 2 / NX, uy = -1 + (j + 0.5) * 2 / NY;
      const q = key === 'mzr' ? pr(ux, uy, 0) : pr(ux, 0, uy);
      let e;
      if (from === 'median') { const M = DATA.med[key], mv = M.reduce((b, p) => Math.abs(p[0] - ux) < Math.abs(b[0] - ux) ? p : b, M[0])[1]; e = v * 1.7 - Math.abs(uy - mv) * 0.9; }
      else e = v * 1.6 - (i / NX) * 0.45 - (j / NY) * 0.15;
      e = Math.max(0, Math.min(1, e)); if (e <= 0) continue;
      const im = thumbImg(k); if (!im.complete || !im.naturalWidth) continue;
      const sz = cs * 0.95 * easeOut(e);
      g.globalAlpha = Math.min(1, e * 2); g.drawImage(im, q[0] - sz / 2, q[1] - sz / 2, sz, sz);
    }
    g.globalAlpha = 1;
  }
  function relation(key, v, pr) {
    if (v <= 0.002) return;
    const M = DATA.med[key], k = Math.max(2, Math.ceil(M.length * Math.min(1, v * 1.2)));
    const pts = M.slice(0, k).map(([x, y]) => key === 'mzr' ? pr(x, y, 0) : pr(x, 0, y));
    g.lineJoin = 'round'; g.lineCap = 'round';
    const line = () => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); };
    g.strokeStyle = C.bg; g.lineWidth = 13; g.globalAlpha = 0.9; line();
    g.strokeStyle = C.white; g.lineWidth = 6; g.globalAlpha = 1; line();
  }
  function band(key, v, pr) {
    if (v <= 0.002) return;
    const M = DATA.med[key], wd = 0.16;
    const up = M.map(([x, y]) => pr(x, y + wd, 0)), dn = M.map(([x, y]) => pr(x, y - wd, 0)).reverse();
    g.globalAlpha = 0.35 * v; g.fillStyle = '#9A9A9A'; g.beginPath(); [...up, ...dn].forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill();
    g.globalAlpha = v; g.strokeStyle = C.white; g.lineWidth = 3;
    [up, dn].forEach(L => { g.beginPath(); L.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); });
        g.globalAlpha = 1;
  }
  function key(al) {
    if (al < 0.01 || el.dataset.key !== 'on') return;
    g.globalAlpha = al;
    const x = w - 300, y = h - 240, bw = 220;
    g.font = font(28); g.textAlign = 'left'; g.fillStyle = C.body; g.fillText('galaxy color', x, y);
    for (let b = 0; b < NB; b++) { g.fillStyle = col[b]; g.fillRect(x + b * bw / NB, y + 16, bw / NB + 0.6, 14); }
    g.font = font(26, 400); g.fillStyle = col[1]; g.fillText('blue', x, y + 66);
    g.textAlign = 'right'; g.fillStyle = col[NB - 1]; g.fillText('red', x + bw, y + 66);
    g.globalAlpha = 1;
  }
  function draw(now) {
    const p = cur.cam, pr = projector(p, p.yaw + p.sway * 16 * Math.sin((now - t0) / 1000 * 0.5));
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = C.bg; g.fillRect(0, 0, w, h);
    const cutM = cur.camKey === 'mzr' || (tween && tween.to === 'mzr') ? cur.cut : 0, cutS = cur.camKey === 'sfms' ? cur.cut : 0;
    const cut = Math.max(cutM, cutS) * (cur.band > 0 || STATES.some(s => s.includes('band')) ? 0.9 : 1);
    box(pr, cur.cam.sway); axes(pr);
    dots(pr, 0.6 * (1 - cut), cur.tiles);
    band('mzr', cur.band * Math.max(0, 1 - cutM * 2.5), pr);
    const fromMed = STATES.some(s => s.includes('band'));
    mosaic('mzr', cutM, pr, fromMed ? 'median' : null); mosaic('sfms', cutS, pr);
    relation('mzr', cur.camKey === 'mzr' ? cur.rel : 0, pr); relation('sfms', cur.camKey === 'sfms' ? cur.rel : 0, pr);
    key((1 - cut) * (1 - cur.tiles));
  }
  const loop = now => { const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; update(dt); draw(now); raf = requestAnimationFrame(loop); };
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  draw(performance.now());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!raf) draw(performance.now()); });
  return {
    start() { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    step(st) { tgt = Math.max(0, Math.min(STATES.length - 1, st)); if (!raf || still()) { snap(tgt); draw(performance.now()); } },
    snap(st) { tgt = st; snap(st); draw(performance.now()); },
    n: STATES.length - 1,
  };
};
FIG['encoder'] = (el, w, h) => {
  const ex = [['wb19-low', '8.13'], ['wb19-mid', '8.76'], ['wb19-galaxy', '9.18']];
  const n = ex.length, s0 = Math.min(230, (h - 60) / n - 30), gap = (h - n * s0) / (n + 1);
  const ex0 = 120, encX = 560, encW = 420, outX = encX + encW + 200;
  let s = '';
  ex.forEach(([name, z], i) => {
    const y = gap + i * (s0 + gap);
    s += imgFrame(name, ex0, y, s0);
    const yIn = h / 2 + (y + s0 / 2 - h / 2) * 0.35;
    s += elbow(ex0 + s0 + 24, y + s0 / 2, encX - 20, yIn, C.white, 3);
    s += elbow(encX + encW + 24, yIn, outX - 24, y + s0 / 2, C.white, 3);
    s += T(outX, y + s0 / 2 + 22, z, 64, C.metal, { w: 700 });
  });
  const bars = LAYERS(5), bw = 54, bg = (encW - bars.length * bw) / (bars.length - 1);
  bars.forEach((c, i) => { const bh = (h * 0.72) * (1 - i * 0.14), x = encX + i * (bw + bg); s += `<rect x="${x}" y="${f1(h / 2 - bh / 2)}" width="${bw}" height="${f1(bh)}" rx="8" fill="${c}"/>`; });
  s += T(encX + encW / 2, h - 18, 'vision model', 40, C.body, { a: 'middle', w: 700 });
  s += T(outX + 60, h - 18, 'metallicity', 40, C.metal, { a: 'middle', w: 700 });
  el.innerHTML = svg(w, h, s);
};
FIG['sfnet'] = (el, w, h) => {
  let s = '';
  const cy = 150, gx = 40, gs = 180;
  let top = frame(String(DATA.examples[1].k), gx, cy - gs / 2, gs);
  top += arrow(gx + gs + 20, cy, gx + gs + 90, cy, C.white, 3);
  const bars = LAYERS(4), bx = gx + gs + 110;
  bars.forEach((c, i) => { const bh = 210 * (1 - i * 0.16); top += `<rect x="${bx + i * 60}" y="${f1(cy - bh / 2)}" width="42" height="${f1(bh)}" rx="7" fill="${c}"/>`; });
  top += T(bx + 105, cy + 145, 'vision model', 32, C.body, { a: 'middle', w: 700 });
  top += arrow(bx + 260, cy, bx + 330, cy, C.white, 3);
  const vx = bx + 350, vw = 520, base = cy + 95, maxH = 190, NB = 160, r = rng(21), keep = { 22: 0.95, 61: 0.8, 104: 0.62, 139: 0.5 };
  let fb = '';
  for (let i = 0; i < NB; i++) {
    const x = vx + i * vw / NB;
    if (keep[i]) continue;
    const v = Math.min(0.3, -Math.log(1 - r()) * 0.07); fb += `<rect x="${f1(x)}" y="${f1(base - v * maxH)}" width="${f1(vw / NB - 0.8)}" height="${f1(v * maxH)}" fill="${C.dim}"/>`;
  }
  Object.entries(keep).forEach(([i, v]) => { fb += `<rect x="${f1(vx + i * vw / NB - 3)}" y="${f1(base - v * maxH)}" width="7" height="${f1(v * maxH)}" fill="${C.feat}"/>`; });
  top += fb + ln(vx, base, vx + vw, base, C.sec, 1.5);
  top += T(vx + vw / 2, cy + 145, 'sparse features', 32, C.feat, { a: 'middle', w: 700 });
  const ox = vx + vw + 10, oy = cy;
  top += arrow(ox + 10, oy, ox + 80, oy, C.white, 3);
  top += `<g data-s="0-1">${T(ox + 94, oy + 12, 'metallicity', 34, C.metal, { w: 700 })}</g>`;
  const sx = ox + 94, sw = 230, sb = oy + 50, sp = [[0, 0.12], [0.2, 0.15], [0.32, 0.17], [0.335, 0.62], [0.345, 0.17], [0.43, 0.18], [0.44, 0.38], [0.45, 0.18], [0.46, 0.86], [0.47, 0.19], [0.74, 0.22], [0.755, 0.5], [0.765, 0.22], [0.775, 1.0], [0.785, 0.22], [0.795, 0.42], [0.805, 0.22], [1, 0.25]];
  top += `<g data-s="2-"><path d="${sp.map(([u, v], k) => (k ? 'L' : 'M') + f1(sx + u * sw) + ' ' + f1(sb - v * 100)).join('')}" fill="none" stroke="${C.body}" stroke-width="3" stroke-linejoin="round"/></g>`;
  const need = sx + sw + 20, ks = Math.min(1, w / need);
  s += `<g transform="translate(${f1((w - need * ks) / 2)} 0) scale(${f1(ks * 1000) / 1000})">${top}</g>`;
  const y0 = 410, labY = h - 12;
  const zs = Math.min(320, labY - y0 - 60), zg = 180, zx = (w - 2 * zs - zg) / 2;
  let zf = '';
  ['Z61', 'Z256'].forEach((f, i) => { const x = zx + i * (zs + zg); zf += imgFrame('sfnet-' + f, x, y0, zs) + T(x + zs / 2, y0 + zs + 54, FNAME[f], 40, C.feat, { a: 'middle', w: 800 }); });
  s += `<g data-s="1">${zf}</g>`;
  const F = ['SL17', 'SL138', 'SL157', 'SL322'], ts = Math.min((w - 3 * 70 - 4 * 20) / 12, (labY - y0 - 80) / 3), cw = 3 * ts + 20, cgap = (w - 4 * cw) / 3;
  F.forEach((f, i) => {
    const x = i * (cw + cgap); let g = '';
    DATA.sfnet[f].top.slice(0, 9).forEach(([kk], j) => { g += frame(String(kk), x + (j % 3) * (ts + 10), y0 + Math.floor(j / 3) * (ts + 10), ts); });
    g += T(x + cw / 2, y0 + 3 * ts + 20 + 52, FNAME[f], 40, C.feat, { a: 'middle', w: 800 });
    s += `<g data-s="${i + 2}-">${g}</g>`;
  });
  el.innerHTML = svg(w, h, s);
  return svgSteps(el);
};
FIG['bimodal'] = (el, w, h) => {
  const S = DATA.ssfr_pts, pw = Math.min(1100, w * 0.62), px = (w - pw) / 2 + 40, ph = h - 180, py = 70;
  const X = v => px + (v - S.xr[0]) / (S.xr[1] - S.xr[0]) * pw, Y = v => py + ph - (v - S.yr[0]) / (S.yr[1] - S.yr[0]) * ph;
  const raw = Uint8Array.from(atob(S.pts), c => c.charCodeAt(0)), u = new Uint16Array(raw.buffer);
  const stops = [[0, [134, 160, 186]], [0.5, [170, 170, 170]], [1, [196, 150, 166]]];
  const ramp = t => { for (let i = 1; i < 3; i++) if (t <= stops[i][0]) { const [a, A] = stops[i - 1], [b, B] = stops[i], q = (t - a) / (b - a); return A.map((v, k) => Math.round(v + (B[k] - v) * q)); } return stops[2][1]; };
  let pts = '';
  for (let i = 0; i < S.n; i++) {
    const m = S.xr[0] + u[3 * i] / 65535 * (S.xr[1] - S.xr[0]), y = S.yr[0] + u[3 * i + 1] / 65535 * (S.yr[1] - S.yr[0]), c = u[3 * i + 2] / 65535;
    pts += `<circle cx="${f1(X(m))}" cy="${f1(Y(y))}" r="2.6" fill="rgb(${ramp(c).join(',')})"/>`;
  }
  let s = `<g opacity=".55">${pts}</g>`;
  s += ln(px, py + ph, px + pw, py + ph, C.sec, 2.5) + ln(px, py, px, py + ph, C.sec, 2.5);
  s += T(px + pw / 2, py + ph + 50, 'Stellar mass', 36, C.body, { a: 'middle', w: 700 });
  s += T(px - 29, py + ph / 2, 'Specific star formation rate', 36, C.body, { a: 'middle', w: 700, extra: `transform="rotate(-90 ${f1(px - 29)} ${f1(py + ph / 2)})"` });
  s += T(X(9.3), Y(-8.6) - 16, 'star-forming', 44, C.sky, { a: 'middle', w: 800 });
  s += T(X(9.5), Y(-12.2), 'ellipticals', 44, C.pink, { a: 'middle', w: 800 });
  el.innerHTML = svg(w, h, s);
};
FIG['embed'] = (el, w, h) => {
  const W = [['You', [-0.55, 0.45]], ['can', [0.35, 0.62]], ['see', [-0.15, -0.35]], ['everything', [0.3, -0.15]]], CANT = [0.42, 0.52];
  const bs = Math.min(h - 120, 760), bx = w - bs - 20, by = 40, X = u => bx + (u + 1) / 2 * bs, Y = v => by + (1 - v) / 2 * bs;
  const mean = pts => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
  const m0 = mean(W.map(p => p[1])), m1 = mean(W.map((p, i) => i === 1 ? CANT : p[1]));
  const sx = 0, sy = 150, fs = 72;
  let s = '<style>.wd{opacity:0}.on>text>.wd{animation:wdIn .5s ease both}@keyframes wdIn{from{opacity:0}to{opacity:1}}</style>';
  const sentence = (cant, st) => `<g data-s="${st}"><text x="${sx}" y="${sy}" font-size="${fs}" font-weight="700" fill="${C.white}">` +
    ['You', cant ? "can't" : 'can', 'see', 'everything'].map((wd, i) => `<tspan class="wd" style="animation-delay:${cant ? 0 : i * 0.45}s"${cant && i === 1 ? ` fill="${C.pink}" font-style="italic" font-weight="800"` : ''}>${wd}${i < 3 ? ' ' : ''}</tspan>`).join('') + '</text></g>';
  s += sentence(false, '1-2') + sentence(true, '3-');
  let pl = `<rect x="${bx}" y="${by}" width="${bs}" height="${bs}" fill="#262626" stroke="${C.rule}" stroke-width="2"/>`;
  W.forEach(([wd, p], i) => {
    if (i === 1) {
      pl += `<g data-s="2">${`<circle cx="${f1(X(p[0]))}" cy="${f1(Y(p[1]))}" r="12" fill="${C.steel}"/>` + T(X(p[0]) + 22, Y(p[1]) + 12, wd, 40, C.steel, { w: 700 })}</g>`;
      pl += `<g data-s="3-">${`<circle cx="${f1(X(CANT[0]))}" cy="${f1(Y(CANT[1]))}" r="12" fill="${C.pink}"/>` + T(X(CANT[0]) + 22, Y(CANT[1]) + 12, "can't", 40, C.pink, { w: 800, it: 1 })}</g>`;
    } else pl += `<circle cx="${f1(X(p[0]))}" cy="${f1(Y(p[1]))}" r="12" fill="${C.steel}"/>` + T(X(p[0]) + 22, Y(p[1]) + 12, wd, 40, C.steel, { w: 700 });
  });
  const star = (p, col) => `<text x="${f1(X(p[0]))}" y="${f1(Y(p[1]) + 22)}" font-size="70" fill="${col}" text-anchor="middle">★</text>`;
  pl += `<g data-s="2-">${star(m0, C.white)}${T(X(m0[0]) - 40, Y(m0[1]) + 8, 'sentence', 36, C.white, { a: 'end', w: 700 })}</g>`;
  pl += `<g data-s="3-">${star(m1, C.pink)}</g>`;
  s += `<g data-s="2-">${pl}</g>`;
  el.innerHTML = svg(w, h, s);
  return svgSteps(el);
};
FIG['mass-size'] = (el, w, h) => {
  const pw = Math.min(1060, w * 0.6), px = 120, ph = h - 120, d = DATA.dens.size, HL = '#FFB877';
  const P = densityPanel('size', px, 10, pw, ph, { xl: 'Stellar mass', yl: 'Galaxy size', fs: 36 });
  let s = P.s;
  const line = (fit, xr, col) => `<path d="M${f1(P.X(xr[0]))} ${f1(P.Y(fit[0] * xr[0] + fit[1]))}L${f1(P.X(xr[1]))} ${f1(P.Y(fit[0] * xr[1] + fit[1]))}" stroke="${col}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  s += line(d.ell.fit, d.ell.xr, C.pink) + line(d.disk.fit, d.disk.xr, HL);
  s += T(P.X(d.ell.xr[1]) - 6, P.Y(d.ell.fit[0] * d.ell.xr[1] + d.ell.fit[1]) - 22, 'ellipticals', 34, C.pink, { a: 'end', w: 800 });
  const rx = px + pw + 110;
  const FX = [['dark matter dominated'], ['tidal stripping / environment'], ['supernova feedback in', 'shallow potential wells']];
  FX.forEach(([t, t2], i) => { const y = 200 + i * 110; s += `<g data-s="${1 + i}-">${T(rx, y, '-', 36, HL, { w: 700 })}${T(rx + 30, y, t, 36, HL, { w: 700 })}${t2 ? T(rx + 30, y + 44, t2, 36, HL, { w: 700 }) : ''}</g>`; });
  el.innerHTML = svg(w, h, s);
  return svgSteps(el);
};
const HBB = 'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGGCTGCTGGTGGTCTACCCTTGGACCCAGAGGTTCTTTGAGTCCTTTGGGGATCTGTCCACTCCTGATGCTGTTATGGGCAACCCTAAGGTGAAGGCTCATGGCAAGAAAGTGCTCGGTGCCTTTAGTGATGGCCTGGCTCACCTGGACAACCTCAAGGGCACCTTTGCCACACTGAGTGAGCTGCACTGTGACAAGCTGCACGTGGATCCTGAGAACTTCAGGCTCCTGGGCAACGTGCTGGTCTGTGTGCTGGCCCATCACTTTGGCAAAGAATTCACCCCACCAGTGCAGGCTGCCTATCAGAAAGTGGTGGCTGGTGTGGCTAATGCCCTGGCCCACAAGTATCACTAA';
FIG['dna'] = (el, w, h) => {
  const N = HBB.length, cols = 37, rows = Math.ceil(N / cols), MUT = 19;
  const cw = Math.min(46, w / cols), rh = Math.min(cw * 1.4, (h - 120) / rows), fs = Math.round(cw * 0.72), x0 = (w - cols * cw) / 2, y0 = (h - 100 - rows * rh) / 2 + rh * 0.8;
  const RED = '#FF4040';
  let s = '';
  for (let i = 0; i < N; i++) {
    const x = x0 + (i % cols) * cw + cw / 2, y = y0 + Math.floor(i / cols) * rh;
    s += T(x, y, HBB[i], fs, i === MUT ? C.white : C.sec, { a: 'middle', w: i === MUT ? 800 : 600 });
  }
  const mx = x0 + (MUT % cols) * cw + cw / 2, my = y0 + Math.floor(MUT / cols) * rh;
  s += `<g data-s="1-">${ln(mx - cw * 0.42, my + fs * 0.12, mx + cw * 0.42, my - fs * 0.78, RED, 5, 'stroke-linecap="round"')}${T(mx, my - rh * 0.62, 'T', fs * 1.1, RED, { a: 'middle', w: 800 })}`;
  s += T(w / 2, h - 24, `<tspan fill="${RED}" font-weight="800">Sickle cell mutation:</tspan> codon 6 GAG → GTG (Glu6Val)`, 44, C.white, { a: 'middle', w: 700 }) + '</g>';
  el.innerHTML = svg(w, h, s);
  return svgSteps(el);
};
FIG['agn'] = (el, w, h) => {
  const gw = Math.min(w * 0.6, (h - 40) * 1.5), gh = gw / 1.5, gx = 0, gy = (h - gh) / 2, px = gx + gw / 2, py = gy + gh / 2, pz = 16;
  let s = `<image href="${IMAGES['hst-ugc2885']}" x="${gx}" y="${f1(gy)}" width="${f1(gw)}" height="${f1(gh)}" preserveAspectRatio="xMidYMid slice"/><rect x="${gx}" y="${f1(gy)}" width="${f1(gw)}" height="${f1(gh)}" fill="none" stroke="#fff" stroke-width="2"/>`;
  s += `<g data-s="1-"><rect x="${f1(px - pz / 2)}" y="${f1(py - pz / 2)}" width="${pz}" height="${pz}" fill="none" stroke="#fff" stroke-width="3"/>`;
  const zx = gx + gw + 140, zs = Math.min(h - 80, w - zx), zy = (h - zs) / 2;
  s += ln(px + pz / 2, py - pz / 2, zx, zy, '#fff', 2) + ln(px + pz / 2, py + pz / 2, zx, zy + zs, '#fff', 2);
  s += imgFrame('bh-jets', zx, zy, zs) + '</g>';
  el.innerHTML = svg(w, h, s);
  return svgSteps(el);
};
FIG['imagenet'] = (el, w, h) => {
  const P = [['imagenet-dog', 'dog?'], ['imagenet-tree', 'lakeside?'], ['imagenet-car', 'car?'], ['imagenet-tench', 'tench?']];
  const n = 4, gap = 50, s0 = Math.min((w - gap * (n - 1)) / n, h - 120), x0 = (w - n * s0 - gap * (n - 1)) / 2;
  let s = '';
  const y0 = (h - s0 - 100) / 2;
  P.forEach(([img, t], i) => { const x = x0 + i * (s0 + gap); s += `<g data-s="${i}-">${imgFrame(img, x, y0, s0)}${T(x + s0 / 2, y0 + s0 + 80, t, 60, C.white, { a: 'middle', w: 800 })}</g>`; });
  el.innerHTML = svg(w, h, s);
  return svgSteps(el);
};
function applyImages(root) {
  root.querySelectorAll('img[data-img]').forEach(im => { if (IMAGES[im.dataset.img]) im.src = IMAGES[im.dataset.img]; });
}
function renderFigures(root) {
  root.querySelectorAll('[data-fig]').forEach(el => {
    const fn = FIG[el.dataset.fig]; if (!fn) return;
    el.innerHTML = '';
    const w = Math.round(el.clientWidth), h = Math.round(el.clientHeight);
    if (!w || !h) return;
    const anim = fn(el, w, h);
    if (anim) { anim._off = +(el.dataset.offset || 0); const sl = el.closest('.slide'); (sl._anims = sl._anims || []).push(anim); }
  });
}
const ACT = { I: 'The Galaxy Manifold', II: 'Interpretability?', III: 'Why are galaxies so simple?', C: 'Takeaways' };
function buildChrome(slides) {
  slides.forEach(sl => {
    const cite = sl.querySelector(':scope > footer.cite'), credit = sl.querySelector(':scope > footer.credit');
    if (!cite && !credit) return;
    const bot = document.createElement('div'); bot.className = 'chrome-bot';
    bot.innerHTML = `<div class="credit">${credit ? credit.innerHTML : ''}</div><div class="cite">${cite ? cite.innerHTML : ''}</div>`;
    if (cite) cite.remove(); if (credit) credit.remove();
    sl.appendChild(bot);
  });
}
const stepsOf = sl => Math.max(+(sl.dataset.steps || 0), ...[...sl.querySelectorAll('[data-step]')].map(e => +e.dataset.step || 0), ...[...sl.querySelectorAll('[data-on]')].map(e => +e.dataset.on.split('-')[0] || 0), ...(sl._anims || []).map(a => (a.n || 0) + (a._off || 0)));
function applySlide(sl, step) {
  sl.classList.toggle('at-6', step >= 6 && !!sl.querySelector('.dim-at-6'));
  sl.querySelectorAll('[data-step]').forEach(e => e.classList.toggle('shown', +e.dataset.step <= step));
  sl.querySelectorAll('[data-until]').forEach(e => e.classList.toggle('gone', step >= +e.dataset.until));
  sl.querySelectorAll('[data-on]').forEach(e => { const r = e.dataset.on.split('-'), a = parseInt(r[0], 10), b = r.length === 1 ? a : (r[1] === '' ? 1e9 : parseInt(r[1], 10)); e.classList.toggle('on', step >= a && step <= b); });
  (sl._anims || []).forEach(a => { const s = step - (a._off || 0); if (a.step) a.step(s); });
}
function applyFinalAll(slides) { slides.forEach(sl => { applySlide(sl, stepsOf(sl)); (sl._anims || []).forEach(a => a.snap && a.snap(stepsOf(sl) - (a._off || 0))); }); }
function applyState(slides, i, step) {
  slides.forEach((sl, k) => { const on = k === i; sl.classList.toggle('active', on); if (on) applySlide(sl, step); });
}
function nextState(slides, i, step) { if (step < stepsOf(slides[i])) return [i, step + 1]; if (i < slides.length - 1) return [i + 1, 0]; return [i, step]; }
function prevState(slides, i, step) { if (step > 0) return [i, step - 1]; if (i > 0) return [i - 1, stepsOf(slides[i - 1])]; return [i, step]; }
const isPresenter = /[?&]presenter/.test(location.search);
const stage = document.querySelector('.stage');
const slides = [...stage.querySelectorAll(':scope > .slide')];
TOTAL_MAIN = slides.length;
buildChrome(slides);
applyImages(stage);
if (isPresenter) { bootPresenter(); return; }
let cur = 0, step = 0, pres = null;
renderFigures(stage);
const prog = document.createElement('div'); prog.className = 'progress'; prog.innerHTML = '<i></i>'; stage.appendChild(prog);
function fit() { const s = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.setProperty('--s', s); if (document.body.classList.contains('overview')) layoutOverview(); }
addEventListener('resize', fit); fit();
function go(i, st, fromRemote) {
  i = Math.max(0, Math.min(slides.length - 1, i)); st = Math.max(0, Math.min(stepsOf(slides[i]), st || 0));
  const changed = i !== cur; cur = i; step = st;
  applyState(slides, cur, step);
  if (changed || !slides[cur]._running) {
    slides.forEach(sl => { (sl._anims || []).forEach(a => a.stop()); sl._running = false; });
    (slides[cur]._anims || []).forEach(a => a.start()); slides[cur]._running = true;
  }
  const total = MAIN_COUNT();
  prog.firstChild.style.width = Math.min(100, cur / (total - 1) * 100) + '%';
  history.replaceState(null, '', '#' + (cur + 1));
  if (pres && !pres.closed) pres.postMessage({ deck: 1, type: 'state', i: cur, step }, '*');
}
function next() { const [i, s] = nextState(slides, cur, step); go(i, s); }
function prev() { const [i, s] = prevState(slides, cur, step); go(i, s); }
addEventListener('message', e => {
  const d = e.data; if (!d || !d.deck) return;
  if (d.type === 'hello') { pres = e.source; go(cur, step); }
  if (d.type === 'goto') { pres = e.source; go(d.i, d.step); }
});
let OV_COLS = 6;
function layoutOverview() {
  const gap = 28, cols = OV_COLS = Math.max(3, Math.min(7, Math.floor(innerWidth / 300))), k = (innerWidth - gap * (cols + 1)) / cols / 1920;
  slides.forEach((sl, i) => {
    const x = gap + (i % cols) * (1920 * k + gap), y = gap + Math.floor(i / cols) * (1080 * k + gap);
    sl.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
  });
}
function toggleOverview(force) {
  const on = force != null ? force : !document.body.classList.contains('overview');
  document.body.classList.toggle('overview', on);
  if (on) { applyFinalAll(slides); layoutOverview(); const a = slides[cur]; setTimeout(() => stage.scrollTo({ top: Math.max(0, a.getBoundingClientRect().top + stage.scrollTop - 120) }), 0); }
  else slides.forEach(sl => sl.style.transform = '');
}
slides.forEach((sl, i) => sl.addEventListener('click', () => { if (document.body.classList.contains('overview')) { toggleOverview(false); go(i, 0); } }));
const black = document.createElement('div'); black.className = 'blackout'; document.body.appendChild(black);
const help = document.createElement('div'); help.className = 'help';
help.innerHTML = `<div class="box"><h4>Keyboard</h4><table>
<tr><td><kbd>→</kbd><kbd>Space</kbd><kbd>PgDn</kbd></td><td>next build or slide</td></tr>
<tr><td><kbd>←</kbd><kbd>PgUp</kbd></td><td>back</td></tr>
<tr><td><kbd>Home</kbd><kbd>End</kbd></td><td>first / last slide</td></tr>
<tr><td><kbd>12</kbd><kbd>Enter</kbd></td><td>jump to slide 12</td></tr>
<tr><td><kbd>O</kbd> or <kbd>Esc</kbd></td><td>overview grid</td></tr>
<tr><td><kbd>P</kbd></td><td>presenter view (notes, timer, next slide)</td></tr>
<tr><td><kbd>F</kbd></td><td>full screen</td></tr>
<tr><td><kbd>B</kbd> or <kbd>.</kbd></td><td>blank the screen</td></tr>
<tr><td>Print to PDF</td><td>one slide per page, each at its final build</td></tr>
</table></div>`;
document.body.appendChild(help);
help.addEventListener('click', () => help.classList.remove('on'));
let typed = '';
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  if (help.classList.contains('on') && k !== '?') { help.classList.remove('on'); if (k === 'Escape') return; }
  if (black.classList.contains('on') && !['b', 'B', '.'].includes(k)) { black.classList.remove('on'); }
  if (/^[0-9]$/.test(k)) { typed += k; return; }
  if (k === 'Enter' && typed) { go(+typed - 1, 0); typed = ''; return; }
  typed = '';
  if (document.body.classList.contains('overview') && !['o', 'O', 'Escape'].includes(k)) {
    if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(k)) { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: OV_COLS, ArrowUp: -OV_COLS }[k]; cur = Math.max(0, Math.min(slides.length - 1, cur + d)); slides.forEach((sl, j) => sl.classList.toggle('active', j === cur)); e.preventDefault(); }
    if (k === 'Enter' || k === ' ') { toggleOverview(false); go(cur, 0); }
    return;
  }
  switch (k) {
    case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': case 'Enter': case 'n': case 'N': e.preventDefault(); if (e.shiftKey && k === ' ') prev(); else next(); break;
    case 'ArrowLeft': case 'ArrowUp': case 'PageUp': case 'Backspace': e.preventDefault(); prev(); break;
    case 'Home': go(0, 0); break;
    case 'End': go(MAIN_COUNT() - 1, 0); break;
    case 'o': case 'O': case 'Escape': toggleOverview(); break;
    case 'f': case 'F': if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); break;
    case 'b': case 'B': case '.': black.classList.toggle('on'); break;
    case '?': case 'h': case 'H': help.classList.toggle('on'); break;
    case 'p': case 'P': {
      const url = location.href.split('#')[0].split('?')[0] + '?presenter#' + (cur + 1);
      pres = window.open(url, 'deck-presenter', 'width=1440,height=900');
      break;
    }
  }
});
let tx = null;
addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) (dx < 0 ? next : prev)(); tx = null; });
addEventListener('beforeprint', () => { document.body.classList.add('printing'); applyFinalAll(slides); });
addEventListener('afterprint', () => { document.body.classList.remove('printing'); slides.forEach(sl => (sl._anims || []).forEach(a => a.stop())); slides[cur]._running = false; go(cur, step); });
window.deck = { go: (i, s) => go(i, s), count: slides.length, steps: i => stepsOf(slides[i]) };
const h0 = parseInt((location.hash || '').replace('#', ''), 10);
go(isNaN(h0) ? 0 : h0 - 1, 0);
function bootPresenter() {
  document.body.classList.add('presenter');
  document.title = 'Presenter · ' + document.title;
  const pv = document.createElement('div'); pv.className = 'pv';
  pv.innerHTML = `<div class="pv-cur"><div class="frame"></div></div>
    <div class="pv-right"><div><div class="label">Next</div><div class="pv-next"><div class="frame"></div></div></div>
    <div class="label">Notes</div><div class="pv-notes"></div></div>
    <div class="pv-bar"><span class="where"></span><span class="timer">00:00</span><button class="tgl">Start</button><button class="rst">Reset</button><span class="plan"></span><span class="spacer"></span><span class="clock"></span></div>`;
  document.body.appendChild(pv);
  const frames = [...pv.querySelectorAll('.frame')];
  frames.forEach(f => { slides.forEach(sl => f.appendChild(sl.cloneNode(true))); });
  stage.remove();
  frames.forEach(f => renderFigures(f));
  const S = frames.map(f => [...f.querySelectorAll(':scope > .slide')]);
  const fitF = () => frames.forEach(f => { const box = f.parentElement.getBoundingClientRect(); const k = Math.min(box.width / 1920, box.height / 1080); f.style.transform = `translate(${(box.width - 1920 * k) / 2}px, ${(box.height - 1080 * k) / 2}px) scale(${k})`; });
  addEventListener('resize', fitF); setTimeout(fitF, 0);
  const notes = pv.querySelector('.pv-notes'), where = pv.querySelector('.where'), plan = pv.querySelector('.plan');
  const PLAN = { 0: ['Opening', '0:00 to 1:00'], I: ['The Galaxy Manifold', '0:00 to 9:00'], II: ['Interpretability?', '9:00 to 16:00'], III: ['Why are galaxies so simple?', '16:00 to 24:00'], C: ['Takeaways', '24:00 to 25:00'] };
  let i = 0, st = 0, t0 = null, acc = 0, running = false;
  const show = (ni, ns) => {
    i = ni; st = ns;
    applyState(S[0], i, st);
    const [a, b] = nextState(S[1], i, st);
    if (a === i && b === st) S[1].forEach(sl => sl.classList.remove('active')); else applyState(S[1], a, b);
    const sl = S[0][i], n = sl.querySelector('.notes');
    notes.innerHTML = n ? n.innerHTML : '<p style="opacity:.5">No notes.</p>';
    const tot = stepsOf(sl), main = MAIN_COUNT();
    where.textContent = (sl.classList.contains('s-backup') ? 'Backup' : `Slide ${i + 1} / ${main}`) + (tot ? ` · build ${st}/${tot}` : '');
    const p = PLAN[sl.dataset.act] || ['', '']; plan.innerHTML = `${p[0]} · planned <b>${p[1]}</b>`;
    if (!running && t0 === null && i > 0) start();
  };
  const send = () => { if (window.opener) window.opener.postMessage({ deck: 1, type: 'goto', i, step: st }, '*'); };
  addEventListener('message', e => { const d = e.data; if (d && d.deck && d.type === 'state') show(d.i, d.step); });
  let typedP = '';
  addEventListener('keydown', e => {
    const k = e.key; let ns = null;
    if (/^[0-9]$/.test(k)) { typedP += k; return; }
    if (k === 'Enter' && typedP) { const n = Math.max(0, Math.min(S[0].length - 1, +typedP - 1)); typedP = ''; show(n, 0); send(); return; }
    typedP = '';
    if (k === 'End') ns = [S[0].length - 1, 0];
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter', 'n'].includes(k)) ns = nextState(S[0], i, st);
    if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) ns = prevState(S[0], i, st);
    if (k === 'Home') ns = [0, 0];
    if (ns) { e.preventDefault(); show(ns[0], ns[1]); send(); }
  });
  const timer = pv.querySelector('.timer'), tgl = pv.querySelector('.tgl');
  const fmt = ms => { const s = Math.floor(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  function start() { running = true; t0 = Date.now(); tgl.textContent = 'Pause'; }
  function pause() { running = false; acc += Date.now() - t0; t0 = 0; tgl.textContent = 'Resume'; }
  tgl.onclick = () => running ? pause() : start();
  pv.querySelector('.rst').onclick = () => { running = false; acc = 0; t0 = null; tgl.textContent = 'Start'; };
  setInterval(() => { timer.textContent = fmt(acc + (running ? Date.now() - t0 : 0)); pv.querySelector('.clock').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }, 250);
  const h0 = parseInt((location.hash || '').replace('#', ''), 10);
  show(isNaN(h0) ? 0 : h0 - 1, 0);
  if (window.opener) window.opener.postMessage({ deck: 1, type: 'hello' }, '*');
}
})();
