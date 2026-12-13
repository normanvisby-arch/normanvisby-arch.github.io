/* Læsehjælp – "Kapitlet i billeder".
   Indlæses af index.html, som kalder window.LHPix(E) med adgang til læserens data og funktioner (E).
   Claude læser kapitlet og vælger scener, udsnit, personer, citater og stemning (kun faste ord i JSON);
   siden tegner selv billederne som silhuetter i lag og kan sætte dem i bevægelse som en lille film. */
window.LHPix = function (E) {
  const st = document.createElement('style'); st.textContent = "/* kapitlet i billeder */\n.pxwrap{position:fixed;inset:0;z-index:40;background:rgba(8,10,20,.78);display:flex;align-items:flex-start;justify-content:center;padding:max(2vh,12px) 12px;overflow:auto}\n.pxpanel{width:min(1080px,100%);background:var(--panel);border-radius:20px;padding:clamp(14px,2.4vw,28px);box-shadow:0 30px 90px rgba(0,0,0,.5)}\n.pxhead{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px}\n.pxhead h2{margin:0;font:600 clamp(21px,2.8vw,30px)/1.15 Literata,Georgia,serif}\n.pxkick{display:block;font-size:12.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--soft);font-weight:700;margin-bottom:3px}\n.pxbtns{display:flex;gap:8px;flex-wrap:wrap}\n.pxstatus{margin:0 0 10px;color:var(--soft);font-size:15px;min-height:1.4em}\n.pxstage{position:relative;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#0d1020;box-shadow:0 10px 30px rgba(10,15,40,.25)}\n.pxframe{position:absolute;inset:0;opacity:0;transition:opacity .4s ease}\n.pxframe.on{opacity:1}\n.pxframe svg{display:block;width:100%;height:100%}\n.pxnav{position:absolute;top:50%;transform:translateY(-50%);width:48px;height:48px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;font-size:30px;line-height:1;cursor:pointer;display:grid;place-items:center;backdrop-filter:blur(4px);transition:background .2s,opacity .2s}\n.pxnav:hover{background:rgba(255,255,255,.3)}\n.pxnav:disabled{opacity:0;pointer-events:none}\n.pxnav.prev{left:12px}.pxnav.next{right:12px}\n.pxnav:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}\n.pxcount{position:absolute;right:14px;top:12px;font:700 12.5px/1 \"Atkinson Hyperlegible\",sans-serif;color:rgba(255,255,255,.8);background:rgba(0,0,0,.25);padding:5px 9px;border-radius:999px}\n.pxstage.playing .pxnav,.pxstage.playing .pxcount{opacity:0}\n.pxstage.playing .pxRain{animation:pxRain .45s linear infinite}\n.pxstage.playing .pxSnow{animation:pxSnow 5s linear infinite}\n@keyframes pxRain{from{transform:translate(4px,-24px)}to{transform:translate(-2px,0)}}\n@keyframes pxSnow{from{transform:translateY(-14px)}to{transform:translateY(14px)}}\n@media (prefers-reduced-motion:reduce){.pxframe{transition:none}.pxstage.playing .pxRain,.pxstage.playing .pxSnow{animation:none}}\n.pxtext{max-width:760px;margin:18px auto 0}\n.pxcap{margin:0 0 12px;font:700 clamp(19px,2.3vw,24px)/1.45 \"Atkinson Hyperlegible\",sans-serif;text-wrap:pretty}\n.pxw{border-radius:4px;transition:background .1s}\n.pxw.on{background:color-mix(in srgb,#ffd23f 70%,transparent);color:#1b1e2b;box-shadow:0 0 0 2px color-mix(in srgb,#ffd23f 70%,transparent)}\n.pxquote{margin:0 0 12px;padding:4px 0 4px 18px;border-left:4px solid #ffd23f}\n.pxquote p{margin:0;font:italic 400 clamp(17px,1.9vw,20px)/1.55 Literata,Georgia,serif;color:var(--ink)}\n.pxquote small{display:block;margin-top:4px;font-size:12.5px;color:var(--soft)}\n.pxacts{display:flex;gap:8px;flex-wrap:wrap}\n.pxtl{list-style:none;margin:22px 0 4px;padding:0;display:flex;position:relative}\n.pxtl::before{content:\"\";position:absolute;left:calc(50% / var(--n,5));right:calc(50% / var(--n,5));top:13px;height:3px;border-radius:2px;background:var(--line)}\n.pxtl li{flex:1;min-width:0;position:relative}\n.pxtl button{width:100%;background:none;border:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;padding:4px 2px;color:var(--soft);font:400 14px/1.25 \"Atkinson Hyperlegible\",sans-serif;min-height:44px;border-radius:10px}\n.pxtl button:focus-visible{outline:3px solid #3b6cff}\n.pxtl i{width:20px;height:20px;border-radius:50%;background:var(--panel);border:3px solid var(--line);position:relative;z-index:1;transition:transform .2s,background .2s,border-color .2s}\n.pxtl li.pxdone i{background:var(--soft);border-color:var(--soft)}\n.pxtl li.pxcur i{background:#ffd23f;border-color:#e0b520;transform:scale(1.25)}\n.pxtl li.pxcur button{color:var(--ink);font-weight:700}\n.pxtl span{text-align:center;overflow-wrap:anywhere}\n.pxinfo{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px;margin-top:22px}\n.pxinfo section{border:1px solid var(--line);border-radius:14px;padding:14px 16px}\n.pxinfo h3{margin:0 0 10px;font-size:18px}\n.pxinfo h3 small{font-weight:400;font-size:13px;color:var(--soft)}\n.pxmapsvg{width:100%;height:auto;display:block;margin-bottom:6px;font-family:\"Atkinson Hyperlegible\",sans-serif}\n.pxperson{display:flex;gap:10px;align-items:flex-start;margin-bottom:8px}\n.pxperson i{flex:none;width:14px;height:14px;border-radius:50%;margin-top:5px}\n.pxperson b{display:block}\n.pxperson span{font-size:15px;color:var(--soft)}\n.pxchange{display:flex;align-items:center;gap:10px}\n#pxChange{display:flex;align-items:stretch;gap:8px}\n.pxba{flex:1;border-radius:12px;padding:10px 12px;background:color-mix(in srgb,var(--ink) 6%,transparent)}\n.pxba small{display:block;font-weight:700;font-size:12.5px;color:var(--soft);text-transform:uppercase;letter-spacing:.06em}\n.pxba p{margin:4px 0 0;font-size:16px;line-height:1.45}\n.pxarrow{align-self:center;font-size:22px;color:var(--soft)}\n.pxword{display:block;width:100%;text-align:left;background:none;border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:8px;cursor:pointer;min-height:44px}\n.pxword:hover{border-color:#ffd23f;background:color-mix(in srgb,#ffd23f 10%,transparent)}\n.pxword b{display:block;font-size:16px}\n.pxword span{font-size:14.5px;color:var(--soft)}\n.pxq{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:8px}\n.pxq summary{cursor:pointer;font-weight:700;min-height:28px}\n.pxq p{margin:8px 0 0;color:var(--soft)}\n.pxnote{margin:14px 0 0;font-size:12.5px;color:var(--soft)}\n@media(max-width:600px){.pxtl span{font-size:12px}.pxnav{width:40px;height:40px}}\n"; document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend', "<div class=\"pxwrap hide\" id=\"pxWrap\" role=\"dialog\" aria-label=\"Kapitlet i billeder\">\n  <div class=\"pxpanel\">\n    <div class=\"pxhead\"><div><small class=\"pxkick\">Kapitlet i billeder</small><h2 id=\"pxTitle\"></h2></div>\n      <div class=\"pxbtns\"><button class=\"btn main\" id=\"pxPlay\">▶ Afspil som film</button><button class=\"btn\" id=\"pxNew\" title=\"Lad Claude vælge billederne forfra\">Lav igen</button><button class=\"btn\" id=\"pxClose\">Luk</button></div></div>\n    <p class=\"pxstatus\" id=\"pxStatus\" aria-live=\"polite\"></p>\n    <div class=\"hide\" id=\"pxBody\">\n      <div class=\"pxstage\" id=\"pxStage\"><div class=\"pxframe\" id=\"pxA\"></div><div class=\"pxframe\" id=\"pxB\"></div>\n        <button class=\"pxnav prev\" id=\"pxPrev\" aria-label=\"Forrige billede\">‹</button><button class=\"pxnav next\" id=\"pxNext\" aria-label=\"Næste billede\">›</button><span class=\"pxcount\" id=\"pxCount\"></span></div>\n      <div class=\"pxtext\">\n        <p class=\"pxcap\" id=\"pxCap\" aria-live=\"polite\"></p>\n        <blockquote class=\"pxquote hide\" id=\"pxQuote\"><p id=\"pxQuoteT\"></p><small>Fra bogen</small></blockquote>\n        <div class=\"pxacts\"><button class=\"btn\" id=\"pxSay\">▶ Læs op</button><button class=\"btn\" id=\"pxGo\">Find stedet i bogen</button></div>\n      </div>\n      <ol class=\"pxtl\" id=\"pxTl\" aria-label=\"Tidslinje\"></ol>\n      <div class=\"pxinfo\">\n        <section><h3>Personer</h3><div id=\"pxMap\"></div><div id=\"pxPeople\"></div></section>\n        <section id=\"pxChangeBox\"><h3>Det ændrede sig</h3><div id=\"pxChange\"></div></section>\n        <section><h3>Svære ord <small>tryk for at høre</small></h3><div id=\"pxWords\"></div></section>\n        <section><h3>Tænk over</h3><div id=\"pxQs\"></div></section>\n      </div>\n      <p class=\"pxnote\">Billederne tegnes af siden ud fra Claudes læsning af kapitlet – en fortolkning, ikke bogens egne billeder. Citaterne vises kun, når de står ordret i bogen.</p>\n    </div>\n  </div>\n</div>\n");
  with (E) { return (() => {
/* ---------- Kapitlet i billeder: silhuet-scener tegnet af koden ---------- */
const PXV = {
  SETTINGS: ['forest', 'field', 'garden', 'village', 'city', 'castle', 'beach', 'sea', 'mountains', 'snow', 'desert', 'road', 'cave', 'room', 'school', 'space'],
  TIMES: ['dawn', 'day', 'dusk', 'night'],
  WEATHER: ['clear', 'rain', 'snow', 'fog', 'storm'],
  MOODS: ['calm', 'happy', 'tense', 'sad', 'scary', 'hopeful'],
  KINDS: ['girl', 'boy', 'woman', 'man', 'oldwoman', 'oldman', 'dog', 'cat', 'horse', 'bird', 'creature', 'ghost'],
  POSES: ['stand', 'walk', 'run', 'sit', 'crouch', 'kneel', 'point', 'reach', 'wave', 'armsup', 'lookup', 'talk', 'carry', 'lie'],
  AT: ['left', 'center-left', 'center', 'center-right', 'right'],
  MARKS: ['none', 'hat', 'cap', 'hood', 'cape', 'coat', 'scarf', 'bag', 'staff', 'crown', 'bow', 'ponytail', 'longhair', 'shorthair'],
  SHOTS: ['wide', 'medium', 'close', 'far', 'low'],
  PROPS: ['tree', 'pine', 'house', 'tower', 'rock', 'fence', 'lamp', 'boat', 'car', 'table', 'chair', 'bed', 'door', 'chest', 'fire', 'tent', 'bridge', 'sign', 'bookshelf', 'moon']
};
const pxHx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const pxMix = (a, b, t) => { const A = pxHx(a), B = pxHx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const pxF = n => Math.round(n * 10) / 10;
const pxEsc = t => String(t).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
let pxUid = 0;

function pxPalette(sc) {
  const SKY = {dawn: ['#3f416f', '#b98192', '#f6c9a0'], day: ['#5b8dbd', '#97bfd9', '#dde9ec'], dusk: ['#1b1e46', '#734872', '#ec915f'], night: ['#04071a', '#0d1533', '#24315a']};
  const INK = {dawn: '#22182a', day: '#17222d', dusk: '#130b1c', night: '#03050c'};
  let [top, mid, hor] = SKY[sc.time]; const ink = INK[sc.time];
  const gray = (c, t) => pxMix(c, '#858b95', t);
  if (['rain', 'storm', 'fog'].includes(sc.weather)) { top = gray(top, .45); mid = gray(mid, .45); hor = gray(hor, .35); }
  if (sc.weather === 'storm') { top = pxMix(top, '#090c16', .45); mid = pxMix(mid, '#161b29', .4); hor = pxMix(hor, '#2a3140', .3); }
  if (sc.weather === 'snow' || sc.setting === 'snow') { hor = pxMix(hor, '#eef2f6', .35); mid = pxMix(mid, '#c6d0dc', .25); }
  if (sc.mood === 'tense' || sc.mood === 'scary') { top = pxMix(top, '#0e1429', .3); hor = pxMix(hor, '#566676', .22); }
  if (sc.mood === 'sad') { top = gray(top, .3); mid = gray(mid, .3); hor = gray(hor, .28); }
  if (sc.mood === 'happy' || sc.mood === 'hopeful') hor = pxMix(hor, '#ffd59a', .16);
  const L = t => pxMix(hor, ink, t);
  return {top, mid, hor, ink, far: L(.34), far2: L(.5), midL: L(.68), near: L(.86), fig: pxMix(ink, '#000000', .2), glow: '#ffc56e',
    light: pxMix(hor, '#ffffff', .35)};
}
function pxRnd(seed) { let x = 2166136261; for (const ch of String(seed)) x = Math.imul(x ^ ch.charCodeAt(0), 16777619) >>> 0; return () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296); }

/* --- formhjælpere (alt bliver til path-data) --- */
const pxCirc = (x, y, r) => `M${pxF(x - r)} ${pxF(y)}a${pxF(r)} ${pxF(r)} 0 1 1 ${pxF(2 * r)} 0a${pxF(r)} ${pxF(r)} 0 1 1 ${pxF(-2 * r)} 0Z`;
function pxSeg(a, b, w1, w2) {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const p = [[a.x + nx * w1 / 2, a.y + ny * w1 / 2], [b.x + nx * w2 / 2, b.y + ny * w2 / 2], [b.x - nx * w2 / 2, b.y - ny * w2 / 2], [a.x - nx * w1 / 2, a.y - ny * w1 / 2]];
  return pxPoly(p) + pxCirc(a.x, a.y, w1 / 2) + pxCirc(b.x, b.y, w2 / 2);
}
function pxPoly(pts) {   // altid samme omløbsretning, så overlappende dele ikke skærer huller i hinanden
  let A = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; A += p[0] * q[1] - q[0] * p[1]; }
  if (A < 0) pts = pts.slice().reverse();
  return 'M' + pts.map(q => pxF(q[0]) + ' ' + pxF(q[1])).join('L') + 'Z';
}
function pxHills(y, amp, n, rnd, bottom = 470) {
  const pts = []; for (let k = 0; k <= n; k++) pts.push([-120 + k * 1040 / n, y - rnd() * amp]);
  let d = `M-120 ${bottom}L${pxF(pts[0][0])} ${pxF(pts[0][1])}`;
  for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k]; d += `Q${pxF(a[0] + (b[0] - a[0]) / 2)} ${pxF(Math.min(a[1], b[1]) - amp * .35)} ${pxF(b[0])} ${pxF(b[1])}`; }
  return d + `L920 ${bottom}Z`;
}
function pxRidge(y, amp, n, rnd, bottom = 470) {
  let d = `M-120 ${bottom}L-120 ${y}`, peaks = [];
  for (let k = 0; k <= n; k++) {
    const x = -120 + k * 1040 / n + (rnd() - .5) * 40, py = y - amp * (.35 + rnd() * .65);
    d += `L${pxF(x - 30)} ${pxF(py + amp * .25 * rnd())}L${pxF(x)} ${pxF(py)}`; peaks.push([x, py]);
  }
  return {d: d + `L920 ${y}L920 ${bottom}Z`, peaks};
}
function pxPine(x, base, h, rnd) {
  const w = h * (.26 + rnd() * .08), tiers = 4 + Math.floor(rnd() * 2), pts = [[x, base - h]];
  for (let k = 1; k <= tiers; k++) { const y = base - h + (h * .86) * k / tiers, ww = w * (.35 + .65 * k / tiers); pts.push([x + ww, y]); if (k < tiers) pts.push([x + ww * .45, y - h * .04]); }
  const right = pts.slice(1), left = right.slice().reverse().map(p => [2 * x - p[0], p[1]]);
  return pxPoly([pts[0], ...right, [x + w * .09, base - h * .14], [x + w * .09, base], [x - w * .09, base], [x - w * .09, base - h * .14], ...left]);
}
function pxTree(x, base, h, rnd) {
  const lean = (rnd() - .5) * h * .08, top = {x: x + lean, y: base - h * .58};
  let d = pxSeg({x, y: base}, top, h * .075, h * .04);
  d += pxSeg(top, {x: top.x - h * .16, y: top.y - h * .14}, h * .03, h * .014) + pxSeg(top, {x: top.x + h * .17, y: top.y - h * .1}, h * .03, h * .014);
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; d += pxCirc(top.x + Math.cos(a) * h * .2 * (.6 + rnd() * .5), top.y - h * .14 + Math.sin(a) * h * .13, h * (.11 + rnd() * .07)); }
  return d + pxCirc(top.x, top.y - h * .2, h * .17);
}
function pxHouse(x, base, w, h, rnd, steep) {
  const roofH = h * (steep ? .9 : .6);
  let d = `M${pxF(x - w / 2)} ${base}V${pxF(base - h)}L${pxF(x)} ${pxF(base - h - roofH)}L${pxF(x + w / 2)} ${pxF(base - h)}V${base}Z`;
  d += `M${pxF(x + w * .22)} ${pxF(base - h - roofH * .3)}v${pxF(-roofH * .45)}h${pxF(w * .1)}v${pxF(roofH * .45)}Z`;
  const wins = []; const nw = w > 60 ? 2 : 1;
  for (let k = 0; k < nw; k++) wins.push([x - w * .3 + k * w * .42 + (nw === 1 ? w * .22 : 0), base - h * .62, w * .16, h * .24]);
  return {d, wins};
}
const pxWin = (wins, fill) => wins.map(([x, y, w, h]) => `<rect x="${pxF(x)}" y="${pxF(y)}" width="${pxF(w)}" height="${pxF(h)}" fill="${fill}"/>`).join('');

/* --- figurer: skelet med kropsholdninger, tegnet som én udklipsform --- */
const PX_POSE = {   // [lårA, skinnebenA, lårB, skinnebenB, overarmA, underarmA, overarmB, underarmB, læn, hoved op]
  stand: [6, 0, -6, 0, -8, -2, 14, 30, 0, 0], walk: [24, 6, -20, -36, -24, -10, 26, 46, 3, 0],
  run: [56, 10, -30, -100, -46, 6, 48, 120, 14, 0], sit: [112, 14, 104, 8, 34, 96, 26, 90, -4, 0],
  crouch: [104, -22, 96, -30, 52, 92, 40, 80, 32, -6], kneel: [92, 0, 4, -92, 18, 30, -6, 10, 2, 0],
  point: [3, 0, -4, 0, -6, 2, 86, 90, 0, 0], reach: [8, 0, -10, -6, 8, 22, 132, 148, 5, 18],
  wave: [3, 0, -4, 0, -6, 4, 148, 186, 0, 6], armsup: [6, 0, -6, 0, 166, 182, 136, 150, -4, 20],
  lookup: [6, 0, -6, 0, -8, -2, 10, 22, -3, 30], talk: [3, 0, -4, 0, -5, 4, 34, 78, 0, 4],
  carry: [8, 0, -8, 0, 28, 88, 20, 84, 4, 0], lie: [3, 0, -4, 0, -5, 2, 7, 14, 0, 0]
};
const pxDir = a => { const r = a * Math.PI / 180; return {x: Math.sin(r), y: Math.cos(r)}; };
const pxAdd = (p, l, a) => { const d = pxDir(a); return {x: p.x + d.x * l, y: p.y + d.y * l}; };
/* bløde konturer: Catmull-Rom gennem punkterne; et tredje element i et punkt giver et skarpt hjørne */
function pxSmooth(pts) {
  let A = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; A += p[0] * q[1] - q[0] * p[1]; }
  if (A < 0) pts = pts.slice().reverse();
  const n = pts.length, Q = i => pts[(i + n) % n];
  let d = `M${pxF(pts[0][0])} ${pxF(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = Q(i - 1), p1 = Q(i), p2 = Q(i + 1), p3 = Q(i + 2);
    const c1 = p1[2] ? p1 : [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = p2[2] ? p2 : [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${pxF(c1[0])} ${pxF(c1[1])} ${pxF(c2[0])} ${pxF(c2[1])} ${pxF(p2[0])} ${pxF(p2[1])}`;
  }
  return d + 'Z';
}
/* et lem med muskelform: halve bredder på forsiden (fw) og bagsiden (bw) fra a til b */
function pxLimb(a, b, fw, bw, k = 1) {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = dy / L, ny = -dx / L;
  const side = (ws, sg) => ws.map((w, i) => { const t = i / (ws.length - 1); return [a.x + dx * t + nx * w * k * sg, a.y + dy * t + ny * w * k * sg]; });
  return pxSmooth([...side(fw, 1), ...side(bw, -1).reverse()]);
}
/* punkter i en lokal ramme: u langs retningen, v til siden */
const pxFrame = (o, ang, rot) => { const u = pxDir(ang), v = rot === 'up' ? {x: -u.y, y: u.x} : {x: u.y, y: -u.x}; return (a, b, sharp) => { const p = [o.x + u.x * a + v.x * b, o.y + u.y * a + v.y * b]; if (sharp) p.push(1); return p; }; };
const pxHash = t => { let h = 7; for (const ch of String(t || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const PX_HEAD = {   // profil i hovedets radius, ansigtet mod højre
  adult: [[-.95, -.05], [-.86, -.56], [-.45, -.93], [.1, -1], [.56, -.84], [.8, -.5], [.9, -.2], [.84, -.07], [.9, .02], [1.16, .22, 1], [.95, .31], [.94, .38], [.99, .44], [.9, .5], [.95, .57], [.86, .66], [.9, .79], [.62, .93], [.12, .76], [-.35, .64], [-.8, .35]],
  soft: [[-.95, -.05], [-.86, -.56], [-.45, -.93], [.1, -1], [.56, -.84], [.79, -.5], [.87, -.2], [.82, -.07], [.88, .03], [1.08, .22, 1], [.92, .31], [.92, .38], [.97, .44], [.89, .5], [.93, .57], [.84, .66], [.84, .78], [.58, .9], [.12, .76], [-.35, .64], [-.8, .35]],
  child: [[-.98, -.05], [-.9, -.6], [-.48, -.97], [.12, -1.02], [.6, -.86], [.82, -.45], [.86, -.15], [.83, -.03], [.88, .06], [1.02, .23, 1], [.9, .31], [.92, .4], [.88, .48], [.9, .55], [.8, .66], [.55, .82], [.1, .76], [-.38, .66], [-.82, .38]],
  crea: [[-.95, -.1], [-.8, -.6], [-.35, -.9], [.25, -.86], [.75, -.6], [1.05, -.28, 1], [.92, -.12], [1.0, .1], [1.25, .3, 1], [1.02, .42], [1.12, .62, 1], [1.05, .9], [.6, 1.05], [.05, .85], [-.4, .7], [-.85, .4]]
};
const PX_HAIR = {
  short: [[.8, -.62], [.46, -1.0], [-.15, -1.12], [-.72, -.9], [-1.02, -.4], [-1.0, .22], [-.76, .58, 1], [-.56, .28], [-.28, .06], [-.16, -.34], [.3, -.62], [.62, -.6, 1]],
  curly: [[.82, -.6], [.6, -1.02], [.15, -1.2], [-.35, -1.18], [-.82, -.98], [-1.1, -.5], [-1.12, .1], [-.9, .5], [-.62, .3], [-.32, .06], [-.18, -.32], [.32, -.64], [.64, -.62, 1]],
  long: [[.72, -.68], [.36, -1.04], [-.2, -1.12], [-.76, -.84], [-1.06, -.26], [-1.12, .5], [-1.06, 1.3], [-1.02, 2.15, 1], [-.82, 1.72], [-.7, 2.3, 1], [-.54, 1.72], [-.42, 2.08, 1], [-.3, 1.42], [-.38, .78], [-.3, .2], [.02, -.3], [.5, -.56]],
  bob: [[.72, -.7], [.32, -1.06], [-.3, -1.1], [-.86, -.76], [-1.12, -.1], [-1.04, .76], [-.72, .98, 1], [-.56, .6], [-.3, .2], [.18, -.44], [.56, -.62]],
  pony: [[.74, -.66], [.38, -1.04], [-.2, -1.12], [-.78, -.84], [-1.3, -.56], [-1.74, .1], [-1.86, 1.15, 1], [-1.5, .6], [-1.12, .04], [-.98, .3], [-.72, .5, 1], [-.5, .22], [-.24, .04], [-.12, -.34], [.32, -.62], [.62, -.62, 1]],
  thin: [[-.42, -.86], [-.84, -.62], [-1.02, -.12], [-.92, .34], [-.72, .52, 1], [-.6, .18], [-.62, -.3]]
};
function pxHuman(c, H) {
  const kind = c.kind, child = kind === 'girl' || kind === 'boy', old = kind === 'oldwoman' || kind === 'oldman', crea = kind === 'creature';
  const fem = kind === 'girl' || kind === 'woman' || kind === 'oldwoman', hsh = pxHash(c.name || c.kind);
  const s = H * (child ? .74 : crea ? 1.22 : old ? .95 : 1);
  const P = (PX_POSE[c.pose] || PX_POSE.stand).slice();
  if (old && !['sit', 'lie', 'kneel', 'crouch'].includes(c.pose)) P[8] += 14;
  if (crea) P[8] += 18;
  const build = crea ? 1.6 : child ? .86 : fem ? .92 : 1 + (hsh % 3) * .06;   // kropsbygning varierer lidt fra person til person
  const th = .245 * s, sh = .235 * s, to = (child ? .27 : .29) * s, ua = (crea ? .22 : .165) * s, fa = (crea ? .21 : .15) * s;
  const r = (child ? .078 : crea ? .055 : .062) * s, wid = build;
  const hip = {x: 0, y: 0};
  const kA = pxAdd(hip, th, P[0]), aA = pxAdd(kA, sh, P[1]);
  const kB = pxAdd(hip, th, P[2]), aB = pxAdd(kB, sh, P[3]);
  const sp = pxFrame(hip, 180 - P[8], 'up');                         // rygraden: u op langs ryggen, v fremad
  const spAt = (t, v) => { const p = sp(t * to, v * s); return {x: p[0], y: p[1]}; };
  const sho = spAt(1, 0), waist = spAt(.45, 0), shJ = spAt(.92, -.008);
  const tilt = P[9] + P[8] * .35, nk = spAt(1.04, .006);
  const hc = pxAdd(nk, r * 1.02, 180 - P[8] * .5 - 8);
  const eA = pxAdd(shJ, ua, P[4]), hA = pxAdd(eA, fa, P[5]), eB = pxAdd(shJ, ua, P[6]), hB = pxAdd(eB, fa, P[7]);
  let d = '', acc = '';
  // fødder og sko
  const shoe = (an, sang) => { const f = pxFrame(an, sang + 90, 'up'); const g = (u, v, k) => f(u * s, v * s, k);
    return [g(-.03, -.022), g(-.036, .02), g(-.024, .044, 1), g(.062, .046), g(.094, .036), g(.09, .012), g(.04, -.004), g(.012, -.03)]; };
  const fA = shoe(aA, P[1]), fB = shoe(aB, P[3]);
  d += pxSmooth(fA) + pxSmooth(fB);
  // ben med lår og læg
  const tw = fem ? .94 : 1.02;
  const leg = (k, a) => pxLimb(hip, k, [.05, .052, .048, .041, .034], [.064, .058, .048, .039, .033], tw * wid * s) + pxCirc(k.x, k.y, .033 * s * wid)
    + pxLimb(k, a, [.033, .031, .027, .023, .019], [.033, .043, .037, .026, .019], wid * s);
  const L1 = leg(kA, aA), L2 = leg(kB, aB);
  d += L1 + L2;
  // krop
  const TOR = fem && !child ? [[-.02, .068], [.15, .07], [.35, .06], [.5, .058], [.66, .085], [.74, .096], [.85, .076], [1, .048], [1.06, .022], [1.06, -.028], [.96, -.062], [.8, -.068], [.6, -.054], [.42, -.05], [.25, -.08], [.1, -.094], [-.04, -.072]]
    : [[-.02, .07], [.15, .075], [.35, .068], [.55, .074], [.75, .086], [.9, .077], [1, .05], [1.06, .025], [1.06, -.03], [.97, -.072], [.8, -.08], [.6, -.064], [.42, -.054], [.25, -.07], [.08, -.084], [-.04, -.07]];
  d += pxSmooth(TOR.map(([t, v]) => sp(t * to, v * s * wid)));
  d += pxLimb(nk, pxAdd(hc, r * .55, 180 + 10), [.03, .028, .027], [.034, .03, .029], wid * s * (crea ? 1.4 : 1)) ;
  // hoved i profil
  const hf = pxFrame(hc, 90 + tilt, 'up');
  const headPts = (crea ? PX_HEAD.crea : child ? PX_HEAD.child : fem ? PX_HEAD.soft : PX_HEAD.adult).map(([u, v, k]) => hf(u * r, v * r, k));
  d += pxSmooth(headPts);
  // arme, skulder og hænder
  const hand = (w, ang, point) => { const f = pxFrame(w, ang, 'down'), g = (u, v, k) => f(u * s, v * s, k);
    let h = pxSmooth([g(-.004, .016), g(.03, .021), g(.062, .017), g(.078, .007), g(.08, -.004), g(.066, -.014), g(.03, -.017), g(-.004, -.015)]);
    const t0 = g(.016, .016), t1 = g(.044, .033); h += pxSeg({x: t0[0], y: t0[1]}, {x: t1[0], y: t1[1]}, .017 * s, .01 * s);
    if (point) { const p0 = g(.066, .005), p1 = g(.122, .006); h += pxSeg({x: p0[0], y: p0[1]}, {x: p1[0], y: p1[1]}, .014 * s, .009 * s); }
    return h; };
  const arm = (e, h, a1, a2, point) => pxLimb(shJ, e, [.034, .031, .027, .024, .021], [.037, .037, .031, .025, .021], wid * s) + pxCirc(e.x, e.y, .022 * s * wid)
    + pxLimb(e, h, [.022, .025, .022, .018, .015], [.022, .026, .022, .017, .014], wid * s) + hand(h, a2, point);
  d += pxCirc(shJ.x, shJ.y, .043 * s * wid) + arm(eA, hA, P[4], P[5], false) + arm(eB, hB, P[6], P[7], c.pose === 'point');
  // tøj: kjole med folder, eller kort jakke
  const knees = (kA.y + kB.y) / 2, seated = Math.max(P[0], P[2]) > 60;
  if (fem && !crea) {
    if (seated) { const kf = P[0] > P[2] ? kA : kB; d += pxLimb(spAt(.4, 0), kf, [.075, .08, .08, .07], [.09, .1, .095, .08], s); }
    else { const kx = (kA.x + kB.x) / 2, hem = knees + .06 * s, fl = c.pose === 'run' || c.pose === 'walk' ? .06 * s : .01 * s;
      const w = spAt(.62, 0);
      d += pxSmooth([[w.x + .07 * s, w.y], [w.x + .085 * s, w.y + .12 * s], [kx + .15 * s, hem - .02 * s, 1], [kx + .1 * s, hem + .012 * s], [kx + .04 * s, hem - .006 * s], [kx - .03 * s, hem + .014 * s], [kx - .1 * s, hem - .004 * s], [kx - .19 * s - fl, hem + .006 * s, 1], [w.x - .1 * s, w.y + .16 * s], [w.x - .07 * s, w.y]]); }
  } else if (!crea && !child) d += pxSmooth([spAt(.5, .078), spAt(.2, .084), spAt(-.07, .082), spAt(-.09, -.01), spAt(-.06, -.084), spAt(.25, -.072), spAt(.5, -.058)].map(p => [p.x, p.y]));
  // hår
  const mark = c.mark || 'none';
  const back = pxDir(-90 - P[9] * .5);
  let style = crea ? '' : kind === 'oldman' ? 'thin' : kind === 'oldwoman' ? 'bob' : fem ? (hsh % 3 === 0 ? 'bob' : 'long') : (hsh % 3 === 0 ? 'curly' : 'short');
  if (mark === 'ponytail') style = 'pony'; if (mark === 'longhair') style = 'long'; if (mark === 'shorthair') style = fem ? 'bob' : 'short'; if (mark === 'hood') style = '';
  if (style) d += pxSmooth(PX_HAIR[style].map(([u, v, k]) => hf(u * r, v * r, k)));
  if (kind === 'oldwoman') { const b = hf(-.86 * r, -.78 * r); d += pxCirc(b[0], b[1], r * .42); }
  if (crea) { const h1 = hf(-.3 * r, -.8 * r), h2 = hf(-1.3 * r, -2.4 * r), h3 = hf(.3 * r, -.86 * r), h4 = hf(.35 * r, -2.6 * r);
    d += pxSeg({x: h1[0], y: h1[1]}, {x: h2[0], y: h2[1]}, .03 * s, .006 * s) + pxSeg({x: h3[0], y: h3[1]}, {x: h4[0], y: h4[1]}, .03 * s, .006 * s);
    d += pxCirc(sho.x - .06 * s, sho.y + .02 * s, .1 * s); }
  // kendetegn i personens farve
  if (mark === 'hat') acc += pxSeg({x: hc.x - r * 1.75, y: hc.y - r * .55}, {x: hc.x + r * 1.75, y: hc.y - r * .55}, .03 * s, .03 * s) + pxPoly([[hc.x - r * .95, hc.y - r * .55], [hc.x - r * .8, hc.y - r * 1.75], [hc.x + r * .85, hc.y - r * 1.75], [hc.x + r * .95, hc.y - r * .55]]);
  if (mark === 'cap') acc += pxPoly([[hc.x - r * 1.08, hc.y - r * .25], [hc.x - r * .7, hc.y - r * 1.15], [hc.x + r * .6, hc.y - r * 1.15], [hc.x + r * 1.05, hc.y - r * .35], [hc.x + r * 1.9, hc.y - r * .25], [hc.x + r * 1.05, hc.y - r * .15]]);
  if (mark === 'hood') acc += pxCirc(hc.x - r * .22, hc.y - r * .12, r * 1.3) + pxPoly([[hc.x - r * 1.3, hc.y], [sho.x - .07 * s, sho.y + .1 * s], [sho.x + .02 * s, sho.y + .04 * s]]);
  if (mark === 'cape') { const fly = c.pose === 'run' ? .22 : c.pose === 'walk' ? .08 : .02, hem = Math.max(aA.y, aB.y) - .1 * s, bx = Math.min(kA.x, kB.x, 0) - (.12 + fly) * s;
    const a = spAt(1.02, .03), b = spAt(.98, -.07);
    acc += pxSmooth([[a.x, a.y], [b.x, b.y], [b.x - (.05 + fly * .4) * s, b.y + .25 * s], [bx + .03 * s, hem - .05 * s], [bx, hem, 1], [bx + .07 * s, hem - .035 * s], [bx + .11 * s, hem + .005 * s, 1], [bx + .15 * s, hem - .03 * s], [hip.x - .02 * s, hip.y + .03 * s], [spAt(.5, -.03).x, spAt(.5, -.03).y], [spAt(.9, .01).x, spAt(.9, .01).y]]); }
  if (mark === 'coat') { const TC = [[1.04, .055], [.9, .085], [.7, .092], [.45, .085], [.2, .095], [-.02, .1], [-.02, -.1], [.2, -.088], [.45, -.07], [.7, -.085], [.95, -.08], [1.05, -.035]];
    acc += pxSmooth(TC.map(([t, v]) => sp(t * to, v * s * wid)));
    if (seated) { const kf = P[0] > P[2] ? kA : kB; acc += pxLimb(hip, kf, [.06, .065, .06, .05], [.07, .075, .065, .05], s); }
    else { const kx = (kA.x + kB.x) / 2, hem = knees - .01 * s, h0 = spAt(.05, 0);
      acc += pxSmooth([[h0.x + .095 * s, h0.y - .05 * s], [kx + .12 * s, hem, 1], [kx + .02 * s, hem + .012 * s], [kx - .14 * s - (c.pose === 'walk' || c.pose === 'run' ? .05 * s : 0), hem - .006 * s, 1], [h0.x - .1 * s, h0.y - .05 * s]]); }
    acc += pxLimb(shJ, eB, [.038, .036, .032, .03, .028], [.042, .04, .035, .03, .028], s * wid) + pxCirc(shJ.x, shJ.y, .046 * s * wid); }
  if (mark === 'scarf') { const n0 = spAt(1.0, .045), n1 = spAt(1.0, -.05), tail = spAt(.62, -.16 - (c.pose === 'run' ? .1 : 0));
    acc += pxSmooth([[n0.x, n0.y - .012 * s], [n0.x + .006 * s, n0.y + .026 * s], [n1.x, n1.y + .03 * s], [tail.x + .02 * s, tail.y, 1], [tail.x - .015 * s, tail.y + .01 * s, 1], [n1.x - .02 * s, n1.y - .005 * s], [n1.x + .01 * s, n1.y - .022 * s]]); }
  if (mark === 'bag') acc += pxSeg({x: sho.x + .04 * s, y: sho.y + .01 * s}, {x: hip.x - .07 * s, y: hip.y - .03 * s}, .014 * s, .014 * s) + pxPoly([[hip.x - .14 * s, hip.y - .07 * s], [hip.x - .03 * s, hip.y - .07 * s], [hip.x - .03 * s, hip.y + .04 * s], [hip.x - .14 * s, hip.y + .04 * s]]);
  if (mark === 'crown') acc += pxPoly([[hc.x - r * .8, hc.y - r * .8], [hc.x - r * .85, hc.y - r * 1.65], [hc.x - r * .4, hc.y - r * 1.2], [hc.x, hc.y - r * 1.75], [hc.x + r * .4, hc.y - r * 1.2], [hc.x + r * .85, hc.y - r * 1.65], [hc.x + r * .8, hc.y - r * .8]]);
  if (mark === 'bow') acc += pxPoly([[hc.x - r * .75, hc.y - r * 1.05], [hc.x - r * 1.35, hc.y - r * 1.5], [hc.x - r * 1.4, hc.y - r * .65]]) + pxPoly([[hc.x - r * .75, hc.y - r * 1.05], [hc.x - r * .3, hc.y - r * 1.7], [hc.x - r * .05, hc.y - r * 1.05]]);
  const extra = [];
  if (mark === 'staff') extra.push(['staff', hB]);
  if (old && !['sit', 'lie', 'kneel', 'crouch'].includes(c.pose) && mark !== 'staff') extra.push(['cane', hB]);
  const ps = [...fA, ...fB].map(p => ({x: p[0], y: p[1]}));
  return {d, acc, pts: [hip, kA, aA, kB, aB, sho, hc, eA, hA, eB, hB, ...ps], extra, s, top: hc.y - r * 1.3};
}
function pxAnimal(c, H) {
  const k = c.kind, pose = c.pose || 'stand'; let d = '';
  if (k === 'dog' || k === 'cat') {
    const cat = k === 'cat', s = H * (cat ? .6 : 1), sitting = pose === 'sit', lying = pose === 'lie';
    const g = (x, y, sh) => sh ? [x * s, y * s, 1] : [x * s, y * s];
    const lift = lying ? .17 : 0, tilt = 0;
    const T = ([x, y, sh]) => { const a = tilt * Math.PI / 180, ox = -.18 * s, oy = -.2 * s; let X = x, Y = y + lift * s; if (tilt && x < .14 * s) { const dx = X - ox, dy = Y - oy; X = ox + dx * Math.cos(a) - dy * Math.sin(a); Y = oy + dx * Math.sin(a) + dy * Math.cos(a) + .03 * s; } return sh ? [X, Y, 1] : [X, Y]; };
    const body = sitting ? [g(.06, -.42), g(.16, -.39), g(.2, -.28), g(.16, -.18), g(.08, -.11), g(.0, -.03), g(-.04, 0), g(-.2, 0), g(-.23, -.08), g(-.17, -.21), g(-.05, -.33)]
      : [g(-.22, -.34), g(-.05, -.33), g(.1, -.36), g(.19, -.32), g(.22, -.23), g(.16, -.15), g(.03, -.17), g(-.1, -.21), g(-.2, -.19), g(-.26, -.27)].map(T);
    d += pxSmooth(body);
    const head = cat ? [g(.1, -.33), g(.15, -.41), g(.2, -.45), g(.27, -.45), g(.32, -.42), g(.345, -.39, 1), g(.32, -.36), g(.26, -.34), g(.2, -.31), g(.15, -.27)]
      : [g(.1, -.34), g(.16, -.43), g(.22, -.48), g(.28, -.49), g(.32, -.46), g(.37, -.44), g(.39, -.41, 1), g(.36, -.38), g(.3, -.37), g(.25, -.355), g(.2, -.32), g(.15, -.27)];
    const hy = lying ? .17 : sitting ? -.07 : 0, hx = sitting ? -.06 : 0;
    d += pxSmooth(head.map(([x, y, sh]) => sh ? [x + hx * s, y + hy * s, 1] : [x + hx * s, y + hy * s]));
    const ear = cat ? [g(.2, -.44), g(.215, -.53, 1), g(.25, -.45)] : [g(.21, -.47), g(.265, -.46), g(.245, -.37, 1), g(.205, -.39)];
    d += pxSmooth(ear.map(([x, y, sh]) => sh ? [x + hx * s, y + hy * s, 1] : [x + hx * s, y + hy * s]));
    if (cat) { const e2 = [g(.255, -.45), g(.28, -.53, 1), g(.3, -.44)]; d += pxSmooth(e2.map(([x, y, sh]) => sh ? [x + hx * s, y + hy * s, 1] : [x + hx * s, y + hy * s])); }
    const sw = pose === 'run' ? 34 : pose === 'walk' ? 16 : 3;
    const leg = (x, y, a, hind) => { const top = {x: x * s, y: (y + lift) * s}, L = -(y + lift) * s, kn = pxAdd(top, L * .52, a + (hind ? -18 : 6)), ft = pxAdd(kn, L * .5, a * .3 + (hind ? 12 : -4));
      return pxLimb(top, kn, [.042, .036, .025], [.052, .042, .027], s) + pxLimb(kn, ft, [.021, .018, .016], [.021, .019, .017], s) + pxSmooth([[ft.x - .015 * s, ft.y - .01 * s], [ft.x + .03 * s, ft.y - .008 * s], [ft.x + .032 * s, ft.y + .004 * s], [ft.x - .016 * s, ft.y + .004 * s]]); };
    if (lying) { d += pxLimb({x: .14 * s, y: -.04 * s}, {x: .3 * s, y: -.01 * s}, [.025, .02], [.025, .02], s) + pxLimb({x: -.14 * s, y: -.06 * s}, {x: .0, y: -.01 * s}, [.05, .03], [.05, .03], s); }
    else if (sitting) { d += leg(.13, -.25, 3, false) + leg(.1, -.25, -3, false) + pxLimb({x: -.2 * s, y: -.03 * s}, {x: -.36 * s, y: -.015 * s}, [.02, .016, .006], [.02, .016, .006], s); }
    else d += leg(.15, -.25, sw, false) + leg(.1, -.25, -sw * .7, false) + leg(-.16, -.25, -sw, true) + leg(-.2, -.25, sw * .7, true);
    const tb = sitting ? [-.2 * s, -.03 * s] : T(g(-.24, -.3)), up = pose === 'run' ? .02 : .12;
    d += sitting ? '' : cat ? pxLimb({x: tb[0], y: tb[1]}, {x: tb[0] - .1 * s, y: tb[1] - .1 * s}, [.016, .014], [.016, .014], s) + pxLimb({x: tb[0] - .1 * s, y: tb[1] - .1 * s}, {x: tb[0] - .06 * s, y: tb[1] - .24 * s}, [.014, .012, .008], [.014, .012, .008], s)
      : pxLimb({x: tb[0], y: tb[1]}, {x: tb[0] - .14 * s, y: tb[1] - up * s}, [.022, .018, .006], [.03, .026, .008], s);
    return {d, acc: '', pts: [{x: 0, y: 0}], extra: [], s, top: (-.5 + hy) * s};
  }
  if (k === 'horse') {
    const s = H * .95, sw = pose === 'run' ? 30 : pose === 'walk' ? 14 : 2, g = (x, y, sh) => sh ? [x * s, y * s, 1] : [x * s, y * s];
    d += pxSmooth([g(-.44, -.96), g(-.1, -.9), g(.2, -.96), g(.36, -.88), g(.42, -.76), g(.36, -.63), g(.05, -.6), g(-.25, -.63), g(-.46, -.72), g(-.52, -.86)]);
    d += pxSmooth([g(.16, -.96), g(.33, -1.12), g(.45, -1.27), g(.52, -1.28), g(.58, -1.2), g(.7, -1.06), g(.75, -.98, 1), g(.69, -.94), g(.59, -.98), g(.51, -1.05), g(.42, -.88), g(.34, -.78)]);
    d += pxSmooth([g(.47, -1.25), g(.47, -1.36, 1), g(.51, -1.26)]);
    let mane = [g(.47, -1.26), g(.3, -1.15), g(.24, -1.08, 1), g(.27, -1.04), g(.15, -.98, 1), g(.22, -.95), g(.3, -1.0), g(.42, -1.1)]; d += pxSmooth(mane);
    d += pxSmooth([g(-.5, -.9), g(-.58, -.8), g(-.64, -.58), g(-.66, -.44, 1), g(-.6, -.55), g(-.58, -.42, 1), g(-.54, -.6), g(-.48, -.82)]);
    const leg = (x, a, hind) => { const top = {x: x * s, y: -.68 * s}, kn = pxAdd(top, .33 * s, a + (hind ? -14 : 0)), ft = pxAdd(kn, .33 * s, a * .2 + (hind ? 8 : 0));
      return pxLimb(top, kn, [.06, .05, .035], [.07, .055, .035], s) + pxLimb(kn, ft, [.026, .022, .024], [.026, .022, .026], s) + pxSmooth([[ft.x - .035 * s, ft.y - .03 * s], [ft.x + .035 * s, ft.y - .03 * s], [ft.x + .045 * s, ft.y + .003 * s], [ft.x - .04 * s, ft.y + .003 * s]]); };
    d += leg(.27, sw, false) + leg(.2, -sw * .6, false) + leg(-.33, -sw, true) + leg(-.4, sw * .6, true);
    return {d, acc: '', pts: [{x: 0, y: 0}], extra: [], s, top: -1.3 * s};
  }
  if (k === 'ghost') {
    const s = H; const w = .2 * s, t = -1.05 * s;
    d = `M${pxF(-w)} ${pxF(-.1 * s)}V${pxF(t + w)}A${pxF(w)} ${pxF(w)} 0 0 1 ${pxF(w)} ${pxF(t + w)}V${pxF(-.1 * s)}`;
    for (let i = 4; i >= 0; i--) d += `Q${pxF(-w + (i + .5) * 2 * w / 5)} ${pxF(i % 2 ? -.02 * s : -.16 * s)} ${pxF(-w + i * 2 * w / 5)} ${pxF(-.1 * s)}`;
    return {d: d + 'Z', acc: '', pts: [{x: 0, y: -.1 * s}], extra: [], s, top: t, ghost: true, eyes: [[-.07 * s, t + w * 1.1], [.06 * s, t + w * 1.1]]};
  }
  return null;
}
function pxFigure(c, x, ground, H, P, flip, label, rim, labelUp) {
  if (c.kind === 'bird') {
    const y = 90 + (x % 60), w = 16; let out = '';
    for (let i = 0; i < 3; i++) { const bx = x + i * 26 - 26, by = y + (i % 2) * 12; out += `<path d="M${bx - w} ${by}Q${bx - w / 2} ${by - 9} ${bx} ${by}Q${bx + w / 2} ${by - 9} ${bx + w} ${by}" fill="none" stroke="${P.fig}" stroke-width="2.6" stroke-linecap="round"/>`; }
    return out;
  }
  const f = pxAnimal(c, H) || pxHuman(c, H);
  let maxY = -1e9; f.pts.forEach(p => { if (p.y > maxY) maxY = p.y; });
  const lie = c.pose === 'lie' && !['dog', 'cat', 'horse', 'ghost'].includes(c.kind);
  const lift = f.ghost ? -18 : 0;
  let tr = lie ? `translate(${pxF(x - H * .45)} ${pxF(ground - .05 * f.s)}) rotate(-90) translate(0 ${pxF(-maxY)})` : `translate(${pxF(x)} ${pxF(ground - maxY + lift)})${flip ? ' scale(-1 1)' : ''}`;
  if (lie && flip) tr = `translate(${pxF(x + H * .45)} ${pxF(ground - .05 * f.s)}) scale(-1 1) rotate(-90) translate(0 ${pxF(-maxY)})`;
  const accC = pxMix(c.color || '#b5563c', P.fig, .38);
  let out = `<g transform="${tr}">`;
  for (const [t, h] of f.extra) {
    if (t === 'cane') out += `<path d="${pxSeg(h, {x: h.x + .05 * f.s, y: maxY}, .02 * f.s, .02 * f.s)}" fill="${P.fig}"/>`;
    if (t === 'staff') out += `<path d="${pxSeg({x: h.x + .02 * f.s, y: h.y - .5 * f.s}, {x: h.x + .06 * f.s, y: maxY}, .028 * f.s, .024 * f.s)}" fill="${accC}"/>`;
  }
  out += f.ghost ? `<path d="${f.d}" fill="#e9eef8" opacity=".62"/>` + f.eyes.map(([ex, ey]) => `<ellipse cx="${pxF(ex)}" cy="${pxF(ey)}" rx="${pxF(.025 * f.s)}" ry="${pxF(.04 * f.s)}" fill="${P.fig}" opacity=".7"/>`).join('')
    : (rim ? `<path d="${f.d}${f.acc}" fill="${rim.c}" opacity="${rim.o}" transform="translate(${pxF((flip ? -1 : 1) * rim.dx * H / 196)} ${pxF(-1.3 * H / 196)})"/>` : '') + `<path d="${f.d}" fill="${P.fig}"/>`;
  if (f.acc) out += `<path d="${f.acc}" fill="${accC}"/>`;
  out += '</g>';
  if (label && labelUp) { const ty = ground - maxY + f.top + lift - 10; out += `<text x="${pxF(x)}" y="${pxF(ty)}" text-anchor="middle" font-family="Atkinson Hyperlegible, Arial, sans-serif" font-size="11.5" letter-spacing="1.1" fill="${P.label || P.light}" stroke="${P.fig}" stroke-width="3" stroke-opacity=".45" paint-order="stroke" opacity=".85">${pxEsc(String(label).toUpperCase())}</text>`; label = ''; }
  if (label) out += `<g class="pxName"><rect x="${pxF(x - 4)}" y="${pxF(Math.min(ground + 13, 424))}" width="8" height="3" rx="1.5" fill="${pxMix(c.color || '#b5563c', '#ffffff', .25)}"/><text x="${pxF(x)}" y="${pxF(Math.min(ground + 31, 442))}" text-anchor="middle" font-family="Atkinson Hyperlegible, Arial, sans-serif" font-size="13" letter-spacing="1.2" fill="${P.label || P.light}" stroke="${P.fig}" stroke-width="3" stroke-opacity=".55" paint-order="stroke" opacity=".9">${pxEsc(String(label).toUpperCase())}</text></g>`;
  return out;
}

/* --- rekvisitter --- */
function pxProp(p, x, ground, P, rnd, sc, scale = 1) {
  const lit = sc.time === 'night' || sc.time === 'dusk' || ['room', 'cave', 'school'].includes(sc.setting);
  const F = P.fig, g = (d, fill = F) => `<path d="${d}" fill="${fill}"/>`;
  const glow = (cx, cy, r, o = .55) => `<circle cx="${pxF(cx)}" cy="${pxF(cy)}" r="${pxF(r)}" fill="url(#${sc._id}glow)" opacity="${o}"/>`;
  const S = scale; let o = '';
  switch (p.type) {
    case 'tree': o = g(pxTree(x, ground, 230 * S, rnd)); break;
    case 'pine': o = g(pxPine(x, ground, 240 * S, rnd)); break;
    case 'house': { const h = pxHouse(x, ground, 130 * S, 90 * S, rnd); o = g(h.d) + (lit ? pxWin(h.wins, P.glow) : ''); break; }
    case 'tower': o = g(`M${x - 34 * S} ${ground}V${ground - 190 * S}h${10 * S}v${-14 * S}h${10 * S}v${14 * S}h${8 * S}v${-14 * S}h${10 * S}v${14 * S}h${8 * S}v${-14 * S}h${10 * S}v${14 * S}h${12 * S}V${ground}Z`) + (lit ? `<rect x="${x - 6 * S}" y="${ground - 150 * S}" width="${12 * S}" height="${20 * S}" rx="${6 * S}" fill="${P.glow}"/>` : ''); break;
    case 'rock': o = g(pxPoly([[x - 50 * S, ground + 4], [x - 40 * S, ground - 30 * S], [x - 10 * S, ground - 46 * S], [x + 26 * S, ground - 36 * S], [x + 48 * S, ground + 4]])); break;
    case 'fence': { let d = ''; for (let k = 0; k < 6; k++) d += pxSeg({x: x - 75 * S + k * 30 * S, y: ground + 2}, {x: x - 75 * S + k * 30 * S, y: ground - 48 * S}, 5 * S, 5 * S); d += pxSeg({x: x - 78 * S, y: ground - 34 * S}, {x: x + 78 * S, y: ground - 36 * S}, 4 * S, 4 * S) + pxSeg({x: x - 78 * S, y: ground - 16 * S}, {x: x + 78 * S, y: ground - 17 * S}, 4 * S, 4 * S); o = g(d); break; }
    case 'lamp': o = (lit ? glow(x, ground - 168 * S, 90 * S) : '') + g(pxSeg({x, y: ground}, {x, y: ground - 160 * S}, 6 * S, 4 * S) + pxPoly([[x - 11 * S, ground - 160 * S], [x + 11 * S, ground - 160 * S], [x + 7 * S, ground - 182 * S], [x - 7 * S, ground - 182 * S]])) + (lit ? `<rect x="${x - 6 * S}" y="${ground - 178 * S}" width="${12 * S}" height="${15 * S}" fill="${P.glow}"/>` : ''); break;
    case 'boat': o = g(`M${x - 90 * S} ${ground - 30 * S}L${x + 95 * S} ${ground - 30 * S}L${x + 70 * S} ${ground}L${x - 70 * S} ${ground}Z` + pxSeg({x, y: ground - 30 * S}, {x, y: ground - 175 * S}, 5 * S, 4 * S) + pxPoly([[x + 6 * S, ground - 170 * S], [x + 6 * S, ground - 42 * S], [x + 78 * S, ground - 42 * S]])); break;
    case 'car': o = g(`M${x - 85 * S} ${ground - 14 * S}V${ground - 42 * S}L${x - 50 * S} ${ground - 48 * S}L${x - 25 * S} ${ground - 78 * S}H${x + 30 * S}L${x + 55 * S} ${ground - 48 * S}L${x + 85 * S} ${ground - 40 * S}V${ground - 14 * S}Z` + pxCirc(x - 50 * S, ground - 14 * S, 15 * S) + pxCirc(x + 50 * S, ground - 14 * S, 15 * S)); break;
    case 'table': o = g(`M${x - 70 * S} ${ground - 70 * S}h${140 * S}v${8 * S}h${-140 * S}Z` + pxSeg({x: x - 60 * S, y: ground - 64 * S}, {x: x - 62 * S, y: ground}, 6 * S, 5 * S) + pxSeg({x: x + 60 * S, y: ground - 64 * S}, {x: x + 62 * S, y: ground}, 6 * S, 5 * S)); break;
    case 'chair': o = g(`M${x - 22 * S} ${ground - 46 * S}h${44 * S}v${6 * S}h${-44 * S}Z` + pxSeg({x: x - 20 * S, y: ground - 42 * S}, {x: x - 22 * S, y: ground}, 5 * S, 4 * S) + pxSeg({x: x + 20 * S, y: ground - 42 * S}, {x: x + 22 * S, y: ground}, 5 * S, 4 * S) + pxSeg({x: x - 20 * S, y: ground - 46 * S}, {x: x - 24 * S, y: ground - 110 * S}, 6 * S, 5 * S)); break;
    case 'bed': o = g(`M${x - 110 * S} ${ground}V${ground - 92 * S}h${12 * S}v${50 * S}h${196 * S}v${-22 * S}h${12 * S}V${ground}Z`) + g(`M${x - 96 * S} ${ground - 44 * S}q${-2 * S} ${-18 * S} ${30 * S} ${-18 * S}h${150 * S}v${18 * S}Z`); break;
    case 'door': o = `<rect x="${x - 34 * S}" y="${ground - 150 * S}" width="${68 * S}" height="${150 * S}" fill="${lit ? pxMix(P.glow, F, .25) : pxMix(P.hor, F, .45)}"/>` + g(`M${x - 42 * S} ${ground}V${ground - 158 * S}H${x + 42 * S}V${ground}H${x + 34 * S}V${ground - 150 * S}H${x - 34 * S}V${ground}Z`); break;
    case 'chest': o = g(`M${x - 40 * S} ${ground}V${ground - 40 * S}h${80 * S}V${ground}Z M${x - 40 * S} ${ground - 44 * S}q0 ${-26 * S} ${40 * S} ${-26 * S}q${40 * S} 0 ${40 * S} ${26 * S}Z`) + `<rect x="${x - 6 * S}" y="${ground - 50 * S}" width="${12 * S}" height="${14 * S}" fill="${pxMix(P.glow, F, .2)}"/>`; break;
    case 'fire': o = glow(x, ground - 30 * S, 150 * S, .75) + g(pxSeg({x: x - 34 * S, y: ground - 4}, {x: x + 30 * S, y: ground - 12 * S}, 9 * S, 8 * S) + pxSeg({x: x + 32 * S, y: ground - 3}, {x: x - 28 * S, y: ground - 14 * S}, 9 * S, 8 * S))
      + `<path d="M${x - 24 * S} ${ground - 10 * S}Q${x - 30 * S} ${ground - 40 * S} ${x - 8 * S} ${ground - 70 * S}Q${x - 6 * S} ${ground - 44 * S} ${x + 4 * S} ${ground - 40 * S}Q${x + 6 * S} ${ground - 72 * S} ${x + 18 * S} ${ground - 92 * S}Q${x + 34 * S} ${ground - 50 * S} ${x + 24 * S} ${ground - 10 * S}Z" fill="url(#${sc._id}flame)"/>`; break;
    case 'tent': o = g(pxPoly([[x - 80 * S, ground], [x, ground - 110 * S], [x + 80 * S, ground]])) + `<path d="${pxPoly([[x - 16 * S, ground], [x, ground - 60 * S], [x + 16 * S, ground]])}" fill="${lit ? P.glow : pxMix(P.hor, F, .5)}" opacity="${lit ? .85 : 1}"/>`; break;
    case 'bridge': o = g(`M${x - 170 * S} ${ground - 40 * S}Q${x} ${ground - 110 * S} ${x + 170 * S} ${ground - 40 * S}V${ground - 24 * S}Q${x} ${ground - 92 * S} ${x - 170 * S} ${ground - 24 * S}Z` + pxSeg({x: x - 150 * S, y: ground - 40 * S}, {x: x - 150 * S, y: ground + 4}, 10 * S, 12 * S) + pxSeg({x: x + 150 * S, y: ground - 40 * S}, {x: x + 150 * S, y: ground + 4}, 10 * S, 12 * S)); break;
    case 'sign': o = g(pxSeg({x, y: ground}, {x, y: ground - 90 * S}, 6 * S, 5 * S) + pxPoly([[x - 40 * S, ground - 95 * S], [x + 44 * S, ground - 95 * S], [x + 54 * S, ground - 80 * S], [x + 44 * S, ground - 65 * S], [x - 40 * S, ground - 65 * S]])); break;
    case 'bookshelf': { let d = `M${x - 60 * S} ${ground}V${ground - 170 * S}H${x + 60 * S}V${ground}Z`, books = ''; o = g(d);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { const hh = (34 + rnd() * 12) * S; books += `<rect x="${pxF(x - 52 * S + k * 11.5 * S)}" y="${pxF(ground - 22 * S - r * 52 * S - hh)}" width="${pxF(9 * S)}" height="${pxF(hh)}" fill="${pxMix(F, P.hor, .12 + rnd() * .1)}"/>`; }
      o += books; break; }
    case 'moon': break;
  }
  if (p.key && p.type !== 'fire' && p.type !== 'moon') o = glow(x, ground - 50 * S, 110 * S, .5) + o;
  return o;
}

function pxGlitter(x, hor, rnd, P, sc) {   // solens eller månens glimt på vandet
  if (sc.weather === 'storm' || sc.weather === 'rain') return '';
  let d = ''; for (let k = 0; k < 34; k++) { const y = hor + 3 + k * 2.6 + rnd() * 2, w = (6 + k * 1.8) * (.4 + rnd()); d += `<rect x="${pxF(x - w / 2 + (rnd() - .5) * k * 1.5)}" y="${pxF(y)}" width="${pxF(w)}" height="1.3" rx=".6"/>`; }
  return `<g fill="${sc.time === 'night' ? '#e9e2c6' : pxMix(P.hor, '#fff8e0', .7)}" opacity=".55">${d}</g>`;
}
/* --- hele scenen --- */
const PX_AT = {left: 200, 'center-left': 305, center: 400, 'center-right': 495, right: 600};
function pxScene(sc, castInfo, opts = {}) {
  const id = 'px' + (++pxUid); sc._id = id;
  const P = pxPalette(sc), rnd = pxRnd(JSON.stringify([sc.setting, sc.time, sc.weather, sc.title || '', (sc.cast || []).length]));
  const SHOT = {wide: [196, 404, 300], medium: [330, 474, 300], close: [520, 566, 292], far: [104, 400, 282], low: [250, 432, 352]}[sc.shot] || [196, 404, 300];
  const inside = ['room', 'school'].includes(sc.setting), hor = SHOT[2], G = SHOT[1], FH = SHOT[0];
  let lightX = null;
  const L = {sky: '', far: '', far2: '', mid: '', rays: '', near: '', front: ''};
  const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`;
  const defs = `<defs><linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="${hor + 20}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P.top}"/><stop offset=".58" stop-color="${P.mid}"/><stop offset="1" stop-color="${P.hor}"/></linearGradient>
<radialGradient id="${id}glow"><stop offset="0" stop-color="${P.glow}" stop-opacity=".9"/><stop offset=".35" stop-color="${P.glow}" stop-opacity=".35"/><stop offset="1" stop-color="${P.glow}" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}sun"><stop offset="0" stop-color="${pxMix(P.hor, '#fff6dc', .7)}" stop-opacity=".95"/><stop offset=".25" stop-color="${pxMix(P.hor, '#fff1d0', .4)}" stop-opacity=".5"/><stop offset="1" stop-color="${P.hor}" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffb347"/><stop offset=".6" stop-color="#ff7a2f"/><stop offset="1" stop-color="#ffd36b"/></linearGradient>
<linearGradient id="${id}fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.light}" stop-opacity="0"/><stop offset=".5" stop-color="${P.light}" stop-opacity=".55"/><stop offset="1" stop-color="${P.light}" stop-opacity="0"/></linearGradient>
<filter id="${id}sh" x="-5%" y="-10%" width="110%" height="125%"><feDropShadow dx="0" dy="3" stdDeviation="3.5" flood-color="#000" flood-opacity=".34"/></filter>
<filter id="${id}gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
<linearGradient id="${id}ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.light}" stop-opacity=".34"/><stop offset="1" stop-color="${P.light}" stop-opacity="0"/></linearGradient>
<linearGradient id="${id}haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.hor}" stop-opacity="0"/><stop offset=".55" stop-color="${P.hor}" stop-opacity=".32"/><stop offset="1" stop-color="${P.hor}" stop-opacity="0"/></linearGradient>
<linearGradient id="${id}vig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>`;
  // himmel, sol, måne, stjerner
  L.sky += `<rect x="-140" y="-40" width="1080" height="540" fill="url(#${id}sky)"/>`;
  const sunX = 560 + (rnd() - .5) * 160;
  if (sc.setting === 'space' || sc.time === 'night' || sc.time === 'dusk') {
    const n = sc.setting === 'space' ? 170 : sc.time === 'night' ? 110 : 26;
    for (let k = 0; k < n; k++) L.sky += `<circle cx="${pxF(-100 + rnd() * 1000)}" cy="${pxF(rnd() * (sc.time === 'dusk' ? 120 : 260))}" r="${pxF(.5 + rnd() * 1.3)}" fill="#fff" opacity="${pxF(.25 + rnd() * .65)}"/>`;
  }
  if (sc.weather !== 'storm' && sc.weather !== 'rain' && sc.setting !== 'cave') {
    if (sc.time === 'night' || sc.setting === 'space') {
      const mx = sunX, my = 92, r = 24;
      L.sky += `<circle cx="${pxF(mx)}" cy="${my}" r="110" fill="url(#${id}sun)" opacity=".35"/><path d="M${pxF(mx)} ${my - r}A${r} ${r} 0 1 0 ${pxF(mx)} ${my + r}A${r * .78} ${r} 0 1 1 ${pxF(mx)} ${my - r}Z" fill="#f1e8cc"/>`;
    } else if (sc.time === 'dawn' || sc.time === 'dusk') L.sky += `<circle cx="${pxF(sunX)}" cy="${hor - 22}" r="230" fill="url(#${id}sun)"/><circle cx="${pxF(sunX)}" cy="${hor - 22}" r="44" fill="${pxMix(P.hor, '#fff3d4', .65)}"/>`;
    else L.sky += `<circle cx="${pxF(sunX)}" cy="86" r="170" fill="url(#${id}sun)" opacity=".8"/><circle cx="${pxF(sunX)}" cy="86" r="24" fill="${pxMix(P.hor, '#ffffff', .7)}"/>`;
  }
  {
    const heavy = sc.weather === 'storm' || sc.weather === 'rain', nc = heavy ? 9 : sc.weather === 'fog' ? 2 : sc.time === 'night' ? 2 : 5;
    const cc = heavy ? pxMix(P.mid, P.ink, .3) : pxMix(P.mid, sc.time === 'night' ? '#5a6a95' : '#ffffff', .28);
    for (let k = 0; k < nc; k++) { const cx = -60 + rnd() * 920, cy = 30 + rnd() * (heavy ? 140 : 190), rx = 110 + rnd() * 190, ry = heavy ? 14 + rnd() * 18 : 4 + rnd() * 9;
      L.sky += `<ellipse cx="${pxF(cx)}" cy="${pxF(cy)}" rx="${pxF(rx)}" ry="${pxF(ry)}" fill="${cc}" opacity="${pxF(heavy ? .75 : .32 + rnd() * .3)}"/>`; }
  }
  // landskab efter sted
  const S = sc.setting;
  const ground = (fill, wavy = 6) => { let d = `M-140 480V${G - 8}`; for (let x = -140; x <= 940; x += 60) d += `Q${x + 30} ${pxF(G - 8 - rnd() * wavy)} ${x + 60} ${pxF(G - 6 + (rnd() - .5) * wavy)}`; return path(d + 'V480Z', fill); };
  const treeRow = (y, hmin, hmax, n, fill, pine, layer, clear) => { let d = ''; for (let k = 0; k < n; k++) { const x = -120 + k * 1040 / n + (rnd() - .5) * 30; let h = hmin + rnd() * (hmax - hmin); if (clear && x > 230 && x < 570) { if (rnd() < .6) continue; h *= .55; } d += pine || rnd() < .4 ? pxPine(x, y + 4, h, rnd) : pxTree(x, y + 4, h, rnd); } L[layer] += path(d, fill); };
  if (inside) {
    const night = sc.time === 'night' || sc.time === 'dusk';
    const wallT = night ? pxMix('#2b2433', P.ink, .35) : pxMix(P.hor, '#6f6258', .45), wallB = night ? pxMix('#3a2e33', P.ink, .2) : pxMix(P.hor, '#8b7b6b', .4);
    L.far = `<defs><linearGradient id="${id}wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${wallT}"/><stop offset="1" stop-color="${wallB}"/></linearGradient></defs><rect x="-140" y="-40" width="1080" height="540" fill="url(#${id}wall)"/>`;
    const wx = 180 + rnd() * 380; lightX = wx + 75;
    if (sc.time !== 'night') L.rays += `<path d="M${pxF(wx)} 240L${pxF(wx + 150)} 240L${pxF(wx + 330)} ${G - 8}L${pxF(wx + 120)} ${G - 8}Z" fill="url(#${id}ray)" opacity=".8"/>`;
    L.far += `<rect x="${pxF(wx)}" y="70" width="150" height="170" fill="url(#${id}sky)"/>` + (sc.time === 'night' ? `<circle cx="${pxF(wx + 105)}" cy="105" r="13" fill="#f1e8cc"/>` : '') + path(`M${pxF(wx - 12)} 58h174v194h-174Z M${pxF(wx)} 70v170h150v-170Z M${pxF(wx + 71)} 70h8v170h-8Z M${pxF(wx)} 151h150v8h-150Z`, P.fig, ' fill-rule="evenodd"');
    if (night) L.far += `<circle cx="${pxF(wx + 75)}" cy="300" r="320" fill="url(#${id}glow)" opacity=".28"/>`;
    if (S === 'school') { L.far2 += `<rect x="${pxF(wx > 400 ? 80 : 470)}" y="96" width="250" height="140" fill="${pxMix('#243a33', P.fig, .35)}"/>` + path(`M${pxF(wx > 400 ? 70 : 460)} 236h270v10h-270Z`, P.fig);
      for (let k = 0; k < 4; k++) L.mid += pxProp({type: 'table'}, 120 + k * 190, G - 30, P, rnd, sc, .8); }
    L.near += path(`M-140 480V${G - 10}H940V480Z`, pxMix(wallB, P.fig, .65)) + path(`M-140 ${G - 10}H940v5H-140Z`, P.fig);
    L.front += path(`M-140 -40H${pxF(-40 + rnd() * 30)}V480H-140Z`, P.fig);
  } else if (S === 'cave') {
    L.far = path(pxHills(hor + 20, 30, 6, rnd), P.far);
    L.mid = path(`M-140 -40H940V480H-140Z M150 470C150 230 250 110 410 110C580 110 650 240 650 470Z`, pxMix(P.fig, P.hor, .12), ' fill-rule="evenodd"');
    let st = ''; for (let k = 0; k < 12; k++) { const x = -60 + rnd() * 920, h = 30 + rnd() * 70; st += pxPoly([[x - 14, -10], [x + 14, -10], [x + 2, h]]); } L.mid += path(st, pxMix(P.fig, P.hor, .12));
    L.near += ground(P.fig, 10);
  } else if (S === 'sea') {
    L.far += path(`M-140 ${hor}H940V480H-140Z`, pxMix(P.hor, P.ink, .42));
    let waves = ''; for (let k = 0; k < 40; k++) { const y = hor + 8 + rnd() * 90, x = -100 + rnd() * 1000; waves += `<path d="M${pxF(x)} ${pxF(y)}h${pxF(20 + rnd() * 50)}" stroke="${P.light}" stroke-width="${pxF(1 + (y - hor) / 60)}" opacity="${pxF(.15 + rnd() * .3)}" stroke-linecap="round"/>`; }
    L.far += pxGlitter(sunX, hor, rnd, P, sc) + waves + pxProp({type: 'boat'}, 120 + rnd() * 560, hor + 4, P, rnd, sc, .25).replaceAll(P.fig, P.far2);
    L.mid += path(pxHills(G + 6, 26, 10, rnd), pxMix(P.hor, P.ink, .7));
    L.near += path(`M30 ${G + 4}Q60 ${G + 56} 140 ${G + 66}H660Q740 ${G + 56} 770 ${G + 4}Z`, P.fig) + path(pxSeg({x: 120, y: G - 2}, {x: 700, y: G - 2}, 6, 6), P.fig);
  } else {
    const snow = S === 'snow' || sc.weather === 'snow'; if (snow && sc.time !== 'night') P.label = P.ink;
    if (S === 'mountains' || S === 'snow') {
      L.far += path(pxRidge(hor - 40, 120, 6, rnd).d, P.far);
      L.far2 += path(pxRidge(hor + 10, 80, 8, rnd).d, P.far2);
      treeRow(hor + 60, 50, 110, 16, P.midL, true, 'mid');
    } else if (S === 'desert') {
      L.far += path(pxHills(hor, 30, 4, rnd), P.far); L.far2 += path(pxHills(hor + 40, 40, 3, rnd), P.far2); L.mid += path(pxHills(hor + 80, 30, 3, rnd), P.midL);
    } else if (S === 'beach') {
      L.far += path(`M-140 ${hor}H940V480H-140Z`, pxMix(P.hor, P.ink, .3)) + path(pxHills(hor + 2, 40, 3, rnd).replace(/^M-120 470/, 'M-120 ' + (hor + 2)), P.far);
      let waves = ''; for (let k = 0; k < 26; k++) { const y = hor + 6 + rnd() * 60, x = -100 + rnd() * 1000; waves += `<path d="M${pxF(x)} ${pxF(y)}h${pxF(20 + rnd() * 50)}" stroke="${P.light}" stroke-width="1.4" opacity="${pxF(.2 + rnd() * .3)}" stroke-linecap="round"/>`; }
      L.far += pxGlitter(sunX, hor, rnd, P, sc) + waves; L.mid += path(pxHills(G - 30, 30, 5, rnd), P.midL);
      let grass = ''; for (let k = 0; k < 40; k++) { const x = -100 + rnd() * 1000, y = G - 34 + rnd() * 10; grass += pxSeg({x, y}, {x: x + (rnd() - .5) * 16, y: y - 18 - rnd() * 20}, 2.4, .6); } L.mid += path(grass, P.midL);
    } else {
      L.far += path(pxHills(hor - 10, 34, 5, rnd), P.far);
      if (S === 'forest') { treeRow(hor + 6, 40, 80, 30, P.far2, true, 'far2'); treeRow(G - 18, 150, 290, 11, P.midL, false, 'mid', true); }
      else if (S === 'village' || S === 'garden') {
        L.far2 += path(pxHills(hor + 24, 18, 6, rnd), P.far2);
        let hs = '', wins = []; for (let k = 0; k < 7; k++) { const h = pxHouse(-40 + k * 140 + rnd() * 50, hor + 30, 44 + rnd() * 26, 30 + rnd() * 16, rnd, rnd() < .5); hs += h.d; wins.push(...h.wins); }
        L.far2 += path(hs, P.far2) + (sc.time === 'night' || sc.time === 'dusk' ? pxWin(wins, pxMix(P.glow, P.far2, .2)) : '');
        L.far2 += path(`M${pxF(520 + rnd() * 120)} ${hor + 30}v-70l8 -50l8 50v70Z`, P.far2);
        treeRow(G - 10, 120, 200, 4, P.midL, false, 'mid');
      } else if (S === 'city') {
        let b = '', w2 = '', b2 = ''; for (let k = 0; k < 14; k++) { const x = -120 + k * 78, h = 60 + rnd() * 150; b += `M${pxF(x)} ${hor + 10}V${pxF(hor - h)}h${pxF(60 + rnd() * 20)}V${hor + 10}Z`;
          if (sc.time !== 'day') for (let j = 0; j < 7; j++) if (rnd() < .45) w2 += `<rect x="${pxF(x + 8 + rnd() * 44)}" y="${pxF(hor - h + 10 + rnd() * (h - 20))}" width="5" height="7" fill="${P.glow}" opacity="${pxF(.35 + rnd() * .4)}"/>`; }
        L.far += path(b + `M-140 480V${hor + 5}H940V480Z`, P.far) + w2;
        for (let k = 0; k < 8; k++) { const x = -100 + k * 130, h = 140 + rnd() * 120; b2 += `M${pxF(x)} ${G}V${pxF(G - h)}h${pxF(90 + rnd() * 30)}V${G}Z`; } L.far2 += path(b2, P.far2);
        L.mid += pxProp({type: 'lamp'}, 120 + rnd() * 80, G - 6, P, rnd, sc, .9).replaceAll(P.fig, P.midL) + pxProp({type: 'lamp'}, 640 + rnd() * 80, G - 6, P, rnd, sc, .9).replaceAll(P.fig, P.midL);
      } else if (S === 'castle') {
        L.far2 += path(pxHills(hor + 16, 40, 4, rnd), P.far2);
        const cx = 470 + (rnd() - .5) * 160, cy = hor - 6;
        let c = `M${cx - 120} ${cy + 30}V${cy - 40}`; for (let k = 0; k < 12; k++) c += `h10v-8h10v8`; c += `V${cy + 30}Z`;
        [[-130, 110], [110, 130], [-20, 170]].forEach(([dx, h]) => { c += `M${cx + dx} ${cy + 30}V${cy - h}h34V${cy + 30}Z M${cx + dx - 4} ${cy - h}L${cx + dx + 17} ${cy - h - 44}L${cx + dx + 38} ${cy - h}Z`; });
        L.far2 += path(c, P.far2) + (sc.time !== 'day' ? `<rect x="${cx - 8}" y="${cy - 120}" width="9" height="14" rx="4" fill="${P.glow}" opacity=".8"/><rect x="${cx + 120}" y="${cy - 80}" width="8" height="12" rx="4" fill="${P.glow}" opacity=".7"/>` : '');
        treeRow(G - 12, 110, 190, 4, P.midL, false, 'mid');
      } else { // field, road
        L.far2 += path(pxHills(hor + 30, 22, 5, rnd), P.far2);
        treeRow(hor + 40, 50, 80, 4, P.far2, false, 'far2');
        if (S === 'road') L.mid += path(`M360 ${hor + 40}H440L700 ${G}H100Z`, pxMix(P.midL, P.hor, .18));
        L.mid += pxProp({type: 'tree'}, rnd() < .5 ? 90 : 720, G - 4, P, rnd, sc, .9).replaceAll(P.fig, P.midL);
      }
    }
    if (S === 'space') { L.far = `<circle cx="${pxF(200 + rnd() * 400)}" cy="150" r="70" fill="${pxMix(P.hor, '#c98a5a', .5)}" opacity=".85"/><ellipse cx="${pxF(380)}" cy="150" rx="0" ry="0"/>`; L.far2 = ''; L.mid = ''; }
    L.near += ground(snow ? pxMix(P.light, P.ink, sc.time === 'night' ? .45 : .12) : P.near);
    if (!['beach', 'desert', 'space', 'city'].includes(S)) { let tu = ''; for (let k = 0; k < 28; k++) { const x = -100 + rnd() * 1000, y = G - 4 + rnd() * 8; for (let j = 0; j < 3; j++) tu += pxSeg({x: x + j * 4, y}, {x: x + j * 4 + (rnd() - .5) * 12, y: y - 10 - rnd() * 14}, 2.2, .5); } L.near += path(tu, snow ? pxMix(P.light, P.ink, .5) : P.near); }
    // forgrund: en stor stamme eller gren og højt græs i kanten giver dybde
    if (['forest', 'field', 'garden', 'village', 'castle', 'road', 'mountains', 'snow'].includes(S)) {
      const side = rnd() < .5, x0 = side ? -12 : 812;
      let fr = pxSeg({x: x0, y: 500}, {x: x0 + (side ? 18 : -18), y: -40}, 70, 46);
      fr += pxSeg({x: x0 + (side ? 14 : -14), y: 60}, {x: x0 + (side ? 170 : -170), y: -10}, 18, 6);
      fr += pxSeg({x: x0 + (side ? 90 : -90), y: 26}, {x: x0 + (side ? 140 : -140), y: 70}, 6, 2);
      let lv = ''; for (let k = 0; k < 34; k++) { const t = rnd(), bx = x0 + (side ? 1 : -1) * (30 + t * 150), by = 60 - t * 70 + (rnd() - .5) * 50, a = (rnd() - .5) * 80; lv += `<ellipse cx="${pxF(bx)}" cy="${pxF(by)}" rx="${pxF(5 + rnd() * 4)}" ry="${pxF(2.4 + rnd() * 1.6)}" transform="rotate(${pxF(a)} ${pxF(bx)} ${pxF(by)})"/>`; }
      L.front += `<g fill="${P.fig}">${lv}</g>`;
      let gr = ''; for (let k = 0; k < 26; k++) { const x = (side ? 600 : -100) + rnd() * 300, y = 476; gr += pxSeg({x, y}, {x: x + (rnd() - .5) * 40, y: y - 30 - rnd() * 60}, 4, .8); }
      L.front += path(fr + gr, P.fig);
    }
  }
  // Claudes rekvisitter
  let firstFire = null;
  (sc.props || []).slice(0, 3).forEach((p, k) => {
    if (p.type === 'moon') return;
    const x = PX_AT[p.at] || [140, 660, 520][k];
    if (p.type === 'fire' && !firstFire) firstFire = {x};
    L.near += pxProp(p, x, G - 2, P, rnd, sc, Math.max(.5, Math.min(1.8, (inside ? 1 : .9) * FH / 196)));
  });
  // lysstriber fra solen gennem skov og landskab
  if (!inside && ['forest', 'field', 'garden', 'village', 'road', 'castle', 'mountains'].includes(S) && sc.time !== 'night' && (sc.weather === 'clear' || sc.weather === 'fog')) {
    const sy = sc.time === 'day' ? 86 : hor - 22; let rays = '';
    for (let k = 0; k < 6; k++) { const a = -380 + k * 150 + rnd() * 60, w = 30 + rnd() * 70; rays += `<path d="M${pxF(sunX)} ${sy}L${pxF(sunX + a)} ${G}L${pxF(sunX + a + w)} ${G}Z" fill="url(#${id}ray)" opacity="${pxF(.35 + rnd() * .4)}"/>`; }
    L.rays += rays;
  }
  if (!inside && S !== 'space') { L.far2 += `<rect x="-140" y="${hor - 140}" width="1080" height="${G - hor + 150}" fill="url(#${id}haze)"/>`; L.mid += `<rect x="-140" y="${hor - 60}" width="1080" height="${G - hor + 60}" fill="url(#${id}haze)" opacity=".55"/>`; }
  // figurer
  const cast = (sc.cast || []).slice(0, 4), used = {};
  cast.forEach((m, k) => {
    const c = castInfo[m.name] || {kind: 'girl', color: '#b5563c'};
    let x = PX_AT[m.at] || [300, 500, 400, 600][k];
    while (used[Math.round(x / 40)]) x += 70; used[Math.round(x / 40)] = 1;
    const flip = m.facing ? m.facing === 'left' : x > 400;
    const back = m.depth === 'back' && sc.shot !== 'far', H = back ? FH * .58 : FH, gy = back ? G - FH * .17 : G + 2;
    const Pf = back ? {...P, fig: pxMix(P.fig, P.midL, .45)} : P;
    const lx = lightX == null ? sunX : lightX, dx = lx > x ? 1.6 : -1.6;
    const rim = S === 'space' || (sc.weather !== 'clear' && sc.weather !== 'fog' && !firstFire) ? null : {c: firstFire ? '#ffb35c' : sc.time === 'night' ? '#9fb3e0' : pxMix(P.hor, '#ffffff', sc.time === 'day' ? .4 : .2), o: back ? .35 : .62, dx: (firstFire ? (firstFire.x > x ? 1.8 : -1.8) : dx)};
    L[back ? 'mid' : 'near'] += pxFigure({kind: c.kind, mark: c.mark, color: c.color, pose: m.pose}, x, gy, H, Pf, flip, opts.names === false ? '' : (c.kind === 'bird' ? '' : m.name), rim, back);
  });
  // vejr
  let wx = '';
  if (inside || S === 'cave') sc = {...sc, weather: 'clear'};
  if (sc.weather === 'fog') wx += `<rect x="-140" y="${hor - 90}" width="1080" height="200" fill="url(#${id}fog)"/><rect x="-140" y="${G - 60}" width="1080" height="110" fill="url(#${id}fog)" opacity=".7"/>`;
  if (sc.weather === 'rain' || sc.weather === 'storm') { let d = ''; for (let k = 0; k < 160; k++) { const x = -60 + rnd() * 920, y = -20 + rnd() * 480, l = 14 + rnd() * 18; d += `M${pxF(x)} ${pxF(y)}l${pxF(-l * .25)} ${pxF(l)}`; } wx += `<path class="pxRain" d="${d}" stroke="${P.light}" stroke-width="1.2" opacity=".45" stroke-linecap="round"/>`; }
  if (sc.weather === 'storm') wx += `<path d="M${pxF(sunX)} 0l-26 70h20l-30 80 52-96h-22l24-54Z" fill="#f4f1ff" opacity=".85"/>`;
  if (sc.weather === 'snow') { let s = ''; for (let k = 0; k < 120; k++) s += `<circle cx="${pxF(-60 + rnd() * 920)}" cy="${pxF(rnd() * 460)}" r="${pxF(1 + rnd() * 2.2)}"/>`; wx += `<g class="pxSnow" fill="#fff" opacity=".8">${s}</g>`; }
  const lay = (k, dd, sh) => `<g class="pxL" data-d="${dd}"${sh ? ` filter="url(#${id}sh)"` : ''}>${L[k]}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${pxEsc(opts.alt || '')}">${defs}<g class="pxCam">${lay('sky', .04)}${lay('far', .12)}${lay('far2', .25, 1)}${lay('mid', .5, 1)}${lay('rays', .6)}${lay('near', .8, 1)}${lay('front', 1.25, 1)}</g>${wx}<rect width="800" height="450" fill="url(#${id}vig)"/><rect width="800" height="450" filter="url(#${id}gr)" opacity=".07"/></svg>`;
}


/* --- planen fra Claude --- */
function pxNormPlan(o) {
  const str = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
  const arr = (v, n) => (Array.isArray(v) ? v : []).slice(0, n);
  const one = (v, list, d) => (list.includes(v) ? v : d);
  const chars = arr(o.characters, 5).map(c => ({name: str(c && c.name, 30), role: str(c && c.role, 120), kind: one(c && c.kind, PXV.KINDS, 'girl'),
    mark: one(c && c.mark, PXV.MARKS, 'none'), color: /^#[0-9a-f]{6}$/i.test(c && c.color) ? c.color : '#b5563c'})).filter(c => c.name);
  const byName = n => chars.find(c => c.name.toLowerCase() === String(n || '').trim().toLowerCase());
  const scenes = arr(o.scenes, 6).map(x => x && ({
    title: str(x.title, 30), caption: str(x.caption, 260), quote: str(x.quote, 320),
    setting: one(x.setting, PXV.SETTINGS, 'field'), shot: one(x.shot, PXV.SHOTS, ''), time: one(x.time, PXV.TIMES, 'day'), weather: one(x.weather, PXV.WEATHER, 'clear'), mood: one(x.mood, PXV.MOODS, 'calm'),
    cast: arr(x.cast, 3).map(m => m && byName(m.name) ? {name: byName(m.name).name, pose: one(m.pose, PXV.POSES, 'stand'), at: one(m.at, PXV.AT, ''), depth: m.depth === 'back' ? 'back' : 'front', facing: m.facing === 'left' || m.facing === 'right' ? m.facing : ''} : null).filter(Boolean),
    props: arr(x.props, 3).map(p => p && PXV.PROPS.includes(p.type) ? {type: p.type, at: one(p.at, PXV.AT, ''), key: !!p.key} : null).filter(Boolean)
  })).filter(x => x && x.caption);
  if (scenes.length < 2) throw new Error('plan');
  scenes.forEach((x, k) => { if (!x.title) x.title = 'Del ' + (k + 1); });
  return {
    characters: chars,
    relations: arr(o.relations, 6).map(r => r && byName(r.a) && byName(r.b) && byName(r.a) !== byName(r.b) ? {a: byName(r.a).name, b: byName(r.b).name, label: str(r.label, 30)} : null).filter(Boolean),
    scenes,
    change: o.change && o.change.before && o.change.after ? {before: str(o.change.before, 160), after: str(o.change.after, 160)} : null,
    words: arr(o.words, 6).map(w => ({word: str(w && w.word, 40), explanation: str(w && w.explanation, 200)})).filter(w => w.word && w.explanation),
    questions: arr(o.questions, 4).map(q => ({q: str(q && q.q, 220), a: str(q && q.a, 300)})).filter(q => q.q)
  };
}
async function pxMakePlan(i, summary, s) {
  const c = chapters[i], txt = chapterText(c), body = txt.length > 15000 ? txt.slice(0, 11000) + ' […] ' + txt.slice(-4000) : txt;
  const L = JSON.stringify;
  const r = await s(`Du laver "Kapitlet i billeder": en række stemningsfulde billeder (tegnet som silhuetter af en tegnemaskine), der hjælper en skoleelev med læsevanskeligheder til at forstå og huske ét kapitel i en bog.
Læs kapitlet og resuméet, og svar KUN med ét JSON-objekt (ingen forklaring):
{
 "characters": [ {"name": "navn", "role": "hvem personen er, kort dansk sætning (højst 12 ord)", "kind": én af ${L(PXV.KINDS)}, "mark": én af ${L(PXV.MARKS)}, "color": "#rrggbb"} ],
 "relations": [ {"a": "navn", "b": "navn", "label": "forholdet på dansk, højst 4 ord, fx 'søskende', 'bedste venner', 'jager'"} ],
 "scenes": [ {
   "title": "1-3 ord til en tidslinje",
   "caption": "1-2 korte, letlæste danske sætninger (højst 25 ord) om hvad der sker",
   "quote": "én sætning kopieret ORDRET fra kapitlets tekst (samme sprog som bogen, 6-30 ord), der passer til billedet",
   "setting": én af ${L(PXV.SETTINGS)},
   "shot": én af ${L(PXV.SHOTS)} – billedudsnittet: "close" (tæt på én person, til følelser og vigtige øjeblikke), "medium" (personer fra knæene og op, til samtaler), "wide" (hele personer i omgivelserne), "far" (små personer i et stort landskab, til rejser, ensomhed eller et nyt sted), "low" (set nedefra, til noget stort, truende eller modigt)
   "time": én af ${L(PXV.TIMES)}, "weather": én af ${L(PXV.WEATHER)}, "mood": én af ${L(PXV.MOODS)},
   "cast": [ {"name": "navn fra characters", "pose": én af ${L(PXV.POSES)}, "at": én af ${L(PXV.AT)}, "facing": "left" eller "right", "depth": "front" eller "back" (back = længere væk i billedet)} ],
   "props": [ {"type": én af ${L(PXV.PROPS)}, "at": én af ${L(PXV.AT)}, "key": true hvis tingen er vigtig for handlingen} ]
 } ],
 "change": {"before": "hvordan det var i starten af kapitlet (dansk, højst 15 ord)", "after": "hvordan det er til sidst (dansk, højst 15 ord)"},
 "words": [ {"word": "svært ord fra kapitlet", "explanation": "enkel dansk forklaring, højst 15 ord"} ],
 "questions": [ {"q": "spørgsmål om kapitlet på dansk", "a": "kort svar"} ]
}
Krav:
- 4-6 scener i rækkefølge, som fortæller hele kapitlet. 2-5 personer (de vigtigste; dyr tæller også). 1-3 personer i hver scene, og kun personer fra "characters".
- "kind": girl/boy for børn og unge, woman/man for voksne, oldwoman/oldman for gamle, creature for trolde, monstre og uhyrer.
- "mark" og "color" skal gøre personerne lette at kende fra hinanden: giv dem forskellige kendetegn og tydeligt forskellige, lidt dæmpede farver. Brug det, teksten fortæller om tøj og udseende.
- "setting": vælg det nærmeste. Brug "room" for alle rum i et hus, "school" for klasseværelser. "at" og "facing": placér personerne, så de vender mod hinanden, når de taler sammen.
- Skift mellem billedudsnittene, så to scener i træk sjældent har det samme – brug mindst tre forskellige. Brug højst 2 personer i "close" og "medium".
- "props": højst 3, og kun ting, der betyder noget i scenen.
- "quote" skal stå ordret i teksten – ret ikke i stavning eller tegnsætning. Find hellere en kortere sætning end at omskrive.
- 1-4 relationer, 3-5 svære ord, 2-3 spørgsmål.
- Hold det venligt og egnet for børn: ingen blod eller voldsomme detaljer.

Kapitel: ${c.title}
Resumé: ${summary}

Kapitlets tekst:
"""
${body}
"""`, {modelTier: 'default'});
  const m = String(r.text || '').match(/\{[\s\S]*\}/);
  if (!m) throw new Error('plan');
  return pxNormPlan(JSON.parse(m[0]));
}
/* citatet tæller kun, hvis det står i bogen – så findes også linjen, det står på */
function pxFindQuote(q, c) {
  const nrm = t => t.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const want = nrm(q || ''); if (want.split(' ').length < 4) return -1;
  let big = '', glue = false; const at = [];
  for (let li = c.li; li < c.end; li++) {
    let t = lineText(lines[li]); const g = /\p{L}-$/u.test(t);
    if (g) t = t.slice(0, -1);
    const n = nrm(t); if (!n) continue;
    at.push([big.length, li]); big += (glue || !big ? '' : ' ') + n; glue = g;
  }
  const pos = (' ' + big + ' ').indexOf(' ' + want + ' ');
  if (pos < 0) return -1;
  let li = c.li; for (const [p, l] of at) { if (p <= pos) li = l; else break; }
  return li;
}

/* --- visningen --- */
let pxSt = null, pxGen = 0;
const $p = id => document.getElementById(id);
const pxId = (i, text) => rec.key + '~p' + hashKey(sumKey(i) + ':' + text.length).slice(2);
function pxCast(plan) { const m = {}; plan.characters.forEach(c => { m[c.name] = c; }); return m; }
function pxWords(el, text) {
  el.innerHTML = ''; const map = []; let at = 0;
  text.split(/(\s+)/).forEach(part => {
    if (!part) return;
    if (/^\s+$/.test(part)) { el.appendChild(document.createTextNode(part)); at += part.length; return; }
    const sp = document.createElement('span'); sp.className = 'pxw'; sp.textContent = part; el.appendChild(sp);
    map.push([at, sp]); at += part.length;
  });
  return ci => { let hit = null; for (const [a, sp] of map) { if (a <= ci) hit = sp; else break; } map.forEach(([, sp]) => sp.classList.toggle('on', sp === hit)); };
}
function pxClearHi() { document.querySelectorAll('#pxWrap .pxw.on').forEach(x => x.classList.remove('on')); }
function pxShow(k, slow) {
  const st = pxSt; if (!st || !st.plan) return;
  const plan = st.plan, n = plan.scenes.length; k = Math.max(0, Math.min(n - 1, k)); st.k = k;
  const sc = plan.scenes[k];
  const front = st.front === 'pxA' ? 'pxB' : 'pxA', back = st.front;
  const fr = $p(front);
  fr.innerHTML = pxScene({...sc, title: sc.title + k}, pxCast(plan), {alt: sc.caption});
  if (st.noShadow) fr.querySelectorAll('.pxL[filter]').forEach(g => g.removeAttribute('filter'));
  fr.style.transitionDuration = slow ? '1.1s' : '.4s'; $p(back).style.transitionDuration = slow ? '1.1s' : '.4s';
  fr.classList.add('on'); $p(back).classList.remove('on'); st.front = front;
  $p('pxCount').textContent = (k + 1) + ' / ' + n;
  $p('pxPrev').disabled = k === 0; $p('pxNext').disabled = k === n - 1;
  st.hiCap = pxWords($p('pxCap'), sc.caption);
  const li = sc.li;
  if (sc.quote && li >= 0) { $p('pxQuote').classList.remove('hide'); st.hiQ = pxWords($p('pxQuoteT'), sc.quote); }
  else { $p('pxQuote').classList.add('hide'); st.hiQ = null; }
  $p('pxGo').textContent = li >= 0 ? 'Find stedet i bogen' : 'Gå til kapitlet';
  document.querySelectorAll('#pxTl li').forEach((el, j) => { el.classList.toggle('pxcur', j === k); el.classList.toggle('pxdone', j < k); });
  st.cam = {t0: performance.now(), dir: k % 2 ? -1 : 1, dur: 9000};
  if (!st.raf) st.raf = requestAnimationFrame(pxCamLoop);
}
function pxCamLoop(now) {
  const st = pxSt; if (!st) return;
  st.raf = requestAnimationFrame(pxCamLoop);
  const fr = $p(st.front); if (!fr || !st.cam) return;
  // langsom enhed: drop skyggerne mellem lagene, så filmen kører jævnt
  if (st.last && !st.noShadow && !document.hidden) { st.slow = now - st.last > 30 ? (st.slow || 0) + 1 : 0; if (st.slow > 12) { st.noShadow = true; document.querySelectorAll('#pxWrap .pxL[filter]').forEach(g => g.removeAttribute('filter')); } }
  st.last = now;
  const still = reducedMQ.matches;
  const t = Math.min(1, (now - st.cam.t0) / (st.play ? st.cam.dur : 14000)), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const amp = still ? 0 : st.play ? 46 : 14, zoom = still ? 1 : 1 + (st.play ? .07 : .02) * e;
  const cam = fr.querySelector('.pxCam'); if (!cam) return;
  cam.setAttribute('transform', `translate(400 260) scale(${zoom.toFixed(4)}) translate(-400 -260)`);
  fr.querySelectorAll('.pxL').forEach(g => g.setAttribute('transform', `translate(${(st.cam.dir * (e - .5) * 2 * amp * +g.dataset.d).toFixed(2)} 0)`));
}
function pxSpeak(text, hi, lang, onEnd) {
  if (!synth) { if (onEnd) setTimeout(onEnd, Math.max(3500, text.length * 75)); return; }
  speak(text, {lang, rate: .95, onWord: ci => { if (hi) hi(ci); }, onEnd: () => { pxClearHi(); if (onEnd) onEnd(); }});
}
function pxStop() {
  const st = pxSt; pxGen++; sayId++; if (synth) synth.cancel(); pxClearHi();
  if (st) { st.play = false; clearTimeout(st.timer); }
  $p('pxPlay').textContent = '▶ Afspil som film'; $p('pxStage').classList.remove('playing');
  $p('pxSay').textContent = '▶ Læs op'; delete $p('pxSay').dataset.on;
}
function pxPlay() {
  const st = pxSt; if (!st || !st.plan) return;
  if (st.play) { pxStop(); return; }
  pxStop(); st.play = true; const my = pxGen;
  $p('pxPlay').textContent = '■ Stop filmen'; $p('pxStage').classList.add('playing');
  const n = st.plan.scenes.length;
  const step = k => {
    if (my !== pxGen || pxSt !== st) return;
    pxShow(k, true);
    const text = st.plan.scenes[k].caption;
    st.cam.dur = Math.max(7000, text.length * 95 / S.rate + 2500);
    let done = false;
    const next = () => {
      if (done || my !== pxGen) return; done = true; clearTimeout(st.timer);
      st.timer = setTimeout(() => { if (my !== pxGen) return; if (k + 1 < n) step(k + 1); else { pxStop(); $p('pxStatus').textContent = 'Slut på filmen. Tryk på et billede i tidslinjen for at se det igen.'; } }, 1400);
    };
    clearTimeout(st.timer);
    st.timer = setTimeout(next, text.length * 120 / S.rate + 4000);   // hvis stemmen ikke melder tilbage
    pxSpeak(text, st.hiCap, 'da', next);
  };
  $p('pxStatus').textContent = '';
  step(st.k >= n - 1 ? 0 : st.k);
}
function pxSay() {
  const st = pxSt; if (!st || !st.plan) return;
  if ($p('pxSay').dataset.on) { pxStop(); return; }
  pxStop(); const my = pxGen, sc = st.plan.scenes[st.k];
  $p('pxSay').dataset.on = '1'; $p('pxSay').textContent = '■ Stop';
  pxSpeak(sc.caption, st.hiCap, 'da', () => {
    if (my !== pxGen) return;
    if (sc.quote && st.hiQ) setTimeout(() => { if (my === pxGen) pxSpeak(sc.quote, st.hiQ, bookLang(), () => { if (my === pxGen) pxStop(); }); }, 450);
    else pxStop();
  });
}
function pxMap(plan) {
  const cs = plan.characters, n = cs.length; if (!n) return '';
  const W = 420, H = n > 2 ? 230 : 130, pos = {};
  cs.forEach((c, k) => { const a = -Math.PI / 2 + k * 2 * Math.PI / n + (n === 2 ? Math.PI / 2 : 0); pos[c.name] = n === 1 ? [W / 2, H / 2] : [W / 2 + Math.cos(a) * (n === 2 ? 130 : 150), H / 2 + Math.sin(a) * (n === 2 ? 0 : 72)]; });
  let s = `<svg viewBox="0 0 ${W} ${H + 24}" class="pxmapsvg" role="img" aria-label="Hvem hører sammen med hvem">`;
  plan.relations.forEach(r => { const [x1, y1] = pos[r.a], [x2, y2] = pos[r.b]; s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--line)" stroke-width="2"/>`; });
  plan.relations.forEach(r => { const [x1, y1] = pos[r.a], [x2, y2] = pos[r.b], mx = (x1 + x2) / 2, my = (y1 + y2) / 2, w = Math.min(150, r.label.length * 7.4 + 16);
    s += `<rect x="${mx - w / 2}" y="${my - 11}" width="${w}" height="22" rx="11" fill="var(--panel)" stroke="var(--line)"/><text x="${mx}" y="${my + 4.5}" text-anchor="middle" font-size="12.5" fill="var(--soft)">${pxEsc(r.label)}</text>`; });
  cs.forEach(c => { const [x, y] = pos[c.name]; s += `<circle cx="${x}" cy="${y}" r="21" fill="${pxMix(c.color, '#1b1e2b', .25)}"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">${pxEsc(c.name[0].toUpperCase())}</text><text x="${x}" y="${y + 39}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">${pxEsc(c.name)}</text>`; });
  return s + '</svg>';
}
function pxRender() {
  const st = pxSt, plan = st.plan;
  $p('pxBody').classList.remove('hide');
  $p('pxTl').style.setProperty('--n', plan.scenes.length);
  $p('pxTl').innerHTML = plan.scenes.map((x, k) => `<li><button data-pxk="${k}"><i></i><span>${pxEsc(x.title)}</span></button></li>`).join('');
  $p('pxMap').innerHTML = pxMap(plan);
  $p('pxPeople').innerHTML = plan.characters.map(c => `<div class="pxperson"><i style="background:${pxMix(c.color, '#1b1e2b', .25)}"></i><div><b>${pxEsc(c.name)}</b><span>${pxEsc(c.role)}</span></div></div>`).join('');
  $p('pxChangeBox').classList.toggle('hide', !plan.change);
  if (plan.change) $p('pxChange').innerHTML = `<div class="pxba"><small>I starten</small><p>${pxEsc(plan.change.before)}</p></div><div class="pxarrow" aria-hidden="true">→</div><div class="pxba"><small>Til sidst</small><p>${pxEsc(plan.change.after)}</p></div>`;
  $p('pxWords').innerHTML = plan.words.map((w, k) => `<button class="pxword" data-pxword="${k}"><b>${pxEsc(w.word)}</b><span>${pxEsc(w.explanation)}</span></button>`).join('') || '<p class="libnote">Ingen svære ord i dette kapitel.</p>';
  $p('pxQs').innerHTML = plan.questions.map(q => `<details class="pxq"><summary>${pxEsc(q.q)}</summary><p>${pxEsc(q.a || '')}</p></details>`).join('');
  pxShow(st.k || 0);
}
async function pxOpen(i, force) {
  if (reading) stopReading(); stopAuto(); pxStop();
  const st = {i, k: 0, front: 'pxA'}; pxSt = st;
  $p('pxWrap').classList.remove('hide');
  $p('pxTitle').textContent = chapters[i] ? chapters[i].title : '';
  $p('pxBody').classList.add('hide'); $p('pxA').innerHTML = ''; $p('pxB').innerHTML = ''; $p('pxA').classList.remove('on'); $p('pxB').classList.remove('on');
  $p('pxStatus').textContent = 'Henter kapitlets resumé …';
  let text = rec && rec.sums && rec.sums[sumKey(i)];
  if (!text) { await makeSummary(i); text = (rec && rec.sums && rec.sums[sumKey(i)]) || ($('sum' + i) && $('sum' + i).dataset.txt) || extractSummary(chapterText(chapters[i])); }
  if (pxSt !== st) return;
  st.id = rec ? pxId(i, text) : null;
  let saved = null;
  if (!force && st.id) { const d = await comicLoad(st.id); if (d && d.v === 2 && d.plan) saved = d.plan; }
  if (pxSt !== st) return;
  if (saved) { try { st.plan = pxNormPlan(saved); } catch (e) { st.plan = null; } }
  if (!st.plan) {
    const s = await sampler();
    if (!s) { $p('pxStatus').textContent = 'Billederne kræver Claude – åbn siden fra claude.ai, mens du er logget ind.'; return; }
    $p('pxStatus').textContent = 'Claude læser kapitlet og vælger billederne … (det tager et halvt minuts tid)';
    try { st.plan = await pxMakePlan(i, text, s); }
    catch (e) { if (pxSt === st) $p('pxStatus').textContent = e && e.code === 'rate_limited' ? 'Claude har travlt lige nu – prøv igen om lidt.' : e && e.code === 'not_granted' ? 'Claude har ikke fået lov – åbn siden fra claude.ai.' : 'Billederne kunne ikke laves. Prøv "Lav igen".'; return; }
    if (pxSt !== st) return;
    if (st.id) {
      const d = {kind: 'comic', v: 2, book: rec ? rec.key : '', plan: st.plan};
      LS.set('lh-comic:' + st.id, d);
      if (Store.col) persist(Store.col.doc(st.id), d);
      if (rec) { rec.comics = rec.comics || []; if (!rec.comics.includes(st.id)) { rec.comics.push(st.id); recSave(); } }
    }
  }
  const c = chapters[i];
  const AUTO = ['wide', 'medium', 'far', 'close', 'wide', 'low'];
  st.plan.scenes.forEach((sc, k) => { sc.li = pxFindQuote(sc.quote, c); if (sc.li < 0) sc.quote = ''; if (!sc.shot) sc.shot = sc.cast.length > 2 ? 'wide' : AUTO[k % AUTO.length]; });
  $p('pxStatus').textContent = '';
  pxRender();
}
function pxClose() { pxStop(); if (pxSt && pxSt.raf) cancelAnimationFrame(pxSt.raf); pxSt = null; $p('pxWrap').classList.add('hide'); }
$p('pxClose').onclick = pxClose;
$p('pxPlay').onclick = pxPlay;
$p('pxSay').onclick = pxSay;
$p('pxNew').onclick = () => { if (pxSt) pxOpen(pxSt.i, true); };
$p('pxPrev').onclick = () => { if (pxSt) { pxStop(); pxShow(pxSt.k - 1); } };
$p('pxNext').onclick = () => { if (pxSt) { pxStop(); pxShow(pxSt.k + 1); } };
$p('pxGo').onclick = () => {
  if (!pxSt) return; const sc = pxSt.plan.scenes[pxSt.k], li = sc.li >= 0 ? sc.li : chapters[pxSt.i].li;
  pxClose(); goLine(li); if (sc.li >= 0) toast('Her står det i bogen', 2500);
};
$p('pxWrap').addEventListener('click', e => {
  if (e.target.id === 'pxWrap') { pxClose(); return; }
  const b = e.target.closest('button'); if (!b || !pxSt) return;
  if (b.dataset.pxk !== undefined) { pxStop(); pxShow(+b.dataset.pxk); }
  else if (b.dataset.pxword !== undefined) { const w = pxSt.plan.words[+b.dataset.pxword]; pxStop(); speak(w.word + '. ' + w.explanation, {lang: 'da'}); }
});
document.addEventListener('keydown', e => {
  if (!pxSt || $p('pxWrap').classList.contains('hide') || e.target.matches('input,textarea')) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); pxStop(); pxShow(pxSt.k + 1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); pxStop(); pxShow(pxSt.k - 1); }
});
return {open: pxOpen, close: pxClose, isOpen: () => !!pxSt && !$p('pxWrap').classList.contains('hide')};

})(); }
};
