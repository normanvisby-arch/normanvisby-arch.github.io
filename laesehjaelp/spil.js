/* Læsehjælp – "Læsestjerne": et læsespil.
   Indlæses af index.html, som kalder window.LHGame(E). E giver adgang til bogen og nogle få funktioner via getters.
   Spillet har sin egen position i bogen pr. spiller og rører ikke læserens lineal, lektie eller samtale. */
window.LHGame = function (E) {
'use strict';
const G$ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const today = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return today(d); };
const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const cleanW = t => String(t).replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');

if (!document.getElementById('lgFont')) {
  const l = document.createElement('link'); l.id = 'lgFont'; l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap'; document.head.appendChild(l);
}
/* ---------------- udseende ---------------- */
const CSS = `
.lg{position:fixed;inset:0;z-index:60;color:#fff;font-family:'Atkinson Hyperlegible',system-ui,sans-serif;overflow:hidden;display:flex;flex-direction:column;
  background:radial-gradient(1100px 650px at 15% -10%,#6a46e0 0%,transparent 60%),radial-gradient(800px 600px at 110% 0%,rgba(255,107,154,.28) 0%,transparent 60%),linear-gradient(180deg,#261c69,#130e38);}
.lg.hide{display:none}
.lg::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.55;background-image:radial-gradient(1.5px 1.5px at 12% 22%,#fff 50%,transparent 51%),radial-gradient(1.2px 1.2px at 68% 12%,#fff 50%,transparent 51%),radial-gradient(1.6px 1.6px at 85% 48%,#ffe9a0 50%,transparent 51%),radial-gradient(1.2px 1.2px at 32% 78%,#fff 50%,transparent 51%),radial-gradient(1.4px 1.4px at 52% 40%,#cfe1ff 50%,transparent 51%),radial-gradient(1.1px 1.1px at 92% 86%,#fff 50%,transparent 51%),radial-gradient(1.3px 1.3px at 6% 62%,#fff 50%,transparent 51%);animation:lgTw 6s ease-in-out infinite alternate}
@keyframes lgTw{to{opacity:.25}}
.lg *{box-sizing:border-box}
.lg h1,.lg h2,.lg h3,.lg .fd{font-family:Fredoka,'Atkinson Hyperlegible',system-ui,sans-serif;letter-spacing:.01em}
.lg-top{position:relative;z-index:2;flex:none;display:flex;align-items:center;gap:8px;padding:14px 16px 6px;flex-wrap:wrap}
.lg.touch .lg-top{padding-top:max(46px,env(safe-area-inset-top,0px))}
.lg-chip{display:inline-flex;align-items:center;gap:7px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);padding:6px 12px;border-radius:999px;font:600 15px Fredoka,system-ui,sans-serif;color:#fff;min-height:38px}
button.lg-chip{cursor:pointer}
.lg-chip .av{font-size:20px;line-height:1}
.lg-xp{width:74px;height:8px;border-radius:9px;background:rgba(255,255,255,.18);overflow:hidden}
.lg-xp i{display:block;height:100%;background:linear-gradient(90deg,#ffd23f,#ff9f1c);border-radius:9px;transition:width .8s cubic-bezier(.2,.8,.2,1)}
.lg-sp{flex:1}
.lg-x{width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;font-size:20px;cursor:pointer}
.lg-body{position:relative;flex:1;min-height:0;overflow:auto;padding:6px 18px 30px;-webkit-overflow-scrolling:touch}
.lg-wrap{max-width:980px;margin:0 auto;display:flex;flex-direction:column;gap:18px}
.lg-in{animation:lgIn .38s cubic-bezier(.2,.8,.2,1)}
@keyframes lgIn{from{opacity:0;transform:translateY(14px) scale(.985)}}
.lg-btn{font:600 19px Fredoka,system-ui,sans-serif;border:0;border-radius:18px;padding:14px 24px;min-height:56px;background:#ffd23f;color:#1d1b4f;box-shadow:0 6px 0 #c49b12,0 12px 26px rgba(0,0,0,.28);cursor:pointer;transition:transform .08s,box-shadow .08s;display:inline-flex;align-items:center;justify-content:center;gap:10px}
.lg-btn:active{transform:translateY(4px);box-shadow:0 2px 0 #c49b12,0 6px 12px rgba(0,0,0,.2)}
.lg-btn.ghost{background:rgba(255,255,255,.1);color:#fff;box-shadow:inset 0 0 0 2px rgba(255,255,255,.25)}
.lg-btn.ghost:active{transform:translateY(2px)}
.lg-btn.mint{background:#2ee6b6;box-shadow:0 6px 0 #17a881,0 12px 26px rgba(0,0,0,.28)}
.lg-btn:disabled{opacity:.45;cursor:default}
.lg-btn:focus-visible,.lg-x:focus-visible,.lg-card:focus-visible,.lg-opt:focus-visible{outline:3px solid #ffd23f;outline-offset:3px}
.lg-hero{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
.lg-hero h1{margin:0;font-size:clamp(28px,4.4vw,42px);line-height:1.1}
.lg-hero p{margin:6px 0 0;opacity:.85;font-size:17px}
.lg-goal{margin-left:auto;display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.08);border-radius:20px;padding:10px 16px}
.lg-goal b{font:600 18px Fredoka,system-ui,sans-serif;display:block}
.lg-goal small{opacity:.8}
.lg-modes{display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:16px}
.lg-card{position:relative;text-align:left;border:0;border-radius:26px;padding:20px 20px 18px;color:#fff;cursor:pointer;min-height:190px;display:flex;flex-direction:column;gap:6px;box-shadow:0 14px 30px rgba(0,0,0,.3);transition:transform .15s;overflow:hidden;font:inherit}
.lg-card:hover{transform:translateY(-3px)}
.lg-card:active{transform:scale(.98)}
.lg-card .ic{font-size:44px;line-height:1;filter:drop-shadow(0 4px 8px rgba(0,0,0,.25))}
.lg-card h3{margin:6px 0 0;font-size:24px}
.lg-card p{margin:0;opacity:.92;font-size:15.5px;line-height:1.4}
.lg-card .best{margin-top:auto;font:600 14px Fredoka,system-ui,sans-serif;background:rgba(0,0,0,.18);align-self:flex-start;padding:5px 10px;border-radius:999px}
.lg-card.c1{background:linear-gradient(135deg,#ff7a59,#ff3d7f)}
.lg-card.c2{background:linear-gradient(135deg,#22c1ee,#3d5afe)}
.lg-card.c3{background:linear-gradient(135deg,#a259ff,#e94dd8)}
.lg-card.c4{background:linear-gradient(135deg,#ffb020,#ff5e3a)}
.lg-card.c5{background:linear-gradient(135deg,#1fbf8f,#1f8bff)}
.lg-card.c6{background:linear-gradient(135deg,#ff7a45,#c13cff)}
.lg-bane.c6{background:linear-gradient(135deg,#ff7a45,#c13cff)}
.lg-run.stack .lg-sctl.r{flex-direction:row}.lg-run.stack{height:clamp(380px,min(76vh,calc(100vh - 200px),160vw),860px)}
.lg-next{margin:4px auto 8px;text-align:center;font-size:17px;opacity:.9;min-height:22px}.lg-next b{background:rgba(255,255,255,.14);padding:2px 10px;border-radius:10px}
.lg-bombar{display:inline-block;width:64px;height:10px;border-radius:6px;background:rgba(255,255,255,.2);overflow:hidden;vertical-align:middle}
.lg-bombar i{display:block;height:100%;width:100%;background:#2ee6b6;transition:width .25s linear,background .3s}
.lg-ghost{font:600 13px Fredoka,system-ui,sans-serif;opacity:.9;margin-left:4px}
.lg-clock.hot{background:linear-gradient(90deg,#ff6b6b,#ff3d7f)}
.lg-clock.gone{opacity:.65}
.lg-rules{text-align:left;line-height:1.55;font-weight:500}
@media(max-width:640px){.lg-bombar{width:44px}.lg-rules{font-size:14px}}
.lg-card.soon{filter:saturate(.35);opacity:.75}
.lg-card::after{content:"";position:absolute;right:-40px;top:-40px;width:150px;height:150px;border-radius:50%;background:rgba(255,255,255,.12)}
.lg-src{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:14.5px;opacity:.9}
.lg-src .lg-chip{font-size:14px}
.lg-players{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
.lg-pl{border:0;border-radius:22px;background:rgba(255,255,255,.1);color:#fff;padding:18px 10px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;font:600 18px Fredoka,system-ui,sans-serif;box-shadow:inset 0 0 0 2px rgba(255,255,255,.14)}
.lg-pl .av{font-size:50px;line-height:1.1}
.lg-pl small{font:500 13px 'Atkinson Hyperlegible',sans-serif;opacity:.8}
.lg-pl.add{border:2px dashed rgba(255,255,255,.3);background:transparent;box-shadow:none}
.lg-avs{display:flex;flex-wrap:wrap;gap:10px}
.lg-avs button{font-size:38px;width:66px;height:66px;border-radius:18px;border:0;background:rgba(255,255,255,.1);cursor:pointer}
.lg-avs button[aria-pressed=true]{background:#ffd23f;box-shadow:0 0 0 4px rgba(255,210,63,.35)}
.lg-input{font:600 22px Fredoka,system-ui,sans-serif;padding:14px 16px;border-radius:16px;border:0;width:min(420px,100%);color:#1d1b4f;background:#fff}
.lg-panel{background:rgba(255,255,255,.08);border-radius:26px;padding:22px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}
.lg-hud{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.lg-hud .lg-chip{font-size:17px}
.lg-timer{flex:1;min-width:120px;height:14px;border-radius:9px;background:rgba(255,255,255,.15);overflow:hidden}
.lg-timer i{display:block;height:100%;background:linear-gradient(90deg,#2ee6b6,#ffd23f,#ff6b6b);transform-origin:left;transition:transform .25s linear}
.lg-combo{font:700 20px Fredoka,system-ui,sans-serif;color:#ffd23f;min-width:58px;text-align:center}
.lg-combo:empty{display:none}
.lg-banners{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.lg-combo.pop{animation:lgPop .35s}
@keyframes lgPop{40%{transform:scale(1.45)}}
.lg-stage{position:relative;background:#fffdf6;color:#1d1b4f;border-radius:28px;padding:28px 26px;min-height:150px;display:flex;align-items:center;justify-content:center;text-align:center;box-shadow:0 18px 40px rgba(0,0,0,.35)}
.lg-sent{font-size:clamp(22px,3.2vw,30px);line-height:1.5;transition:filter .25s,opacity .25s;font-family:'Atkinson Hyperlegible',system-ui,sans-serif}
.lg-sent.hidden{filter:blur(12px);opacity:.35}
.lg-q{font:600 20px Fredoka,system-ui,sans-serif;text-align:center;margin:4px 0 0}
.lg-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px}
.lg-opt{font:700 clamp(22px,3vw,28px) 'Atkinson Hyperlegible',system-ui,sans-serif;border:0;border-radius:22px;padding:18px 14px;min-height:76px;background:#fff;color:#1d1b4f;cursor:pointer;box-shadow:0 6px 0 #c9c3e6,0 10px 22px rgba(0,0,0,.25);transition:transform .08s}
.lg-opt:active{transform:translateY(3px)}
.lg-opt.ok{background:#2ee6b6;box-shadow:0 6px 0 #17a881;animation:lgPop .35s}
.lg-opt.bad{background:#ff8a8a;box-shadow:0 6px 0 #d55;animation:lgShake .4s}
.lg-opt.dim{opacity:.45}
@keyframes lgShake{20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}
.lg-float{position:fixed;pointer-events:none;font:700 26px Fredoka,system-ui,sans-serif;color:#ffd23f;text-shadow:0 3px 10px rgba(0,0,0,.4);animation:lgFloat 1s ease-out forwards;z-index:70}
@keyframes lgFloat{to{transform:translateY(-70px);opacity:0}}
.lg-count{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:700 120px Fredoka,system-ui,sans-serif;color:#ffd23f;text-shadow:0 8px 30px rgba(0,0,0,.4);z-index:5;pointer-events:none}
.lg-count span{animation:lgCount .8s ease-out forwards}
@keyframes lgCount{from{transform:scale(1.8);opacity:0}30%{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(.7)}}
.lg-res{text-align:center;display:flex;flex-direction:column;align-items:center;gap:11px}
.lg-stars{display:flex;gap:10px;justify-content:center}
.lg-stars svg{width:clamp(56px,9vw,84px);height:auto;opacity:.22;transform:scale(.6)}
.lg-stars svg.on{opacity:1;animation:lgStar .55s cubic-bezier(.2,1.6,.4,1) forwards}
@keyframes lgStar{from{transform:scale(.2) rotate(-40deg)}to{transform:scale(1) rotate(0)}}
.lg-score{font:700 clamp(44px,7vw,64px) Fredoka,system-ui,sans-serif;color:#ffd23f;line-height:1}
.lg-rows{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;width:100%;max-width:640px}
.lg-row{background:rgba(255,255,255,.08);border-radius:18px;padding:12px}
.lg-row b{display:block;font:700 24px Fredoka,system-ui,sans-serif}
.lg-row small{opacity:.8}
.lg-banner{background:linear-gradient(90deg,#ffd23f,#ff9f1c);color:#1d1b4f;border-radius:18px;padding:12px 18px;font:700 20px Fredoka,system-ui,sans-serif;animation:lgPop .5s}
.lg-lini{display:inline-block}
.lg-lini.bob{animation:lgBob 2.6s ease-in-out infinite}
.lg-lini.jump{animation:lgJump .6s cubic-bezier(.3,1.6,.5,1)}
.lg-lini.wob{animation:lgShake .45s}
@keyframes lgBob{50%{transform:translateY(-6px) rotate(-2deg)}}
@keyframes lgJump{40%{transform:translateY(-22px) scale(1.06)}}
.lg-say{background:#fff;color:#1d1b4f;border-radius:18px;padding:10px 14px;font:600 16px Fredoka,system-ui,sans-serif;position:relative;max-width:320px}
.lg-say.nob::before{display:none}
.lg-say::before{content:"";position:absolute;left:-8px;top:50%;margin-top:-8px;border:8px solid transparent;border-right-color:#fff;border-left:0}
.lg-pass{font-family:'Atkinson Hyperlegible',system-ui,sans-serif;font-size:clamp(21px,2.6vw,27px);line-height:1.85;text-align:left;color:#1d1b4f}
.lg-pass .pw{border-radius:6px;padding:1px 2px;transition:opacity .5s,background .12s}
.lg-pass .pw.cur{background:#ffe27a;box-shadow:0 3px 0 #f0b800}
.lg-pass .pw.gone{opacity:.07}
.lg-gauge{display:flex;align-items:center;gap:14px}
.lg-gauge svg{width:150px;height:auto}
.lg-gauge b{font:700 34px Fredoka,system-ui,sans-serif;display:block;line-height:1}
.lg-veh{font-size:40px}
.lg-badges{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}
.lg-badge{background:rgba(255,255,255,.08);border-radius:20px;padding:14px;text-align:center;font-size:14px}
.lg-badge .bi{font-size:38px;display:block}
.lg-badge b{display:block;font:600 16px Fredoka,system-ui,sans-serif;margin:4px 0 2px}
.lg-badge.lock{opacity:.38;filter:grayscale(1)}
.lg-conf{position:fixed;inset:0;pointer-events:none;z-index:69}
.lg-arena{position:relative;height:clamp(300px,52vh,520px);border-radius:28px;overflow:hidden;background:radial-gradient(500px 260px at 80% 0%,rgba(255,255,255,.14),transparent 70%),linear-gradient(180deg,#3a2a8f 0%,#5b3fd1 60%,#7a5cf0 100%);box-shadow:0 18px 40px rgba(0,0,0,.35)}
.lg-arena::after{content:"";position:absolute;left:0;right:0;bottom:0;height:34px;background:linear-gradient(180deg,#2ee6b6,#17a881);border-top:3px solid #0d7a5f}
.lg-amsg{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:18px;text-align:center;background:rgba(19,14,56,.45)}
.lg-amsg.hide{display:none}
.lg-can{position:absolute;left:10px;bottom:20px;z-index:2;transform-origin:35% 75%}
.lg-can.kick{animation:lgKick .25s}
@keyframes lgKick{40%{transform:rotate(7deg) translateX(-7px)}}
.lg-bub{position:absolute;z-index:3;background:#fffdf6;color:#1d1b4f;border-radius:20px;padding:8px 18px 15px;font:700 clamp(28px,4vw,44px) 'Atkinson Hyperlegible',system-ui,sans-serif;box-shadow:0 10px 24px rgba(0,0,0,.32);white-space:nowrap;user-select:none;-webkit-user-select:none;transition:transform .45s cubic-bezier(.2,.9,.3,1.15),opacity .3s}
.lg-bub.tap{cursor:pointer}
.lg-bub .fuse{position:absolute;left:12px;right:12px;bottom:6px;height:5px;border-radius:4px;background:#e7e3f7;overflow:hidden}
.lg-bub .fuse b{display:block;height:100%;width:100%;animation:lgFuse var(--life) linear .45s forwards;background:#2ee6b6}
@keyframes lgFuse{0%{width:100%;background:#2ee6b6}60%{background:#ffd23f}100%{width:0;background:#ff6b6b}}
.lg-bub.pop{transform:scale(1.35)!important;opacity:0;transition:transform .3s,opacity .3s}
.lg-bub.miss{opacity:0;transform:translateY(70px) rotate(10deg)!important;transition:transform .6s ease-in,opacity .6s}
.lg-spark{position:absolute;z-index:3;width:9px;height:9px;margin:-4px 0 0 -4px;border-radius:50%;animation:lgSpark .55s ease-out forwards;pointer-events:none}
@keyframes lgSpark{to{transform:translate(var(--dx),var(--dy)) scale(.3);opacity:0}}
.lg-heat{position:relative;width:110px;height:26px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden;display:inline-flex;align-items:center;justify-content:center}
.lg-heat i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#ffd23f,#ff6b3d);transition:width .2s}
.lg-heat b{position:relative;font:700 15px Fredoka,system-ui,sans-serif}
.lg-heard{min-height:28px;text-align:center;opacity:.85;font-size:16px}
.lg-run{position:relative;height:clamp(320px,min(68vh,calc(100vh - 190px)),760px);border-radius:28px;overflow:hidden;box-shadow:0 18px 40px rgba(0,0,0,.35);background:#6fc3ff;user-select:none;-webkit-user-select:none}
.lg-run canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.lg-run .lg-sp-surf{position:absolute;right:12px;top:12px;z-index:3}
.lg-run .lg-sp-flow{position:absolute;left:12px;bottom:12px;z-index:3}.lg-run.side .lg-sp-flow{left:auto;right:12px;top:12px;bottom:auto}.lg-run.side .lg-sp-flow.t{bottom:auto}.lg-run.side{height:clamp(200px,min(68vh,calc(100vh - 190px),62vw),640px)}.lg-run.flow .lg-rbig{top:auto;bottom:30%}.lg-run .lg-sp-flow.t{bottom:92px}
.lg-run .lg-amsg{background:rgba(19,14,56,.72)}
.lg-sctl{position:absolute;bottom:14px;z-index:3;display:flex;gap:10px}
.lg-sctl.l{left:14px}.lg-sctl.r{right:14px;flex-direction:column}
.lg-run.side .lg-sctl.r{right:10px;bottom:3px;flex-direction:row}.lg-run.side .lg-sctl button{width:54px;height:min(38px,13vh);font-size:18px;border-radius:12px}
.lg-sctl button{width:64px;height:64px;border-radius:18px;border:0;background:rgba(29,27,79,.55);color:#fff;font-size:26px;touch-action:none}
.lg-sctl button:active{background:rgba(255,210,63,.85);color:#1d1b4f}
.lg-meter{display:inline-flex;gap:3px;vertical-align:middle}
.lg-meter i{width:12px;height:16px;border-radius:4px;background:rgba(255,255,255,.2)}
.lg-meter i.on{background:linear-gradient(#2ee6b6,#17a881);box-shadow:0 0 6px #2ee6b6}
.lg-pow{gap:6px}
.lg-pow span{display:inline-flex;align-items:center;gap:2px}
.lg-pow small{font:600 12px Fredoka,system-ui,sans-serif;opacity:.85}
.lg-multc{font-size:19px!important;transition:transform .2s}
.lg-multc.hot{background:linear-gradient(90deg,#ff9f1c,#ff5e3a);box-shadow:0 0 14px rgba(255,159,28,.6)}
.lg-revive{background:#fffdf6;color:#1d1b4f;border-radius:20px;padding:14px 20px;font:700 clamp(24px,3.4vw,36px) 'Atkinson Hyperlegible',system-ui,sans-serif;max-width:92%;text-align:center;line-height:1.5}
.lg-revive span{padding:0 4px;border-radius:8px;transition:background .2s}
.lg-revive span.ok{background:#b9f3dd;color:#0d5a43}
.lg-revring{width:min(420px,80%);height:10px;border-radius:9px;background:rgba(255,255,255,.2);overflow:hidden}
.lg-revring i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#ff6b6b,#ffd23f);transition:width .2s linear}
.lg-ob{position:relative;height:clamp(420px,70vh,780px);border-radius:28px;overflow:hidden;background:#fffaf0;box-shadow:0 18px 40px rgba(0,0,0,.35)}
.lg-ob-top{position:absolute;left:0;right:0;top:0;height:92px;z-index:4;display:flex;align-items:center;gap:14px;padding:0 14px 0 18px;overflow:hidden;background:linear-gradient(180deg,#5db8ff 0%,#a9dcff 70%,#d6f0ff 100%)}
.lg-ob-city{position:absolute;left:0;right:0;bottom:0;height:42px;opacity:.8;transition:background-position .7s ease-out;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='42' viewBox='0 0 320 42'%3E%3Cg fill='%238f9cff'%3E%3Crect x='0' y='18' width='30' height='24'/%3E%3Crect x='34' y='6' width='22' height='36'/%3E%3Crect x='60' y='22' width='38' height='20'/%3E%3Crect x='102' y='12' width='26' height='30'/%3E%3Crect x='132' y='26' width='30' height='16'/%3E%3Crect x='166' y='2' width='20' height='40'/%3E%3Crect x='190' y='16' width='36' height='26'/%3E%3Crect x='230' y='24' width='24' height='18'/%3E%3Crect x='258' y='9' width='28' height='33'/%3E%3Crect x='290' y='20' width='30' height='22'/%3E%3C/g%3E%3Cg fill='%23b3b6ff'%3E%3Crect x='40' y='12' width='4' height='4'/%3E%3Crect x='48' y='20' width='4' height='4'/%3E%3Crect x='170' y='10' width='4' height='4'/%3E%3Crect x='176' y='22' width='4' height='4'/%3E%3Crect x='264' y='16' width='4' height='4'/%3E%3C/g%3E%3C/svg%3E") repeat-x 0 100%/320px 42px}
.lg-ob-race{position:relative;flex:1;height:40px;z-index:1}
.lg-ob-race .trk{position:absolute;left:20px;right:30px;top:50%;height:10px;margin-top:-5px;border-radius:9px;background:rgba(29,27,79,.28);overflow:hidden}
.lg-ob-race .trk b{display:block;height:100%;width:0;border-radius:9px;background:linear-gradient(90deg,#2ee6b6,#ffd23f);transition:width .3s}
.lg-ob-race .me,.lg-ob-race .gh{position:absolute;top:50%;left:20px;transform:translate(-50%,-58%);font-size:26px;line-height:1;transition:left .3s;filter:drop-shadow(0 2px 4px rgba(0,0,0,.3))}
.lg-ob-race .gh{font-size:22px;opacity:.85;transition:left .25s linear}
.lg-ob-race .fin{position:absolute;right:0;top:50%;transform:translateY(-55%);font-size:24px}
.lg-ob-speedo{position:relative;z-index:1;flex:none;width:146px;height:84px;background:rgba(29,27,79,.85);border-radius:16px;padding:2px 4px}
.lg-ob-speedo svg{display:block;width:100%;height:100%}
.lg-ob-view{position:absolute;left:0;right:0;top:92px;bottom:0;overflow:hidden;background:linear-gradient(180deg,rgba(255,250,240,0) 0,#fffaf0 30px),repeating-linear-gradient(90deg,rgba(29,27,79,.025) 0 1px,transparent 1px 48px),#fffaf0}
.lg-ob-page{position:relative;padding:14px 26px 600px;transition:transform .55s cubic-bezier(.2,.8,.2,1);will-change:transform}
.lg-ob-text{color:#1d1b4f;font-family:'Atkinson Hyperlegible',system-ui,sans-serif;font-weight:600}
.lg-ob-text .ow{padding:.04em .14em;border-radius:.3em;transition:background .2s,color .25s,opacity .5s;display:inline-block;line-height:1.2}
.lg-ob-text .ow.cur{background:#ffd23f;box-shadow:0 .1em 0 #ff9f1c}
.lg-ob-text .ow.done{color:#17a881;opacity:.5}
.lg-ob-text .ow.skip{color:#8f8bb8;opacity:.55}
.lg-ob-text .ow.eat{animation:owEat .35s ease-out}
@keyframes owEat{40%{transform:scale(1.3) translateY(-.15em)}}
.lg-ob .lg-rail{position:absolute;z-index:0;height:7px;border-radius:5px;background:linear-gradient(#e3e8f0,#97a2b5);box-shadow:0 1px 0 rgba(0,0,0,.15)}
.lg-ob .lg-rail::after{content:"";position:absolute;left:4px;right:4px;top:6px;height:5px;background:repeating-linear-gradient(90deg,#8a7260 0 7px,transparent 7px 22px);opacity:.75}
.lg-ob .lg-rail.on{background:linear-gradient(#ffe27a,#ffb020);box-shadow:0 0 10px rgba(255,176,32,.6)}
.lg-ob-me,.lg-ob-gh{position:absolute;left:0;top:0;will-change:transform;pointer-events:none}
.lg-ob-me{z-index:3;transition:transform .3s cubic-bezier(.3,.9,.3,1)}
.lg-ob-me .av{display:block;font-size:var(--avs);line-height:1.05;text-align:center;animation:lgBob .9s ease-in-out infinite}
.lg-ob-me .board{display:block;height:calc(var(--avs) * .17);margin:-.05em -.2em 0;border-radius:99px;background:linear-gradient(90deg,#ff5e3a,#ffb020);box-shadow:0 3px 6px rgba(0,0,0,.25);transition:box-shadow .2s}
.lg-ob-me.hop .av{animation:obHop .5s ease-out}
@keyframes obHop{35%{transform:translateY(-.9em) rotate(-14deg)}70%{transform:translateY(.05em) rotate(4deg)}}
.lg-ob-me.hit .av{animation:lgShake .45s}
.lg-ob-me.danger .board{box-shadow:0 0 0 3px #ff6b6b,0 0 16px #ff3d3d}
.lg-ob.turbo .lg-ob-me .board{box-shadow:0 0 0 3px #2ee6b6,0 0 20px #2ee6b6}
.lg-ob-gh{z-index:2;font-size:var(--avs);line-height:1.05;opacity:.7;filter:drop-shadow(0 4px 8px rgba(91,63,209,.45))}
.lg-ob-gh.near{opacity:1;filter:drop-shadow(0 0 10px #ff6b6b)}
.lg-ob.turbo .lg-ob-top::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(100deg,transparent 0 40px,rgba(255,255,255,.55) 40px 44px);animation:obLines .4s linear infinite}
@keyframes obLines{to{background-position:-96px 0}}
.lg-ob.shake{animation:lgShake .4s}
.lg-ob-flash{position:absolute;inset:0;z-index:5;pointer-events:none;background:rgba(255,60,60,.28);opacity:0}
.lg-ob-flash.on{animation:obFlash .5s}
@keyframes obFlash{20%{opacity:1}}
#rLeadC.warn{background:rgba(255,107,107,.35);box-shadow:inset 0 0 0 2px #ff6b6b}
.lg-ob .lg-amsg{background:rgba(19,14,56,.84)}
.lg-rbig{position:absolute;left:0;right:0;top:12px;z-index:6;text-align:center;font:700 clamp(30px,5vw,52px) Fredoka,system-ui,sans-serif;color:#fff;-webkit-text-stroke:2px rgba(29,27,79,.55);text-shadow:0 4px 18px rgba(0,0,0,.45);opacity:0;transform:scale(.6);transition:opacity .2s,transform .25s cubic-bezier(.2,1.6,.4,1);pointer-events:none}
.lg-rbig.show{opacity:1;transform:scale(1)}
.lg-rbig.turbo{color:#2ee6b6}
.lg-rbig.oops{color:#ffb3b3}
@media(max-width:640px){.lg-ob-top{height:70px;gap:8px;padding:0 8px 0 10px}.lg-ob-view{top:70px}.lg-ob-speedo{width:100px;height:62px}.lg-rbig{top:8px}}
.lg-x:disabled{opacity:.35;cursor:default}
.lg-pig{display:inline-block;position:relative;line-height:0}
.lg-pig.bob{animation:lgBob 3s ease-in-out infinite}
.lg-coin{position:absolute;left:50%;top:-34px;width:20px;height:20px;margin-left:-14px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff3b0,#ffd23f 45%,#d39b00);box-shadow:0 0 0 2px #b88000 inset;animation:lgDrop .75s cubic-bezier(.5,0,.8,.5) forwards}
@keyframes lgDrop{0%{transform:translateY(-30px) scale(1.1);opacity:0}20%{opacity:1}80%{transform:translateY(34px) scaleX(.35);opacity:1}100%{transform:translateY(40px) scaleX(.2);opacity:0}}
.lg-pigbar,.lg-pigrow{display:flex;align-items:center;gap:14px;border:0;border-radius:22px;padding:10px 18px 10px 10px;color:#fff;cursor:pointer;text-align:left;font:inherit;background:linear-gradient(135deg,rgba(255,158,196,.28),rgba(255,210,63,.18));box-shadow:inset 0 0 0 2px rgba(255,179,209,.35)}
.lg-pigbar b,.lg-pigrow b{font-size:20px}
.lg-pigbar small,.lg-pigrow small{opacity:.85;font-size:14.5px}
.lg-bar{display:block;height:10px;border-radius:9px;background:rgba(255,255,255,.18);overflow:hidden;margin:6px 0 4px;max-width:420px}
.lg-bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#ff9ec4,#ffd23f);transition:width .8s}
.lg-goalbox{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.lg-goalbox .gi{font-size:52px;line-height:1}
.lg-gifts{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px}
.lg-gift{display:flex;flex-direction:column;gap:8px;background:rgba(255,255,255,.08);border-radius:22px;padding:12px;box-shadow:inset 0 0 0 2px rgba(255,255,255,.1)}
.lg-gift.goal{box-shadow:inset 0 0 0 3px #ffd23f;background:rgba(255,210,63,.12)}
.lg-gift .gb{border:0;background:none;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;font:inherit;padding:4px}
.lg-gift .gi{font-size:44px;line-height:1.1}
.lg-gift b{font:600 16px Fredoka,system-ui,sans-serif;line-height:1.2}
.lg-gift .pr{font:700 18px Fredoka,system-ui,sans-serif;color:#ffd23f}
.lg-gift .tag{font:600 12px Fredoka,system-ui,sans-serif;background:#ffd23f;color:#1d1b4f;border-radius:999px;padding:2px 8px}
.lg-gift .tag.own{background:#ff9ec4}
.lg-gift.add{border:2px dashed rgba(255,255,255,.3);background:transparent;box-shadow:none;color:#fff;cursor:pointer;align-items:center;justify-content:center;font:inherit;text-align:center}
.lg-gift.add small{opacity:.8}
.lg-btn.sm{min-height:44px;padding:8px 14px;font-size:16px;border-radius:14px}
.lg-btn.ghost[aria-pressed=true]{background:#ffd23f;color:#1d1b4f;box-shadow:none}
.lg-orders{display:flex;flex-direction:column;gap:10px}
.lg-order{display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.08);border-radius:18px;padding:10px 14px;flex-wrap:wrap}
.lg-order .gi{font-size:34px}
.lg-order div{flex:1;min-width:150px}
.lg-order b{display:block;font:600 17px Fredoka,system-ui,sans-serif}
.lg-order small{opacity:.8}
.lg-order .st{font:600 14px Fredoka,system-ui,sans-serif;opacity:.9}
.lg-order.givet{opacity:.6}
.lg-seg{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}
.lg-sets{display:flex;flex-direction:column;gap:14px}
.lg-prow{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:6px 0}
.lg-wait{background:#ffd23f;color:#1d1b4f;border-radius:999px;padding:2px 8px;font:600 12px Fredoka,system-ui,sans-serif;opacity:1!important}
.lg-dots{display:flex;gap:6px;margin-left:auto}
.lg-dots i{width:14px;height:14px;border-radius:50%;background:rgba(255,255,255,.2)}
.lg-dots i.cur{background:#fff;box-shadow:0 0 0 3px rgba(255,255,255,.3)}
.lg-dots i.done{background:#7fd8ff}.lg-dots i.ok{background:#ffd23f}
.lg-vsent{line-height:1.9}
.lg-vsent .vw{display:inline-block;border-radius:8px;padding:0 4px;transition:background .2s,color .2s,transform .2s}
.lg-vsent .vw.first{position:relative;box-shadow:inset 0 -4px 0 #ffd23f}
.lg-vsent .vw.first::before{content:"";position:absolute;left:-15px;top:50%;margin-top:-7px;border:7px solid transparent;border-left:10px solid #ff9f1c;border-right:0}
.lg-vsent .vw.hear{background:#ffe27a}
.lg-vsent .vw.lit{background:#c9f7e6;transform:translateY(-2px)}
.lg-vsent .vw.ok{background:#b9f3dd;color:#0d5a43}
.lg-vsent .vw.sub{background:#fff0b3}
.lg-vsent .vw.miss{box-shadow:inset 0 0 0 2px #b9b4d8;color:#6a66a0}
.lg-vsent .vw.name{color:#4a4690}
.lg-vsent .vw.nx{box-shadow:inset 0 -4px 0 #ff9f1c;animation:lgNx 1.2s ease-in-out infinite}
@keyframes lgNx{50%{box-shadow:inset 0 -4px 0 rgba(255,159,28,.35)}}
.lg-livechip{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:999px;background:#c62828;color:#fff;font:600 16px Fredoka,system-ui,sans-serif;animation:lgGlow 1.6s ease-in-out infinite}
.lg-fb{display:flex;align-items:center;gap:10px;min-height:70px}
.lg-vb{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;align-items:center}
.lg-big{font-size:22px;min-height:66px;padding:16px 34px}
.lg-live{background:#ffd23f;animation:lgGlow 1.4s ease-in-out infinite}
.lg-rate{display:flex;flex-direction:column;align-items:center;gap:8px;background:rgba(255,255,255,.08);padding:12px 16px;border-radius:20px;font:600 16px Fredoka,system-ui,sans-serif}
.lg-rate span{display:flex;gap:8px}
.lg-rate .lg-btn{min-height:50px;padding:8px 14px;font-size:18px}
.lg-chk{display:flex;gap:8px;align-items:center;font:500 15px 'Atkinson Hyperlegible',sans-serif;cursor:pointer}
.lg-chk input{width:22px;height:22px}
.lg-tiers{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:16px 26px}
.lg-map{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.lg-bane{position:relative;border:0;border-radius:24px;min-height:112px;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;box-shadow:0 8px 20px rgba(0,0,0,.28);font:inherit;transition:transform .12s}
.lg-bane:active{transform:scale(.96)}
.lg-bane.c5{background:linear-gradient(135deg,#1fbf8f,#1f8bff)}.lg-bane.c1{background:linear-gradient(135deg,#ff7a59,#ff3d7f)}.lg-bane.c2{background:linear-gradient(135deg,#22c1ee,#3d5afe)}.lg-bane.c3{background:linear-gradient(135deg,#a259ff,#e94dd8)}.lg-bane.c4{background:linear-gradient(135deg,#ffb020,#ff5e3a)}
.lg-bane .n{font:700 34px Fredoka,system-ui,sans-serif;line-height:1}
.lg-bane .st{font-size:20px;letter-spacing:2px;color:#ffe27a}
.lg-bane small{font:600 12px Fredoka,system-ui,sans-serif;opacity:.85}
.lg-bane.lock{background:rgba(255,255,255,.08)!important;box-shadow:none;cursor:default}
.lg-bane.lock .st{opacity:.3}
.lg-bane.next{animation:lgGlow 1.6s ease-in-out infinite}
@keyframes lgGlow{50%{box-shadow:0 0 0 6px rgba(255,210,63,.55),0 8px 20px rgba(0,0,0,.28)}}
.lg-note{font-size:14.5px;opacity:.82;line-height:1.5}
.lg-toast{position:fixed;left:50%;top:max(70px,env(safe-area-inset-top,0px));transform:translateX(-50%);background:#fff;color:#1d1b4f;border-radius:18px;padding:12px 18px;font:600 17px Fredoka,system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.35);z-index:71;animation:lgIn .35s;display:flex;gap:10px;align-items:center}
@media(max-width:640px){.lg-top{gap:6px;padding-left:10px;padding-right:10px}.lg-top .opt{display:none}.lg-chip{padding:5px 10px;font-size:14px;min-height:36px}.lg-x{width:38px;height:38px;font-size:17px}.lg-body{padding:4px 12px 24px}.lg-hero h1{font-size:26px}.lg-stage{padding:22px 16px}.lg-card{min-height:160px}.lg-goal{margin-left:0}}
`;
const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
const root = document.createElement('div'); root.className = 'lg hide'; root.id = 'lgRoot';
root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Læsestjerne – læsespil');
root.innerHTML = '<div class="lg-top" id="lgTop"></div><div class="lg-body" id="lgBody"></div><canvas class="lg-conf" id="lgConf"></canvas>';
document.body.appendChild(root);
if (E.TOUCH_UI) root.classList.add('touch');

/* ---------------- maskot: Lini, en lille lineal ---------------- */
function lini(mood = 'happy', size = 120) {
  const mouth = mood === 'wow' ? '<ellipse cx="60" cy="47" rx="6" ry="7" fill="#7a2e1a"/>'
    : mood === 'oops' ? '<path d="M49 49 q5 -5 11 0 q5 5 11 0" stroke="#7a2e1a" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
    : mood === 'think' ? '<path d="M52 48 h16" stroke="#7a2e1a" stroke-width="3.5" stroke-linecap="round"/>'
    : '<path d="M48 44 q12 13 24 0" stroke="#7a2e1a" stroke-width="4" fill="#ff8f6b" stroke-linecap="round"/>';
  const ticks = [18, 30, 42, 54, 66, 78, 90, 102].map((x, i) => `<line x1="${x}" y1="12" x2="${x}" y2="${i % 2 ? 19 : 24}" stroke="#b88a07" stroke-width="3" stroke-linecap="round"/>`).join('');
  return `<svg class="lg-lini-svg" viewBox="0 0 120 74" width="${size}" height="${Math.round(size * 74 / 120)}" aria-hidden="true">
    <rect x="4" y="6" width="112" height="62" rx="18" fill="#ffd23f" stroke="#e0ac10" stroke-width="3"/>${ticks}
    <circle cx="42" cy="36" r="8.5" fill="#fff"/><circle cx="78" cy="36" r="8.5" fill="#fff"/>
    <circle cx="${mood === 'think' ? 45 : 43}" cy="${mood === 'think' ? 33 : 37}" r="4.6" fill="#1d1b4f"/><circle cx="${mood === 'think' ? 81 : 79}" cy="${mood === 'think' ? 33 : 37}" r="4.6" fill="#1d1b4f"/>
    <circle cx="44.5" cy="35" r="1.6" fill="#fff"/><circle cx="80.5" cy="35" r="1.6" fill="#fff"/>
    <ellipse cx="29" cy="47" rx="6" ry="3.6" fill="#ff9e9e" opacity=".75"/><ellipse cx="91" cy="47" rx="6" ry="3.6" fill="#ff9e9e" opacity=".75"/>${mouth}</svg>`;
}
const STAR = on => `<svg viewBox="0 0 100 95" class="${on ? 'on' : ''}"><path d="M50 4l13.5 28.5 31 3.9-22.9 21.4 6 30.7L50 73.3 22.4 88.5l6-30.7L5.5 36.4l31-3.9z" fill="#ffd23f" stroke="#ff9f1c" stroke-width="5" stroke-linejoin="round"/></svg>`;

/* ---------------- lyd ---------------- */
let actx = null;
function snd(kind, force) {   // force: korte lyde, der må spille, mens mikrofonen lytter (kanonen)
  if (!data || !sound() || (isListening() && !force)) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t0 = actx.currentTime;
    const tone = (f, t, d, type = 'sine', g = .16) => {
      const o = actx.createOscillator(), v = actx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0 + t);
      v.gain.setValueAtTime(0, t0 + t); v.gain.linearRampToValueAtTime(g, t0 + t + .012); v.gain.exponentialRampToValueAtTime(.0001, t0 + t + d);
      o.connect(v); v.connect(actx.destination); o.start(t0 + t); o.stop(t0 + t + d + .02);
    };
    if (kind === 'ok') { tone(660, 0, .14, 'triangle'); tone(990, .08, .2, 'triangle'); }
    else if (kind === 'bad') { tone(220, 0, .22, 'sine', .12); tone(180, .1, .25, 'sine', .1); }
    else if (kind === 'combo') { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .06, .16, 'triangle', .12)); }
    else if (kind === 'tick') tone(880, 0, .08, 'square', .05);
    else if (kind === 'go') { tone(523, 0, .12, 'triangle'); tone(1047, .1, .3, 'triangle'); }
    else if (kind === 'level') { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .3, 'triangle', .13)); }
    else if (kind === 'star') tone(1180 + rnd(300), 0, .18, 'sine', .1);
    else if (kind === 'click') tone(520, 0, .05, 'triangle', .06);
    else if (kind === 'boom') { tone(140, 0, .16, 'triangle', .1); tone(90, .03, .22, 'sine', .12); }
    else if (kind === 'pop') { tone(880, 0, .06, 'triangle', .08); tone(1320, .05, .12, 'triangle', .08); }
    else if (kind === 'fizz') tone(200, 0, .18, 'sine', .05);
    else if (kind === 'coin') { tone(1568, 0, .07, 'square', .05); tone(2093, .06, .16, 'square', .05); }
  } catch (e) {}
}
const vib = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };

/* ---------------- konfetti ---------------- */
function confetti(n = 140) {
  if (reduced()) return;
  const cv = G$('lgConf'), cx = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
  const cols = ['#ffd23f', '#ff6b9a', '#2ee6b6', '#5b8cff', '#ff9f1c', '#ffffff'];
  const ps = Array.from({length: n}, () => ({x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 4, r: 4 + Math.random() * 6, c: pick(cols), a: Math.random() * 6, va: (Math.random() - .5) * .3}));
  let t = 0;
  (function fr() {
    cx.clearRect(0, 0, cv.width, cv.height); t++;
    ps.forEach(p => { p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); cx.restore(); });
    if (t < 150 && isOpen()) requestAnimationFrame(fr); else cx.clearRect(0, 0, cv.width, cv.height);
  })();
}
function floatAt(el, text) {
  const r = el.getBoundingClientRect(), f = document.createElement('div');
  f.className = 'lg-float'; f.textContent = text; f.style.left = (r.left + r.width / 2 - 30) + 'px'; f.style.top = (r.top - 10) + 'px';
  document.body.appendChild(f); setTimeout(() => f.remove(), 1000);
}
function gToast(html, ms = 2600) {
  const t = document.createElement('div'); t.className = 'lg-toast'; t.innerHTML = html; root.appendChild(t); setTimeout(() => t.remove(), ms);
}

/* ---------------- data: spillere, point, niveauer ---------------- */
let data = null, me = null, timers = [], screenCleanup = null, curQ = null;
const AVATARS = ['🦊', '🐼', '🐯', '🦄', '🐸', '🐙', '🐧', '🦁', '🐨', '🐢', '🦉', '🐬'];
const TITLES = [[1, 'Ordspire 🌱'], [3, 'Bogstavjæger 🔎'], [5, 'Sidevender 📖'], [8, 'Kapitelhelt 🛡️'], [12, 'Bogdrage 🐉'], [16, 'Læsestjerne ⭐'], [20, 'Ordmester 👑']];
const xpNeed = lv => 100 * lv * (lv + 1) / 2;   // samlet XP for at nå niveau lv+1
const levelOf = xp => { let lv = 1; while (xp >= xpNeed(lv)) lv++; return lv; };
const titleOf = lv => TITLES.filter(t => lv >= t[0]).pop()[1];
const DAILY_GOAL = 3;
function newPlayer(name, avatar) {
  return {id: 'p' + Date.now().toString(36) + rnd(1e4), name, avatar, xp: 0, stars: 0, streak: {n: 0, last: ''}, day: {date: '', rounds: 0},
    best: {}, stats: {rounds: 0, firstOk: 0, firstTotal: 0, words: 0, sentences: 0}, badges: {}, pos: {}, wpm: 0, gear: 1, banes: {}, flow: {base: 0, ok: 0, reOk: 0, cur: null, hist: []}, piggy: {kr: 0, day: {date: '', kr: 0}, goal: '', orders: [], total: 0}, created: Date.now()};
}
/* Gemmes i ét dokument for hele familien. Flere enheder kan spille på samme tid, så der flettes pr. spiller:
   den nyeste udgave af hver spiller vinder, og gaveordrer flettes pr. ordre. Kan databasen ikke læses, skrives der kun lokalt. */
const clone = o => JSON.parse(JSON.stringify(o));
let dbOk = false, saveChain = Promise.resolve();
const ORD = {venter: 0, givet: 1, fortrudt: 2};
function mergePlayer(a, b) {
  if (!a) return b; if (!b) return a;
  const win = (b.at || 0) > (a.at || 0) ? b : a, lose = win === a ? b : a;
  const byId = new Map(); ((win.piggy && win.piggy.orders) || []).forEach(o => byId.set(o.id, o));
  ((lose.piggy && lose.piggy.orders) || []).forEach(o => { const x = byId.get(o.id); if (!x) byId.set(o.id, o); else if (ORD[o.status] > ORD[x.status]) byId.set(o.id, Object.assign({}, x, {status: o.status, doneAt: o.doneAt})); });
  if (win.piggy) win.piggy.orders = [...byId.values()].sort((x, y) => x.at - y.at);
  return win;
}
function mergeData(local, remote) {
  if (!remote) return local; if (!local) return remote;
  const out = Object.assign({}, local), ids = [];
  [...(local.players || []), ...(remote.players || [])].forEach(p => { if (!ids.includes(p.id)) ids.push(p.id); });
  out.players = ids.map(id => mergePlayer((local.players || []).find(p => p.id === id), (remote.players || []).find(p => p.id === id)));
  if ((remote.shopAt || 0) > (local.shopAt || 0)) { out.shop = remote.shop; out.shopAt = remote.shopAt; }
  return out;
}
function normData(d) {
  d = Object.assign({v: 1, players: []}, d || {});
  d.players = (d.players || []).map(p => Object.assign(newPlayer(p.name, p.avatar), p));
  delete d.current; delete d.sound;
  return d;
}
async function readRemote() {   // {ok, doc}
  const col = E.Store && E.Store.col;
  if (!col) return {ok: false, doc: null};
  try { const sn = await E.withTimeout(col.doc('game').get(), 8000); return {ok: true, doc: sn && sn.exists ? clone(sn.data()) : null}; } catch (e) { return {ok: false, doc: null}; }
}
async function load() {
  const r = await readRemote();
  dbOk = r.ok;
  let local = null; try { local = E.LS.get('lh-game', null); } catch (e) {}
  const keepId = me && me.id;
  data = normData(mergeData(data ? clone(data) : local, r.doc));
  if (keepId) me = data.players.find(p => p.id === keepId) || null;
}
const sound = () => E.LS.get('lh-game-sound', true);
function save(...ps) {   // ps: de spillere, der er ændret (standard: den, der spiller). 'shop' = forældrenes indstillinger
  if (!data) return;
  const now = Date.now();
  (ps.length ? ps : [me]).forEach(p => { if (p === 'shop') data.shopAt = now; else if (p) p.at = now; });
  data.kind = 'game';
  try { E.LS.set('lh-game', clone(data)); } catch (e) {}
  if (!dbOk) return;
  saveChain = saveChain.then(async () => {
    const r = await readRemote(); if (!r.ok) return;   // kan ikke læse → skriv ikke, så intet overskrives
    const m = mergeData(clone(data), r.doc);
    m.players.forEach(rp => {   // tag nyere udgaver af de andre spillere med hjem
      const i = data.players.findIndex(x => x.id === rp.id);
      if (i < 0) data.players.push(normData({players: [rp]}).players[0]);
      else if (data.players[i] !== me && (rp.at || 0) > (data.players[i].at || 0)) data.players[i] = normData({players: [rp]}).players[0];
    });
    if ((m.shopAt || 0) > (data.shopAt || 0)) { data.shop = m.shop; data.shopAt = m.shopAt; }
    m.kind = 'game';
    try { E.persist(E.Store.col.doc('game'), m); } catch (e) {}
  }).catch(() => {});
}
function award(p, {xp = 0, stars = 0}) {
  const lv0 = levelOf(p.xp); p.xp += xp; p.stars += stars;
  const t = today();
  if (p.day.date !== t) p.day = {date: t, rounds: 0};
  p.day.rounds++;
  if (p.streak.last !== t) { p.streak.n = p.streak.last === yesterday() ? p.streak.n + 1 : 1; p.streak.last = t; }
  p.stats.rounds++;
  return {lv0, lv1: levelOf(p.xp), goalNow: p.day.rounds === DAILY_GOAL};
}
function streakNow(p) { return p.streak.last === today() || p.streak.last === yesterday() ? p.streak.n : 0; }

/* ---------------- tekster: fra bogen eller indbyggede ---------------- */
const BUILTIN = [
  ['Fyret på øen', 'Mira boede på en lille ø med et gammelt fyr. Hver aften tændte hendes morfar lyset i toppen. Det blinkede langt ud over det mørke hav. En nat gik lyset pludselig ud. Mira løb op ad den lange trappe med en lommelygte. Hun fandt en løs ledning bag den store lampe. Så satte hun den forsigtigt fast igen. Lyset blinkede, og et skib i det fjerne svarede med sit horn.'],
  ['Hunden der fandt vej', 'Bobby var en lille brun hund med store ører. Han elskede at gå tur i skoven med Emil. En dag løb Bobby efter et egern og blev væk. Emil kaldte og kaldte, men der kom intet svar. Det begyndte at blive mørkt mellem træerne. Så hørte Emil en svag gøen fra stien bag sig. Bobby kom løbende med en pind i munden. Han havde fundet vej helt selv.'],
  ['Robotten i klassen', 'Mandag morgen stod der en robot i klassen. Den var lille og rund og havde blå lys som øjne. Læreren sagde, at den skulle hjælpe med matematik. Men robotten kunne bedst lide at fortælle vittigheder. Alle grinede, da den dansede rundt på bordet. Så løb dens batteri pludselig tørt. Det blev helt stille i klassen. Næste dag tog Sara en oplader med hjemmefra.'],
  ['Den hemmelige have', 'Bag skolen lå en gammel mur med en lille grøn dør. Ingen vidste, hvor nøglen var. En dag fandt Ida en rusten nøgle i sandkassen. Hun prøvede den forsigtigt i låsen. Døren gik op med en lang og knirkende lyd. Indenfor voksede der blomster i alle farver. Der var også en lille dam med guldfisk. Ida besluttede at passe på haven hver eneste dag.'],
  ['Dragen der ikke kunne spy ild', 'Højt oppe i bjergene boede en ung drage, der hed Flamme. Han kunne ikke spy ild som de andre drager. Det gjorde ham trist og lidt flov. En kold vinter frøs landsbyen nede i dalen. Folk havde ikke brænde nok til at holde varmen. Så tog Flamme en dyb indånding og pustede. Ud kom en varm og blød vind i stedet for ild. Den smeltede isen, og alle i byen jublede.'],
  ['Kampen i regnvejr', 'Det regnede, da kampen begyndte om lørdagen. Noah stod på mål og var meget nervøs. Det andet hold skød hårdt allerede i første minut. Men Noah greb bolden med begge hænder. Hans holdkammerater klappede og råbte hans navn. I pausen stod det stadig nul til nul. Så scorede Asta et flot mål lige før slutfløjtet. De vandt, og Noah blev kåret som kampens spiller.']
];
const STARTERS_DA = ['Han', 'Hun', 'Det', 'Den', 'Der', 'Men', 'Og', 'Så', 'Da', 'Nu', 'Jeg', 'Vi', 'De', 'En', 'Et', 'Hans', 'Hendes', 'Alle', 'Her', 'Hvor'];
const STARTERS_EN = ['He', 'She', 'It', 'The', 'There', 'But', 'And', 'So', 'Then', 'Now', 'I', 'We', 'They', 'A', 'His', 'Her', 'All', 'Here', 'When'];
const VOCAB_DA = ['kat', 'raket', 'pirat', 'ballon', 'slot', 'tog', 'cykel', 'telt', 'måne', 'frø', 'hest', 'pizza', 'bølge', 'spejl', 'flag', 'kage', 'tromme', 'paraply', 'is', 'sky', 'bjørn', 'blyant', 'trappe', 'vindue', 'skjold', 'kurv', 'karrusel', 'pingvin'];
const VOCAB_EN = ['cat', 'rocket', 'pirate', 'balloon', 'castle', 'train', 'bicycle', 'tent', 'moon', 'frog', 'horse', 'pizza', 'wave', 'mirror', 'flag', 'cake', 'drum', 'umbrella', 'cloud', 'bear', 'pencil', 'window', 'shield', 'basket', 'penguin'];
const bookOpen = () => !!(E.book && E.sections && E.sections.length && E.rec);
const lang = () => (bookOpen() && E.bookLang && E.bookLang() === 'en') ? 'en' : 'da';
function splitSentences(text) {
  const ws = text.split(/\s+/).filter(Boolean), out = []; let cur = [];
  ws.forEach((w, i) => { cur.push(w); const nx = ws[i + 1]; if (!nx || (E.isSentEnd(w) && E.startsUpper(nx))) { out.push(cur); cur = []; } });
  return out.map(a => ({words: a, text: a.join(' ')}));
}
// sætninger fra bogen, fra spillerens plads – kun almindelige afsnit, ikke overskrifter, kolofon eller sidetal
function bookSentences(p, need, minW, maxW, maxL = 99) {
  const secs = E.sections, key = E.rec.key;
  let pos = p.pos[key];
  const readerPos = () => { const li = E.idx || 0; for (let s = 0; s < secs.length; s++) { const k = secs[s].words.findIndex(w => w.li != null && w.li >= li); if (k >= 0) return {sec: s, k}; } return {sec: 0, k: 0}; };
  const rp = readerPos();
  const gidx = q => { let n = 0; for (let s = 0; s < q.sec; s++) n += secs[s].words.length; return n + q.k; };
  if (!pos || gidx(pos) < gidx(rp) || gidx(pos) - gidx(rp) > 1500) pos = rp;   // er hun læst forbi spillet, eller er spillet langt foran: start ved læserens plads
  const off = []; let acc = 0; secs.forEach((x, j) => { off[j] = acc; acc += x.words.length; });
  const limit = off[rp.sec] + rp.k + 2500;   // led ikke længere frem end ca. 2.500 ord fra der, hvor hun læser
  const out = []; let s = pos.sec, k = pos.k, guard = 0;
  while (out.length < need && s < secs.length && guard++ < 4000 && off[s] + k <= limit) {
    const sec = secs[s], para = sec.paras.find(q => k >= q.k0 && k < q.k1);
    if (!para) { k++; if (k >= sec.words.length) { s++; k = 0; } continue; }
    if (/^h\d/i.test(para.tag)) { k = para.k1; if (k >= sec.words.length) { s++; k = 0; } continue; }
    let a = k; while (a > para.k0 && !(E.isSentEnd(sec.words[a - 1].t) && E.startsUpper(sec.words[a].t))) a--;
    if (a < k) { let b = k; while (b < para.k1 - 1 && !(E.isSentEnd(sec.words[b].t) && E.startsUpper(sec.words[b + 1].t))) b++; k = b + 1; if (k >= sec.words.length) { s++; k = 0; } continue; }
    let b = a; while (b < para.k1 - 1 && !(E.isSentEnd(sec.words[b].t) && E.startsUpper(sec.words[b + 1].t))) b++;
    const words = sec.words.slice(a, b + 1).map(w => w.t).filter(Boolean), text = words.join(' ');
    const letters = (text.match(/\p{L}/gu) || []).length;
    const okLen = words.length >= minW && words.length <= maxW && maxLetters(words) <= maxL;
    const okTxt = letters > text.length * 0.6 && !/(isbn|©|www\.|http|@|nota\b|kolofon)/i.test(text) && /^[«»"“„'‘(–—-]*\p{Lu}/u.test(text);
    if (okLen && okTxt) out.push({words, text, sec: s, k0: a, k1: b + 1});
    k = b + 1; if (k >= sec.words.length) { s++; k = 0; }
  }
  return {list: out, next: {sec: s, k}};
}
const maxLetters = words => Math.max(0, ...words.map(w => cleanW(w).length));
function getSentences(p, need, minW = 5, maxW = 20, maxL = 99) {
  if (bookOpen()) {
    let r = bookSentences(p, need, minW, maxW, maxL);
    if (r.list.length < Math.min(need, 6)) r = bookSentences(p, need, Math.max(3, minW - 2), maxW + 6, maxL + 4);   // for få: løsn kravene lidt
    if (r.list.length >= Math.min(need, 3)) return {list: r.list, next: r.next, src: 'book'};
  }
  const all = shuffle(BUILTIN).flatMap(([, t]) => splitSentences(t));
  let list = all.filter(x => x.words.length >= minW && x.words.length <= maxW && maxLetters(x.words) <= maxL);
  if (list.length < 8) list = all.filter(x => x.words.length >= Math.max(3, minW - 3) && x.words.length <= maxW + 8);
  if (list.length < 8) list = all;
  return {list: shuffle(list).slice(0, need), next: null, src: 'builtin'};
}
function getPassage(p, minWords = 45, maxWords = 110) {
  if (bookOpen()) {
    const r = bookSentences(p, Math.max(14, Math.ceil(minWords / 4)), 3, 40); const list = []; let n = 0;   // lange baner: hent nok sætninger, også når bogens sætninger er korte
    for (const x of r.list) { if (n >= minWords) break; if (n + x.words.length > maxWords && n > 0) break; list.push(x); n += x.words.length; }
    if (n >= Math.min(30, minWords)) { const last = list[list.length - 1]; return {sents: list, next: {sec: last.sec, k: last.k1}, src: 'book', title: E.rec.title || 'Din bog'}; }
  }
  const pool = shuffle(BUILTIN), sents = []; let n = 0, title = pool[0][0];
  for (const [, t] of pool) { splitSentences(t).forEach(x => { sents.push(x); n += x.words.length; }); if (n >= minWords) break; }   // lange baner: flere historier efter hinanden
  return {sents, next: null, src: 'builtin', title};
}
const srcLabel = (src = bookOpen() ? 'book' : 'builtin') => src === 'book' ? `📖 Tekst fra «${esc(E.rec.title || 'din bog')}»` : bookOpen() ? '📚 Øvetekster (der var ikke nok sætninger af den slags i bogen her)' : '📚 Øvetekster (åbn en bog for at bruge din egen)';
const firstWordOf = words => { for (const w of words) { const c = cleanW(w); if (/\p{L}/u.test(c)) return c; } return cleanW(words[0] || ''); };
function wordOptions(correct, pool, n = 3) {
  const seen = new Set([correct.toLowerCase()]), opts = [correct];
  for (const w of shuffle(pool)) { const c = cleanW(w); if (c && /\p{L}/u.test(c) && !seen.has(c.toLowerCase())) { seen.add(c.toLowerCase()); opts.push(c); } if (opts.length >= n) break; }
  return shuffle(opts);
}

/* ---------------- skærme ---------------- */
let isOpenFlag = false;
const isOpen = () => isOpenFlag;
let listeningFlag = false;
const isListening = () => listeningFlag;
function clearTimers() { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; }
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
let scr = 0;   // skifter ved hver ny skærm, så sene svar fra mikrofonen ikke rammer en forkert skærm
function leaveScreen() { scr++; clearTimers(); if (screenCleanup) { try { screenCleanup(); } catch (e) {} screenCleanup = null; } }
function topBar(mode) {
  const p = me, top = G$('lgTop');
  if (!p) { top.innerHTML = `<span class="lg-chip fd">⭐ Læsestjerne</span><span class="lg-sp"></span><button class="lg-x" id="lgClose" aria-label="Luk spillet">✕</button>`; }
  else {
    const lv = levelOf(p.xp), prev = lv > 1 ? xpNeed(lv - 1) : 0, pct = Math.round(100 * (p.xp - prev) / (xpNeed(lv) - prev));
    top.innerHTML = `<button class="lg-chip" id="lgWho" title="Skift spiller"><span class="av">${p.avatar}</span>${esc(p.name)}</button>
      <span class="lg-chip opt" title="Niveau ${lv}">Niv. ${lv}<span class="lg-xp"><i style="width:${pct}%"></i></span></span>
      <span class="lg-chip opt" title="Stjerner">⭐ ${p.stars}</span>
      <span class="lg-chip opt" title="Dage i træk">🔥 ${streakNow(p)}</span>
      <button class="lg-chip" id="lgPig" title="Sparegrisen">🐷 ${piggy(p).kr} kr</button>
      <span class="lg-sp"></span>
      ${mode === 'game' ? '<button class="lg-chip" id="lgHome" aria-label="Stop – tilbage til start">⟵<span class="opt"> Stop</span></button>' : ''}
      <button class="lg-x" id="lgSound" aria-label="Lyd til/fra" title="Lyd">${sound() ? '🔊' : '🔈'}</button>
      <button class="lg-x" id="lgClose" aria-label="Luk spillet">✕</button>`;
    G$('lgWho').onclick = () => { snd('click'); showPlayers(); };
    G$('lgPig').onclick = () => { snd('click'); showPiggy(); };
    G$('lgSound').onclick = () => { E.LS.set('lh-game-sound', !sound()); topBar(mode); };
    if (G$('lgHome')) G$('lgHome').onclick = () => { snd('click'); showHome(); };
  }
  G$('lgClose').onclick = close;
}
function body(html) { const b = G$('lgBody'); b.innerHTML = `<div class="lg-wrap lg-in">${html}</div>`; b.scrollTop = 0; return b; }

function showPlayers() {
  leaveScreen(); me = null; topBar();
  const pl = data.players;
  body(`<div class="lg-hero"><span class="lg-lini bob">${lini('happy', 130)}</span><div><h1>Hvem spiller?</h1><p>Hver spiller har sine egne point, stjerner og rekorder.</p></div></div>
    <div class="lg-players">${pl.map((p, i) => `<button class="lg-pl" data-i="${i}"><span class="av">${p.avatar}</span>${esc(p.name)}<small>Niveau ${levelOf(p.xp)} · 🐷 ${piggy(p).kr} kr</small>${pending(p).length ? `<small class="lg-wait">🎁 ${pending(p).length} gave${pending(p).length === 1 ? '' : 'r'} venter</small>` : ''}</button>`).join('')}
    <button class="lg-pl add" id="lgAdd"><span class="av">＋</span>Ny spiller</button></div>
    ${pl.length ? '<div><button class="lg-btn ghost" id="lgParent">🔒 For forældre</button></div>' : ''}`);
  if (G$('lgParent')) G$('lgParent').onclick = () => { snd('click'); showParent(); };
  G$('lgBody').querySelectorAll('.lg-pl[data-i]').forEach(b => b.onclick = () => { snd('click'); me = pl[+b.dataset.i]; E.LS.set('lh-game-cur', me.id); showHome(); });
  G$('lgAdd').onclick = () => { snd('click'); showNewPlayer(); };
}
function showNewPlayer() {
  leaveScreen(); topBar();
  let av = AVATARS[rnd(AVATARS.length)];
  body(`<div class="lg-hero"><span class="lg-lini bob">${lini('wow', 120)}</span><div><h1>Ny spiller</h1><p>Vælg et dyr og skriv dit navn.</p></div></div>
    <div class="lg-panel" style="display:flex;flex-direction:column;gap:18px">
      <div class="lg-avs" role="group" aria-label="Vælg dyr">${AVATARS.map(a => `<button data-a="${a}" aria-pressed="${a === av}">${a}</button>`).join('')}</div>
      <input class="lg-input" id="lgName" maxlength="16" placeholder="Dit navn" autocomplete="off">
      <div><button class="lg-btn" id="lgMake">Start ▸</button> <button class="lg-btn ghost" id="lgBack">Tilbage</button></div>
    </div>`);
  G$('lgBody').querySelectorAll('.lg-avs button').forEach(b => b.onclick = () => { av = b.dataset.a; G$('lgBody').querySelectorAll('.lg-avs button').forEach(x => x.setAttribute('aria-pressed', x === b)); snd('click'); });
  const make = () => { const n = G$('lgName').value.trim(); if (!n) { G$('lgName').focus(); return; } const p = newPlayer(n, av); data.players.push(p); me = p; E.LS.set('lh-game-cur', p.id); save(p); snd('level'); showHome(); };
  G$('lgMake').onclick = make; G$('lgName').onkeydown = e => { if (e.key === 'Enter') make(); };
  G$('lgBack').onclick = () => data.players.length ? showPlayers() : close();
  if (!E.TOUCH_UI) setTimeout(() => G$('lgName') && G$('lgName').focus(), 60);
}
function showHome() {
  leaveScreen(); if (!me) { showPlayers(); return; } topBar();
  const p = me, lv = levelOf(p.xp), dr = p.day.date === today() ? p.day.rounds : 0, ring = Math.min(1, dr / DAILY_GOAL);
  const C = 2 * Math.PI * 26;
  const micOk = micAvailable();
  const b = body(`<div class="lg-hero"><span class="lg-lini bob" id="lgLini">${lini('happy', 120)}</span>
      <div><h1>Hej ${esc(p.name)}!</h1><p>${titleOf(lv)} · niveau ${lv}</p></div>
      <div class="lg-goal" title="Dagens mål"><svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" stroke="rgba(255,255,255,.18)" stroke-width="8" fill="none"/>
        <circle cx="32" cy="32" r="26" stroke="#2ee6b6" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - ring)}" transform="rotate(-90 32 32)" style="transition:stroke-dashoffset .8s"/>
        <text x="32" y="38" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="17" font-weight="700" fill="#fff">${Math.min(dr, DAILY_GOAL)}/${DAILY_GOAL}</text></svg>
        <div><b>Dagens mål</b><small>${dr >= DAILY_GOAL ? 'Klaret! 🎉' : `${DAILY_GOAL - dr} runde${DAILY_GOAL - dr === 1 ? '' : 'r'} mere`}</small></div></div></div>
    ${(() => { const gi = goalInfo(p), pg = piggy(p), pn = pending(p).length; return `<button class="lg-pigbar" id="lgPigBar"><span class="lg-pig">${pigSvg(gi ? gi.pct : Math.min(1, pg.kr / 60), 74)}</span>
      <span style="flex:1;min-width:0"><b class="fd" style="display:block">Sparegris: ${pg.kr} kr</b>${gi ? `<span class="lg-bar"><i style="width:${Math.round(gi.pct * 100)}%"></i></span><small>${gi.g.i} ${esc(gi.g.n)} · ${gi.left ? gi.left + ' kr tilbage' : 'du har nok! 🎉'}</small>` : '<small>Hver stjerne giver kroner. Vælg en gave at spare op til ›</small>'}${pn ? `<small> · 🎁 ${pn} gave${pn === 1 ? '' : 'r'} venter</small>` : ''}</span><span class="fd" style="font-size:22px">›</span></button>`; })()}
    <div class="lg-src">${srcLabel()}</div>
    <div class="lg-modes">
      <button class="lg-card c2" id="lgM2"><span class="ic">⚡</span><h3>Fartbanen</h3><p>${micOk ? 'Læs din bog højt – ordene ligger som bogstav-mønter på banen. Saml bogstaverne, hop over de svære ord og nå toget!' : 'Læs i et tempo lidt over dit eget – teksten forsvinder bag dig.'}</p><span class="best">${micOk ? `Bane ${unlockedUpTo(p, 'flow')} · ${totalStars(p, 'flow')} ⭐${p.flow && p.flow.base ? ` · ${p.flow.base} ord/min` : ''}` : (p.wpm ? `Bane ${unlockedUpTo(p, 'speed')} · ${totalStars(p, 'speed')} ⭐ · rekord ${p.best.wpm || '–'} ord/min` : 'Mål din fart første gang')}</span></button>
      <button class="lg-card c6" id="lgM6"><span class="ic">🧱</span><h3>Ordstablen</h3><p>${micOk ? 'Tetris med læsning: fyld linjer med klodser – hver fuld linje bliver til en sætning, du læser højt!' : 'Tetris med læsning: fyld linjer – hver fuld linje bliver en sætning, du læser højt for en voksen.'}</p><span class="best">Bane ${unlockedUpTo(p, 'stack')} · ${totalStars(p, 'stack')} ⭐${p.best.stack ? ` · rekord ${p.best.stack} point` : ''}</span></button>
      <button class="lg-card c4" id="lgM4"><span class="ic">💥</span><h3>Ordkanonen</h3><p>${micOk ? 'Kanonen skyder ord ud. Læs dem højt, før lunten brænder ud!' : 'Kanonen skyder ord ud. Læs dem højt – en voksen trykker dem væk.'}</p><span class="best">Bane ${unlockedUpTo(p, 'cannon')} · ${totalStars(p, 'cannon')} ⭐${micOk ? '' : ' · med en voksen'}</span></button>
      <button class="lg-card c3${micOk ? '' : ''}" id="lgM3"><span class="ic">🎤</span><h3>Stemmeløbet</h3><p>${micOk ? 'Læs sætninger højt – ordene lyser op. Startbonus, når det første ord kommer med!' : 'Læs sætninger højt for en voksen, som giver stjerner. Startbonus for det første ord!'}</p><span class="best">Bane ${unlockedUpTo(p, 'voice')} · ${totalStars(p, 'voice')} ⭐${micOk ? '' : ' · med en voksen'}</span></button>
      <button class="lg-card c1" id="lgM1"><span class="ic">🎯</span><h3>Første-ord-jagt</h3><p>En sætning blinker. Hvad var det første ord? 60 sekunder – hvor mange når du?</p><span class="best">Bane ${unlockedUpTo(p, 'first')} · ${totalStars(p, 'first')} ⭐</span></button>
      ${micOk ? `<button class="lg-card c5" id="lgM5"><span class="ic">🛹</span><h3>Frikvarter</h3><p>Løb, hop og rul mellem togene – og læs skiltene højt for at gange dine point op!</p><span class="best">Bane ${unlockedUpTo(p, 'speed')} · ${totalStars(p, 'speed')} ⭐ · rekord ${p.best.surf || '–'} point</span></button>` : ''}
    </div>
    <div><button class="lg-btn ghost" id="lgBadges">🏅 Mine badges (${Object.keys(p.badges).length}/${BADGES.length})</button></div>`);
  G$('lgM1').onclick = () => { snd('click'); showMap('first'); };
  G$('lgM2').onclick = () => { snd('click'); micOk ? showMap('flow') : p.wpm ? showMap('speed') : (leaveScreen(), topBar('game'), calibrate(1)); };
  if (G$('lgM5')) G$('lgM5').onclick = () => { snd('click'); showMap('speed'); };
  G$('lgM3').onclick = () => { snd('click'); showMap('voice'); };
  G$('lgM4').onclick = () => { snd('click'); showMap('cannon'); };
  G$('lgM6').onclick = () => { snd('click'); showMap('stack'); };
  G$('lgBadges').onclick = () => { snd('click'); showBadges(); };
  G$('lgPigBar').onclick = () => { snd('click'); showPiggy(); };
}
function countdown(then) {
  const host = G$('lgBody'), c = document.createElement('div'); c.className = 'lg-count'; host.appendChild(c);
  let n = 3; const step = () => { c.innerHTML = `<span>${n || 'Start!'}</span>`; snd(n ? 'tick' : 'go'); if (n-- > 0) later(step, 800); else later(() => { c.remove(); then(); }, 650); };
  step();
}
function results({mode, bane, score, stars, rows, xp, extra = '', again, againLabel = 'Spil igen', selfRated = false}) {
  leaveScreen();
  const p = me, gotStars = stars;
  const bd = bane ? baneDone(mode, bane, stars) : {opened: 0, canNext: false};
  const r = award(p, {xp, stars: gotStars});
  const noPay = selfRated && !shop().adultPay;
  const gi0 = goalInfo(p), pay = payPiggy(p, noPay ? 0 : stars, r.goalNow), gi = goalInfo(p);
  const newBadges = checkBadges(p);
  save(); topBar();
  const lvUp = r.lv1 > r.lv0;
  body(`<div class="lg-res">
      <span class="lg-lini jump">${lini(stars >= 2 ? 'wow' : 'happy', 84)}</span>
      <div class="lg-stars">${[1, 2, 3].map(i => STAR(false)).join('')}</div>
      <div class="lg-score fd" id="lgScore">0</div><div style="opacity:.85">point · +${xp} XP · +${gotStars} ⭐</div>
      ${bane ? `<div style="opacity:.9">${modeInfo(mode)[1]} · bane ${bane} ${TIER(bane)[1]} ${TIER(bane)[0]}</div>` : ''}
      ${bd.opened || lvUp ? `<div class="lg-banners">${bd.opened ? `<div class="lg-banner">🔓 Bane ${bd.opened} er åbnet!</div>` : ''}${lvUp ? `<div class="lg-banner">🎉 Nyt niveau: ${r.lv1} – ${titleOf(r.lv1)}</div>` : ''}</div>` : ''}
      <button class="lg-pigrow" id="lgPigRow"><span class="lg-pig" id="lgPigMini">${pigSvg(gi0 ? gi0.pct : Math.min(1, (piggy(p).kr - pay.got) / 60), 84)}</span>
        <span><b class="fd">${pay.got ? `+${pay.got} kr i sparegrisen` : pay.capped ? 'Sparegrisen er fyldt for i dag' : noPay ? 'Voksen-runder giver ikke kroner' : 'Ingen kroner denne gang'}</b><br>
        <small>${pay.got && r.goalNow && shop().bonus ? `Inkl. ${shop().bonus} kr for dagens mål · ` : ''}${pay.capped && pay.got ? 'Nu er dagens loft nået · ' : ''}${pay.capped && !pay.got ? 'Den åbner igen i morgen · ' : ''}${gi ? `${esc(gi.g.n)}: ${piggy(p).kr}/${gi.g.kr} kr` : `I alt ${piggy(p).kr} kr`}</small></span></button>
      ${gi && !gi.left && gi0 && gi0.left ? `<div class="lg-banner">🎁 Du har nok til ${esc(gi.g.n)}!</div>` : ''}
      ${extra}
      <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">${bd.canNext ? `<button class="lg-btn mint" id="lgNext">Næste bane ▸</button>` : ''}<button class="lg-btn${bd.canNext ? ' ghost' : ''}" id="lgAgain">${againLabel}</button><button class="lg-btn ghost" id="lgToHome">Baner</button></div>
      <div class="lg-rows">${rows.map(([k, v]) => `<div class="lg-row"><b>${v}</b><small>${k}</small></div>`).join('')}</div>
    </div>`);
  const svgs = G$('lgBody').querySelectorAll('.lg-stars svg');
  for (let i = 0; i < stars; i++) later(() => { svgs[i].classList.add('on'); snd('star'); }, 350 + i * 330);
  const sc = G$('lgScore'), t0 = performance.now(), dur = 900;
  (function tick(t) { const f = Math.min(1, (t - t0) / dur); sc.textContent = Math.round(score * (1 - Math.pow(1 - f, 3))); if (f < 1 && isOpen()) requestAnimationFrame(tick); })(t0);
  later(() => { if (stars >= 2 || lvUp) confetti(); if (lvUp) snd('level'); }, 350 + stars * 330);
  if (pay.got) {   // mønterne falder ned i grisen
    const host = G$('lgPigMini');
    for (let k = 0; k < Math.min(pay.got, 6); k++) later(() => { const c = document.createElement('i'); c.className = 'lg-coin'; host.appendChild(c); snd('coin'); setTimeout(() => c.remove(), 900); }, 700 + stars * 330 + k * 220);
    later(() => { host.innerHTML = pigSvg(gi ? gi.pct : Math.min(1, piggy(p).kr / 60), 84); }, 900 + stars * 330 + Math.min(pay.got, 6) * 220);
  }
  G$('lgPigRow').onclick = () => { snd('click'); showPiggy(); };
  newBadges.forEach((b, i) => later(() => gToast(`<span style="font-size:30px">${b.i}</span><span>Nyt badge: <b>${esc(b.n)}</b></span>`, 3200), 1400 + i * 900));
  G$('lgAgain').onclick = () => { snd('click'); again(); };
  if (G$('lgNext')) G$('lgNext').onclick = () => { snd('click'); startBane(mode, bane + 1); };
  G$('lgToHome').onclick = () => { snd('click'); bane ? showMap(mode) : showHome(); };
}

/* ================= baner: sværhedsgrad 1–12 ================= */
const NB = 12;
const TIER = b => b <= 3 ? ['Let', '🌱'] : b <= 6 ? ['Mellem', '🌿'] : b <= 9 ? ['Svær', '🌳'] : ['Ekspert', '🏔️'];
const UNLOCK = {first: 1, speed: 2, voice: 1, cannon: 1, flow: 1, stack: 1};   // stjerner der skal til for at åbne næste bane (Fartbanen: at nå toget)
const MODES = {first: ['🎯', 'Første-ord-jagt', 'c1'], flow: ['⚡', 'Fartbanen', 'c2'], speed: ['🛹', 'Frikvarter', 'c5'], voice: ['🎤', 'Stemmeløbet', 'c3'], cannon: ['💥', 'Ordkanonen', 'c4'], stack: ['🧱', 'Ordstablen', 'c6']};
// 'speed' er surf-løbet (Frikvarter) – uden mikrofon er det den gamle Fartbane
const modeInfo = m => (m === 'speed' && !micAvailable() ? ['⚡', 'Fartbanen', 'c2'] : MODES[m]);
function sentRange(b) { return b <= 3 ? [4, 8, 8] : b <= 6 ? [6, 12, 10] : b <= 9 ? [8, 16, 13] : [10, 22, 99]; }   // [min ord, max ord, max bogstaver pr. ord]
const BANE = {
  first: b => { const [mn, mx, ml] = sentRange(b); return {mn, mx, ml, opts: b <= 6 ? 3 : 4, expo0: Math.max(1300, 2700 - (b - 1) * 120), expoMin: Math.max(650, 1000 - (b - 1) * 30), t2: 8 - Math.floor((b - 1) / 4), t3: 12 - Math.floor((b - 1) / 3)}; },
  speed: b => ({factor: +(0.95 + (b - 1) * 0.05).toFixed(2), words: 35 + (b - 1) * 7, nq: 3}),
  voice: b => { const [mn, mx, ml] = sentRange(b); return {mn, mx, ml, n: 3 + Math.floor((b - 1) / 3)}; },
  cannon: b => { const [mn, mx, life, gap, maxOn] = [[3, 5, 7000, 3200, 1], [3, 5, 6200, 2800, 2], [3, 6, 5600, 2500, 2], [4, 7, 6500, 2800, 2], [4, 7, 5800, 2400, 2], [5, 8, 5400, 2200, 3],
    [6, 9, 6000, 2400, 2], [6, 10, 5400, 2100, 3], [7, 11, 5000, 1900, 3], [8, 14, 6000, 2300, 2], [8, 16, 5400, 2000, 3], [9, 18, 4800, 1700, 3]][b - 1];
    return {mn, mx, life, gap, maxOn, round: window.__lgRound || 60}; },   // ordlængde, lunte (ms), tid mellem skud, højst ord ad gangen
};
const baneStars = (p, m) => (p.banes[m] = p.banes[m] || {});
const unlockedUpTo = (p, m) => { const bs = baneStars(p, m); let u = 1; while (u < NB && (bs[u] || 0) >= UNLOCK[m]) u++; return u; };
const totalStars = (p, m) => Object.values(baneStars(p, m)).reduce((a, v) => a + v, 0);
function showMap(mode) {
  leaveScreen(); topBar('game');
  const p = me, [ic, name, cls] = modeInfo(mode), up = unlockedUpTo(p, mode), bs = baneStars(p, mode);
  const fl = p.flow || {}, flCur = mode === 'flow' && fl.cur && fl.cur.tries ? fl.cur : null;
  const tiers = [[1, 3], [4, 6], [7, 9], [10, 12]];
  body(`<div class="lg-hero"><span class="lg-lini bob">${lini('happy', 96)}</span><div><h1>${ic} ${name}</h1><p>Vælg en bane. ${mode === 'flow' ? 'Når du når toget, åbner den næste.' : mode === 'speed' ? '2 stjerner åbner den næste.' : '1 stjerne åbner den næste.'}</p></div>
      <div class="lg-goal"><div><b>${totalStars(p, mode)} ⭐</b><small>af ${NB * 3} i alt</small></div></div></div>
    ${mode === 'speed' && !micAvailable() && p.wpm ? `<div class="lg-src">Dit eget tempo: <b>${p.wpm} ord/min</b> · <button class="lg-chip" id="lgRecal">Mål igen</button></div>` : ''}
    ${mode === 'speed' && micAvailable() ? '<div class="lg-src">Styr med piletasterne (eller stryg). Sværere baner går hurtigere, har flere forhindringer og flere ord på hvert skilt.</div>' : ''}
    ${mode === 'stack' ? `<div class="lg-src">Hver fuld linje bliver til en sætning fra ${bookOpen() ? 'din bog' : 'en historie'}. Sværere baner: klodserne falder hurtigere, og der skal læses flere linjer.</div>` : ''}
    ${mode === 'flow' ? `<div class="lg-src">Banen er næste stykke af ${bookOpen() ? 'din bog' : 'en historie'}: et kort afsnit på Let – op til et par sider på Ekspert. Toget kører efter din egen læsefart${fl.base ? ` (nu <b>${fl.base} ord/min</b>)` : ' – første gang måler vi den'}.${flCur ? `<br>🔁 Du er i gang med et stykke på bane ${flCur.b} – forsøg nr. ${flCur.tries + 1}.` : ''}</div>` : ''}
    <div class="lg-tiers">${tiers.map(([a, z]) => `<div><h3 style="margin:4px 0 10px;font-size:20px">${TIER(a)[1]} ${TIER(a)[0]}</h3><div class="lg-map">${
      Array.from({length: z - a + 1}, (_, j) => a + j).map(b => { const lock = b > up, s = bs[b] || 0;
        return `<button class="lg-bane ${cls}${lock ? ' lock' : ''}${b === up && !s ? ' next' : ''}" data-b="${b}" ${lock ? 'disabled aria-label="Bane ' + b + ', låst"' : 'aria-label="Bane ' + b + ', ' + s + ' stjerner"'}><span class="n">${lock ? '🔒' : b}</span><span class="st">${[1, 2, 3].map(k => k <= s ? '★' : '☆').join('')}</span>${mode === 'speed' && !lock ? (micAvailable() ? `<small>${SURF(b).chunk} ord/skilt</small>` : p.wpm ? `<small>${Math.round(p.wpm * BANE.speed(b).factor)} o/min</small>` : '') : ''}</button>`; }).join('')}</div></div>`).join('')}</div>
    <div><button class="lg-btn ghost" id="lgBack">⟵ Tilbage</button></div>`);
  G$('lgBody').querySelectorAll('.lg-bane:not(.lock)').forEach(btn => btn.onclick = () => { snd('click'); startBane(mode, +btn.dataset.b); });
  G$('lgBack').onclick = showHome;
  if (G$('lgRecal')) G$('lgRecal').onclick = () => { snd('click'); leaveScreen(); topBar('game'); calibrate(up); };
}
function startBane(mode, b) { if (mode === 'first') playFirst(b); else if (mode === 'flow') playFlow(b); else if (mode === 'speed') playSpeed(b); else if (mode === 'cannon') playCannon(b); else if (mode === 'stack') playStack(b); else playVoice(b); }
function baneDone(mode, b, stars) {   // gem bedste stjerner og fortæl, om en ny bane blev åbnet
  const p = me, bs = baneStars(p, mode), before = unlockedUpTo(p, mode);
  bs[b] = Math.max(bs[b] || 0, stars);
  const after = unlockedUpTo(p, mode);
  return {opened: after > before ? after : 0, canNext: b < NB && (bs[b] || 0) >= UNLOCK[mode]};
}

/* ================= 1) Første-ord-jagt ================= */
function playFirst(b = 1) {
  leaveScreen(); topBar('game');
  const p = me, L = lang(), starters = L === 'en' ? STARTERS_EN : STARTERS_DA, cfg = BANE.first(b);
  const src = getSentences(p, 40, cfg.mn, cfg.mx, cfg.ml);
  const ROUND = window.__lgRound || 60;
  let items = src.list.slice(), i = 0, score = 0, combo = 0, bestCombo = 0, right = 0, total = 0, expo = cfg.expo0, timeLeft = ROUND, running = false, phase = 'show', shownAt = 0;
  body(`<div class="lg-hud"><span class="lg-chip">Bane ${b} ${TIER(b)[1]}</span><span class="lg-chip">🎯 <span id="lgPts">0</span></span><span class="lg-combo" id="lgCombo"></span><div class="lg-timer"><i id="lgTime"></i></div><span class="lg-chip">⏱ <span id="lgSec">60</span></span></div>
    <div class="lg-stage"><div class="lg-sent" id="lgSent">Gør dig klar …</div></div>
    <p class="lg-q" id="lgQ">&nbsp;</p>
    <div class="lg-opts" id="lgOpts"></div>
    <div class="lg-note">${srcLabel(src.src)}</div>`);
  const sentEl = G$('lgSent'), optsEl = G$('lgOpts'), qEl = G$('lgQ');
  const showItem = () => {
    if (!running) return;
    if (i >= items.length) { items = items.concat(shuffle(src.list)); }
    const it = items[i++]; phase = 'show';
    const correct = firstWordOf(it.words);
    const pool = starters.concat(it.words.slice(1).filter(w => cleanW(w).length <= 8));
    const opts = wordOptions(correct, pool, cfg.opts);
    sentEl.classList.remove('hidden'); sentEl.textContent = it.text; qEl.innerHTML = 'Læs sætningen …'; optsEl.innerHTML = '';
    later(() => {
      if (!running) return;
      phase = 'ask'; sentEl.classList.add('hidden'); qEl.textContent = 'Hvad var det første ord?'; shownAt = performance.now();
      optsEl.innerHTML = opts.map((o, j) => `<button class="lg-opt" data-o="${esc(o)}"><span style="opacity:.45;font-size:.6em;margin-right:6px">${j + 1}</span>${esc(o)}</button>`).join('');
      optsEl.querySelectorAll('.lg-opt').forEach(x => x.onclick = () => answer(x, x.dataset.o === correct, correct));
    }, expo);
  };
  const answer = (btn, ok, correct) => {
    if (phase !== 'ask' || !running) return; phase = 'done'; total++;
    const fast = performance.now() - shownAt < 1500;
    if (ok) {
      right++; combo++; bestCombo = Math.max(bestCombo, combo);
      const mult = Math.min(5, 1 + Math.floor(combo / 3)), pts = (100 + (fast ? 50 : 0)) * mult; score += pts;
      btn.classList.add('ok'); floatAt(btn, '+' + pts + (fast ? ' ⚡' : '')); snd(combo % 3 === 0 ? 'combo' : 'ok'); vib(15);
      if (combo % 3 === 0) { const c = G$('lgCombo'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
      expo = Math.max(cfg.expoMin, expo * 0.93);
    } else {
      combo = 0; btn.classList.add('bad'); snd('bad'); vib([30, 40, 30]);
      optsEl.querySelectorAll('.lg-opt').forEach(b => { if (b.dataset.o === correct) b.classList.add('ok'); else if (b !== btn) b.classList.add('dim'); });
      expo = Math.min(3500, expo * 1.12);
    }
    G$('lgPts').textContent = score; G$('lgCombo').textContent = combo >= 3 ? 'x' + Math.min(5, 1 + Math.floor(combo / 3)) + ' 🔥' : '';
    sentEl.classList.remove('hidden');
    later(showItem, ok ? 650 : 1300);
  };
  const keyH = e => { if (phase !== 'ask') return; const n = +e.key; if (n >= 1 && n <= 4) { const x = optsEl.querySelectorAll('.lg-opt')[n - 1]; if (x) x.click(); } };
  document.addEventListener('keydown', keyH);
  screenCleanup = () => { running = false; document.removeEventListener('keydown', keyH); };
  const tm = G$('lgTime'), sec = G$('lgSec');
  countdown(() => {
    running = true; const t0 = performance.now(); showItem();
    const iv = setInterval(() => {
      timeLeft = Math.max(0, ROUND - (performance.now() - t0) / 1000);
      tm.style.transform = `scaleX(${timeLeft / ROUND})`; sec.textContent = Math.ceil(timeLeft);
      if (timeLeft <= 0) { clearInterval(iv); running = false; finish(); }
    }, 200); timers.push(iv);
  });
  const finish = () => {
    const acc = total ? right / total : 0;
    const stars = right >= cfg.t3 && acc >= .85 ? 3 : right >= cfg.t2 && acc >= .7 ? 2 : right >= 4 ? 1 : 0;
    const rec = score > (p.best.first || 0); if (rec) p.best.first = score;
    p.stats.firstOk += right; p.stats.firstTotal += total; p.best.firstCombo = Math.max(p.best.firstCombo || 0, bestCombo);
    if (src.next && bookOpen()) p.pos[E.rec.key] = src.next;
    results({mode: 'first', bane: b, score, stars, xp: Math.round(score / 10) + 10 + b * 2, again: () => playFirst(b),
      extra: rec && score ? '<div class="lg-banner">🏆 Ny rekord!</div>' : '',
      rows: [['rigtige første ord', `${right} af ${total}`], ['længste stribe', bestCombo], ['træfsikkerhed', Math.round(acc * 100) + ' %']]});
  };
}

/* ================= 2) Fartbanen ================= */
const VEH = [[0, '🐢', 'Skildpadde'], [60, '🚲', 'Cykel'], [90, '🛵', 'Knallert'], [120, '🚗', 'Bil'], [160, '🚆', 'Tog'], [220, '✈️', 'Fly'], [300, '🚀', 'Raket']];
const vehicle = w => VEH.filter(v => w >= v[0]).pop();
function gauge(w) {
  const a = Math.PI * (1 - clamp(w / 350, 0, 1)), x = 75 + 58 * Math.cos(a), y = 80 - 58 * Math.sin(a);
  return `<svg viewBox="0 0 150 92"><path d="M12 80 A63 63 0 0 1 138 80" stroke="rgba(255,255,255,.18)" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M12 80 A63 63 0 0 1 138 80" stroke="url(#lgGr)" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="198" stroke-dashoffset="${198 * (1 - clamp(w / 350, 0, 1))}"/>
    <defs><linearGradient id="lgGr"><stop offset="0" stop-color="#2ee6b6"/><stop offset=".6" stop-color="#ffd23f"/><stop offset="1" stop-color="#ff6b6b"/></linearGradient></defs>
    <line x1="75" y1="80" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="75" cy="80" r="7" fill="#fff"/></svg>`;
}
function speedQuestions(sents) {
  const L = lang(), words = sents.flatMap(s => s.words), cw = words.map(cleanW).filter(w => /\p{L}/u.test(w));
  const lower = new Set(cw.map(w => w.toLowerCase()));
  const qs = [];
  const longW = shuffle(cw.filter(w => w.length >= 5));
  if (longW.length) {
    const c = longW[0], vocab = (L === 'en' ? VOCAB_EN : VOCAB_DA).filter(v => !lower.has(v.toLowerCase()));
    qs.push({q: 'Hvilket ord stod i teksten?', c, opts: wordOptions(c, vocab, 3)});
  }
  const cand = sents.filter((s, i) => i > 0 && s.words.length >= 4);
  if (cand.length) {
    const s = pick(cand), c = firstWordOf(s.words);
    const rest = s.words.slice(1).join(' ').replace(/[.!?…]+$/, '');
    qs.push({q: `Hvilket ord startede sætningen: «___ ${rest.length > 70 ? rest.slice(0, 70) + ' …' : rest}»?`, c, opts: wordOptions(c, (L === 'en' ? STARTERS_EN : STARTERS_DA).concat(s.words.slice(1)), 3)});
  }
  const cnt = {}; cw.forEach(w => { const k = w.toLowerCase(); cnt[k] = (cnt[k] || 0) + 1; });
  const bi = []; for (let i = 0; i + 1 < words.length; i++) { const a = cleanW(words[i]), b = cleanW(words[i + 1]); if (a.length >= 3 && b.length >= 3 && !E.isSentEnd(words[i]) && cnt[a.toLowerCase()] === 1) bi.push([a, b]); }   // kun ord, der står én gang – ellers er svaret tvetydigt
  if (bi.length) { const [a, b] = pick(bi); qs.push({q: `Hvilket ord kom lige efter «${a}»?`, c: b, opts: wordOptions(b, cw.filter(w => w.length >= 3), 3)}); }
  return qs.slice(0, 3);
}
function askQuestions(qs, done) {
  let qi = 0, right = 0;
  const host = G$('lgBody');
  const next = () => {
    if (qi >= qs.length) { done(right, qs.length); return; }
    const q = qs[qi]; curQ = q;
    body(`<div class="lg-hud"><span class="lg-chip">❓ Spørgsmål ${qi + 1} af ${qs.length}</span><span class="lg-sp"></span><span class="lg-lini bob">${lini('think', 70)}</span></div>
      <div class="lg-stage"><div class="lg-sent" style="font-size:clamp(20px,2.8vw,26px)">${esc(q.q)}</div></div>
      <div class="lg-opts" id="lgOpts">${q.opts.map((o, j) => `<button class="lg-opt" data-o="${esc(o)}"><span style="opacity:.45;font-size:.6em;margin-right:6px">${j + 1}</span>${esc(o)}</button>`).join('')}</div>`);
    const opts = G$('lgOpts'); let used = false;
    opts.querySelectorAll('.lg-opt').forEach(b => b.onclick = () => {
      if (used) return; used = true; const ok = b.dataset.o === q.c;
      if (ok) { right++; b.classList.add('ok'); snd('ok'); floatAt(b, '+100'); } else { b.classList.add('bad'); snd('bad'); opts.querySelectorAll('.lg-opt').forEach(x => { if (x.dataset.o === q.c) x.classList.add('ok'); }); }
      qi++; later(next, ok ? 700 : 1400);
    });
  };
  const keyH = e => { const n = +e.key; if (n >= 1 && n <= 3) { const b = G$('lgOpts') && G$('lgOpts').querySelectorAll('.lg-opt')[n - 1]; if (b) b.click(); } };
  document.addEventListener('keydown', keyH);
  screenCleanup = () => document.removeEventListener('keydown', keyH);
  next();
}
function passageHtml(sents) {
  let i = 0; return sents.map(s => s.words.map(w => `<span class="pw" data-i="${i++}">${esc(w)}</span>`).join(' ')).join(' ');
}
function playSpeed(b = 1) { if (micAvailable()) playSurf(b); else playPacer(b); }
function playPacer(b = 1) {   // Fartbanen uden mikrofon: teksten forsvinder bag hende, bagefter små spørgsmål
  leaveScreen(); topBar('game');
  const p = me, cfg = BANE.speed(b);
  if (!p.wpm) { calibrate(b); return; }
  const pas = getPassage(p, cfg.words, cfg.words + 30), words = pas.sents.flatMap(s => s.words);
  const chars = words.reduce((a, w) => a + w.length + 1, 0);
  const cps = (p.cps || p.wpm * 6 / 60) * cfg.factor;   // tempoet styres i tegn pr. sekund, målt da hun læste i sit eget tempo
  const target = Math.round(clamp(cps * 60 / (chars / Math.max(1, words.length)), 20, 600)), veh = vehicle(target);
  body(`<div class="lg-hud"><span class="lg-chip">Bane ${b} ${TIER(b)[1]}</span><div class="lg-gauge">${gauge(target)}<div><b>${target}</b>ord pr. minut</div></div><span class="lg-veh" title="${veh[2]}">${veh[1]}</span><span class="lg-sp"></span>
      <button class="lg-btn ghost" id="lgPause" style="min-height:48px;padding:8px 16px">⏸ Pause</button></div>
    <div class="lg-stage" style="display:block;text-align:left"><div class="lg-pass" id="lgPass">${passageHtml(pas.sents)}</div></div>
    <div class="lg-note">Følg det gule ord. Teksten forsvinder bag dig – bagefter kommer der ${cfg.nq} små spørgsmål. ${pas.src === 'book' ? srcLabel() : '📚 ' + esc(pas.title)}</div>`);
  const els = G$('lgPass').querySelectorAll('.pw');
  let i = 0, paused = false, startT = 0, stepT = 0;
  const stepWord = () => {
    if (paused || !isOpen()) return;
    if (i > 0) { const prev = els[i - 1]; prev.classList.remove('cur'); later(() => prev.classList.add('gone'), 380); }
    if (i >= els.length) { later(() => { snd('go'); askQuestions(speedQuestions(pas.sents).slice(0, cfg.nq), (right, n) => finishSpeed(right, n)); }, 700); return; }
    const el = els[i]; el.classList.add('cur');
    if (el.getBoundingClientRect().bottom > innerHeight - 40) el.scrollIntoView({block: 'center', behavior: reduced() ? 'auto' : 'smooth'});
    const w = words[i]; let ms = (w.length + 1) / cps * 1000; if (E.isSentEnd(w)) ms += 220; else if (/[,;:]$/.test(w)) ms += 90;
    i++; stepT = later(stepWord, ms);
  };
  G$('lgPause').onclick = () => { paused = !paused; G$('lgPause').textContent = paused ? '▶ Fortsæt' : '⏸ Pause'; clearTimeout(stepT); stepT = 0; if (!paused && startT) stepWord(); };
  countdown(() => { startT = performance.now(); stepWord(); });
  const finishSpeed = (right, n) => {
    const ok2 = right >= Math.min(2, n);   // rekord og ny bane kræver, at teksten blev forstået
    if (ok2) p.best.wpm = Math.max(p.best.wpm || 0, target);
    if (pas.next && bookOpen()) p.pos[E.rec.key] = pas.next;
    p.stats.words += words.length;
    const score = right * 100 + (ok2 ? target : 0) + b * 10;
    const stars = !n ? 0 : right === n ? 3 : ok2 ? 2 : right ? 1 : 0;
    results({mode: 'speed', bane: b, score, stars, xp: Math.round(score / 8) + 10, again: () => playPacer(b),
      extra: `<div class="lg-note" style="max-width:520px">${ok2 ? 'Godt forstået! Prøv næste bane – den går lidt hurtigere.' : 'Det gik lidt for stærkt til at nå at forstå det hele. Prøv banen igen, eller tag en lidt lettere bane.'}</div>`,
      rows: [['rigtige svar', `${right} af ${n}`], ['fart', `${target} ord/min ${vehicle(target)[1]}`], ['din rekord', `${p.best.wpm || '–'} ord/min`]]});
  };
}
function calibrate(b = 1) {
  const p = me, pas = getPassage(p, 40, 90), words = pas.sents.flatMap(s => s.words);
  body(`<div class="lg-hero"><span class="lg-lini bob">${lini('happy', 100)}</span><div><h1>Mål din fart</h1><p>Læs teksten i dit eget tempo – inde i hovedet. Tryk <b>Start</b>, og tryk <b>Færdig</b>, når du har læst den.</p></div></div>
    <div class="lg-stage" style="display:block;text-align:left"><div class="lg-pass" id="lgPass" style="filter:blur(9px);transition:filter .3s">${passageHtml(pas.sents)}</div></div>
    <div style="display:flex;gap:12px;flex-wrap:wrap"><button class="lg-btn" id="lgGo">Start ▸</button></div>`);
  let t0 = 0;
  G$('lgGo').onclick = () => {
    if (!t0) { t0 = performance.now(); G$('lgPass').style.filter = 'none'; G$('lgGo').textContent = '✓ Færdig'; snd('go'); return; }
    const sec = Math.max(3, (performance.now() - t0) / 1000), chars = words.reduce((a, w) => a + w.length + 1, 0);
    const cps = clamp(chars / sec, 2, 40), wpm = clamp(Math.round(words.length / (sec / 60)), 25, 400);
    askQuestions(speedQuestions(pas.sents), (right, n) => {
      if (right >= Math.min(2, n)) {
        p.wpm = wpm; p.cps = +cps.toFixed(2); save(); snd('level'); confetti(80);
        body(`<div class="lg-res"><span class="lg-lini jump">${lini('wow', 120)}</span><h1>Din fart: ${wpm} ord pr. minut ${vehicle(wpm)[1]}</h1>
          <p style="opacity:.9;max-width:520px">Bane 1 kører lige under dit eget tempo. Hver ny bane går lidt hurtigere – og du skal forstå teksten for at komme videre.</p>
          <button class="lg-btn" id="lgOn">Vælg bane ▸</button></div>`);
        G$('lgOn').onclick = () => showMap('speed');
      } else {
        body(`<div class="lg-res"><span class="lg-lini wob">${lini('oops', 120)}</span><h1>Prøv lige igen</h1><p style="opacity:.9;max-width:520px">Læs teksten helt i dit eget tempo – det handler ikke om at være hurtig, men om at forstå den.</p><button class="lg-btn" id="lgOn">Prøv igen ▸</button></div>`);
        G$('lgOn').onclick = () => { leaveScreen(); calibrate(b); };
      }
    });
  };
}

/* ================= 3) Stemmeløbet ================= */
function micAvailable() { return !!E.micOk; }
function playVoice(b = 1, forceAdult = false) {
  leaveScreen(); topBar('game');
  const p = me, cfg = BANE.voice(b), L = lang(), my = scr;
  const src = getSentences(p, cfg.n, cfg.mn, cfg.mx, cfg.ml), items = src.list.slice(0, cfg.n);
  let adult = forceAdult || !micAvailable(), i = 0, mult = 1;
  const best = items.map(() => null);   // bedste forsøg pr. sætning
  // mikrofonen lytter hele runden: sætning efter sætning, uden at hun skal trykke
  let phase = 'ready', sess = 0, toks = [], aStart = 0, tries = 0, lastText = 0, shownAt = 0, doneT = 0, everLive = false, dirty = false, hinted = false;
  body(`<div class="lg-hud"><span class="lg-chip">Bane ${b} ${TIER(b)[1]}</span><span class="lg-chip">🎤 <span id="lgPts">0</span></span><span class="lg-combo" id="lgCombo"></span>
      <div class="lg-dots" id="lgDots">${items.map(() => '<i></i>').join('')}</div></div>
    <div class="lg-stage" style="flex-direction:column;gap:6px"><div class="lg-sent lg-vsent" id="lgV"></div></div>
    <div class="lg-fb" id="lgFb" aria-live="polite"></div>
    <div class="lg-vb" id="lgVb"></div>
    <div class="lg-note">${adult ? '👩‍🏫 Voksen-tilstand: læs sætningen højt for en voksen, som giver stjerner. ' : ''}${srcLabel(src.src)}</div>`);
  const V = G$('lgV'), FB = G$('lgFb'), VB = G$('lgVb');
  const total = () => best.reduce((a, r) => a + (r ? r.pts : 0), 0);
  const say = (mood, html) => { FB.innerHTML = `<span class="lg-lini">${lini(mood, 64)}</span><div class="lg-say">${html}</div>`; };
  const dots = () => G$('lgDots').querySelectorAll('i').forEach((d, k) => { d.className = k < i ? (best[k] && best[k].perfect ? 'ok' : 'done') : k === i ? 'cur' : ''; });
  const wsEl = () => V.querySelectorAll('.vw');
  const exp = () => items[i].words.map(E.normW);
  const good = s => s === 'ok' || s === 'sub';
  const clearMarks = () => wsEl().forEach(e => e.classList.remove('hear', 'lit', 'ok', 'sub', 'miss', 'nh', 'name', 'nx'));
  const cursor = k => wsEl().forEach((e, j) => e.classList.toggle('nx', j === k));   // næste ord, hun skal læse
  function show() {
    const it = items[i]; dots(); tries = 0; dirty = false; hinted = false;
    V.innerHTML = it.words.map((w, k) => `<span class="vw${k === 0 ? ' first' : ''}" data-k="${k}">${esc(w)}</span>`).join(' ');
    if (adult) {
      say('happy', i === 0 ? 'Læs sætningen højt for en voksen. Start med fingeren på det <b>første ord</b>.' : pick(['Næste sætning!', 'Klar?', 'Du kører!', 'Fint – videre!']));
      buttons('ready'); return;
    }
    if (listeningFlag) {
      phase = 'reading'; aStart = toks.length; lastText = 0; shownAt = performance.now(); cursor(0);
      say('happy', i === 0 ? 'Læs sætningen højt. Ordene lyser op, når jeg hører dem.' : pick(['Næste sætning – læs bare løs!', 'Videre!', 'Du kører! Næste:', 'Fint – den næste!']));
      buttons('live');
    } else {
      phase = 'ready';
      say('happy', i === 0 ? 'Tryk på <b>Læs højt</b> én gang. Så lytter jeg, mens du læser sætning efter sætning – klarer du en sætning, hopper vi selv videre til den næste. Startbonus, når det <b>første ord</b> kommer med!' : 'Tryk på <b>Læs højt</b>, når du er klar.');
      buttons('ready');
    }
  }
  function hear() {
    if (listeningFlag) stopMic();
    phase = 'ready'; buttons('ready');
    const it = items[i], at = []; let text = '';
    it.words.forEach(w => { at.push(text.length); text += w + ' '; });
    const hi = k => wsEl().forEach((e, j) => e.classList.toggle('hear', j === k));
    try { E.speak(text.trim(), {lang: L, onWord: ci => { let k = 0; while (k + 1 < at.length && at[k + 1] <= ci) k++; hi(k); }, onEnd: () => hi(-1)}); } catch (e) {}
  }
  function buttons(state) {
    if (state === 'ready') {
      VB.innerHTML = adult
        ? `<button class="lg-btn ghost" id="vHear">▶ Hør den</button><span class="lg-rate">Voksen: hvordan gik det?
             <span><button class="lg-btn ghost" data-r="1">⭐</button><button class="lg-btn ghost" data-r="2">⭐⭐</button><button class="lg-btn ghost" data-r="3">⭐⭐⭐</button></span>
             <label class="lg-chk"><input type="checkbox" id="vFirst" checked> Første ord kom med</label></span>`
        : `<button class="lg-btn ghost" id="vHear">▶ Hør den</button><button class="lg-btn mint lg-big" id="vRead">🎤 Læs højt</button>`;
      G$('vHear').onclick = () => { snd('click'); hear(); };
      if (adult) VB.querySelectorAll('[data-r]').forEach(x => x.onclick = () => rateAdult(+x.dataset.r, G$('vFirst').checked));
      else G$('vRead').onclick = startReading;
    } else if (state === 'live') {
      VB.innerHTML = `<span class="lg-livechip">🎤 Jeg lytter</span><button class="lg-btn ghost sm" id="vHear">▶ Hør den</button><button class="lg-btn ghost sm" id="vSkip">${i + 1 < items.length ? 'Spring over ▸' : 'Afslut ▸'}</button><button class="lg-btn ghost sm" id="vPause">⏸ Pause</button>`;
      G$('vHear').onclick = () => { snd('click'); hear(); };
      G$('vSkip').onclick = () => { snd('click'); next(); };
      G$('vPause').onclick = () => { stopMic(); phase = 'ready'; say('think', 'Pause. Tryk på <b>Læs højt</b>, når du er klar.'); buttons('ready'); };
    } else if (state === 'after') {   // voksen-tilstand
      VB.innerHTML = `<button class="lg-btn ghost" id="vAgain">↻ Prøv igen</button><button class="lg-btn" id="vNext">${i + 1 < items.length ? 'Næste ▸' : 'Se resultat ▸'}</button>`;
      G$('vAgain').onclick = () => { snd('click'); show(); };
      G$('vNext').onclick = () => { snd('click'); next(); };
    }
  }
  function stopMic() { sess++; clearTimeout(doneT); if (listeningFlag) { listeningFlag = false; try { E.listenCancel(); } catch (e) {} } }
  function startReading() {
    if (E.synth) try { E.synth.cancel(); } catch (e) {}
    clearMarks(); say('think', 'Gør mikrofonen klar …');
    startListen();
    if (my === scr && !adult) show();   // nu lyttende: sætningen er klar til at blive læst
  }
  function startListen() {
    const s0 = ++sess; toks = []; aStart = 0; lastText = 0;
    listeningFlag = true;
    const r = E.listen({
      lang: L,
      onLive: () => { everLive = true; },
      onText: t => { if (my !== scr || s0 !== sess) return; everLive = true; toks = t.split(/\s+/).map(E.normW).filter(Boolean); onWords(); },
      onEnd: () => {   // browseren stopper selv efter et stykke tid – start igen, så længe runden kører
        if (my !== scr || s0 !== sess) return;
        if (phase === 'reading' || phase === 'judge' || phase === 'between') { if (startListen() === false) micLost(); else if (phase === 'reading') { aStart = 0; } }
        else listeningFlag = false;
      },
      onFail: code => {
        if (my !== scr || s0 !== sess) return; listeningFlag = false;
        if (everLive && code !== 'not_granted' && code !== 'unavailable') { micLost(); return; }
        adult = true; phase = 'ready'; clearMarks();
        say('oops', code === 'not_granted' || code === 'unavailable' ? 'Mikrofonen kan ikke bruges her. Læs sætningen højt for en voksen – så giver den voksne stjerner.' : 'Mikrofonen startede ikke. Læs for en voksen, eller prøv igen senere.');
        buttons('ready');
      }
    });
    if (r === false) listeningFlag = false;
    return r;
  }
  function micLost() { listeningFlag = false; phase = 'ready'; say('think', 'Mikrofonen holdt en pause. Tryk på <b>Læs højt</b> for at fortsætte.'); buttons('ready'); }
  function onWords() {
    if (phase !== 'reading') return;
    const seg = toks.slice(aStart); if (!seg.length) return;
    lastText = performance.now();
    if (dirty) { clearMarks(); dirty = false; }
    const lastTok = seg[seg.length - 1], ex = exp();
    if (seg.length <= 2 && !ex.includes(lastTok)) {   // små stemme-kommandoer
      if (/^(næste|videre|next)$/.test(lastTok)) { next(); return; }
      if (/^(igen|again)$/.test(lastTok)) { aStart = toks.length; clearMarks(); cursor(0); return; }
    }
    const st = E.alignRead(ex, seg), ws = wsEl();
    ws.forEach((e, k) => e.classList.toggle('lit', good(st[k])));
    let last = -1; st.forEach((s, k) => { if (good(s)) last = k; });
    cursor(last + 1 < st.length ? last + 1 : -1);
    clearTimeout(doneT);
    if (st.every(good)) doneT = setTimeout(judge, 450);   // alle ord hørt: videre med det samme
  }
  function judge() {
    if (phase !== 'reading' || my !== scr) return;
    clearTimeout(doneT);
    const seg = toks.slice(aStart); if (!seg.length) return;
    phase = 'judge'; tries++;
    const it = items[i], ws = wsEl();
    // navne midt i sætningen (stort begyndelsesbogstav) hører mikrofonen ofte forkert – de tæller ikke imod hende
    const st = E.alignRead(exp(), seg).map((s, k) => !good(s) && k > 0 && /^\p{Lu}/u.test(cleanW(it.words[k])) && s !== 'nh' ? 'name' : s);
    clearMarks(); ws.forEach((e, k) => e.classList.add(st[k]));
    const ok = st.filter(x => x === 'ok').length, sub = st.filter(x => x === 'sub').length, nm = st.filter(x => x === 'name').length, heard = st.filter(x => x !== 'nh').length;
    const first = good(st[0]), pass = st.every(s => good(s) || s === 'name'), perfect = st.every(s => s === 'ok' || s === 'name');
    let pts = ok * 10 + sub * 5 + nm * 5 + (first ? 30 : 0) + (perfect ? 50 : 0);   // kun plus
    pts = Math.round(pts * mult);
    award1({pts, ok: ok + nm, sub, heard, n: st.length, first, perfect: perfect || pass}, ws[0]);
    if (first) setTimeout(() => { if (my === scr) floatAt(ws[0], 'Startbonus!'); }, 250);
    if (pass) {
      if (mult < 2.5) mult += .5;
      const c = G$('lgCombo'); c.textContent = 'x' + mult; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
      snd('combo', true); vib(20);
      say('wow', tries === 1 ? pick(['Perfekt! 🎉', 'Hele sætningen! 🌟', 'Fejlfrit! 🚀', 'Sådan! ⚡']) : 'Yes – nu sad den! 🎉');
      phase = 'between'; later(() => { if (phase === 'between') next(); }, 1300);
      return;
    }
    snd('ok', true);
    const missW = it.words.filter((w, k) => st[k] === 'miss').map(w => '«' + esc(cleanW(w)) + '»');
    const endMissing = st[st.length - 1] === 'nh';
    let msg = st[0] === 'miss' ? `Måske kom det første ord «${esc(cleanW(it.words[0]))}» ikke med. Sæt fingeren på det, før du starter.`
      : missW.length ? `Godt læst! Måske kom ${missW.slice(0, 2).join(' og ')} ikke med – appen kan også have hørt forkert.`
      : endMissing ? 'Godt læst! Jeg hørte bare ikke slutningen.' : 'Godt læst!';
    if (tries >= 3) { say('happy', msg + ' Vi tager den næste.'); phase = 'between'; later(() => { if (phase === 'between') next(); }, 2200); return; }
    say('happy', msg + ' <b>Læs den igen</b> – eller sig «næste».');
    phase = 'reading'; aStart = toks.length; lastText = 0; dirty = true; shownAt = performance.now(); hinted = false;
  }
  const tick = setInterval(() => {   // pauser: hun er færdig, eller hun sidder fast
    if (my !== scr || phase !== 'reading' || adult) return;
    const now = performance.now();
    if (lastText) {
      const seg = toks.slice(aStart), st = E.alignRead(exp(), seg);
      const atEnd = good(st[st.length - 1]);
      if ((atEnd && now - lastText > 1200) || now - lastText > 4500) judge();
    } else if (!hinted && now - shownAt > 9000) { hinted = true; say('think', 'Jeg lytter stadig – læs sætningen højt. Eller tryk <b>Hør den</b> først.'); }
  }, 250);
  timers.push(tick);
  function next() {
    if (my !== scr) return;
    clearTimeout(doneT);
    i++;
    if (i < items.length) show(); else finish();
  }
  function award1(r, el) {   // gem bedste forsøg og vis point
    const prev = best[i];
    if (!prev || r.pts > prev.pts) best[i] = r;
    G$('lgPts').textContent = total();
    if (el) floatAt(el, '+' + r.pts);
    dots();
  }
  function rateAdult(stars, firstOk) {
    const n = items[i].words.length, ws = wsEl();
    let pts = Math.round(n * 10 * stars / 3) + (firstOk ? 30 : 0) + (stars === 3 ? 50 : 0);
    pts = Math.round(pts * mult);
    award1({pts, ok: Math.round(n * stars / 3), sub: 0, heard: n, n, first: firstOk, perfect: stars === 3, adult: stars}, ws[0]);
    if (stars === 3) { snd('combo'); if (mult < 2.5) mult += .5; G$('lgCombo').textContent = 'x' + mult; } else snd('ok');
    say(stars === 3 ? 'wow' : 'happy', stars === 3 ? 'Tre stjerner! 🌟' : stars === 2 ? 'Godt læst!' : 'Godt kæmpet – prøv den igen, hvis du vil.');
    buttons('after');
  }
  function finish() {
    phase = 'done'; stopMic();
    const done = best.filter(Boolean);
    const okW = done.reduce((a, r) => a + r.ok, 0), heardW = done.reduce((a, r) => a + r.heard, 0), allW = items.reduce((a, it) => a + it.words.length, 0);
    const ratio = heardW ? okW / heardW : 0, cover = allW ? heardW / allW : 0;
    const perfect = done.filter(r => r.perfect).length, starts = done.filter(r => r.first).length;
    const stars = !done.length ? 0 : ratio >= .88 && cover >= .8 ? 3 : ratio >= .7 && cover >= .6 ? 2 : okW > 0 ? 1 : 0;
    const score = total(); const recd = score > (p.best.voice || 0); if (recd) p.best.voice = score;
    p.stats.startOk = (p.stats.startOk || 0) + starts; p.stats.sentences += done.length; p.stats.words += okW;
    if (src.next && bookOpen() && items.length && items[items.length - 1].sec != null) p.pos[E.rec.key] = {sec: items[items.length - 1].sec, k: items[items.length - 1].k1};
    results({mode: 'voice', bane: b, score, stars, xp: Math.round(score / 6) + 10 + b * 2, again: () => playVoice(b, adult && !micAvailable()), selfRated: done.some(r => r.adult),
      extra: recd && score ? '<div class="lg-banner">🏆 Ny rekord!</div>' : '',
      rows: [['sætninger med startbonus', `${starts} af ${items.length}`], ['klarede sætninger', `${perfect} af ${items.length}`], ['ord læst', okW]]});
  }
  screenCleanup = () => { phase = 'done'; stopMic(); try { if (E.synth) E.synth.cancel(); } catch (e) {} };
  if (!items.length) { say('oops', 'Jeg kunne ikke finde sætninger at læse.'); return; }
  show();
}

function speedoSvg(v, top, rec, max) {   // lille speedometer til resultatskærmen: nål = snit, guld = topfart, ★ = rekord
  const pt = (val, r) => { const a = Math.PI + Math.PI * clamp(val / max, 0, 1); return [75 + Math.cos(a) * r, 80 + Math.sin(a) * r]; };
  const arc = (a0, a1, col) => { const [x0, y0] = pt(max * a0, 58), [x1, y1] = pt(max * a1, 58); return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A58 58 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" stroke="${col}" stroke-width="12" fill="none"/>`; };
  const [nx, ny] = pt(v, 50), [sx, sy] = pt(rec, 76);
  const ta = Math.PI + Math.PI * clamp(top / max, 0, 1), tri = [[64, 0], [78, 6], [78, -6]].map(([r, o]) => [75 + Math.cos(ta) * r - Math.sin(ta) * o, 80 + Math.sin(ta) * r + Math.cos(ta) * o].map(n => n.toFixed(1)).join(',')).join(' ');
  return `<svg viewBox="-6 -6 162 102" width="180" aria-hidden="true">${arc(0, .45, '#2ee6b6')}${arc(.45, .75, '#ffd23f')}${arc(.75, 1, '#ff6b6b')}
    ${rec && rec !== top ? `<text x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" font-size="13" text-anchor="middle" dominant-baseline="middle" fill="#c9b8ff">★</text>` : ''}
    ${top ? `<polygon points="${tri}" fill="#ffd23f" stroke="#b88000" stroke-width="1.2"/>` : ''}
    <line x1="75" y1="80" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="75" cy="80" r="6" fill="#ff9f1c"/></svg>`;
}
function speedoLive(max, rec) {   // speedometer i spillet; nål, guldmarkør og ★ drejes fra "lige op"
  const lab = [0, 1, 2, 3].map(q => { const v = Math.round(max * q / 3), a = Math.PI + Math.PI * q / 3; return `<text x="${(75 + Math.cos(a) * 40).toFixed(1)}" y="${(80 + Math.sin(a) * 40 + 4).toFixed(1)}" font-size="11" text-anchor="middle" fill="rgba(255,255,255,.8)" font-family="Fredoka,system-ui,sans-serif">${v}</text>`; }).join('');
  const arc = (a0, a1, col) => { const p0 = [75 + Math.cos(Math.PI + Math.PI * a0) * 58, 80 + Math.sin(Math.PI + Math.PI * a0) * 58], p1 = [75 + Math.cos(Math.PI + Math.PI * a1) * 58, 80 + Math.sin(Math.PI + Math.PI * a1) * 58]; return `<path d="M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A58 58 0 0 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}" stroke="${col}" stroke-width="11" fill="none"/>`; };
  return `<svg viewBox="-8 -10 166 116" aria-hidden="true">${arc(0, .45, '#2ee6b6')}${arc(.45, .75, '#ffd23f')}${arc(.75, 1, '#ff6b6b')}${lab}
    <g id="spRec" ${rec ? '' : 'style="display:none"'}><text x="75" y="${80 - 75}" font-size="14" text-anchor="middle" dominant-baseline="middle" fill="#c9b8ff">★</text></g>
    <g id="spTop" style="display:none"><polygon points="75,${80 - 63} 69,${80 - 77} 81,${80 - 77}" fill="#ffd23f" stroke="#b88000" stroke-width="1.2"/></g>
    <g id="spNeedle"><line x1="75" y1="80" x2="75" y2="30" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g><circle cx="75" cy="80" r="6" fill="#ff9f1c"/>
    <text id="spVal" x="75" y="101" font-size="19" font-weight="700" text-anchor="middle" fill="#fff" font-family="Fredoka,system-ui,sans-serif">0</text></svg>`;
}
/* ================= 2b) Fartbanen med mikrofon: surf-løbet =================
   Et løbespil med tre spor: skift spor, hop over bomme og rul under barrierer, mens togene kommer imod dig.
   Læse-laget: over sporene hænger skilte med ord fra teksten. Læser hun skiltet højt, før hun er forbi,
   stiger point-gangeren, hun får mønter, og læsemåleren fyldes – fuld måler giver en kraft (skjold, magnet, jetpack …).
   Krakker hun, kan hun redde sig ved at læse en sætning højt. Alt udseende er spillets eget. */
const SURF = b => ({v0: 9 + (b - 1) * 0.55, gap: Math.max(10.5, 21 - b * 0.75), chunk: b <= 3 ? 1 : b <= 6 ? 2 : b <= 9 ? 3 : 4, signs: 10 + b, signGap: Math.max(42, 64 - b * 1.8), bar: Math.min(0.55, 0.18 + b * 0.035)});
const POWERS = {
  shield: {i: '🛡️', n: 'Skjold-board', t: 25, c: '#2ee6b6'},
  magnet: {i: '🧲', n: 'Magnet', t: 10, c: '#ff6b9a'},
  jet: {i: '🚀', n: 'Jetpack', t: 7, c: '#ffb020'},
  spring: {i: '🦘', n: 'Super-hop', t: 10, c: '#7fd8ff'},
  dbl: {i: '✖️2', n: 'Dobbelt-mønter', t: 12, c: '#ffd23f'},
};
/* Fartbanens spor bygges på forhånd: tog, bomme, barrierer, mønter og kraft-kasser.
   Bagefter tjekkes det, at banen altid kan klares (surfFix). */
const TRAIN_COL = [['#e8453c', '#b52d27'], ['#2f6fe0', '#1f4ea8'], ['#f2a516', '#c27f06'], ['#2bb37a', '#1d8558'], ['#8a5cf0', '#6438c4']];
function surfTrack(cfg, goalZ) {
  const obs = [], coinsA = [], boxes = [], trainsBy = [[], [], []];
  const blockedAt = (ln, z) => trainsBy[ln + 1].some(t => z > t.z - 2 && z < t.z + t.len + 2);
  let zz = 42, rowN = 0;
  while (zz < goalZ - 12) {
    const lanes = shuffle([-1, 0, 1]), freeTrain = lanes.filter(l => !blockedAt(l, zz));
    const nTrain = freeTrain.length >= 2 ? (Math.random() < 0.55 ? 1 : Math.random() < 0.25 ? 2 : 0) : 0;
    const row = {};
    const canTrain = freeTrain.slice(); let placed = 0;
    for (const l of canTrain) {
      if (placed >= nTrain) break;
      const others = [-1, 0, 1].filter(x => x !== l && !row[x] && !blockedAt(x, zz) && !blockedAt(x, zz + 14));
      if (others.length < 1) continue;   // der skal altid være et spor uden tog
      const len = 7 + Math.random() * 9, col = pick(TRAIN_COL);
      const t = {type: 'train', lane: l, z: zz, len, col}; obs.push(t); trainsBy[l + 1].push(t); row[l] = 'train'; placed++;
    }
    [-1, 0, 1].forEach(l => {
      if (row[l] || blockedAt(l, zz)) return;
      if (Math.random() < cfg.bar) { const type = Math.random() < 0.5 ? 'low' : 'high'; obs.push({type, lane: l, z: zz, len: 0.5}); row[l] = type; }
    });
    // mønter i et frit spor (over en bom hopper de i en bue)
    const coinLane = pick([-1, 0, 1].filter(l => !row[l] && !blockedAt(l, zz + 2) && !blockedAt(l, zz + 9)).concat([-1, 0, 1].filter(l => row[l] === 'low')));
    if (coinLane != null) {
      const arc = row[coinLane] === 'low';
      for (let c = 0; c < 6; c++) { const cz = zz - 3 + c * 1.5, y = arc ? 0.35 + Math.max(0, 1.05 - Math.abs(cz - zz) * 0.32) : 0.35; coinsA.push({lane: coinLane, z: cz, y, got: false}); }
    }
    rowN++;
    if (rowN % 5 === 0 && Math.random() < 0.75) {   // kraft-kasse
      const bl = [-1, 0, 1].filter(l => !row[l] && !blockedAt(l, zz + 6));
      if (bl.length) boxes.push({lane: pick(bl), z: zz + 6, kind: pick(['shield', 'magnet', 'jet', 'spring', 'dbl']), got: false});
    }
    zz += cfg.gap * (0.85 + Math.random() * 0.5);
  }
  const cut = surfFix(obs, goalZ);
  if (cut) {   // fjernede tog ud af listerne
    for (let k = obs.length - 1; k >= 0; k--) if (obs[k].cut) obs.splice(k, 1);
    trainsBy.forEach(a => { for (let k = a.length - 1; k >= 0; k--) if (a[k].cut) a.splice(k, 1); });
  }
  return {obs, coinsA, boxes, trainsBy, cut};
}
/* Kan banen klares? Følg hvilke spor man kan nå hele vejen frem. Man skal ud af et spor lidt før et tog (SAFE),
   et nyt spor skal være frit et stykke frem, og der skal være lidt luft (W) til at nå at skifte.
   Lukkes vejen et sted, fjernes det tog, der lukker den, og der tjekkes igen derfra. */
function surfFix(obs, goalZ, SAFE = 3, W = 2) {
  const tr = obs.filter(o => o.type === 'train'), byL = [[], [], []];
  tr.forEach(t => byL[t.lane + 1].push(t));
  const blocked = (l, z) => byL[l + 1].some(t => !t.cut && z > t.z - SAFE && z < t.z + t.len + 0.8);
  const freeSpan = (l, a, b) => { for (let z = a; z <= b + 1e-9; z += 0.5) if (blocked(l, z)) return false; return true; };
  const z0 = 30, hist = [];
  let i = 0, R = [-1, 0, 1], cut = 0;
  for (let guard = 0; guard < 40000; guard++) {   // hvert tilbageløb fjerner et tog, så løkken slutter altid
    const z = z0 + i * 0.5; if (z > goalZ + 2) break;
    const N = R.filter(l => !blocked(l, z));
    for (let k = 0; k < N.length; k++) {
      const l = N[k];
      for (const n of [l - 1, l + 1]) if (n >= -1 && n <= 1 && !N.includes(n) && freeSpan(l, z, z + W) && freeSpan(n, z, z + SAFE)) N.push(n);
    }
    if (N.length) { hist[i] = R = N; i++; continue; }
    // vejen er lukket: fjern det nyeste tog, der spærrer et af de spor, man kunne være i – og regn igen fra lidt før det
    const c = tr.filter(t => !t.cut && R.includes(t.lane) && z > t.z - SAFE && z < t.z + t.len + 0.8).sort((a, b) => b.z - a.z)[0];
    if (!c) break;
    c.cut = true; cut++;
    i = Math.max(0, Math.floor((c.z - SAFE - W - 2 - z0) / 0.5)); R = i > 0 ? hist[i - 1] : [-1, 0, 1];
  }
  return cut;
}
function playSurf(b = 1) {
  leaveScreen(); topBar('game');
  const p = me, L = lang(), my = scr, cfg = SURF(b);
  const pas = getPassage(p, cfg.signs * cfg.chunk + 8, cfg.signs * cfg.chunk + 30);
  const words = pas.sents.flatMap(x => x.words).filter(w => /[\p{L}\p{N}]/u.test(w));
  const chunks = []; for (let i = 0; i + 1 <= words.length && chunks.length < cfg.signs; i += cfg.chunk) chunks.push(words.slice(i, i + cfg.chunk));
  const signs = chunks.map((ws, i) => ({z: 70 + i * cfg.signGap, ws, n: ws.map(E.normW), prog: 0, st: 'pending', tSeen: 0, tVis: 0, ti: 0, passT: 0}));
  const goalZ = (signs.length ? signs[signs.length - 1].z : 300) + 40;
  const {obs, coinsA, boxes, trainsBy} = surfTrack(cfg, goalZ);
  /* ---- tilstand ---- */
  const PZ = 2.6, F = 6, ZFAR = 70;
  let phase = 'intro', s = 0, v = cfg.v0, vMax = cfg.v0 * 1.6, topV = v, lane = 0, px = 0, py = 0, vy = 0, air = false, rollT = 0;
  let score = 0, coins = 0, mult = 1, meter = 0, signStreak = 0, bestSignStreak = 0, signsRead = 0, revives = 0, rewardIx = 0;
  const pw = {shield: 0, magnet: 0, jet: 0, spring: 0, dbl: 0};
  let invT = 0, ghostT = 0, shake = 0, flash = 0, lastT = 0, runT = 0, sess = 0, toks = [], tokT = [], usedTo = 0, everLive = false, goTok = 0, hudT = 0, deadT = 0, reviveSt = null, crashMsg = '';
  const parts = [], floats = [];
  // læse-speedometer: hvor hurtigt hun læser skiltene (ord pr. minut fra skiltet kan læses, til det er hørt)
  const spMax = 150, recTop = p.best.surfTop || 0; let rateDisp = 0, rateTarget = 0, topRead = 0;
  body(`<div class="lg-hud"><span class="lg-chip">Bane ${b} ${TIER(b)[1]}</span><span class="lg-chip">🏁 <span id="sScore">0</span></span><span class="lg-chip">🪙 <span id="sCoins">0</span></span>
      <span class="lg-chip lg-multc" id="sMultC">x<span id="sMult">1</span></span>
      <span class="lg-chip" title="Læsemåler: 5 læste skilte giver en kraft">📖 <span class="lg-meter" id="sMeter">${'<i></i>'.repeat(5)}</span></span>
      <span class="lg-chip lg-pow" id="sPow"></span><span class="lg-sp"></span>
      <button class="lg-x" id="sPause" aria-label="Pause" title="Pause (P)" disabled>⏸</button></div>
    <div class="lg-run" id="sA"><canvas id="sCv"></canvas>
      <div class="lg-ob-speedo lg-sp-surf" title="Din læsefart på skiltene · ▲ højeste i dette løb · ★ din rekord">${speedoLive(spMax, recTop)}</div>
      ${E.TOUCH_UI ? '<div class="lg-sctl l"><button data-c="left" aria-label="Venstre">◀</button><button data-c="right" aria-label="Højre">▶</button></div><div class="lg-sctl r"><button data-c="up" aria-label="Hop">▲</button><button data-c="down" aria-label="Rul">▼</button></div>' : ''}
      <div class="lg-amsg" id="sMsg"></div><div class="lg-rbig" id="sBig"></div></div>
    <div class="lg-heard" id="sHeard"></div>
    <div class="lg-note">${E.TOUCH_UI ? 'Stryg til siden for at skifte spor, op for at hoppe, ned for at rulle.' : 'Piletaster: ← → skift spor · ↑ hop · ↓ rul · P pause.'} ${pas.src === 'book' ? srcLabel('book') : '📚 ' + esc(pas.title)}</div>`);
  const A = G$('sA'), cv = G$('sCv'), cx2 = cv.getContext('2d'), MSG = G$('sMsg'), HEARD = G$('sHeard'), BIG = G$('sBig');
  const heardMsg = t => { HEARD.textContent = '🎤 Jeg hører: ' + (t ? t.split(/\s+/).slice(-6).join(' ') : '…'); };
  const bigMsg = (t, cls = '', ms = 1100) => { BIG.textContent = t; BIG.className = 'lg-rbig show ' + cls; clearTimeout(bigMsg.t); bigMsg.t = setTimeout(() => { BIG.className = 'lg-rbig'; }, ms); };
  const sky = Array.from({length: 26}, (_, k) => ({x: k / 26 + Math.random() * .02, w: .03 + Math.random() * .05, h: .08 + Math.random() * .22, c: pick(['#8fb4ff', '#9fa6ff', '#b2a3ff', '#8ec9ff'])}));
  /* ---- styring ---- */
  function steer(c) {
    if (phase !== 'run') return;
    if (c === 'left' || c === 'right') {
      const nl = clamp(lane + (c === 'left' ? -1 : 1), -1, 1); if (nl === lane) return;
      const Pw = s + PZ;
      if (!pw.jet && trainsBy[nl + 1].some(t => Pw > t.z - 0.2 && Pw < t.z + t.len) && py < 1.1) { stumble(); return; }   // ind i siden af et tog
      lane = nl; snd('click', true);
    } else if (c === 'up') { if (!air && !pw.jet) { air = true; vy = pw.spring ? 10 : 7.4; rollT = 0; snd('pop', true); } }
    else if (c === 'down') { if (air && !pw.jet) vy = -16; rollT = 0.62; }
  }
  const onKey = e => {
    if (!isOpen() || my !== scr) return;
    const k = e.key, m = {ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'up', w: 'up', W: 'up', ' ': 'up', ArrowDown: 'down', s: 'down', S: 'down'}[k];
    if (m) {
      e.preventDefault(); if (e.repeat) return;   // en tast, der holdes nede, skifter kun spor én gang
      const ae = document.activeElement; if (ae && ae !== document.body && ae.blur) ae.blur();   // ellers kan mellemrum trykke på en knap
      steer(m); return;
    }
    if (k === 'p' || k === 'P') { e.preventDefault(); if (phase === 'run') pause(); }
  };
  document.addEventListener('keydown', onKey);
  let sw = null;
  cv.addEventListener('pointerdown', e => { sw = {x: e.clientX, y: e.clientY}; });
  cv.addEventListener('pointerup', e => {
    if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
    steer(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'));
  });
  cv.style.touchAction = 'none';
  A.querySelectorAll('.lg-sctl button').forEach(x => x.addEventListener('pointerdown', e => { e.preventDefault(); steer(x.dataset.c); }));
  /* ---- mikrofon ---- */
  function startListen() {
    const s0 = ++sess; toks = []; tokT = []; usedTo = 0;
    signs.forEach(sg => { if (sg.ti) sg.ti = 0; });
    if (reviveSt) reviveSt.ti = 0;
    listeningFlag = true;
    const r = E.listen({
      lang: L,
      onLive: () => { everLive = true; },
      onText: t => {
        if (my !== scr || s0 !== sess) return; everLive = true;
        const now = performance.now(); toks = t.split(/\s+/).map(E.normW).filter(Boolean);
        tokT = toks.map((_, k) => tokT[k] || now); if (usedTo > toks.length) usedTo = toks.length;   // hvornår hvert ord blev hørt
        heardMsg(t); match();
      },
      onEnd: () => {
        if (my !== scr || s0 !== sess) return;
        if (phase === 'run' || phase === 'intro' || phase === 'revive' || phase === 'dead') { if (startListen() === false) pause('Mikrofonen stoppede.'); }
        else listeningFlag = false;
      },
      onFail: code => {
        if (my !== scr || s0 !== sess) return; listeningFlag = false;
        if (!everLive || code === 'not_granted' || code === 'unavailable') {
          phase = 'intro'; goTok++; G$('sPause').disabled = true; G$('lgBody').querySelectorAll('.lg-count').forEach(x => x.remove());
          intro(code === 'not_granted' || code === 'unavailable' ? 'Mikrofonen kan ikke bruges her. Spil uden mikrofon i stedet.' : 'Mikrofonen startede ikke. Prøv igen – eller spil uden mikrofon.');
        } else pause('Mikrofonen stoppede.');
      }
    });
    if (r === false) listeningFlag = false;
    return r;
  }
  function seqMatch(nw, from) {   // hvor mange af ordene er hørt i rækkefølge (korte ord må gerne mangle) – og hvor i det hørte de sluttede
    let m = 0, end = Math.max(0, from);
    for (let q = Math.max(0, from); q < toks.length && m < nw.length; q++) {
      const t = toks[q], t2 = q + 1 < toks.length ? t + toks[q + 1] : null;
      if (wordHit(t, nw[m])) { m++; end = q + 1; }
      else if (t2 && wordHit(t2, nw[m])) { m++; q++; end = q + 1; }
      else if (m + 1 < nw.length && nw[m].length <= 3 && wordHit(t, nw[m + 1])) { m += 2; end = q + 1; }
    }
    return {m, end};
  }
  const curSign = () => signs.find(sg => sg.st === 'pending');
  function match() {
    if (phase === 'revive' && reviveSt) {
      if (reviveSt.ti > toks.length) reviveSt.ti = 0;
      reviveSt.prog = Math.max(reviveSt.prog, seqMatch(reviveSt.n, reviveSt.ti - 1).m); paintRevive();
      if (reviveSt.prog >= Math.ceil(reviveSt.n.length * 0.8)) revived();
      return;
    }
    if (phase !== 'run') return;
    const sg = curSign(); if (!sg || !sg.tVis) return;
    if (sg.ti > toks.length) sg.ti = Math.min(usedTo, toks.length);
    const r = seqMatch(sg.n, sg.ti);
    sg.prog = Math.max(sg.prog, r.m);
    if (sg.prog >= sg.n.length) signDone(sg, r.m >= sg.n.length ? r.end : toks.length);
  }
  // skiltet er nu det, der skal læses. Ord, hun allerede har sagt, mens det var synligt, tæller med – hun må gerne læse frem
  function activate(sg, now) {
    sg.tVis = now;
    const from = (sg.tSeen || now) - 600;
    let k = toks.length; while (k > usedTo && (tokT[k - 1] || 0) >= from) k--;
    sg.ti = k; match();
  }
  function signDone(sg, end) {
    const now = performance.now();
    usedTo = Math.max(usedTo, Math.min(end || toks.length, toks.length));   // de ord er brugt – de tæller ikke på næste skilt
    sg.st = 'done'; signsRead++; signStreak++; bestSignStreak = Math.max(bestSignStreak, signStreak);
    mult = Math.min(10, mult + 1); meter++;
    const got = 4 * sg.ws.length * (pw.dbl ? 2 : 1); coins += got;
    // læsefart: fra skiltet kunne læses, til sidste ord blev hørt (lidt fradrag for mikrofonens forsinkelse) – højst ca. 170 ord/min
    const tEnd = (end && tokT[end - 1]) || now, secs = Math.max(sg.ws.length * 0.35, (tEnd - (sg.tSeen || sg.tVis)) / 1000 - 0.4);
    rateTarget = clamp(sg.ws.length / (secs / 60), 5, spMax * 1.2); topRead = Math.max(topRead, rateTarget);
    floats.push({text: `+${got} 🪙  x${mult}`, t: now, col: '#ffd23f'});
    bigMsg(pick(['Læst! ', 'Sådan! ', 'Yes! ', 'Flot! ']) + 'x' + mult, 'turbo', 900); snd('combo', true); vib(15);
    if (meter >= 5) { meter = 0; const k = ['shield', 'magnet', 'jet', 'spring', 'dbl'][rewardIx++ % 5]; power(k, true); }
    hud();
    const nx = curSign(); if (nx && nx.tSeen && !nx.tVis && phase === 'run') activate(nx, now);   // læste hun allerede videre? så tæller det med
  }
  function signMissed(sg) {
    sg.st = 'missed'; signStreak = 0;
    if (mult > 1) { mult = 1; floats.push({text: 'Skiltet nåede du ikke – x1', t: performance.now(), col: '#ffb3b3'}); }
    hud();
  }
  function power(k, fromReading) {
    pw[k] = POWERS[k].t; if (k === 'jet') { air = false; vy = 0; }
    bigMsg(`${POWERS[k].i} ${POWERS[k].n}!`, '', 1300); snd('level', true);
    if (fromReading) floats.push({text: 'Læsemåleren er fuld!', t: performance.now(), col: '#2ee6b6'});
    hud();
  }
  /* ---- uheld ---- */
  function stumble() {
    shake = 0.8; snd('bad', true); vib([30, 40, 30]);
    if (ghostT > 0) { crash('Spøgelset fangede dig!'); return; }
    ghostT = 6; bigMsg('Av! 👻', 'oops', 900); v = Math.max(cfg.v0, v * 0.9);
  }
  function crash(why) {
    if (invT > 0) return;
    if (pw.shield) { pw.shield = 0; invT = 1.6; shake = 1; snd('bad', true); bigMsg('Skjoldet reddede dig! 🛡️', '', 1200); hud(); return; }
    phase = 'dead'; deadT = 0; crashMsg = why; shake = 1.2; flash = 1; snd('bad', true); vib([60, 40, 60]);
  }
  function offerRevive() {
    if (revives >= 2 || !everLive) { finish(false); return; }
    // en sætning fra teksten: de næste ord, hun mangler at læse
    const sg = curSign(), start = sg ? signs.indexOf(sg) * cfg.chunk : 0;
    const ws = words.slice(start, start + 5).length >= 3 ? words.slice(start, start + 5) : words.slice(0, 5);
    reviveSt = {ws, n: ws.map(E.normW), prog: 0, ti: toks.length, t0: performance.now()};
    phase = 'revive';
    MSG.classList.remove('hide');
    MSG.innerHTML = `<div class="lg-say nob" style="max-width:520px"><b>${esc(crashMsg)}</b><br>Læs sætningen højt for at løbe videre:</div>
      <div class="lg-revive" id="sRev">${ws.map((w, k) => `<span data-k="${k}">${esc(w)}</span>`).join(' ')}</div>
      <div class="lg-revring"><i id="sRevBar"></i></div>
      <button class="lg-btn ghost sm" id="sGiveUp">Stop løbet</button>`;
    G$('sGiveUp').onclick = () => finish(false);
  }
  function paintRevive() { const el = G$('sRev'); if (el) el.querySelectorAll('span').forEach((x, k) => x.classList.toggle('ok', k < reviveSt.prog)); }
  function revived() {
    revives++; reviveSt = null; MSG.classList.add('hide');
    // ryd sporet lige foran, giv et skjold og lidt pusterum
    const Pw = s + PZ; obs.forEach(o => { if (o.z < Pw + 18 && o.z + (o.len || 0) > Pw - 2) o.gone = true; });
    trainsBy.forEach(a => a.forEach(t => { if (t.gone) t.len = 0; }));
    pw.shield = Math.max(pw.shield, 8); invT = 2; ghostT = 0; air = false; py = 0; vy = 0; rollT = 0;
    phase = 'run'; lastT = performance.now(); bigMsg('Du er tilbage! 🛡️', 'turbo', 1300); snd('level', true); hud();
  }
  /* ---- start og pause ---- */
  function intro(note = '') {
    MSG.classList.remove('hide');
    MSG.innerHTML = `<span class="lg-lini bob">${lini('happy', 84)}</span>
      <div class="lg-say nob" style="max-width:500px">${note || `Løb mellem togene: <b>← →</b> skift spor, <b>↑</b> hop over bomme, <b>↓</b> rul under barrierer. ${E.TOUCH_UI ? '(Eller stryg på skærmen.) ' : ''}<br><br><b>Læs skiltene højt</b>, så snart du kan se dem – før du er under dem: hvert læst skilt hæver din point-ganger og fylder læsemåleren 📖 – fuld måler giver en kraft. Krakker du, kan du redde dig ved at læse en sætning.`}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="lg-btn mint lg-big" id="sGo">🎤 Start løbet</button><button class="lg-btn ghost sm" id="sNoMic">Uden mikrofon</button></div>`;
    G$('sGo').onclick = () => {
      heardMsg(''); if (startListen() === false) return;
      MSG.classList.add('hide'); G$('sPause').disabled = false;
      const tk = ++goTok;
      countdown(() => { if (my !== scr || tk !== goTok || phase !== 'intro') return; phase = 'run'; lastT = performance.now(); });
    };
    G$('sNoMic').onclick = () => { snd('click'); playPacer(b); };
  }
  function pause(why = '') {
    if (phase !== 'run') return;
    phase = 'paused'; sess++; if (listeningFlag) { listeningFlag = false; try { E.listenCancel(); } catch (e) {} }
    MSG.classList.remove('hide');
    MSG.innerHTML = `<div class="lg-say nob">${why ? esc(why) + ' ' : ''}Pause.</div><button class="lg-btn mint lg-big" id="sRes">🎤 Fortsæt</button>`;
    G$('sRes').onclick = () => { MSG.classList.add('hide'); startListen(); phase = 'run'; lastT = performance.now(); };
  }
  G$('sPause').onclick = () => pause();
  const onVis = () => { if (document.hidden) pause(); };
  document.addEventListener('visibilitychange', onVis);
  function hud() {
    if (!G$('sScore')) return;   // skærmen er allerede skiftet (fx til resultatet)
    G$('sScore').textContent = Math.round(score); G$('sCoins').textContent = coins; G$('sMult').textContent = mult;
    G$('sMultC').classList.toggle('hot', mult >= 3);
    G$('sMeter').querySelectorAll('i').forEach((x, k) => x.classList.toggle('on', k < meter));
    G$('sPow').innerHTML = Object.keys(pw).filter(k => pw[k] > 0).map(k => `<span title="${POWERS[k].n}">${POWERS[k].i}<small>${Math.ceil(pw[k])}</small></span>`).join('') || '<small style="opacity:.6">ingen kræfter</small>';
  }
  function speedo() {
    if (!G$('spNeedle')) return;   // skærmen er allerede skiftet (fx til resultatet)
    const rot = val => `rotate(${(-90 + 180 * clamp(val / spMax, 0, 1)).toFixed(1)} 75 80)`;
    G$('spNeedle').setAttribute('transform', rot(rateDisp)); G$('spVal').textContent = Math.round(rateDisp);
    if (topRead > 1) { const t = G$('spTop'); t.style.display = ''; t.setAttribute('transform', rot(topRead)); }
    if (recTop) G$('spRec').setAttribute('transform', rot(recTop));
  }
  /* ---- tegning ---- */
  let CW = 0, CH = 0;
  const camX = () => px * 0.7;
  const P = (z, x, y = 0) => { const sc = F / (F + Math.max(-1.4, z)), hy = CH * 0.3, gy = hy + (CH * 1.04 - hy) * sc; return [CW / 2 + (x - camX()) * CW * 0.3 * sc, gy - y * CH * 0.3 * sc, sc]; };
  function rr(x, y, w, h, r) { cx2.beginPath(); cx2.moveTo(x + r, y); cx2.arcTo(x + w, y, x + w, y + h, r); cx2.arcTo(x + w, y + h, x, y + h, r); cx2.arcTo(x, y + h, x, y, r); cx2.arcTo(x, y, x + w, y, r); cx2.closePath(); }
  function poly(pts, col) { cx2.fillStyle = col; cx2.beginPath(); pts.forEach((q, k) => k ? cx2.lineTo(q[0], q[1]) : cx2.moveTo(q[0], q[1])); cx2.closePath(); cx2.fill(); }
  function drawTrain(o) {
    const z1 = Math.max(o.z - s, -1.3), z2 = Math.min(o.z + o.len - s, ZFAR); if (z2 < -1.3 || z1 > ZFAR || o.len <= 0) return;
    const w = 0.42, h = 1.05, l = o.lane;
    const nlb = P(z1, l - w, 0), nrb = P(z1, l + w, 0), nrt = P(z1, l + w, h), nlt = P(z1, l - w, h);
    const flb = P(z2, l - w, 0), frb = P(z2, l + w, 0), frt = P(z2, l + w, h), flt = P(z2, l - w, h);
    poly([nlt, nrt, frt, flt], o.col[0] + 'cc');
    const leftSide = P(z1, l, 0)[0] > CW / 2;
    if (leftSide) poly([nlb, flb, flt, nlt], o.col[1]); else poly([nrb, frb, frt, nrt], o.col[1]);
    // vinduer på siden
    cx2.fillStyle = 'rgba(210,235,255,.85)';
    for (let k = 0.8; k < o.len - 0.6; k += 1.6) {
      const za = o.z + k - s, zb = za + 0.9; if (zb < -1 || za > ZFAR) continue;
      const xs = leftSide ? l - w : l + w;
      poly([P(Math.max(za, -1), xs, .55), P(Math.min(zb, ZFAR), xs, .55), P(Math.min(zb, ZFAR), xs, .85), P(Math.max(za, -1), xs, .85)], 'rgba(210,235,255,.85)');
    }
    if (o.z - s > -1.3) {   // fronten
      cx2.fillStyle = o.col[0]; cx2.fillRect(nlt[0], nlt[1], nrt[0] - nlt[0], nlb[1] - nlt[1]);
      const fw = nrt[0] - nlt[0], fh = nlb[1] - nlt[1];
      cx2.fillStyle = '#1d2a44'; rr(nlt[0] + fw * .12, nlt[1] + fh * .12, fw * .76, fh * .34, fw * .06); cx2.fill();
      cx2.fillStyle = '#fff6b0'; cx2.beginPath(); cx2.arc(nlt[0] + fw * .2, nlt[1] + fh * .72, fw * .07, 0, 7); cx2.arc(nlt[0] + fw * .8, nlt[1] + fh * .72, fw * .07, 0, 7); cx2.fill();
      cx2.fillStyle = 'rgba(255,255,255,.85)'; cx2.fillRect(nlt[0], nlt[1] + fh * .52, fw, fh * .06);
    }
  }
  function drawBarrier(o) {
    const z = o.z - s; if (z < -1.3 || z > ZFAR) return;
    const l = o.lane, w = 0.44;
    if (o.type === 'low') {
      const a = P(z, l - w, 0.42), b2 = P(z, l + w, 0.18), pl = P(z, l - w * 0.8, 0), pr = P(z, l + w * 0.8, 0);
      cx2.fillStyle = '#5a5f73'; cx2.fillRect(pl[0] - 2, a[1], 4, pl[1] - a[1]); cx2.fillRect(pr[0] - 2, a[1], 4, pr[1] - a[1]);
      cx2.fillStyle = '#fff'; cx2.fillRect(a[0], a[1], b2[0] - a[0], b2[1] - a[1]);
      cx2.save(); cx2.beginPath(); cx2.rect(a[0], a[1], b2[0] - a[0], b2[1] - a[1]); cx2.clip(); cx2.fillStyle = '#e8453c';
      const sw2 = (b2[0] - a[0]) / 5; for (let k = -1; k < 6; k++) { cx2.beginPath(); cx2.moveTo(a[0] + k * sw2, b2[1]); cx2.lineTo(a[0] + k * sw2 + sw2 * .5, a[1]); cx2.lineTo(a[0] + k * sw2 + sw2, a[1]); cx2.lineTo(a[0] + k * sw2 + sw2 * .5, b2[1]); cx2.fill(); }
      cx2.restore();
    } else {
      const top = P(z, l - w, 1.0), bot = P(z, l + w, 0.58), pl = P(z, l - w, 0), pr = P(z, l + w, 0);
      cx2.fillStyle = '#5a5f73'; cx2.fillRect(pl[0] - 3, top[1], 6, pl[1] - top[1]); cx2.fillRect(pr[0] - 3, top[1], 6, pr[1] - top[1]);
      cx2.fillStyle = '#ffd23f'; cx2.fillRect(top[0], top[1], bot[0] - top[0], bot[1] - top[1]);
      cx2.save(); cx2.beginPath(); cx2.rect(top[0], top[1], bot[0] - top[0], bot[1] - top[1]); cx2.clip(); cx2.fillStyle = '#1d1b4f';
      const sw2 = (bot[0] - top[0]) / 6; for (let k = -1; k < 7; k++) { cx2.beginPath(); cx2.moveTo(top[0] + k * sw2, bot[1]); cx2.lineTo(top[0] + k * sw2 + sw2 * .5, top[1]); cx2.lineTo(top[0] + k * sw2 + sw2, top[1]); cx2.lineTo(top[0] + k * sw2 + sw2 * .5, bot[1]); cx2.fill(); }
      cx2.restore();
    }
  }
  function drawCoin(c, now) {
    const z = c.z - s; if (z < -1.3 || z > 55) return;
    const [x, y, sc] = P(z, c.lane, c.y), r = Math.max(2, CH * 0.045 * sc), wob = Math.abs(Math.cos(now / 160 + c.z));
    cx2.fillStyle = '#ffd23f'; cx2.strokeStyle = '#c48a00'; cx2.lineWidth = Math.max(1, r * .22);
    cx2.beginPath(); cx2.ellipse(x, y, r * (0.25 + 0.75 * wob), r, 0, 0, 7); cx2.fill(); cx2.stroke();
  }
  function drawBox(bx, now) {
    const z = bx.z - s; if (z < -1.3 || z > 60) return;
    const [x, y, sc] = P(z, bx.lane, 0.45 + Math.sin(now / 250) * 0.06), sz = CH * 0.13 * sc;
    cx2.shadowColor = POWERS[bx.kind].c; cx2.shadowBlur = 16 * sc + 4;
    rr(x - sz / 2, y - sz / 2, sz, sz, sz * .22); cx2.fillStyle = '#ffffff'; cx2.fill(); cx2.shadowBlur = 0;
    cx2.lineWidth = Math.max(1.5, 4 * sc); cx2.strokeStyle = POWERS[bx.kind].c; cx2.stroke();
    cx2.font = `${sz * .62}px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif`; cx2.textAlign = 'center'; cx2.textBaseline = 'middle'; cx2.fillText(POWERS[bx.kind].i, x, y + sz * .04);
  }
  function drawSign(sg, now) {
    const z = sg.z - s; if (z < -1.5 || z > ZFAR) return;
    const pl = P(z, -1.72, 0), pr = P(z, 1.72, 0), top = P(z, 0, 2.15), bot = P(z, 0, 1.45), sc = top[2];
    const done = sg.st === 'done', missed = sg.st === 'missed';
    const fade = Math.min(1, (ZFAR - z) / 10) * (z < 7 ? Math.max(0, z / 7) : 1) * (done && z < 18 ? Math.max(0, (z - 4) / 14) : 1);   // tæt på og læste skilte toner ud, så de ikke dækker sporet
    if (fade <= 0.02) return;
    cx2.globalAlpha = fade;
    cx2.fillStyle = '#4b4f63'; cx2.fillRect(pl[0] - 3, top[1], 6, pl[1] - top[1]); cx2.fillRect(pr[0] - 3, top[1], 6, pr[1] - top[1]);
    // skiltet er lidt større end perspektivet siger, så ordene kan læses i god tid
    const fs = clamp(CH * 0.2 * sc * 1.9, 18, CH * 0.075);
    cx2.font = `700 ${fs}px "Atkinson Hyperlegible", system-ui, sans-serif`;
    const txtW = sg.ws.reduce((a, w) => a + cx2.measureText(w + ' ').width, 0) - cx2.measureText(' ').width;
    const bw = Math.max(pr[0] - pl[0] - 10, txtW + fs * 1.2), bh = Math.max(bot[1] - top[1], fs * 1.6), bx = (pl[0] + pr[0]) / 2 - bw / 2, by = (top[1] + bot[1]) / 2 - bh / 2;
    const active = sg === curSign() && sg.tVis;
    if (active) { cx2.shadowColor = '#ffd23f'; cx2.shadowBlur = 24 * sc + 8; }
    rr(bx, by, bw, bh, bh * .22); cx2.fillStyle = done ? '#2ee6b6' : missed ? '#b9b4d8' : '#1f6b4a'; cx2.fill(); cx2.shadowBlur = 0;
    cx2.lineWidth = Math.max(2, 5 * sc); cx2.strokeStyle = active ? '#ffd23f' : 'rgba(255,255,255,.85)'; cx2.stroke();
    let tx = (pl[0] + pr[0]) / 2 - txtW / 2; cx2.textAlign = 'left'; cx2.textBaseline = 'middle';
    sg.ws.forEach((w, k) => { cx2.fillStyle = done ? '#0d3b2c' : k < sg.prog ? '#ffd23f' : '#ffffff'; cx2.fillText(w, tx, by + bh / 2 + fs * .04); tx += cx2.measureText(w + ' ').width; });
    if (done) {   // lille ✓-mærke i hjørnet af skiltet
      const r = fs * 0.42, cxr = bx + bw - r * 0.3, cyr = by + r * 0.3;
      cx2.fillStyle = '#ffd23f'; cx2.beginPath(); cx2.arc(cxr, cyr, r, 0, 7); cx2.fill();
      cx2.fillStyle = '#1d1b4f'; cx2.font = `700 ${r * 1.3}px system-ui`; cx2.textAlign = 'center'; cx2.textBaseline = 'middle'; cx2.fillText('✓', cxr, cyr + r * .05);
    }
    cx2.globalAlpha = 1;
  }
  function drawPlayer(now) {
    const [x, gy, sc] = P(PZ, px, 0), y = P(PZ, px, py)[1], rs = Math.max(40, CH * 0.13);
    cx2.fillStyle = 'rgba(0,0,0,.25)'; cx2.beginPath(); cx2.ellipse(x, gy, rs * 0.62 * (1 - Math.min(.5, py * .2)), rs * 0.13, 0, 0, 7); cx2.fill();
    if (invT > 0 && Math.floor(now / 90) % 2) return;
    cx2.save(); cx2.translate(x, y - rs * 0.16 + (phase === 'run' && !air ? Math.sin(now / 70) * 2.5 : 0));
    if (shake) cx2.rotate(Math.sin(now / 25) * 0.22 * shake);
    if (rollT > 0) cx2.scale(1.1, 0.55);
    if (pw.jet) { cx2.fillStyle = '#ff9f1c'; cx2.beginPath(); cx2.moveTo(-rs * .18, rs * .05); cx2.lineTo(rs * .18, rs * .05); cx2.lineTo(0, rs * (.45 + Math.random() * .25)); cx2.fill(); }
    if (pw.shield) { cx2.shadowColor = '#2ee6b6'; cx2.shadowBlur = 24; }
    rr(-rs * 0.68, -rs * 0.1, rs * 1.36, rs * 0.21, rs * 0.1);
    const g = cx2.createLinearGradient(-rs * .7, 0, rs * .7, 0); g.addColorStop(0, pw.shield ? '#2ee6b6' : '#ff5e3a'); g.addColorStop(1, pw.shield ? '#7fd8ff' : '#ffb020'); cx2.fillStyle = g; cx2.fill(); cx2.shadowBlur = 0;
    cx2.font = `${rs}px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif`; cx2.textAlign = 'center'; cx2.textBaseline = 'alphabetic'; cx2.fillText(p.avatar, 0, -rs * 0.1);
    cx2.restore();
    if (ghostT > 0 || phase === 'dead') {   // spøgelset lige bag dig efter et uheld
      const [gx, gyy] = P(PZ - 1.5, px, 0.5), gs = rs * 1.15;
      cx2.globalAlpha = phase === 'dead' ? 1 : 0.55 + 0.25 * Math.sin(now / 120); cx2.font = `${gs}px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif`; cx2.textAlign = 'center';
      cx2.fillText('👻', gx - rs * 0.9, gyy + gs * 0.2); cx2.globalAlpha = 1;
    }
  }
  function draw(now) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    CW = w; CH = h; cx2.setTransform(dpr, 0, 0, dpr, 0, 0);
    const hy = h * 0.3, shx = shake ? (Math.random() - .5) * 16 * shake : 0;
    cx2.save(); cx2.translate(shx, 0);
    let g = cx2.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, '#6fc3ff'); g.addColorStop(1, '#dff3ff'); cx2.fillStyle = g; cx2.fillRect(-20, 0, w + 40, hy + 2);
    cx2.fillStyle = '#fff6b0'; cx2.beginPath(); cx2.arc(w * 0.82, hy * 0.35, hy * 0.16, 0, 7); cx2.fill();
    sky.forEach(bd => { cx2.fillStyle = bd.c; const bx = ((bd.x * w - camX() * 30 - s * 0.5) % (w + 60) + w + 60) % (w + 60) - 30; cx2.fillRect(bx, hy - bd.h * h * 0.9, bd.w * w, bd.h * h * 0.9 + 2); });
    g = cx2.createLinearGradient(0, hy, 0, h); g.addColorStop(0, '#9b8a78'); g.addColorStop(1, '#6e5f52'); cx2.fillStyle = g; cx2.fillRect(-20, hy, w + 40, h - hy);
    [-1, 0, 1].forEach(l => poly([P(-1.4, l - .5), P(-1.4, l + .5), P(90, l + .5), P(90, l - .5)], '#5b4d43'));
    const gap = 1.3; for (let z = gap - (s % gap) - 1.4; z < 60; z += gap) [-1, 0, 1].forEach(l => poly([P(z, l - .44), P(z, l + .44), P(z + .28, l + .44), P(z + .28, l - .44)], '#3d332c'));
    cx2.strokeStyle = '#d7dce4'; cx2.lineWidth = 2.5;
    [-1, 0, 1].forEach(l => [-.27, .27].forEach(o => { const a = P(-1.4, l + o), c = P(90, l + o); cx2.beginPath(); cx2.moveTo(a[0], a[1]); cx2.lineTo(c[0], c[1]); cx2.stroke(); }));
    for (let z = 8 - (s % 8) - 1.4; z < 60; z += 8) [-2.1, 2.1].forEach(x => { const [qx, qy, sc] = P(z, x); cx2.fillStyle = '#55607a'; cx2.fillRect(qx - 3 * sc * 3, qy - h * 0.45 * sc, 6 * sc * 3, h * 0.45 * sc); cx2.fillStyle = '#ffe27a'; cx2.beginPath(); cx2.arc(qx, qy - h * 0.45 * sc, 9 * sc * 3, 0, 7); cx2.fill(); });
    // alt på sporene – bagfra og frem, så det nære dækker det fjerne
    const items = [];
    obs.forEach(o => { if (o.gone) return; const z = o.z - s; if (z + (o.len || 0) > -1.4 && z < ZFAR) items.push([o.type === 'train' ? Math.max(z, -1.3) : z, () => (o.type === 'train' ? drawTrain(o) : drawBarrier(o))]); });
    coinsA.forEach(c => { if (!c.got) { const z = c.z - s; if (z > -1.4 && z < 55) items.push([z, () => drawCoin(c, now)]); } });
    boxes.forEach(bx => { if (!bx.got) { const z = bx.z - s; if (z > -1.4 && z < 60) items.push([z, () => drawBox(bx, now)]); } });
    signs.forEach(sg => { const z = sg.z - s; if (z > -1.5 && z < ZFAR) items.push([z - 0.01, () => drawSign(sg, now)]); });
    items.push([PZ, () => drawPlayer(now)]);
    items.sort((a, b2) => b2[0] - a[0]).forEach(it => it[1]());
    // mål
    const gz = goalZ - s; if (gz < ZFAR && gz > -1) { const a = P(gz, -1.6, 1.9), c = P(gz, 1.6, 1.4); cx2.fillStyle = '#fff'; cx2.fillRect(a[0], a[1], c[0] - a[0], c[1] - a[1]); cx2.fillStyle = '#1d1b4f'; cx2.font = `700 ${Math.max(14, (c[1] - a[1]) * .7)}px Fredoka,system-ui`; cx2.textAlign = 'center'; cx2.textBaseline = 'middle'; cx2.fillText('🏁 MÅL 🏁', (a[0] + c[0]) / 2, (a[1] + c[1]) / 2); }
    // partikler og tekster
    for (let k = parts.length - 1; k >= 0; k--) { const q = parts[k], a = (now - q.t) / 1000; if (a > .8) { parts.splice(k, 1); continue; } cx2.globalAlpha = 1 - a / .8; cx2.fillStyle = q.c; cx2.beginPath(); cx2.arc(q.x + q.vx * a, q.y + q.vy * a + 500 * a * a, q.r, 0, 7); cx2.fill(); cx2.globalAlpha = 1; }
    cx2.restore();
    for (let k = floats.length - 1; k >= 0; k--) { const q = floats[k], a = (now - q.t) / 1400; if (a > 1) { floats.splice(k, 1); continue; } cx2.globalAlpha = 1 - a; cx2.font = `700 ${Math.max(18, h * 0.04)}px Fredoka,system-ui`; cx2.fillStyle = q.col; cx2.textAlign = 'center'; cx2.strokeStyle = 'rgba(29,27,79,.6)'; cx2.lineWidth = 4; cx2.strokeText(q.text, w / 2, h * 0.62 - a * 50 - k * 26); cx2.fillText(q.text, w / 2, h * 0.62 - a * 50 - k * 26); cx2.globalAlpha = 1; }
    if (flash) { cx2.fillStyle = `rgba(255,60,60,${flash * 0.35})`; cx2.fillRect(0, 0, w, h); }
    if (pw.jet || (phase === 'run' && v > cfg.v0 * 1.35)) { cx2.strokeStyle = 'rgba(255,255,255,.45)'; cx2.lineWidth = 2; for (let k = 0; k < 10; k++) { const a = Math.random() * Math.PI * 2, r1 = 120 + Math.random() * 60, r2 = r1 + 50 + Math.random() * 100; cx2.beginPath(); cx2.moveTo(w / 2 + Math.cos(a) * r1, h * .45 + Math.sin(a) * r1 * .5); cx2.lineTo(w / 2 + Math.cos(a) * r2, h * .45 + Math.sin(a) * r2 * .5); cx2.stroke(); } }
  }
  function burst(z, lane, y, col, n = 6) { const [x, yy] = P(z, lane, y); for (let k = 0; k < n; k++) parts.push({x, y: yy, vx: (Math.random() - .5) * 260, vy: -160 - Math.random() * 220, r: 3 + Math.random() * 3, c: col, t: performance.now()}); }
  /* ---- spil-løkken ---- */
  function frame(now) {
    if (my !== scr) return;
    const dt = Math.min(0.05, (now - (lastT || now)) / 1000); lastT = now;
    if (phase === 'run') {
      runT += dt;
      v = Math.min(vMax, v + 0.055 * dt); topV = Math.max(topV, v);
      const ds = v * dt * (pw.jet ? 1.15 : 1); s += ds; score += ds * mult;
      px += (lane - px) * Math.min(1, dt * 15);
      if (pw.jet) { py += (2.3 - py) * Math.min(1, dt * 5); }
      else if (air || py > 0) { vy -= 21 * dt; py += vy * dt; if (py <= 0) { py = 0; vy = 0; air = false; } }
      if (rollT > 0) rollT -= dt;
      Object.keys(pw).forEach(k => { if (pw[k] > 0) { pw[k] -= dt; if (pw[k] <= 0) { pw[k] = 0; if (k === 'jet') { air = true; vy = 0; invT = Math.max(invT, 1); } } } });
      if (invT > 0) invT -= dt; if (ghostT > 0) ghostT -= dt;
      const Pw = s + PZ;
      // sammenstød
      for (const o of obs) {
        if (o.gone || o.hit) continue;
        if (o.z > Pw + 0.5) break;
        if (o.z + (o.len || 0.5) < Pw - 0.6 || Math.abs(px - o.lane) > 0.42 || pw.jet) continue;
        if (o.type === 'train' && py < 1.15) { o.hit = true; crash('Du ramte et tog!'); break; }
        if (o.type === 'low' && py < 0.48) { o.hit = true; crash('Du ramte en bom – hop over den!'); break; }
        if (o.type === 'high' && !(rollT > 0) && py < 1.1) { o.hit = true; crash('Du ramte en barriere – rul under den!'); break; }
      }
      // mønter og kraft-kasser
      for (const c of coinsA) {
        if (c.got || c.z > Pw + 9) continue; if (c.z < Pw - 1) continue;
        const nearZ = Math.abs(c.z - Pw) < 0.7, inLane = Math.abs(c.lane - px) < 0.5, mag = pw.magnet > 0 && c.z - Pw < 8;
        if (mag && !nearZ) { c.z -= Math.min(c.z - Pw, ds * 2.5); c.lane += (px - c.lane) * Math.min(1, dt * 6); continue; }
        if (nearZ && (inLane || mag) && (Math.abs(c.y - py) < 0.9 || pw.jet || mag)) { c.got = true; coins += pw.dbl ? 2 : 1; burst(c.z - s, c.lane, c.y, '#ffd23f', 3); snd('coin', true); }
      }
      if (pw.jet && Math.random() < dt * 6) coinsA.push({lane, z: Pw + 14, y: 2.3, got: false});
      for (const bx of boxes) { if (!bx.got && Math.abs(bx.z - Pw) < 0.7 && Math.abs(bx.lane - px) < 0.5) { bx.got = true; burst(bx.z - s, bx.lane, 0.45, POWERS[bx.kind].c, 10); power(bx.kind, false); } }
      coinsA.length > 600 && coinsA.splice(0, coinsA.findIndex(c => c.z > s - 5));
      // skilte: et skilt kan læses, så snart det er synligt. Det forreste skilt, der mangler, er det, der skal læses nu
      let cur = null;
      for (const sg of signs) {
        if (sg.st !== 'pending') continue;
        const z = sg.z - s; if (z > ZFAR) break;
        if (!sg.tSeen && z < ZFAR - 6) sg.tSeen = now;
        if (!cur) cur = sg;
      }
      if (cur) {
        if (!cur.tVis && cur.tSeen) activate(cur, now);
        if (cur.z - s < -1 && !cur.passT) cur.passT = now;
        if (cur.passT && now - cur.passT > 900 && cur.st === 'pending') signMissed(cur);   // lidt ekstra tid, fordi mikrofonen er forsinket
      }
      rateDisp += (rateTarget - rateDisp) * Math.min(1, dt * 3);
      if (Pw > goalZ) finish(true);
      hudT += dt; if (hudT > 0.2) { hudT = 0; hud(); speedo(); }
    } else if (phase === 'dead') {
      deadT += dt; if (deadT > 0.9 && !reviveSt) offerRevive();
    }
    if (phase === 'revive' && reviveSt) {
      const left = 1 - (now - reviveSt.t0) / 10000, bar = G$('sRevBar'); if (bar) bar.style.width = Math.max(0, left * 100) + '%';
      if (left <= 0) finish(false);
    }
    shake = Math.max(0, shake - dt * 2); flash = Math.max(0, flash - dt * 2.5);
    draw(now);
    if (phase !== 'done') requestAnimationFrame(frame);
  }
  function finish(goal) {
    if (phase === 'done') return;
    phase = 'done'; sess++; if (listeningFlag) { listeningFlag = false; try { E.listenCancel(); } catch (e) {} }
    const T = signs.length, ratio = T ? signsRead / T : 0, top = Math.round(topRead), newTop = top > recTop && top > 0;
    const stars = ratio >= .8 ? 3 : ratio >= .55 ? 2 : ratio >= .3 ? 1 : 0;
    if (top) p.best.surfTop = Math.max(p.best.surfTop || 0, top);
    p.best.surf = Math.max(p.best.surf || 0, Math.round(score)); p.best.runCoins = Math.max(p.best.runCoins || 0, coins);
    p.best.runStreak = Math.max(p.best.runStreak || 0, bestSignStreak);
    if (pas.next && bookOpen()) p.pos[E.rec.key] = pas.next;
    p.stats.words += signs.filter(x => x.st === 'done').reduce((a, x) => a + x.ws.length, 0);
    const pts = Math.round(score) + coins * 5;
    results({mode: 'speed', bane: b, score: pts, stars, xp: Math.min(200, Math.round(pts / 45) + 10 + b * 2), again: () => playSurf(b),
      extra: `${goal ? '<div class="lg-banner">🏁 I mål!</div>' : `<div class="lg-note">${esc(crashMsg || 'Løbet sluttede.')}</div>`}
        <div class="lg-gauge" style="justify-content:center">${speedoSvg(Math.round(rateDisp), top, Math.max(recTop, top), spMax)}<div style="text-align:left"><b>${signsRead} af ${T}</b>skilte læst${newTop ? `<br><span style="color:#ffd23f">ny læse-rekord: ${top} ord/min 🏆</span>` : top ? `<br><small style="opacity:.85">hurtigste skilt: ${top} ord/min</small>` : ''}</div></div>`,
      rows: [['skilte læst', `${signsRead} af ${T}`], ['🪙 mønter', coins], ['højeste point-ganger', 'x' + Math.max(1, Math.min(10, bestSignStreak + 1))], ['længste skilte-stribe', bestSignStreak], ['distance', Math.round(s) + ' m'], ['reddet ved at læse', revives + ' gang' + (revives === 1 ? '' : 'e')]]});
  }
  screenCleanup = () => { phase = 'done'; sess++; document.removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onVis); if (listeningFlag) { listeningFlag = false; try { E.listenCancel(); } catch (e) {} } };
  hud(); speedo(); heardMsg(''); intro(); requestAnimationFrame(frame);
  // til test
  A.__state = () => ({phase, nSigns: signs.length, chunk: cfg.chunk, s: Math.round(s), lane, px: +px.toFixed(2), py: +py.toFixed(2), air, roll: rollT > 0, v: +v.toFixed(1), mult, meter, coins, signsRead, cur: curSign() ? curSign().ws.join(' ') : '', curZ: curSign() ? Math.round(curSign().z - s) : null, pw: Object.keys(pw).filter(k => pw[k] > 0), ghost: ghostT > 0, revives, crash: crashMsg});
  A.__ahead = d => { const Pw = s + PZ; return obs.filter(o => !o.gone && o.z + (o.len || 0.5) > Pw - 0.6 && o.z < Pw + d).map(o => ({t: o.type, l: o.lane, z: +(o.z - Pw).toFixed(1), len: +(o.len || 0).toFixed(1)})); };
  A.__revive = () => (reviveSt ? reviveSt.ws.join(' ') : '');
  A.__signs = () => signs.filter(x => x.st === 'pending' && x.z - s < ZFAR + 1).map(x => ({w: x.ws.join(' '), z: Math.round(x.z - s), seen: !!x.tSeen, act: !!x.tVis, prog: x.prog}));
  A.__rate = () => ({disp: Math.round(rateDisp), target: Math.round(rateTarget), top: Math.round(topRead)});
}

/* ================= 2c) Fartbanen: læs i dit eget tempo =================
   Set fra siden: ordene ligger vandret på banen som bogstav-mønter og læses fra venstre mod højre – i løberetningen.
   Figuren løber hele tiden; farten følger hendes læsning (læser hun forud, går det hurtigere – står hun fast, sagtner den).
   Et læst ord lyser op, og bogstaverne samles ved at løbe igennem dem. Når figuren et ord, før det er læst, smuldrer det
   (på de lette baner siges det højt). Lange, svære ord er store klodser: læs dem for bonus, og hop over dem.
   Hække (hop), bomme foroven (duk), stjerner (dobbelthop), ord-striber og kræfter. For enden holder toget med en tidsfrist
   efter hendes egen læsefart; nås det ikke, læses samme stykke igen med hendes skygge. */
const FLOW = b => {
  const t = Math.min(3, Math.floor((b - 1) / 3)), j = (b - 1) % 3;
  return {tier: t, words: [[55, 75, 95], [110, 145, 180], [190, 225, 260], [280, 320, 360]][t][j],
    pace: [1.0, 1.05, 1.10, 1.15][t] + j * 0.01, stall: [5, 4, 3, 2][t], help: t <= 1, maxW: [3, 4, 5, 6][t], lines: [3, 4, 4, 4][t], brkPats: t === 3 ? 3 : 2};
};
const FL = {DN: 12, BOMG: 18, U: 7, PZ: 2.6};   // tavlens afstand, vejen gennem bommen, meter pr. læst ord, figurens plads
const FPOW = {time: {i: '⏱️', n: 'Ekstra tid', c: '#7fd8ff'}, magnet: {i: '🧲', n: 'Ord-magnet', c: '#ff6b9a'}, dbl: {i: '🪙×2', n: 'Dobbelt-mønter', c: '#ffd23f', t: 15}};
const NUMS = {da: ['nul', 'en', 'to', 'tre', 'fire', 'fem', 'seks', 'syv', 'otte', 'ni', 'ti', 'elleve', 'tolv'], en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']};
const numN = (w, L) => { if (/^\d+$/.test(w) && +w <= 12) return NUMS[L === 'en' ? 'en' : 'da'][+w]; if (L !== 'en' && (w === 'et' || w === 'én' || w === 'ét')) return 'en'; return w; };
const PHRASE_BRK = {da: new Set(['og', 'men', 'at', 'som', 'fordi', 'når', 'hvis', 'mens', 'eller']), en: new Set(['and', 'but', 'that', 'which', 'because', 'when', 'if', 'while', 'or'])};
const PHRASE_PREP = {da: new Set(['med', 'i', 'på', 'til', 'fra', 'under', 'over', 'efter', 'for', 'om', 'ved', 'hos', 'bag', 'mod', 'gennem', 'uden', 'langs', 'foran', 'inden']), en: new Set(['with', 'in', 'on', 'to', 'from', 'under', 'over', 'after', 'for', 'about', 'at', 'behind', 'through', 'without', 'along', 'before', 'into'])};
const PHRASE_GLUE = {da: new Set(['en', 'et', 'den', 'det', 'de', 'min', 'din', 'sin', 'mit', 'dit', 'sit', 'mine', 'dine', 'sine', 'hans', 'hendes', 'vores', 'jeres', 'deres', 'af', 'ad', 'så', 'der', 'meget', 'helt', 'lidt']), en: new Set(['a', 'an', 'the', 'my', 'your', 'his', 'her', 'its', 'our', 'their', 'of', 'very', 'so'])};
// en sætning deles i korte sætningsdele, der giver mening at læse i ét stræk: helst efter komma og før "og", "men", "med", "på" …,
// aldrig lige efter "en", "den", "med" … (så navneord ikke rives fra deres led). Vælges med lidt dynamisk programmering.
function phrasesOf(words, maxW, L) {
  const lg = L === 'en' ? 'en' : 'da', BR = PHRASE_BRK[lg], PR = PHRASE_PREP[lg], GL = PHRASE_GLUE[lg], n = words.length;
  if (n <= 1) return [words.slice()];
  const nw = words.map(w => E.normW(w)), punct = w => /[,;:.!?…]["»”'’)]*$/.test(w) || /^[–—]$/.test(w);
  const cost = (a, b2) => {   // sætningsdelen words[a..b2)
    const len = b2 - a, ch = words.slice(a, b2).reduce((x, w) => x + w.length + 1, 0);
    if (len > maxW + 1 || (len > 1 && ch > 30)) return Infinity;
    let c = len < maxW ? (maxW - len) * (maxW - len) * 0.35 : (len - maxW) * 2.2;
    if (len === 1 && n > 1) c += 3;
    const last = b2 - 1;
    if (b2 < n) {
      if (punct(words[last])) c -= 3;
      else if (GL.has(nw[last]) || PR.has(nw[last]) || BR.has(nw[last])) c += 5;   // "… en | gammel mur" – nej
      if (BR.has(nw[b2])) c -= 2.2; else if (PR.has(nw[b2])) c -= 1.6;
    }
    for (let k = a; k < last; k++) if (punct(words[k])) c += 2.5;   // et komma midt i delen
    return c;
  };
  const best = [0], from = [0];
  for (let b2 = 1; b2 <= n; b2++) { best[b2] = Infinity; for (let a = Math.max(0, b2 - maxW - 1); a < b2; a++) { const c = best[a] + cost(a, b2); if (c < best[b2]) { best[b2] = c; from[b2] = a; } } }
  const out = []; for (let b2 = n; b2 > 0; b2 = from[b2]) out.unshift(words.slice(from[b2], b2));
  return out;
}
const FLOW_SKIP = /(isbn|©|www\.|http|@)/i;
function flowSentBreak(ws, i, k1) {   // slutter en sætning efter ord i? (også før en replik: "– Hej")
  if (i >= k1 - 1) return true;
  if (!E.isSentEnd(ws[i].t)) return false;
  const nx = ws[i + 1].t; if (E.startsUpper(nx)) return true;
  return /^[–—-]$/.test(nx) && i + 2 < k1 && E.startsUpper(ws[i + 2].t);
}
/* Saml et stykke tekst fra bogen: hele sætninger i rækkefølge, delt i afsnit, uden overskrifter.
   Med endPos hentes præcis samme stykke igen (til et nyt forsøg) – uanset hvor hun ellers er nået til. */
function flowCollect(secs, pos, target, endPos) {
  const paras = []; let n = 0, s = pos.sec, k = pos.k, first = null, last = null, guard = 0;
  const isEnd = (sx, kx) => !!endPos && (sx > endPos.sec || (sx === endPos.sec && kx >= endPos.k));
  outer: while (s < secs.length && guard++ < 4000) {
    if (isEnd(s, k)) break;
    const sec = secs[s], ws = sec.words, pa = (sec.paras || []).find(q => k >= q.k0 && k < q.k1);
    if (!pa) { k++; if (k >= ws.length) { s++; k = 0; } continue; }
    if (/^h\d/i.test(pa.tag || '')) { k = pa.k1; if (k >= ws.length) { s++; k = 0; } continue; }
    let a = k;
    if (a > pa.k0 && !flowSentBreak(ws, a - 1, pa.k1)) while (a < pa.k1 && !flowSentBreak(ws, a - 1, pa.k1)) a++;   // midt i en sætning: begynd ved den næste
    const sents = [];
    while (a < pa.k1) {
      if (isEnd(s, a)) { if (sents.length) paras.push(sents); break outer; }
      let z = a; while (!flowSentBreak(ws, z, pa.k1)) z++;
      const w = ws.slice(a, z + 1).map(x => x.t).filter(Boolean), txt = w.join(' ');
      if (w.length && !FLOW_SKIP.test(txt) && (txt.match(/\p{L}/gu) || []).length > txt.replace(/\s/g, '').length * 0.5) {
        if (!endPos && n >= target * 0.6 && n + w.length > target * 1.35) { if (sents.length) paras.push(sents); break outer; }
        sents.push(w); n += w.length; if (!first) first = {sec: s, k: a}; last = {sec: s, k: z + 1};
      }
      a = z + 1;
    }
    if (sents.length) paras.push(sents);
    if (!endPos && n >= target) break;
    k = pa.k1; if (k >= ws.length) { s++; k = 0; }
  }
  return {paras, n, start: first, end: last};
}
/* Teksten står på en tavle over sporet: én sætning ad gangen, en sætningsdel pr. linje (lange sætninger fylder flere tavler),
   og nederst en svag forsmag på det næste, så hun kan læse videre uden ophold. Tavlen står stille, mens hun læser –
   det er verden under hende, der suser forbi i hendes læsetempo: hvert læst ord flytter figuren U meter.
   travelAt[i] = hvor langt figuren er nået, når ord i er det næste (efter punktum: vejen gennem bommen, efter et afsnit: pusterummet). */
function flowLayout(paras, cfg, L) {
  const W = [], sents = [], pages = [], BRK = cfg.brkPats >= 3 ? 52 : 44;
  paras.forEach((ss, pi) => {
    const kept = ss.map(ws => ws.filter(w => /[\p{L}\p{N}]/u.test(w))).filter(ws => ws.length);
    kept.forEach((ws, si) => {
      const j = sents.length, i0 = W.length;
      const lines = phrasesOf(ws, cfg.maxW, L).map(ph => { const a = W.length; ph.forEach(w => { const len = cleanW(w).length; W.push({t: w, n: numN(E.normW(w), L), len, u: 0.6 + 0.4 * Math.min(14, len) / 5, st: 'pend', sent: j, pg: 0, c: 0, lg: 0}); }); return [a, W.length]; });
      for (let k = 0; k < lines.length; k += cfg.lines) {
        const ls = lines.slice(k, k + cfg.lines), pg = pages.length;
        pages.push({sent: j, lines: ls, i0: ls[0][0], i1: ls[ls.length - 1][1]});
        for (let i = ls[0][0]; i < ls[ls.length - 1][1]; i++) W[i].pg = pg;
      }
      sents.push({i0, i1: W.length, para: pi, paraEnd: si === kept.length - 1 && pi < paras.length - 1, B: 0, t: 0, res: null, bomZ: null, hit: false});
    });
  });
  const travelAt = [0];
  W.forEach((w, i) => { const m = sents[w.sent], end = i + 1 === m.i1; travelAt.push(travelAt[i] + FL.U * w.u + (end ? FL.BOMG + (m.paraEnd ? BRK : 0) : i + 1 === pages[w.pg].i1 ? 3 : 0)); });
  return {W, sents, pages, travelAt, BRK};
}
/* Pusterummet efter et afsnit: et par korte forhindringer, der altid kan klares fra alle tre spor. */
function flowBreakObs(brks, nPats) {
  const obs = [], coins = [], boxes = [];
  const row = (lane, z, n = 5, y = 0.35) => { for (let k = 0; k < n; k++) coins.push({lane, z: z + k * 1.3, y, got: false}); };
  const PATS = [
    z => { obs.push({type: 'train', lane: 0, z, len: 7, col: pick(TRAIN_COL)}); row(pick([-1, 1]), z); },   // tog i midten: skift spor
    z => { [-1, 0, 1].forEach(l => obs.push({type: 'low', lane: l, z})); [0.6, 1.2, 1.5, 1.2, 0.6].forEach((y, k) => coins.push({lane: 0, z: z - 2.6 + k * 1.3, y, got: false})); },   // bom over alle spor: hop
    z => { [-1, 0, 1].forEach(l => obs.push({type: 'high', lane: l, z})); row(pick([-1, 0, 1]), z + 2, 4); },   // barriere: rul
    z => { obs.push({type: 'train', lane: -1, z, len: 7, col: pick(TRAIN_COL)}, {type: 'train', lane: 1, z, len: 7, col: pick(TRAIN_COL)}); row(0, z); },   // tog på siderne: løb i midten
  ];
  brks.forEach((bk, k) => {
    const zs = nPats >= 3 ? [bk.z0 + 5, bk.z0 + 19, bk.z0 + 33] : [bk.z0 + 7, bk.z0 + 24];
    shuffle([0, 1, 2, 3]).slice(0, zs.length).forEach((pt, q) => PATS[pt](zs[q]));
    if (k % 2 === 0) {   // en kraft-kasse i et frit spor mellem forhindringerne
      const zb = (zs[0] + zs[1]) / 2 + 3.5, free = [-1, 0, 1].filter(l => !obs.some(o => o.lane === l && o.type === 'train' && zb > o.z - 1 && zb < o.z + o.len + 1));
      boxes.push({lane: pick(free.length ? free : [0]), z: zb, kind: pick(['time', 'magnet', 'dbl']), got: false});
    }
  });
  obs.sort((a, b2) => a.z - b2.z);
  return {obs, coins, boxes};
}
/* Matcher det, mikrofonen har hørt, mod teksten. Ren funktion (testes for sig): giver en liste af ord, der nu er
   læst ('read'), sprunget over ('skip') eller reddet ('rescue': et ord, der lige var smuldret, men blev hørt alligevel). */
// navne i en tekst: ord med stort forbogstav, der ikke står først i en sætning (fx Peeta) – findes de ét sted, gælder det overalt
function nameSetOf(sentWords) {
  const set = new Set();
  sentWords.forEach(ws => ws.forEach((w, i) => { const c = cleanW(w); if (i > 0 && c.length >= 2 && /^\p{Lu}/u.test(c) && /\p{Ll}/u.test(c)) set.add(E.normW(c)); }));
  return set;
}
function flowAlign(Wn, cur, toks, from, L, rescue = [], nm = null) {
  const N = Wn.length, acts = []; let q = from; rescue = rescue.slice();
  const isN = i => !!nm && !!nm[i];
  const hit = (t, i) => i >= 0 && i < N && (!Wn[i] || t === Wn[i] || numN(t, L) === Wn[i] || wordHit(t, Wn[i]) || (i === N - 1 && t.length >= 3 && Wn[i].length > 3 && Wn[i].startsWith(t)));
  while (q < toks.length && cur < N) {
    const t = toks[q], t2 = q + 1 < toks.length ? t + toks[q + 1] : null;
    if (isN(cur) && !hit(t, cur)) {   // et navn: det, hun siger på dets plads, tæller – medmindre det tydeligt er ordet efter (så blev navnet ikke hørt)
      if (cur + 1 < N && !isN(cur + 1) && hit(t, cur + 1)) { acts.push({i: cur, how: 'read', q}, {i: cur + 1, how: 'read', q}); cur += 2; } else { acts.push({i: cur, how: 'read', q}); cur++; }
      q++; from = q; continue;
    }
    if (rescue.length && rescue[0] < cur && hit(t, rescue[0]) && !hit(t, cur)) { acts.push({i: rescue.shift(), how: 'rescue', q}); q++; from = q; continue; }
    if (hit(t, cur)) { acts.push({i: cur, how: 'read', q}); cur++; q++; from = q; continue; }
    if (t2 && hit(t2, cur)) { acts.push({i: cur, how: 'read', q: q + 1}); cur++; q += 2; from = q; continue; }   // et ord, der blev hørt som to ("skole taske")
    // mikrofonen missede ét ord: det tæller, hvis det næste ord er tydeligt (mindst 4 bogstaver) – eller to ord i træk passer
    if (cur + 1 < N && !isN(cur + 1) && hit(t, cur + 1) && (Wn[cur + 1].length >= 4 || (q + 1 < toks.length && hit(toks[q + 1], cur + 2)))) {
      acts.push({i: cur, how: 'read', q}, {i: cur + 1, how: 'read', q}); cur += 2; q++; from = q; continue;
    }
    // hun er sprunget frem (fx en hel linje): to ord i træk længere fremme
    if (q + 1 < toks.length) {
      let j = -1;
      for (let x = cur + 2; x <= Math.min(N - 2, cur + 12); x++) if (!isN(x) && !isN(x + 1) && Wn[x].length + Wn[x + 1].length >= 6 && hit(t, x) && hit(toks[q + 1], x + 1)) { j = x; break; }
      if (j >= 0) { const how = j - cur <= 2 ? 'read' : 'skip'; while (cur < j) acts.push({i: cur++, how, q}); continue; }
    }
    q++;   // støj eller et ord, der blev sagt om: videre
  }
  return {acts, cur, from};
}
function playFlow(b = 1, opt = {}) {
  if (!micAvailable()) { playSpeed(b); return; }   // uden mikrofon: den gamle Fartbane
  leaveScreen(); topBar('game');
  const p = me, L = lang(), my = scr, cfg = FLOW(b);
  const fl = p.flow && typeof p.flow === 'object' ? p.flow : (p.flow = {base: 0, ok: 0, reOk: 0, cur: null, hist: []});
  /* ---- teksten: samme stykke igen, hvis toget kørte sidst – ellers næste stykke ---- */
  const key = bookOpen() ? E.rec.key : 'builtin';
  let spec = fl.cur && fl.cur.key === key && fl.cur.b === b ? fl.cur : null, txt = null, src = 'builtin';
  if (key !== 'builtin') {
    const secs = E.sections;
    if (spec && spec.start && spec.end) txt = flowCollect(secs, spec.start, cfg.words, spec.end);
    if (!txt || txt.n < 10) { spec = null; txt = flowCollect(secs, flowStartPos(p, secs, key), cfg.words); }
    if (txt.n >= Math.min(25, cfg.words * 0.5)) src = 'book'; else txt = null;
  }
  if (!txt) {
    if (spec && !spec.titles) spec = null;
    const pool = spec ? spec.titles.map(t => BUILTIN.find(x => x[0] === t)).filter(Boolean) : shuffle(BUILTIN);
    const paras = [], titles = []; let n = 0;
    for (const [ti, tx] of pool) { if (!spec && n >= cfg.words * 0.8) break; const ss = splitSentences(tx).map(x => x.words); paras.push(ss); titles.push(ti); n += ss.reduce((a, x) => a + x.length, 0); }
    txt = {paras, n, titles};
  }
  if (!spec) { spec = {key: src === 'book' ? key : 'builtin', b, tries: 0, ghost: null, T: 0, last: 0}; if (src === 'book') { spec.start = txt.start; spec.end = txt.end; } else spec.titles = txt.titles; }
  fl.cur = spec;
  /* ---- tempo: hendes egen læsefart, lidt hurtigere på de sværere baner. Første gang: prøveløb uden tidsfrist ---- */
  const trial = !fl.base, base = fl.base || [45, 60, 80, 100][cfg.tier], pace = base * cfg.pace;
  const relief = spec.tries >= 2 ? Math.min(1.4, 1 + 0.15 * (spec.tries - 1)) : 1;   // efter to forsøg: lidt mere tid
  const LS = 0.95, WG = 1.35, LONG = [8, 8, 9, 10][cfg.tier], GSEC = [2.5, 2.1, 1.8, 1.5][cfg.tier] * relief;
  /* ---- banen: ordene ligger vandret i læseretningen, bogstav for bogstav, med mellemrum mellem ordene ---- */
  const W = [], sents = []; let z = 0;
  txt.paras.forEach((ss, pi) => {
    ss.map(ws => ws.filter(w => /[\p{L}\p{N}]/u.test(w))).filter(ws => ws.length).forEach(ws => {
      const j = sents.length, i0 = W.length;
      ws.forEach(t => {
        const cw = cleanW(t) || t, len = Math.max(1, cw.length), bom = len >= LONG;
        const w = {t, cw, n: numN(E.normW(t), L), len, st: 'pend', sent: j, bom, lz: [], done: 0, got: 0, hit: false, lostT: 0, readT: 0, pos: [],
          punct: (String(t).match(/[.,;:!?…]+["»”'’)]*$/) || [''])[0]};
        if (bom) { z += 0.6; w.z0 = z; w.bw = len * 0.82; for (let k = 0; k < len; k++) w.lz.push(z + k * 0.82); w.z1 = z + w.bw; z = w.z1 + 0.4; }
        else { for (let k = 0; k < len; k++) w.lz.push(z + k * LS); w.z0 = z; w.z1 = z + (len - 1) * LS; z = w.z1 + LS; }
        W.push(w);
        z += WG + (/[,;:]/.test(w.punct) ? 0.5 : 0);
      });
      z += 1.2; sents.push({i0, i1: W.length, para: pi, res: null});
    });
    z += 1;
  });
  const N = W.length, Wn = W.map(w => w.n), NAMES = nameSetOf(txt.paras.flat()), NM = W.map(w => NAMES.has(w.n));
  if (!N) { showMap('flow'); gToast('Der var ingen tekst at læse her.'); return; }
  const vBase = pace / 60 * (z / N);   // fart i felter/s, når hun læser i sit eget tempo
  let G0 = vBase * GSEC, stationZ = z + 4;   // G0: hvor langt fremme det næste ord ligger, når hun læser i sit tempo (sættes efter skærmen nedenfor)
  /* ---- forhindringer i hullerne mellem ordene: hækker (hop), bomme foroven (duk) – og stjerner i luften ---- */
  const obs = [], stars = [];
  const pOb = [0.12, 0.18, 0.24, 0.3][cfg.tier];
  for (let i = 0; i + 1 < N; i++) {
    const w = W[i], nx = W[i + 1]; if (w.bom || nx.bom) continue;
    const zm = (w.z1 + nx.z0) / 2, gap = nx.z0 - w.z1;
    if (gap >= 2 && Math.random() < pOb) {
      const ty = cfg.tier >= 1 && Math.random() < 0.4 ? 'bar' : 'hurdle';
      obs.push({type: ty, z: zm});
      if (ty === 'hurdle') stars.push({z: zm, y: 1.75, got: false});
    } else if (gap >= 2 && Math.random() < 0.08) stars.push({z: zm, y: 1.6, got: false});
  }
  if (!spec.T) spec.T = Math.round(N / pace * 60 * 1.1 + 4 + 0.4 * sents.length);
  const T = trial ? Infinity : spec.T * relief;
  const ghost = spec.ghost && spec.ghost.length > 2 ? spec.ghost : null, ghostLog = [];
  /* ---- tilstand ---- */
  let phase = 'intro', s = 0, v = 0, py = 0, vy = 0, air = false, jumps2 = 0, duckT = 0, jumpBuf = 0;
  let cur = 0, wp = 0, readClock = 0, clockLeft = T, trainGone = false, goneT = 0, arrT = 0, ghostAcc = 0;
  let letters = 0, letRaw = 0, score = 0, mult = 1, flowRun = 0, flowN = 0, bestRun = 0, lostN = 0, skipN = 0, readN = 0, jumps = 0, bumps = 0, crashes = 0, rewardIx = 0, longRead = 0, coinSnd = 0;
  let streak = 0, bestStreak = 0, starsGot = 0, invT = 0, shake = 0, flash = 0, lastT = 0, sess = 0, toks = [], tokT = [], usedTo = 0, everLive = false, goTok = 0, hudT = 0, muteUntil = 0;
  const longN = W.filter(w => w.bom).length, letTot = W.reduce((a, w) => a + (w.bom ? w.len * 2 : w.len), 0);
  const lostLog = [], pw = {dbl: 0, magnet: 0}, parts = [], floats = [], flies = [], rateLog = [], dust = [];
  const spMax = clamp(Math.ceil(base * 1.7 / 30) * 30, 120, 240), recTop = p.best.flowTop || 0; let rateDisp = 0, rateNow = 0, topRead = 0;
  const bf = E.bookFont ? E.bookFont() : null, FF = (bf && bf.family) || '"Atkinson Hyperlegible", system-ui, sans-serif';
  const fmt = t => !isFinite(t) ? 'venter' : `${Math.floor(Math.max(0, t) / 60)}:${String(Math.floor(Math.max(0, t) % 60)).padStart(2, '0')}`;
  body(`<div class="lg-hud"><span class="lg-chip">Bane ${b} ${TIER(b)[1]}</span>
      <span class="lg-chip lg-clock" id="fClockC" title="Toget for enden">🚆 <span id="fClock">${fmt(T)}</span><small class="lg-ghost" id="fGhost"></small></span>
      <span class="lg-chip" id="fCoinsC" title="Bogstaver samlet">🔤 <span id="fCoins">0</span></span>
      <span class="lg-chip lg-multc" id="fMultC">x<span id="fMult">1</span></span>
      <span class="lg-chip" id="fStreakC" title="Ord i træk uden at noget smuldrer">🔥 <span id="fStreak">0</span></span>
      <span class="lg-chip lg-pow" id="fPow"></span><span class="lg-sp"></span>
      <button class="lg-x" id="fPause" aria-label="Pause" title="Pause (P)" disabled>⏸</button></div>
    <div class="lg-run flow side" id="fA"><canvas id="fCv"></canvas>
      <div class="lg-ob-speedo lg-sp-flow${E.TOUCH_UI ? ' t' : ''}" title="Din læsefart · ▲ højeste i dette løb · ★ din rekord">${speedoLive(spMax, recTop)}</div>
      ${E.TOUCH_UI ? '<div class="lg-sctl r"><button data-c="up" aria-label="Hop">▲</button><button data-c="down" aria-label="Duk">▼</button></div>' : ''}
      <div class="lg-amsg" id="fMsg"></div><div class="lg-rbig" id="fBig"></div></div>
    <div class="lg-heard" id="fHeard"></div>
    <div class="lg-note">${E.TOUCH_UI ? 'Tryk på banen eller ▲ for at hoppe (to gange = dobbelthop) · ▼ eller stryg ned for at dukke.' : 'Mellemrum eller ↑ hop (to gange = dobbelthop) · ↓ duk · P pause.'} ${src === 'book' ? srcLabel('book') : '📚 ' + esc(txt.titles.join(' · '))}</div>`);
  const A = G$('fA'), cv = G$('fCv'), cx2 = cv.getContext('2d'), MSG = G$('fMsg'), HEARD = G$('fHeard'), BIG = G$('fBig');
  const uOf = (w, h) => clamp(Math.max(Math.min(w / 21, h / 7.5), Math.min(34, h / 7.5)), 24, 64), rxOf = (w, u) => Math.max(u * 2.2, w * 0.16);
  {   // det næste ord skal kunne ses: på en smal skærm ligger det tættere på
    const w0 = cv.clientWidth || 800, h0 = cv.clientHeight || 420, u0 = uOf(w0, h0), vis = (w0 - rxOf(w0, u0)) / u0;
    G0 = Math.min(G0, vis * 0.72);
    const Z0 = G0 * 0.9 + 1.5;
    W.forEach(w => { w.lz = w.lz.map(q => q + Z0); w.z0 += Z0; w.z1 += Z0; }); obs.forEach(o => { o.z += Z0; }); stars.forEach(st => { st.z += Z0; }); stationZ += Z0;
    if (E.TOUCH_UI && innerHeight > innerWidth) HEARD.insertAdjacentHTML('afterend', '<div class="lg-note">📱 Tip: vend telefonen på langs – så kan du se flere ord forude.</div>');
  }
  const heardMsg = t => { HEARD.textContent = '🎤 Jeg hører: ' + (t ? t.split(/\s+/).slice(-6).join(' ') : '…'); };
  const bigMsg = (t, cls = '', ms = 1100) => { BIG.textContent = t; BIG.className = 'lg-rbig show ' + cls; clearTimeout(bigMsg.t); bigMsg.t = setTimeout(() => { BIG.className = 'lg-rbig'; }, ms); };
  const rnd2 = n => Array.from({length: n}, () => Math.random());
  const hills = rnd2(14), city = Array.from({length: 22}, () => ({w: .5 + Math.random() * 1.2, h: .25 + Math.random() * .55, c: pick(['#8fa5e8', '#9b93e0', '#a99be6', '#7fb0e8']), win: Math.random() < .6})), clouds = Array.from({length: 7}, () => ({x: Math.random() * 30, y: .06 + Math.random() * .2, r: .5 + Math.random() * .7}));
  /* ---- styring: hop, dobbelthop og duk ---- */
  function nextBom() { const Pw = s; for (let i = Math.max(0, cur - 3); i < Math.min(N, cur + 8); i++) { const w = W[i]; if (w.bom && !w.hit && w.z1 > Pw - 0.3) return w; } return null; }
  function steer(c) {
    if (phase !== 'run' && phase !== 'arr') return;
    if (c === 'up') {
      const bm = nextBom(), d = bm ? bm.z0 - s : 99;
      if (!air && d > 0.3 + v * 0.17 && d < 6) { jumpBuf = performance.now(); return; }   // et klods-ord forude: hoppet tages lige i tide
      if (!air) { air = true; vy = 9.2; jumps2 = 1; duckT = 0; snd('pop', true); }
      else if (jumps2 < 2) { vy = 8.2; jumps2 = 2; snd('pop', true); burst(s, py, '#ffffff', 6); }   // dobbelthop
    } else if (c === 'down') { if (air) vy = Math.min(vy, -14); duckT = 0.7; }
  }
  const onKey = e => {
    if (!isOpen() || my !== scr) return;
    const k = e.key, m = {ArrowUp: 'up', w: 'up', W: 'up', ' ': 'up', ArrowDown: 'down', s: 'down', S: 'down'}[k];
    if (m) {
      e.preventDefault(); if (e.repeat) return;
      const ae = document.activeElement; if (ae && ae !== document.body && ae.blur) ae.blur();
      steer(m); return;
    }
    if (k === 'ArrowLeft' || k === 'ArrowRight') e.preventDefault();
    if (k === 'p' || k === 'P') { e.preventDefault(); if (phase === 'run') pause(); }
  };
  document.addEventListener('keydown', onKey);
  let sw = null;
  cv.addEventListener('pointerdown', e => { sw = {x: e.clientX, y: e.clientY, t: performance.now()}; });
  cv.addEventListener('pointerup', e => {
    if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
    if (dy > 26 && Math.abs(dy) > Math.abs(dx)) steer('down'); else steer('up');
  });
  cv.style.touchAction = 'none';
  A.querySelectorAll('.lg-sctl button').forEach(x => x.addEventListener('pointerdown', e => { e.preventDefault(); steer(x.dataset.c); }));
  /* ---- mikrofon ---- */
  function startListen() {
    const s0 = ++sess; toks = []; tokT = []; usedTo = 0;
    listeningFlag = true;
    const r = E.listen({
      lang: L,
      onLive: () => { everLive = true; },
      onText: t => {
        if (my !== scr || s0 !== sess) return; everLive = true;
        const now = performance.now(); toks = t.split(/\s+/).map(E.normW).filter(Boolean);
        tokT = toks.map((_, k) => tokT[k] || now); if (usedTo > toks.length) usedTo = toks.length;
        heardMsg(t);
        if (now < muteUntil) { usedTo = toks.length; return; }   // det, der høres, mens spillet selv siger et ord, tæller ikke
        match();
      },
      onEnd: () => {
        if (my !== scr || s0 !== sess) return;
        if (phase === 'run' || phase === 'intro') { if (startListen() === false) pause('Mikrofonen stoppede.'); }
        else listeningFlag = false;
      },
      onFail: code => {
        if (my !== scr || s0 !== sess) return; listeningFlag = false;
        if (!everLive || code === 'not_granted' || code === 'unavailable') {
          phase = 'intro'; goTok++; G$('fPause').disabled = true; G$('lgBody').querySelectorAll('.lg-count').forEach(x => x.remove());
          intro(code === 'not_granted' || code === 'unavailable' ? 'Mikrofonen kan ikke bruges her. Fartbanen kræver en mikrofon – prøv Frikvarter eller Første-ord-jagt.' : 'Mikrofonen startede ikke. Prøv igen.');
        } else pause('Mikrofonen stoppede.');
      }
    });
    if (r === false) listeningFlag = false;
    return r;
  }
  function micOff() { sess++; if (listeningFlag) { listeningFlag = false; try { E.listenCancel(); } catch (e) {} } }
  function match() {
    if (phase !== 'run' || cur >= N) return;
    const now = performance.now(), resc = lostLog.filter(x => now - x.t < 3000 && W[x.i].st === 'lost').map(x => x.i);
    const r = flowAlign(Wn, cur, toks, usedTo, L, resc, NM);
    usedTo = Math.max(usedTo, r.from);
    r.acts.forEach(a => { if (a.how === 'rescue') rescueWord(a.i); else if (a.i === cur) resolve(a.i, a.how, a.q); });
  }
  /* ---- ord: læst, smuldret, sprunget over ---- */
  function resolve(i, how, q) {
    const w = W[i]; if (w.st !== 'pend' || i !== cur) return;
    const now = performance.now();
    if (how === 'read') {
      w.st = 'read'; w.readT = now; readN++; streak++; bestStreak = Math.max(bestStreak, streak);
      if (streak % 10 === 0) { const bon = streak; letters += bon; score += bon * 20; floats.push({text: `🔥 ${streak} ord i træk! +${bon} 🔤`, t: now, col: '#ff9a4d'}); snd('level', true); }
      rateLog.push([(q != null && tokT[q]) || now, readN]); if (rateLog.length > 10) rateLog.shift(); rateUpd();
      if (w.bom) {   // et svært ord: bonus med det samme
        const got = w.len * 2 * (pw.dbl > 0 ? 2 : 1); w.got = got; letters += got; letRaw += w.len * 2; score += got * 10 * mult; longRead++;
        floats.push({text: `Svært ord! +${got} 🔤`, t: now, col: '#ffd23f'}); snd('combo', true); vib(12);
        if (w.pos[0]) flyFrom(w.pos[0][0], w.pos[0][1], Math.min(10, w.len), w.pos[0][2] || 12);
      } else snd('pop', true);
    } else { w.st = 'skip'; skipN++; }
    cur = i + 1; afterWord(i);
  }
  function afterWord(i) {
    const m = sents[W[i].sent];
    if (i + 1 === m.i1) sentDone(m);
    if (i + 1 >= N && phase === 'run') micOff();
  }
  function loseWord(i) {
    const w = W[i]; if (w.st !== 'pend' || i !== cur) return;
    if (pw.magnet > 0 && !w.bom) { pw.magnet = 0; floats.push({text: '🧲 Ordet blev reddet!', t: performance.now(), col: '#ff9cc0'}); resolve(i, 'read'); hud(); return; }
    const spoken = !!(cfg.help && E.synth);
    w.st = 'lost'; w.lostT = performance.now(); lostN++; streak = 0; cur = i + 1; rateLog.length = 0;
    // et ord, som spillet selv siger højt, kan ikke "fanges alligevel" – ellers ville et ekko eller hendes gentagelse tælle som læst
    if (!spoken) { lostLog.push({i, t: performance.now()}); if (lostLog.length > 6) lostLog.shift(); }
    afterWord(i);
    floats.push({text: `«${w.cw}» smuldrede`, t: performance.now(), col: '#ffb3b3'});
    if (spoken) {   // ordet siges højt, så hun kan læse videre – mikrofonen holder øre-pause, figuren sagtner, og tiden står stille
      muteUntil = performance.now() + 700 + 90 * w.len + 600;   // hvis stemmen aldrig melder "færdig"
      try { E.speak(w.cw, {lang: L, rate: 0.9, onEnd: () => { if (my === scr && phase !== 'done') muteUntil = performance.now() + 800; }}); } catch (e) {}
    }
  }
  function rescueWord(i) {   // hun nåede at sige ordet – mikrofonen var bare lidt bagud
    const w = W[i]; if (w.st !== 'lost') return;
    const got = w.bom ? w.len * 2 : w.len;
    w.st = 'read'; w.got = got; w.done = w.len; lostN--; readN++; letters += got; letRaw += got; score += got * 10 * mult; if (w.bom) longRead++;
    floats.push({text: `«${w.cw}» – fanget alligevel!`, t: performance.now(), col: '#b9f3dd'}); flyFrom(CW / 2, CH * 0.8, Math.min(8, got), 12); hud();
  }
  function sentDone(m) {
    if (m.res) return;
    if (phase === 'demo') { m.res = 'ok'; return; }
    const clean = W.slice(m.i0, m.i1).every(w => w.st === 'read');
    m.res = clean ? 'flow' : 'ok';
    if (clean) {
      flowN++; flowRun++; bestRun = Math.max(bestRun, flowRun); mult = Math.min(5, mult + 1); score += 50 * mult;
      floats.push({text: pick(['Flow! ', 'Flydende! ', 'Sådan! ', 'Yes! ']) + 'x' + mult, t: performance.now(), col: '#2ee6b6'}); snd('combo', true);
      if (flowRun % 3 === 0) givePower(['magnet', 'dbl', 'time'][rewardIx++ % 3], true);
    } else { flowRun = 0; if (mult > 1) { mult = 1; floats.push({text: 'Et ord smuldrede – x1', t: performance.now(), col: '#ffb3b3'}); } }
    hud();
  }
  function givePower(k, fromReading) {
    if (k === 'time') { if (isFinite(clockLeft)) clockLeft += 10; else letters += 10; }
    else if (k === 'magnet') pw.magnet = 12; else pw.dbl = FPOW.dbl.t;
    bigMsg(`${FPOW[k].i} ${k === 'magnet' ? 'Bogstav-magnet' : k === 'dbl' ? 'Dobbelt-bogstaver' : FPOW[k].n}!`, '', 1300); snd('level', true);
    if (fromReading) floats.push({text: '3 flow-sætninger i træk!', t: performance.now(), col: '#2ee6b6'});
    hud();
  }
  function rateUpd() {
    if (rateLog.length < 4) return;
    const a = rateLog[0], z2 = rateLog[rateLog.length - 1], secs = (z2[0] - a[0]) / 1000;
    if (secs < 1.2) return;
    rateNow = Math.min(spMax * 1.2, Math.max(0, (z2[1] - a[1]) / secs * 60)); if (rateLog.length >= 8) topRead = Math.max(topRead, rateNow);
  }
  function bump(msg) {   // uheld koster et par bogstaver og farten et øjeblik – aldrig løbet
    if (invT > 0) return;
    crashes++; invT = 1.2; shake = 0.9; flash = 0.6; snd('bad', true); vib([30, 40, 30]);
    const lose = Math.min(letters, 5); letters -= lose; if (mult > 1) mult = 1;
    bigMsg(msg + (lose ? ` (−${lose} 🔤)` : ''), 'oops', 1200); v *= 0.5; hud();
  }
  function flyFrom(x, y, n, r) {   // bogstaver flyver op til tælleren
    const cr = cv.getBoundingClientRect(), tr = G$('fCoinsC') ? G$('fCoinsC').getBoundingClientRect() : null;
    const tx = tr ? tr.left + tr.width / 2 - cr.left : 40, ty = tr ? tr.top + tr.height / 2 - cr.top : -20;
    for (let k = 0; k < n; k++) flies.push({x: x + (k - n / 2) * 6, y, tx, ty, t: performance.now() + k * 40, r: Math.max(6, r * 0.7)});
  }
  /* ---- start ---- */
  function intro(note = '') {
    MSG.classList.remove('hide');
    const tTxt = trial ? 'Første gang venter toget på dig – så måler vi din læsefart.' : `Toget kører om <b>${fmt(T)}</b> – det passer til din læsefart (${base} ord/min)${relief > 1 ? ', og tiden er forlænget lidt' : ''}.`;
    MSG.innerHTML = `<span class="lg-lini bob">${lini(opt.afterDemo ? 'wow' : 'happy', 76)}</span>
      <div class="lg-say nob lg-rules" style="max-width:580px">${note ? esc(note) + '<br><br>' : ''}${opt.afterDemo ? '<b>Nu er det din tur!</b><br>' : spec.tries ? `<b>Forsøg ${spec.tries + 1}:</b> samme stykke igen – din skygge 👤 fra sidste gang løber med.<br>` : ''}
        <b>Læs ordene højt – du løber i dit eget tempo.</b> Læser du hurtigt, suser du afsted.<br>
        🔤 Ordene ligger som bogstav-mønter på banen. Når du har læst et ord, lyser det op – løb igennem og saml bogstaverne.<br>
        💨 Når du hen til et ord, før du har læst det, smuldrer det${cfg.help ? ' – og ordet bliver sagt, så du kan læse videre' : ''}.<br>
        🧱 Lange, svære ord er store klodser: læs dem for bonus – og hop op på dem med <b>${E.TOUCH_UI ? '▲' : '↑'}</b>.<br>
        🚧 Hop over hækkene, duk under bommene (<b>${E.TOUCH_UI ? '▼' : '↓'}</b>), og fang stjernerne med et dobbelthop.<br>
        🔥 Ord i træk giver en stribe, og sætninger uden fejl hæver point-gangeren og giver kræfter.<br>
        🚆 ${tTxt}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="lg-btn mint lg-big" id="fGo">🎤 Start</button>${E.synth && !opt.afterDemo ? '<button class="lg-btn ghost" id="fHear">🔊 Hør stykket først</button>' : ''}${spec.tries >= 3 ? '<button class="lg-btn ghost" id="fSkip">Spring stykket over</button>' : ''}</div>`;
    G$('fGo').onclick = () => {
      heardMsg('');
      if (cfg.help && E.synth) { try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; E.synth.speak(u); } catch (e) {} }   // iPad: oplæsning skal startes fra et tryk én gang
      if (startListen() === false) return;
      MSG.classList.add('hide'); G$('fPause').disabled = false;
      const tk = ++goTok;
      countdown(() => { if (my !== scr || tk !== goTok || phase !== 'intro') return; phase = 'run'; lastT = performance.now(); });
    };
    if (G$('fHear')) G$('fHear').onclick = () => { snd('click'); startDemo(); };
    if (G$('fSkip')) G$('fSkip').onclick = () => { snd('click'); skipText(); };
  }
  function skipText() {
    fl.cur = null;
    if (src === 'book' && spec.end && bookOpen()) flowAdvance(p, E.sections, E.rec.key, spec.end);
    save(); playFlow(b);
  }
  function pause(why = '') {
    if (phase !== 'run') return;
    phase = 'paused'; micOff();
    MSG.classList.remove('hide');
    MSG.innerHTML = `<div class="lg-say nob">${why ? esc(why) + ' ' : ''}Pause.</div><button class="lg-btn mint lg-big" id="fRes">🎤 Fortsæt</button>`;
    G$('fRes').onclick = () => { MSG.classList.add('hide'); if (cur < N) startListen(); phase = 'run'; lastT = performance.now(); };
  }
  G$('fPause').onclick = () => pause();
  const onVis = () => { if (document.hidden) pause(); };
  document.addEventListener('visibilitychange', onVis);
  // "Hør stykket først": spillet læser højt, og figuren løber med – så hun har hørt teksten, før hun selv læser den
  let demoTok = 0;
  function startDemo() {
    MSG.classList.add('hide'); phase = 'demo'; lastT = performance.now(); invT = 1e9;
    const tk = ++demoTok;
    const sayOne = j => {
      if (my !== scr || tk !== demoTok || phase !== 'demo') return;
      if (j >= sents.length) { demoEnd(); return; }
      const m = sents[j], ws = W.slice(m.i0, m.i1); let text = '', bound = false; const at = [];
      ws.forEach(w => { at.push(text.length); text += w.t + ' '; });
      const t0 = performance.now(), est = (text.length / 14.5) * 1000 / Math.max(0.5, (E.S && E.S.rate) || 1);
      let doneFlag = false;
      const finishSent = () => { if (doneFlag) return; doneFlag = true; clearInterval(tick); demoTo(m.i1); later(() => sayOne(j + 1), 280); };
      const tick = setInterval(() => {
        if (my !== scr || tk !== demoTok) { clearInterval(tick); return; }
        const el = performance.now() - t0;
        if (!bound) { let k = 0; while (k + 1 < at.length && at[k + 1] <= el / est * text.length) k++; demoTo(m.i0 + k); }
        if (el > est * 1.8 + 2500) finishSent();
      }, 120);
      timers.push(tick);
      const r = E.speak(text.trim(), {lang: L, rate: 0.95, onWord: ci => { bound = true; let k = 0; while (k + 1 < at.length && at[k + 1] <= ci) k++; demoTo(m.i0 + k); }, onEnd: finishSent});
      if (r == null) { clearInterval(tick); demoEnd(); }
    };
    sayOne(0);
  }
  function demoTo(i) { while (cur < i && cur < N) { W[cur].st = 'demo'; cur++; afterWord(cur - 1); } }
  function demoEnd() { if (phase !== 'demo') return; phase = 'done'; try { E.synth && E.synth.cancel(); } catch (e) {} later(() => playFlow(b, {afterDemo: true}), 500); }
  function hud() {
    if (!G$('fCoins')) return;
    G$('fCoins').textContent = letters; G$('fMult').textContent = mult; G$('fMultC').classList.toggle('hot', mult >= 3);
    G$('fStreak').textContent = streak; G$('fStreakC').classList.toggle('lg-multc', streak >= 10); G$('fStreakC').classList.toggle('hot', streak >= 10);
    G$('fClock').textContent = trainGone ? 'kørt' : fmt(clockLeft); G$('fClockC').classList.toggle('hot', !trainGone && isFinite(clockLeft) && clockLeft < 15);
    G$('fClockC').classList.toggle('gone', trainGone);
    const gi = ghostIdx(), gEl = G$('fGhost');
    gEl.textContent = gi == null ? '' : (cur - gi >= 0 ? ` 👤 +${cur - gi}` : ` 👤 ${cur - gi}`);
    G$('fPow').innerHTML = [pw.magnet > 0 ? `<span title="Bogstav-magnet">🧲<small>&nbsp;${Math.ceil(pw.magnet)} s</small></span>` : '', pw.dbl > 0 ? `<span title="Dobbelt-bogstaver">✖️2<small>&nbsp;${Math.ceil(pw.dbl)} s</small></span>` : ''].join('') || '<small style="opacity:.6">ingen kræfter</small>';
  }
  function speedo() {
    if (!G$('spNeedle')) return;   // skærmen er allerede skiftet (fx til resultatet)
    const rot = val => `rotate(${(-90 + 180 * clamp(val / spMax, 0, 1)).toFixed(1)} 75 80)`;
    G$('spNeedle').setAttribute('transform', rot(rateDisp)); G$('spVal').textContent = Math.round(rateDisp);
    if (topRead > 1) { const t = G$('spTop'); t.style.display = ''; t.setAttribute('transform', rot(topRead)); }
    if (recTop) G$('spRec').setAttribute('transform', rot(recTop));
  }
  const ghostIdx = () => (ghost ? ghost[Math.min(ghost.length - 1, Math.floor(readClock / 0.5))] : null);
  /* ---- tegning: set fra siden. Figuren står fast til venstre, banen glider forbi fra højre ---- */
  let CW = 0, CH = 0, U = 40, GY = 0, RX = 0;
  const X = zz => RX + (zz - s) * U, Y = yy => GY - yy * U;   // verdens-felter -> skærm
  function rr(x, y, w, h, r) { cx2.beginPath(); cx2.moveTo(x + r, y); cx2.arcTo(x + w, y, x + w, y + h, r); cx2.arcTo(x + w, y + h, x, y + h, r); cx2.arcTo(x, y + h, x, y, r); cx2.arcTo(x, y, x + w, y, r); cx2.closePath(); }
  function burst(zz, yy, col, n = 6) { const x = X(zz), y = Y(yy); for (let k = 0; k < n; k++) parts.push({x, y, vx: (Math.random() - .5) * 260, vy: -160 - Math.random() * 220, r: 3 + Math.random() * 3, c: col, t: performance.now()}); }
  const LY = 0.62, BH = 1.0;   // bogstav-mønternes højde over banen, klods-ordenes højde
  function groundAt(zz) { for (let i = Math.max(0, wp - 1); i < Math.min(N, wp + 4); i++) { const w = W[i]; if (w.bom && w.st !== 'lost' && zz >= w.z0 - 0.05 && zz <= w.z1 + 0.05) return BH; } return 0; }
  function drawLetter(w, i, k, now) {
    const zz = w.lz[k]; let x = X(zz), y = Y(LY), r = U * 0.43, alpha = 1;
    if (x < -r || x > CW + r) return;
    let fill = '#fff1c4', rim = '#d8a531', ink = '#4a3100';
    if (w.st === 'read') { fill = '#ffd23f'; rim = '#b97c00'; ink = '#3d2600'; y -= Math.max(0, 1 - (now - w.readT) / 260) * U * 0.25 * Math.sin((now - w.readT) / 40 + k); }
    else if (w.st === 'lost') { const a = (now - w.lostT) / 900; if (a > 1) return; alpha = 1 - a; y += a * a * U * 3 + k * a * 4; x += (k - w.len / 2) * a * 8; fill = '#b9b4c9'; rim = '#7d7891'; ink = '#4c4860'; }
    else if (w.st === 'skip' || w.st === 'demo') { fill = '#cfe3ff'; rim = '#7fa8de'; ink = '#203a66'; alpha = w.st === 'skip' ? 0.5 : 0.9; }
    const isCur = i === cur && phase === 'run';
    if (isCur) y += Math.sin(now / 160 + k * 0.6) * U * 0.04;
    cx2.globalAlpha = alpha;
    if (w.st === 'read') { cx2.shadowColor = '#ffd23f'; cx2.shadowBlur = r * 0.9; }
    cx2.fillStyle = fill; cx2.beginPath(); cx2.arc(x, y, r, 0, 7); cx2.fill(); cx2.shadowBlur = 0;
    cx2.lineWidth = Math.max(1.5, r * 0.14); cx2.strokeStyle = isCur ? '#ffffff' : rim; cx2.stroke();
    cx2.fillStyle = ink; cx2.font = `700 ${r * 1.32}px ${FF}`; cx2.textAlign = 'center'; cx2.textBaseline = 'middle';
    cx2.fillText(w.cw[k] || '', x, y + r * 0.06);
    if (k === w.len - 1 && w.punct) { cx2.fillStyle = '#ffffff'; cx2.strokeStyle = 'rgba(29,27,79,.7)'; cx2.lineWidth = 3; cx2.font = `800 ${r * 1.3}px ${FF}`; cx2.textAlign = 'left'; cx2.strokeText(w.punct, x + r * 1.05, y + r * 0.15); cx2.fillText(w.punct, x + r * 1.05, y + r * 0.15); }
    if (isCur && k === 0) { cx2.fillStyle = '#ffffff'; cx2.beginPath(); cx2.moveTo(x - r * 0.5, y - r * 1.75); cx2.lineTo(x + r * 0.5, y - r * 1.75); cx2.lineTo(x, y - r * 1.2); cx2.fill(); }   // en lille pil over ordet, der skal læses nu
    cx2.globalAlpha = 1;
    w.pos[k] = [x, y, r];
  }
  // et svært ord: store klodser på banen – hop over dem
  function drawBomWord(w, i, now) {
    const a = (w.st === 'lost') ? (now - w.lostT) / 900 : 0; if (a > 1) return;
    const cs = 0.82 * U, h = 1.0 * U, x0 = X(w.z0);
    if (x0 > CW + 10 || x0 + cs * w.len < -10) return;
    const col = w.st === 'read' ? ['#ffd23f', '#b97c00', '#3d2600'] : w.st === 'lost' ? ['#b9b4c9', '#7d7891', '#4c4860'] : (w.st === 'skip' || w.st === 'demo') ? ['#cfe3ff', '#7fa8de', '#203a66'] : ['#ff9a4d', '#c4561a', '#3a1600'];
    const isCur = i === cur && phase === 'run';
    cx2.globalAlpha = 1 - a;
    for (let k = 0; k < w.len; k++) {
      const bx = x0 + k * cs, by = GY - h + a * a * U * 2 * (k % 2 ? 1.2 : 0.8), dd = cs * 0.18;
      cx2.fillStyle = col[1]; cx2.beginPath(); cx2.moveTo(bx + 1, by); cx2.lineTo(bx + dd + 1, by - dd); cx2.lineTo(bx + cs - 1 + dd, by - dd); cx2.lineTo(bx + cs - 1, by); cx2.fill();
      cx2.fillStyle = col[0]; rr(bx + 1, by, cs - 2, h, Math.min(6, cs * 0.12)); cx2.fill();
      cx2.lineWidth = isCur ? 3 : 1.5; cx2.strokeStyle = isCur ? '#ffffff' : col[1]; cx2.stroke();
      cx2.fillStyle = col[2]; cx2.font = `800 ${Math.min(h * 0.78, cs * 1.05)}px ${FF}`; cx2.textAlign = 'center'; cx2.textBaseline = 'middle';
      cx2.fillText(w.cw[k] || '', bx + cs / 2, by + h / 2 + 1);
    }
    if (w.punct) { cx2.fillStyle = '#fff'; cx2.font = `800 ${h * 0.7}px ${FF}`; cx2.textAlign = 'left'; cx2.fillText(w.punct, x0 + cs * w.len + 3, GY - h * 0.35); }
    if (isCur) { cx2.fillStyle = '#ffffff'; const cx = x0 + cs * w.len / 2; cx2.beginPath(); cx2.moveTo(cx - 8, GY - h - 22); cx2.lineTo(cx + 8, GY - h - 22); cx2.lineTo(cx, GY - h - 10); cx2.fill(); }
    cx2.globalAlpha = 1;
    w.pos[0] = [x0 + cs * w.len / 2, GY - h, 14];
  }
  function drawObstacle(o) {
    const x = X(o.z); if (x < -60 || x > CW + 60) return;
    if (o.type === 'hurdle') {
      const h = 0.7 * U, wd = 0.9 * U;
      cx2.fillStyle = '#5a5f73'; cx2.fillRect(x - wd / 2, GY - h, 5, h); cx2.fillRect(x + wd / 2 - 5, GY - h, 5, h);
      cx2.fillStyle = o.hit ? '#bbb' : '#fff'; cx2.fillRect(x - wd / 2 - 4, GY - h, wd + 8, h * 0.32);
      cx2.fillStyle = '#e8453c'; for (let k = 0; k < 3; k++) cx2.fillRect(x - wd / 2 - 4 + k * (wd + 8) / 3 + 3, GY - h, (wd + 8) / 6, h * 0.32);
    } else {   // bom foroven: duk dig
      const top = Y(2.4), bot = Y(1.05), wd = 1.1 * U;
      cx2.fillStyle = '#5a5f73'; cx2.fillRect(x - wd / 2, top, 5, GY - top); cx2.fillRect(x + wd / 2 - 5, top, 5, GY - top);
      cx2.fillStyle = '#ffd23f'; cx2.fillRect(x - wd / 2 - 4, bot - U * 0.42, wd + 8, U * 0.42);
      cx2.fillStyle = '#1d1b4f'; for (let k = 0; k < 4; k++) cx2.fillRect(x - wd / 2 - 4 + k * (wd + 8) / 4 + 2, bot - U * 0.42, (wd + 8) / 8, U * 0.42);
    }
  }
  function drawStar(st, now) {
    if (st.got) return; const x = X(st.z), y = Y(st.y) + Math.sin(now / 200 + st.z) * U * 0.08; if (x < -30 || x > CW + 30) return;
    cx2.font = `${U * 0.8}px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif`; cx2.textAlign = 'center'; cx2.textBaseline = 'middle'; cx2.fillText('⭐', x, y);
  }
  function drawTrainSide(x, now, col = ['#2f6fe0', '#1f4ea8']) {   // toget ved stationen
    const h = 1.9 * U, len = 9 * U, y = GY - h - U * 0.18;
    cx2.fillStyle = col[1]; rr(x, y + h * 0.85, len, h * 0.2, 6); cx2.fill();
    cx2.fillStyle = col[0]; rr(x, y, len, h * 0.9, U * 0.35); cx2.fill();
    cx2.fillStyle = '#dff1ff'; for (let k = 0; k < 6; k++) { rr(x + U * 0.6 + k * U * 1.4, y + h * 0.18, U * 0.95, h * 0.32, 5); cx2.fill(); }
    cx2.fillStyle = '#1d1b4f'; [0.15, 0.85].forEach(f => { cx2.beginPath(); cx2.arc(x + len * f, GY - U * 0.1, U * 0.3, 0, 7); cx2.fill(); });
  }
  function drawStation(now) {
    const x = X(stationZ); if (x > CW + 12 * U) return;
    cx2.fillStyle = '#8a7f9e'; cx2.fillRect(x - U, GY - U * 0.25, 13 * U, U * 0.25);   // perron
    const tx = x + (trainGone ? Math.pow(Math.max(0, now - goneT) / 1000, 2) * 4 * U : 0);
    drawTrainSide(tx, now);
    cx2.fillStyle = '#fff'; rr(x - U * 0.6, GY - 3.6 * U, 3.4 * U, U * 0.8, 8); cx2.fill();
    cx2.fillStyle = '#1d1b4f'; cx2.font = `700 ${U * 0.45}px Fredoka,system-ui`; cx2.textAlign = 'center'; cx2.textBaseline = 'middle';
    cx2.fillText(trainGone ? 'Toget er kørt' : '🚆 Station', x + U * 1.1, GY - 3.2 * U);
  }
  function drawRunner(x, yy, alpha, now, isGhost) {
    const y = Y(yy), rs = U * 1.45;
    cx2.globalAlpha = alpha;
    if (!isGhost) { cx2.fillStyle = 'rgba(0,0,0,.25)'; cx2.beginPath(); cx2.ellipse(x, GY + 2, rs * 0.5 * (1 - Math.min(.5, yy * .2)), rs * 0.1, 0, 0, 7); cx2.fill(); }
    const running = (phase === 'run' || phase === 'demo') && !air && v > 0.3;
    cx2.save(); cx2.translate(x, y - rs * 0.08 + (running ? Math.abs(Math.sin(now / (60 + 300 / Math.max(1, v)))) * -3 : 0));
    if (air && !isGhost) cx2.rotate(jumps2 === 2 ? ((now / 80) % (Math.PI * 2)) * 0.15 : -0.12);
    if (shake && !isGhost) cx2.rotate(Math.sin(now / 25) * 0.22 * shake);
    if (duckT > 0 && !isGhost) cx2.scale(1.15, 0.55);
    rr(-rs * 0.6, -rs * 0.08, rs * 1.2, rs * 0.18, rs * 0.09);
    const g = cx2.createLinearGradient(-rs * .6, 0, rs * .6, 0); g.addColorStop(0, isGhost ? '#c9b8ff' : '#ff5e3a'); g.addColorStop(1, isGhost ? '#8fb4ff' : '#ffb020'); cx2.fillStyle = g; cx2.fill();
    cx2.fillStyle = '#1d1b4f'; [-0.38, 0.38].forEach(f => { cx2.beginPath(); cx2.arc(rs * f, rs * 0.12, rs * 0.07, 0, 7); cx2.fill(); });
    cx2.font = `${rs * 0.95}px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif`; cx2.textAlign = 'center'; cx2.textBaseline = 'alphabetic'; cx2.fillText(p.avatar, 0, -rs * 0.08);
    cx2.restore(); cx2.globalAlpha = 1;
  }
  function draw(now) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    CW = w; CH = h; cx2.setTransform(dpr, 0, 0, dpr, 0, 0);
    U = uOf(w, h); GY = h * 0.8; RX = rxOf(w, U);
    const prog = clamp(cur / N, 0, 1), shx = shake ? (Math.random() - .5) * 16 * shake : 0;
    cx2.save(); cx2.translate(shx, 0);
    // himlen skifter fra dag til solnedgang, mens hun læser stykket
    const mix = (a, c, f) => { const pa = a.match(/\w\w/g).map(q => parseInt(q, 16)), pc = c.match(/\w\w/g).map(q => parseInt(q, 16)); return '#' + pa.map((q, k) => Math.round(q + (pc[k] - q) * f).toString(16).padStart(2, '0')).join(''); };
    let g = cx2.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, mix('#5fb6ff', '#5a4fcf', prog)); g.addColorStop(1, mix('#dff3ff', '#ffb38a', prog)); cx2.fillStyle = g; cx2.fillRect(-20, 0, w + 40, GY);
    cx2.fillStyle = mix('#fff6b0', '#ff8a4d', prog); cx2.beginPath(); cx2.arc(w * 0.82, h * (0.16 + prog * 0.3), U * 0.9, 0, 7); cx2.fill();
    clouds.forEach(c => { const x = ((c.x * U * 2 - s * U * 0.08) % (w + 4 * U) + w + 4 * U) % (w + 4 * U) - 2 * U, y = h * c.y; cx2.fillStyle = 'rgba(255,255,255,.75)'; [0, .9, 1.7].forEach((o, k) => { cx2.beginPath(); cx2.arc(x + o * U * c.r, y + (k === 1 ? -U * .3 * c.r : 0), U * .6 * c.r, 0, 7); cx2.fill(); }); });
    // bakker og by i lag, der glider forskelligt (dybde)
    cx2.fillStyle = mix('#9fc4a8', '#8a6f9e', prog); cx2.beginPath(); cx2.moveTo(0, GY);
    for (let k = 0; k <= 28; k++) { const x = k / 28 * w, wx = (x / U + s * 0.15), hh = (Math.sin(wx * 0.35) * 0.5 + Math.sin(wx * 0.13 + 1) * 0.6 + 1.6) * U; cx2.lineTo(x, GY - U * 0.6 - hh); }
    cx2.lineTo(w, GY); cx2.fill();
    const cityW = city.reduce((a, c) => a + c.w, 0) * U * 1.2;
    let cxp = -((s * 0.35 * U) % cityW);
    for (let rep = 0; rep < 3 && cxp < w; rep++) city.forEach(c => { const bw = c.w * U * 1.2, bh = c.h * (GY - h * 0.25); if (cxp + bw > 0 && cxp < w) { cx2.fillStyle = c.c; cx2.fillRect(cxp, GY - U * 0.4 - bh, bw - 4, bh); if (c.win) { cx2.fillStyle = prog > 0.6 ? 'rgba(255,230,140,.8)' : 'rgba(255,255,255,.35)'; for (let yy = GY - U * 0.4 - bh + 8; yy < GY - U * 0.8; yy += 14) for (let xx = cxp + 5; xx < cxp + bw - 10; xx += 11) cx2.fillRect(xx, yy, 5, 6); } } cxp += bw; });
    // selve banen
    g = cx2.createLinearGradient(0, GY, 0, h); g.addColorStop(0, '#6e5f52'); g.addColorStop(1, '#4b3f36'); cx2.fillStyle = g; cx2.fillRect(-20, GY, w + 40, h - GY);
    cx2.fillStyle = '#d7dce4'; cx2.fillRect(-20, GY, w + 40, 4);
    const tile = U * 1.2; cx2.fillStyle = '#3d332c'; for (let x = -((s * U) % tile); x < w; x += tile) cx2.fillRect(x, GY + 8, tile * 0.55, 6);
    for (let k = 0; k < 6; k++) { const lx = ((k * 7 * U - s * U) % (42 * U) + 42 * U) % (42 * U) - U; if (lx < w + U) { cx2.fillStyle = '#55607a'; cx2.fillRect(lx, GY - 3.2 * U, 5, 3.2 * U); cx2.fillStyle = '#ffe27a'; cx2.beginPath(); cx2.arc(lx + 2, GY - 3.2 * U, U * 0.2, 0, 7); cx2.fill(); } }
    // fartstreger, når hun læser hurtigere end normalt
    if (phase === 'run' && v > vBase * 1.3) { cx2.strokeStyle = 'rgba(255,255,255,.55)'; cx2.lineWidth = 2; for (let k = 0; k < 6; k++) { const y = Y(0.3 + Math.random() * 2.2), x = RX - U * (1 + Math.random() * 3); cx2.beginPath(); cx2.moveTo(x, y); cx2.lineTo(x - U * (1 + Math.random() * 2), y); cx2.stroke(); } }
    drawStation(now);
    obs.forEach(o => drawObstacle(o));
    stars.forEach(st => drawStar(st, now));
    for (let i = wp; i < N; i++) { const ww = W[i]; if (X(ww.z0) > w + U) break; if (ww.bom) { if (!ww.hitDone) drawBomWord(ww, i, now); continue; } for (let k = ww.done; k < ww.len; k++) drawLetter(ww, i, k, now); }
    const gi = ghostIdx();
    if (gi != null && phase === 'run') { const gx = X((gi < N ? W[gi].z0 : stationZ) - G0); if (gx > RX + U * 0.5 && gx < w - U) drawRunner(gx, 0, 0.35, now, true); }
    for (let k = dust.length - 1; k >= 0; k--) { const q = dust[k], a = (now - q.t) / 500; if (a > 1) { dust.splice(k, 1); continue; } cx2.globalAlpha = (1 - a) * .5; cx2.fillStyle = '#d9cbb8'; cx2.beginPath(); cx2.arc(q.x - a * U * 1.2, q.y - a * 8, 3 + a * 6, 0, 7); cx2.fill(); cx2.globalAlpha = 1; }
    if (!(invT > 0 && invT < 1e8 && Math.floor(now / 90) % 2)) drawRunner(RX, py, 1, now, false);
    for (let k = parts.length - 1; k >= 0; k--) { const q = parts[k], a = (now - q.t) / 1000; if (a > .8) { parts.splice(k, 1); continue; } cx2.globalAlpha = 1 - a / .8; cx2.fillStyle = q.c; cx2.beginPath(); cx2.arc(q.x + q.vx * a, q.y + q.vy * a + 500 * a * a, q.r, 0, 7); cx2.fill(); cx2.globalAlpha = 1; }
    cx2.restore();
    for (let k = flies.length - 1; k >= 0; k--) {   // bogstaver på vej op til tælleren
      const q = flies[k], a = (now - q.t) / 650; if (a < 0) continue; if (a > 1) { flies.splice(k, 1); continue; }
      const e = a * a * (3 - 2 * a), x = q.x + (q.tx - q.x) * e, y = q.y + (q.ty - q.y) * e - Math.sin(a * Math.PI) * 60;
      cx2.fillStyle = '#ffd23f'; cx2.strokeStyle = '#c48a00'; cx2.lineWidth = 2; cx2.beginPath(); cx2.arc(x, y, q.r * (1 - a * .4), 0, 7); cx2.fill(); cx2.stroke();
    }
    for (let k = floats.length - 1; k >= 0; k--) if ((now - floats[k].t) / 1500 > 1) floats.splice(k, 1);
    floats.slice(-3).forEach((q, k) => { const a = (now - q.t) / 1500; cx2.globalAlpha = 1 - a; cx2.font = `700 ${Math.max(17, h * 0.04)}px Fredoka,system-ui`; cx2.fillStyle = q.col; cx2.textAlign = 'center'; cx2.strokeStyle = 'rgba(29,27,79,.6)'; cx2.lineWidth = 4; const yy = h * 0.13 - a * 24 + k * 30; cx2.strokeText(q.text, w * 0.55, yy); cx2.fillText(q.text, w * 0.55, yy); cx2.globalAlpha = 1; });
    if (flash) { cx2.fillStyle = `rgba(255,60,60,${flash * 0.3})`; cx2.fillRect(0, 0, w, h); }
  }
  function frame(now) {
    if (my !== scr) return;
    const dt = Math.min(0.05, (now - (lastT || now)) / 1000); lastT = now;
    if (phase === 'run' || phase === 'demo' || phase === 'arr') {
      const muted = now < muteUntil, clockOn = phase === 'run' && cur < N && !muted;   // tidsfristen tæller, mens der læses
      if (clockOn) {
        readClock += dt; ghostAcc += dt; while (ghostAcc >= 0.5) { ghostAcc -= 0.5; ghostLog.push(cur); }
        if (isFinite(clockLeft)) { clockLeft -= dt; if (clockLeft <= 0 && !trainGone) { trainGone = true; goneT = now; bigMsg('Toget kørte 🚆💨 – læs færdig!', 'oops', 2200); snd('bad', true); } }
        if (pw.dbl > 0) pw.dbl = Math.max(0, pw.dbl - dt); if (pw.magnet > 0) pw.magnet = Math.max(0, pw.magnet - dt);
        if (rateLog.length && now - rateLog[rateLog.length - 1][0] > 2500) rateNow = Math.max(0, rateNow - dt * 6);
      }
      // farten følger læsningen: står det næste ulæste ord langt fremme, løber hun hurtigere – er hun ved at nå det, sagtner hun
      let vWant;
      if (phase === 'arr') vWant = 0;
      else if (cur >= N) vWant = Math.max(vBase * 1.2, 4);
      else { const gg = W[cur].z0 - s; vWant = vBase * clamp(gg / G0, cfg.tier ? 0.3 : 0.2, 2.2); if (muted) vWant = Math.min(vWant, vBase * 0.3); }
      v += clamp(vWant - v, -vBase * 3 * dt, vBase * 2.2 * dt); if (v < 0) v = 0;
      s += v * dt;
      if (cur >= N && s >= stationZ + 1) { s = stationZ + 1; v = 0; }
      const gh = groundAt(s);   // jorden – eller toppen af et klods-ord
      if (!air && py > gh + 0.01) { air = true; vy = 0; jumps2 = 1; }   // løb ud over kanten
      if (air || py > gh) { vy -= 26 * dt; py += vy * dt; if (py <= gh && vy <= 0) { py = gh; vy = 0; if (air) { air = false; jumps2 = 0; for (let k = 0; k < 3; k++) dust.push({x: RX, y: Y(gh), t: now}); } } }
      if (duckT > 0) duckT -= dt; if (invT > 0 && invT < 1e8) invT -= dt;
      if (!air && v > 1 && Math.random() < dt * v * 0.6) dust.push({x: RX - U * 0.4, y: GY - 2, t: now});
      const Pw = s;
      // klods-ord: hoppet tages selv, hvis hun har trykket ↑ i forvejen
      const bm = nextBom();
      if (bm && jumpBuf && now - jumpBuf < 1600 && bm.z0 - Pw <= 0.2 + v * 0.17 && !air) { air = true; vy = 9.2; jumps2 = 1; duckT = 0; jumpBuf = 0; snd('pop', true); }
      if (jumpBuf && now - jumpBuf > 1600) jumpBuf = 0;
      // har figuren nået et ord, hun ikke har læst? så smuldrer det
      if (phase === 'run' && cur < N && !muted && Pw > W[cur].z0 + 0.15) loseWord(cur);
      // bogstaverne: saml dem, du løber igennem (kun læste ord) – og hop over klods-ordene
      for (let i = wp; i < N; i++) {
        const w = W[i]; if (w.z0 > Pw + 1) break;
        if (w.bom) {
          if (!w.hit && Pw >= w.z0 - 0.2 && w.st !== 'lost') {
            w.hit = true;
            if (py >= BH - 0.08) { if (phase === 'run') { jumps++; score += 60 * mult; floats.push({text: 'Oppe på klodsen! 🧱', t: now, col: '#ffd23f'}); snd('pop', true); } }
            else { if (phase === 'run') { bumps++; bump('Av! Hop op på klods-ordene'); } py = BH; vy = 0; air = false; }   // hun kravler op – men det koster
          }
          if (Pw > w.z1 + 1.5) w.hitDone = true;
          if (w.hitDone && i === wp) wp++;
          continue;
        }
        while (w.done < w.len && w.lz[w.done] < Pw - 0.02) {
          const k = w.done++;
          if (w.st === 'read' && phase === 'run' && (py < 1.25 || pw.magnet > 0)) {
            const gg = pw.dbl > 0 ? 2 : 1; w.got += gg; letters += gg; letRaw++; score += 10 * gg * mult;
            const ps = w.pos[k]; if (ps) flyFrom(ps[0], ps[1], 1, ps[2]);
            if (now - coinSnd > 70) { snd('coin', true); coinSnd = now; }
          }
        }
        if (w.done >= w.len && i === wp) wp++;
      }
      // hække, bomme og stjerner
      if (phase !== 'demo') {
        for (const o of obs) {
          if (o.hit || o.passed) continue; if (o.z > Pw + 0.35) break;
          if (o.z < Pw - 0.35) { o.passed = true; continue; }
          if (o.type === 'hurdle' && py < 0.72) { o.hit = true; bump('Av! Hop over hækken'); }
          else if (o.type === 'bar' && !(duckT > 0) && py < 2.3) { o.hit = true; bump('Av! Duk dig under bommen'); }
        }
        for (const st of stars) if (!st.got && Math.abs(st.z - Pw) < 0.45 && Math.abs(st.y - py - 0.4) < 0.75) { st.got = true; starsGot++; score += 100 * mult; letters += 3; burst(st.z, st.y, '#ffd23f', 10); floats.push({text: '⭐ +3', t: now, col: '#ffd23f'}); snd('combo', true); }
      }
      // i mål: ved stationen
      if (phase === 'run' && cur >= N && s >= stationZ) {
        phase = 'arr'; arrT = now; micOff();
        if (!trainGone) { bigMsg('Du nåede toget! 🚆', 'turbo', 1900); snd('level', true); confetti(90); }
        else bigMsg('Toget er kørt – næste gang!', 'oops', 1600);
      }
      if (phase === 'arr' && now - arrT > (trainGone ? 1400 : 1900)) finish(!trainGone);
      if (phase === 'demo' && cur >= N && s >= stationZ - 1) demoEnd();
      rateDisp += (rateNow - rateDisp) * Math.min(1, dt * 3);
      hudT += dt; if (hudT > 0.2 && phase !== 'done') { hudT = 0; hud(); speedo(); }
    }
    shake = Math.max(0, shake - dt * 2); flash = Math.max(0, flash - dt * 2.5);
    draw(now);
    if (phase !== 'done') requestAnimationFrame(frame);
  }
  function finish(ok) {
    if (phase === 'done') return;
    phase = 'done'; micOff();
    const mins = Math.max(0.05, readClock / 60), wpm = Math.round(readN / mins);
    const pct = Math.min(100, Math.round(100 * letRaw / Math.max(1, letTot))), wPct = readN / N;
    const stars = !ok ? 0 : wPct >= 0.95 && pct >= 80 ? 3 : wPct >= 0.85 ? 2 : 1;
    const first = spec.tries === 0, top = Math.round(topRead), oldBase = fl.base, lastWpm = spec.last;
    if (trial) fl.base = readN >= N * 0.5 ? clamp(wpm, 15, 250) : 40;   // prøveløbet: nu kender vi hendes læsefart
    else if (first && readN >= N * 0.6) fl.base = Math.round(fl.base * 0.7 + clamp(wpm, 10, 300) * 0.3);   // kun første læsning af et stykke flytter hendes fart
    if (ok) {
      fl.ok = (fl.ok || 0) + 1; if (!first) fl.reOk = (fl.reOk || 0) + 1; fl.cur = null;
      if (src === 'book' && spec.end && bookOpen()) flowAdvance(p, E.sections, E.rec.key, spec.end);
    } else { spec.tries++; spec.ghost = ghostLog.slice(0, 1400); spec.last = wpm; fl.cur = spec; }
    fl.hist = (fl.hist || []).concat([{d: today(), b, wpm, ok: !!ok, n: spec.tries}]).slice(-40);
    p.best.flowWpm = Math.max(p.best.flowWpm || 0, wpm); if (top) p.best.flowTop = Math.max(p.best.flowTop || 0, top); p.best.flowSent = Math.max(p.best.flowSent || 0, flowN);
    p.stats.words += readN; p.stats.sentences += sents.length;
    const miss = Math.max(1, Math.round(readClock - T));
    const hist = fl.hist.slice(-8), hMax = Math.max(40, ...hist.map(x => x.wpm), fl.base || 0) * 1.12;
    const chart = hist.length < 2 ? '' : `<div class="lg-note" style="margin-top:6px">Din læsefart de sidste gange (ord/min)</div>
      <svg viewBox="0 0 ${hist.length * 40} 96" width="${Math.min(320, hist.length * 40)}" height="96" style="display:block;margin:2px auto 0" role="img" aria-label="Din læsefart de sidste gange">
      ${hist.map((x, k) => { const hh = Math.max(4, 70 * x.wpm / hMax), last = k === hist.length - 1; return `<rect x="${k * 40 + 8}" y="${76 - hh}" width="24" height="${hh}" rx="5" fill="${x.ok ? '#2ee6b6' : '#ffb020'}" ${last ? 'stroke="#fff" stroke-width="2.5"' : 'opacity=".8"'}/><text x="${k * 40 + 20}" y="${70 - hh}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${x.wpm}</text><text x="${k * 40 + 20}" y="92" text-anchor="middle" font-size="11" fill="rgba(255,255,255,.7)">${x.ok ? '🚆' : '🔁'}</text>`; }).join('')}
      ${fl.base ? `<line x1="0" x2="${hist.length * 40}" y1="${76 - 70 * fl.base / hMax}" y2="${76 - 70 * fl.base / hMax}" stroke="rgba(255,255,255,.55)" stroke-dasharray="4 4"/>` : ''}</svg>
      <div class="lg-note" style="opacity:.75;font-size:12px">🚆 nåede toget · 🔁 læste stykket igen · stiplet linje: din normale fart</div>`;
    const msg = ok ? `<div class="lg-banner">🚆 Du nåede toget!</div>${trial ? `<div class="lg-note">Nu kender vi din læsefart: <b>${fl.base} ord/min</b>. Næste gang kører toget efter den.</div>` : lastWpm ? `<div class="lg-note">Sidste forsøg: ${lastWpm} ord/min → nu <b>${wpm} ord/min</b> 🚀</div>` : ''}`
      : `<div class="lg-banner" style="background:linear-gradient(90deg,#ff6b6b,#ff3d7f)">🚆💨 Toget kørte – du manglede ${miss} sekund${miss === 1 ? '' : 'er'}</div><div class="lg-note">Læs samme stykke igen – anden gang går det næsten altid hurtigere. Din skygge 👤 løber med.</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">${E.synth ? '<button class="lg-btn ghost" id="fHearR">🔊 Hør stykket først</button>' : ''}${spec.tries >= 3 ? '<button class="lg-btn ghost" id="fSkipR">Gå videre til næste stykke</button>' : ''}</div>`;
    results({mode: 'flow', bane: b, score: Math.round(score), stars, xp: Math.min(220, Math.round(readN / 2) + 10 + b * 2 + (ok ? 20 : 0)), again: () => playFlow(b), againLabel: ok ? 'Næste stykke ▸' : '🔁 Prøv igen',
      extra: `${msg}<div class="lg-gauge" style="justify-content:center">${speedoSvg(wpm, top, Math.max(recTop, top), spMax)}<div style="text-align:left"><b>${wpm} ord/min</b>din læsefart${oldBase && !trial ? `<br><small style="opacity:.85">din normale: ${oldBase} ord/min</small>` : ''}${top > recTop && recTop ? `<br><span style="color:#ffd23f">ny topfart: ${top} ord/min 🏆</span>` : ''}</div></div>${chart}`,
      rows: [['bogstaver samlet', `${letRaw} af ${letTot} (${pct} %)`], ['🔤 point-bogstaver', letters], ['ord læst', `${readN} af ${N}`], ['svære ord læst', `${longRead} af ${longN}`], ['flow-sætninger', `${flowN} af ${sents.length}`], ['læsetid', fmt(readClock)], ['forsøg', ok ? (first ? 'første' : `nr. ${spec.tries + 1}`) : `nr. ${spec.tries}`]]});
    if (G$('fHearR')) G$('fHearR').onclick = () => { snd('click'); playFlow(b, {demo: true}); };
    if (G$('fSkipR')) G$('fSkipR').onclick = () => { snd('click'); fl.cur = null; if (src === 'book' && spec.end && bookOpen()) flowAdvance(p, E.sections, E.rec.key, spec.end); save(); playFlow(b); };
  }
  screenCleanup = () => { phase = 'done'; demoTok++; micOff(); try { if (E.synth && E.synth.speaking) E.synth.cancel(); } catch (e) {} document.removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onVis); };
  hud(); speedo(); heardMsg('');
  if (opt.demo && E.synth) startDemo(); else intro();
  requestAnimationFrame(frame);
  // til test
  A.__state = () => ({phase, cur, N, s: +s.toFixed(1), v: +v.toFixed(1), vBase: +vBase.toFixed(1), lane: 0, py: +py.toFixed(2), air, coins: letters, letters, letRaw, letTot, mult, clock: isFinite(clockLeft) ? +clockLeft.toFixed(1) : null, T: isFinite(T) ? T : null, trainGone,
    flowN, lostN, readN, skipN, sent: cur < N ? W[cur].sent : null, nSent: sents.length, readClock: +readClock.toFixed(1), crashes, bumps, jumps, trial, tries: spec.tries, src, curWord: cur < N ? W[cur].t : '', gap: cur < N ? +(W[cur].z0 - s).toFixed(1) : null,
    ghost: ghostIdx(), longN, longRead, streak, bestStreak, starsGot, brk: false, U: +U.toFixed(1)});
  A.__next = n => W.slice(cur, cur + n).map(w => w.t).join(' ');
  A.__nextSay = (n, sub) => W.slice(cur, cur + n).map((w, i) => NM[cur + i] ? sub : w.t).join(' ');   // test: navne udtales forkert
  A.__names = () => [...NAMES];
  A.__words = () => W.map(w => [w.t, w.st]);
  A.__ahead = d => obs.filter(o => !o.hit && !o.passed && o.z > s - 0.4 && o.z < s + d).map(o => ({t: o.type, z: +(o.z - s).toFixed(2)}));
  A.__stars = d => stars.filter(st => !st.got && st.z > s - 0.3 && st.z < s + d).map(st => +(st.z - s).toFixed(2));
  A.__bom = () => { const bm = nextBom(); return bm ? +(bm.z0 - s).toFixed(2) : null; };
  A.__layout = () => ({words: W.map(w => [w.t, 0, w.bom ? 1 : 0]), obs: obs.length, stars: stars.length});
}
// hvor næste stykke af bogen begynder: hendes plads i spillet – eller i læseren, hvis hun er nået længere dér
function flowStartPos(p, secs, key) {
  const off = []; let acc = 0; secs.forEach((x, j) => { off[j] = acc; acc += x.words.length; });
  const gidx = q => off[q.sec] + q.k;
  const li = E.idx || 0; let rp = {sec: 0, k: 0};
  for (let s2 = 0; s2 < secs.length; s2++) { const k = secs[s2].words.findIndex(w => w.li != null && w.li >= li); if (k >= 0) { rp = {sec: s2, k}; break; } }
  let pos = p.pos[key];
  if (!pos || pos.sec >= secs.length || gidx(pos) < gidx(rp) || gidx(pos) - gidx(rp) > 1500) pos = rp;
  return pos;
}
function flowAdvance(p, secs, key, end) {   // flyt hendes plads frem til efter stykket (aldrig tilbage)
  const off = []; let acc = 0; secs.forEach((x, j) => { off[j] = acc; acc += x.words.length; });
  const cur = p.pos[key], g = q => (q && q.sec < secs.length ? off[q.sec] + q.k : -1);
  if (g(end) > g(cur)) p.pos[key] = {sec: end.sec, k: end.k};
}

/* ================= sparegris og gaver =================
   Stjerner bliver til kroner i sparegrisen. Kronerne er ikke rigtige penge: en indløst gave lander på en liste, og forældrene køber den bagefter. */
const GIFTS = [
  {id: 'boba', i: '🧋', n: 'Bubble tea', kr: 50},
  {id: 'nail', i: '💅', n: 'Neglelak i en ny farve', kr: 50},
  {id: 'lip', i: '💄', n: 'Lipgloss eller læbepomade', kr: 50},
  {id: 'scrun', i: '🎀', n: 'Scrunchies (sæt)', kr: 40},
  {id: 'clip', i: '🦋', n: 'Hårklemmer', kr: 50},
  {id: 'mask', i: '🧖‍♀️', n: 'Ansigtsmasker (2 stk.)', kr: 40},
  {id: 'stick', i: '✨', n: 'Stickers til mobil eller computer', kr: 40},
  {id: 'note', i: '📓', n: 'Lækker notesbog', kr: 60},
  {id: 'pens', i: '🖊️', n: 'Gelpenne i pastelfarver', kr: 50},
  {id: 'bath', i: '🛁', n: 'Badebombe', kr: 40},
  {id: 'jewel', i: '💍', n: 'Øreringe eller armbånd', kr: 60},
  {id: 'socks', i: '🧦', n: 'Sokker med sjovt mønster', kr: 50},
  {id: 'ice', i: '🍦', n: 'Is eller milkshake i byen', kr: 50},
  {id: 'candy', i: '🍬', n: 'Slikpose til filmaften', kr: 40},
  {id: 'candle', i: '🕯️', n: 'Lille duftlys', kr: 60},
  {id: 'movie', i: '🍿', n: 'Filmaften – du vælger filmen', kr: 40},
];
const fillIn = (o, d) => { for (const k in d) if (!(k in o)) o[k] = d[k]; return o; };   // samme objekt hver gang – så ændringer ikke går tabt
const shop = () => fillIn(data.shop || (data.shop = {}), {rate: 1, cap: 10, bonus: 3, adultPay: 1, pin: '', custom: [], hidden: []});
const giftList = () => GIFTS.filter(g => !shop().hidden.includes(g.id)).concat(shop().custom);
const giftById = id => GIFTS.concat(shop().custom).find(g => g.id === id);
const piggy = p => fillIn(p.piggy || (p.piggy = {}), {kr: 0, day: {date: '', kr: 0}, goal: '', orders: [], total: 0});
const pending = p => piggy(p).orders.filter(o => o.status === 'venter');
function payPiggy(p, stars, goalNow) {
  const sh = shop(), pg = piggy(p), t = today();
  if (pg.day.date !== t) pg.day = {date: t, kr: 0};
  const want = stars * sh.rate + (goalNow ? sh.bonus : 0);
  const got = sh.cap > 0 ? Math.max(0, Math.min(want, sh.cap - pg.day.kr)) : want;
  pg.kr += got; pg.day.kr += got; pg.total += got;
  return {got, want, capped: got < want};
}
function pigSvg(fill, size = 160) {
  const f = clamp(fill, 0, 1), top = 140 - f * 98, id = 'pg' + rnd(1e6);
  const coins = f > 0.02 ? [42, 62, 84, 104, 126, 146].map((x, k) => `<ellipse cx="${x}" cy="${(top + (k % 2 ? 3 : -2)).toFixed(1)}" rx="10" ry="4.5" fill="#ffe27a" stroke="#d39b00" stroke-width="1.5"/>`).join('') : '';
  return `<svg viewBox="0 0 200 165" width="${size}" height="${Math.round(size * 165 / 200)}" aria-hidden="true">
    <defs><clipPath id="${id}"><ellipse cx="95" cy="92" rx="70" ry="52"/></clipPath>
      <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd23f"/><stop offset="1" stop-color="#f0a500"/></linearGradient></defs>
    <rect x="44" y="128" width="16" height="24" rx="6" fill="#f77fb0"/><rect x="122" y="128" width="16" height="24" rx="6" fill="#f77fb0"/>
    <path d="M27 84 q-16 -6 -10 -18 q6 -8 12 2" stroke="#f77fb0" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="95" cy="92" rx="70" ry="52" fill="#ffb3d1"/>
    <g clip-path="url(#${id})"><rect x="20" y="${top.toFixed(1)}" width="160" height="${(150 - top).toFixed(1)}" fill="url(#${id}g)" opacity=".95"/>${coins}</g>
    <ellipse cx="95" cy="92" rx="70" ry="52" fill="none" stroke="#e2709f" stroke-width="4"/>
    <ellipse cx="72" cy="66" rx="20" ry="9" fill="#fff" opacity=".35" transform="rotate(-18 72 66)"/>
    <path d="M128 50 l10 -26 l14 22 z" fill="#ffb3d1" stroke="#e2709f" stroke-width="4" stroke-linejoin="round"/>
    <rect x="80" y="38" width="30" height="7" rx="3.5" fill="#7a2e55"/>
    <ellipse cx="166" cy="96" rx="15" ry="19" fill="#ff9ec4" stroke="#e2709f" stroke-width="4"/>
    <ellipse cx="161" cy="92" rx="3" ry="4.5" fill="#7a2e55"/><ellipse cx="171" cy="92" rx="3" ry="4.5" fill="#7a2e55"/>
    <circle cx="140" cy="74" r="6" fill="#1d1b4f"/><circle cx="142" cy="72" r="2" fill="#fff"/>
    <ellipse cx="146" cy="104" rx="7" ry="4" fill="#ff7aa8" opacity=".6"/></svg>`;
}
function goalInfo(p) {
  const g = piggy(p).goal ? giftById(piggy(p).goal) : null;
  return g ? {g, pct: Math.min(1, piggy(p).kr / g.kr), left: Math.max(0, g.kr - piggy(p).kr)} : null;
}
function showPiggy(msg) {
  leaveScreen(); topBar('game');
  const p = me, pg = piggy(p), sh = shop(), gi = goalInfo(p), t = today();
  const todayKr = pg.day.date === t ? pg.day.kr : 0;
  const mine = pg.orders.filter(o => o.status !== 'fortrudt').reverse();
  body(`<div class="lg-hero"><span class="lg-pig bob">${pigSvg(gi ? gi.pct : Math.min(1, pg.kr / 60), 170)}</span>
      <div><h1>${pg.kr} kr i sparegrisen</h1><p>Du får ${sh.rate === 1 ? '1 krone' : sh.rate + ' kroner'} for hver stjerne${sh.bonus ? ` og ${sh.bonus} kr ekstra, når du klarer dagens mål` : ''}.${sh.cap ? ` I dag: ${todayKr} af højst ${sh.cap} kr.` : ''}</p></div></div>
    ${msg ? `<div class="lg-banner">${msg}</div>` : ''}
    <div class="lg-panel lg-goalbox">${gi ? `<span class="gi">${gi.g.i}</span><div style="flex:1"><b class="fd">Sparemål: ${esc(gi.g.n)}</b>
        <div class="lg-bar"><i style="width:${Math.round(gi.pct * 100)}%"></i></div><small>${pg.kr} af ${gi.g.kr} kr${gi.left ? ` · ${gi.left} kr tilbage` : ' · du har nok! 🎉'}</small></div>
        ${gi.left ? '' : `<button class="lg-btn mint" data-buy="${esc(gi.g.id)}">Indløs ▸</button>`}`
      : `<span class="gi">🎯</span><div><b class="fd">Vælg et sparemål</b><br><small>Tryk på en gave nedenfor – så kan du følge, hvor langt du er.</small></div>`}</div>
    <h3 style="margin:6px 0 0;font-size:22px">🎁 Gaver</h3>
    <div class="lg-gifts">${giftList().map(g => `<div class="lg-gift${pg.goal === g.id ? ' goal' : ''}">
        <button class="gb" data-goal="${esc(g.id)}" aria-label="Vælg ${esc(g.n)} som sparemål"><span class="gi">${g.i}</span><b>${esc(g.n)}</b><span class="pr">${g.kr} kr</span>${pg.goal === g.id ? '<span class="tag">Sparemål</span>' : ''}${g.by ? '<span class="tag own">Eget ønske</span>' : ''}</button>
        <button class="lg-btn ${pg.kr >= g.kr ? 'mint' : 'ghost'} sm" data-buy="${esc(g.id)}" ${pg.kr >= g.kr ? '' : 'disabled'}>${pg.kr >= g.kr ? 'Indløs' : `Mangler ${g.kr - pg.kr} kr`}</button></div>`).join('')}
      <button class="lg-gift add" id="lgWish"><span class="gi">＋</span><b>Eget ønske</b><small>Ønsk dig noget til ca. 50 kr</small></button></div>
    ${mine.length ? `<h3 style="margin:6px 0 0;font-size:22px">Mine gaver</h3><div class="lg-orders">${mine.map(o => `<div class="lg-order ${o.status}"><span class="gi">${o.i}</span><div><b>${esc(o.n)}</b><small>${o.kr} kr · ${new Date(o.at).toLocaleDateString('da-DK', {day: 'numeric', month: 'short'})}</small></div><span class="st">${o.status === 'venter' ? '🕐 Venter på at blive købt' : '✓ Fået'}</span></div>`).join('')}</div>` : ''}
    <div style="display:flex;gap:12px;flex-wrap:wrap"><button class="lg-btn ghost" id="lgBack">⟵ Tilbage</button><button class="lg-btn ghost" id="lgParent">🔒 For forældre</button></div>
    <p class="lg-note">Kronerne i spillet er ikke rigtige penge. Når du indløser en gave, kommer den på listen, og så køber mor eller far den.</p>`);
  const B = G$('lgBody');
  B.querySelectorAll('[data-goal]').forEach(x => x.onclick = () => { snd('click'); pg.goal = pg.goal === x.dataset.goal ? '' : x.dataset.goal; save(); showPiggy(); });
  B.querySelectorAll('[data-buy]').forEach(x => x.onclick = () => { if (x.disabled) return; snd('click'); confirmBuy(giftById(x.dataset.buy)); });
  G$('lgWish').onclick = () => { snd('click'); showWish(); };
  G$('lgBack').onclick = showHome;
  G$('lgParent').onclick = () => { snd('click'); showParent(); };
}
function confirmBuy(g) {
  if (!g) return;
  leaveScreen(); topBar('game');
  const p = me, pg = piggy(p);
  body(`<div class="lg-res"><span style="font-size:96px;line-height:1">${g.i}</span><h1>${esc(g.n)}</h1>
    <p style="opacity:.9;font-size:18px">Vil du bruge <b>${g.kr} kr</b> fra sparegrisen? Du har ${pg.kr} kr – bagefter har du ${pg.kr - g.kr} kr.</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center"><button class="lg-btn mint" id="lgYes">Ja, indløs ▸</button><button class="lg-btn ghost" id="lgNo">Nej, spar videre</button></div></div>`);
  G$('lgNo').onclick = () => showPiggy();
  G$('lgYes').onclick = () => {
    if (pg.kr < g.kr) { showPiggy(); return; }
    pg.kr -= g.kr;
    pg.orders.push({id: 'o' + Date.now().toString(36) + rnd(1e4), gift: g.id, i: g.i, n: g.n, kr: g.kr, at: Date.now(), status: 'venter'});
    if (pg.goal === g.id) pg.goal = '';
    const nb = checkBadges(p); save(); snd('level'); confetti(160);
    nb.forEach((b, i) => later(() => gToast(`<span style="font-size:30px">${b.i}</span><span>Nyt badge: <b>${esc(b.n)}</b></span>`, 3200), 1200 + i * 900));
    showPiggy(`🎁 ${esc(g.n)} er indløst! Sig det til mor eller far – gaven står på listen.`);
  };
}
function showWish() {
  leaveScreen(); topBar('game');
  let kr = 50;
  body(`<div class="lg-hero"><span class="lg-pig">${pigSvg(.4, 110)}</span><div><h1>Eget ønske</h1><p>Hvad kunne du tænke dig til omkring 50 kr? Mor eller far kan fjerne ønsket, hvis det ikke passer.</p></div></div>
    <div class="lg-panel" style="display:flex;flex-direction:column;gap:16px">
      <input class="lg-input" id="lgWishN" maxlength="40" placeholder="Fx et bestemt blad eller en hårbørste" autocomplete="off">
      <div class="lg-seg" role="group" aria-label="Pris">${[40, 50, 60].map(v => `<button class="lg-btn ghost sm" data-kr="${v}" aria-pressed="${v === kr}">${v} kr</button>`).join('')}</div>
      <div><button class="lg-btn" id="lgWishOk">Tilføj ønske ▸</button> <button class="lg-btn ghost" id="lgBack">Tilbage</button></div></div>`);
  const B = G$('lgBody');
  B.querySelectorAll('[data-kr]').forEach(x => x.onclick = () => { kr = +x.dataset.kr; B.querySelectorAll('[data-kr]').forEach(y => y.setAttribute('aria-pressed', y === x)); snd('click'); });
  G$('lgWishOk').onclick = () => {
    const n = G$('lgWishN').value.trim(); if (!n) { G$('lgWishN').focus(); return; }
    const g = {id: 'c' + Date.now().toString(36), i: '💝', n, kr, by: me.id};
    shop().custom.push(g); piggy(me).goal = g.id; save(me, 'shop'); snd('ok'); showPiggy('💝 Ønsket er tilføjet og sat som sparemål.');
  };
  G$('lgBack').onclick = () => showPiggy();
  if (!E.TOUCH_UI) setTimeout(() => G$('lgWishN') && G$('lgWishN').focus(), 60);
}
/* ---- forældre ---- */
async function showParent(unlocked = false, newPin = false) {
  leaveScreen(); topBar(me ? 'game' : undefined);
  const my = scr;
  if (unlocked) { await load(); if (my !== scr || !isOpen()) return; topBar(me ? 'game' : undefined); }   // frisk data før forældrene ændrer noget
  const sh = shop();
  if (!unlocked) {
    const making = !sh.pin || newPin;
    body(`<div class="lg-hero"><span style="font-size:72px">🔒</span><div><h1>For forældre</h1><p>${making ? 'Vælg en ny kode på 4 cifre, som kun I voksne kender.' : 'Skriv forældrekoden.'}</p></div></div>
      <div class="lg-panel" style="display:flex;flex-direction:column;gap:14px">
        <input class="lg-input" id="lgPin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••" style="letter-spacing:.4em;width:200px">
        <div class="lg-note" id="lgPinMsg"></div>
        <div><button class="lg-btn" id="lgPinOk">${making ? 'Gem koden' : 'Åbn'} ▸</button> <button class="lg-btn ghost" id="lgBack">Tilbage</button></div></div>`);
    const go = () => {
      const v = G$('lgPin').value.trim();
      if (!/^\d{4}$/.test(v)) { G$('lgPinMsg').textContent = 'Koden skal være 4 cifre.'; return; }
      if (making) { sh.pin = v; save('shop'); showParent(true); return; }
      if (v === sh.pin) showParent(true); else { G$('lgPinMsg').textContent = 'Forkert kode.'; G$('lgPin').value = ''; snd('bad'); }
    };
    G$('lgPinOk').onclick = go; G$('lgPin').onkeydown = e => { if (e.key === 'Enter') go(); };
    G$('lgBack').onclick = () => (newPin ? showParent(true) : me ? showPiggy() : showPlayers());
    if (!E.TOUCH_UI) setTimeout(() => G$('lgPin') && G$('lgPin').focus(), 60);
    return;
  }
  const waiting = data.players.flatMap(p => pending(p).map(o => ({p, o})));
  const seg = (key, vals, lab) => `<div class="lg-seg" role="group">${vals.map(v => `<button class="lg-btn ghost sm" data-set="${key}" data-v="${v}" aria-pressed="${sh[key] === v}">${lab(v)}</button>`).join('')}</div>`;
  body(`<div class="lg-hero"><span style="font-size:64px">🔓</span><div><h1>For forældre</h1><p>Her kan I se ønskede gaver og bestemme, hvor hurtigt sparegrisen fyldes.</p></div></div>
    <div class="lg-panel"><h3 style="margin:0 0 10px">🎁 Gaver der venter (${waiting.length})</h3>
      ${waiting.length ? `<div class="lg-orders">${waiting.map(({p, o}) => `<div class="lg-order venter"><span class="gi">${o.i}</span><div><b>${esc(p.name)}: ${esc(o.n)}</b><small>${o.kr} kr · ${new Date(o.at).toLocaleDateString('da-DK', {day: 'numeric', month: 'short'})}</small></div>
          <span style="display:flex;gap:8px;flex-wrap:wrap"><button class="lg-btn mint sm" data-give="${esc(p.id)}|${esc(o.id)}">✓ Købt og givet</button><button class="lg-btn ghost sm" data-undo="${esc(p.id)}|${esc(o.id)}">↩ Fortryd</button></span></div>`).join('')}</div>` : '<p class="lg-note" style="margin:0">Ingen gaver venter lige nu.</p>'}</div>
    <div class="lg-panel"><h3 style="margin:0 0 10px">🐷 Giv bonus</h3>${data.players.map(p => `<div class="lg-prow"><span>${p.avatar} ${esc(p.name)} · ${piggy(p).kr} kr</span><span style="display:flex;gap:8px"><button class="lg-btn ghost sm" data-bonus="${esc(p.id)}|5">+5 kr</button><button class="lg-btn ghost sm" data-bonus="${esc(p.id)}|10">+10 kr</button></span></div>`).join('') || '<p class="lg-note">Ingen spillere endnu.</p>'}</div>
    <div class="lg-panel lg-sets"><h3 style="margin:0 0 4px">⚙️ Sparegrisen</h3>
      <div><b>Kroner pr. stjerne</b>${seg('rate', [1, 2], v => v + ' kr')}</div>
      <div><b>Højst pr. dag</b>${seg('cap', [5, 10, 15, 20, 0], v => v ? v + ' kr' : 'Ingen grænse')}</div>
      <div><b>Bonus for dagens mål (3 runder)</b>${seg('bonus', [0, 3, 5], v => v ? v + ' kr' : 'Ingen')}</div>
      <div><b>Stemmeløbet med voksen-stjerner giver kroner</b>${seg('adultPay', [1, 0], v => v ? 'Ja' : 'Nej')}<small class="lg-note" style="display:block;margin-top:4px">Uden mikrofon (fx på iPad) trykker en voksen stjernerne – men hun kan også selv trykke. Vælg Nej, hvis I ikke er med hver gang.</small></div>
      <p class="lg-note" style="margin:0">Med 1 kr pr. stjerne og højst 10 kr om dagen tager en gave til 50 kr typisk 5–7 dages træning.</p></div>
    <div class="lg-panel"><h3 style="margin:0 0 10px">🛍️ Gaver i listen</h3><p class="lg-note" style="margin:0 0 10px">Tryk for at skjule eller vise en gave. Egne ønsker kan fjernes.</p>
      <div class="lg-seg wrap">${GIFTS.map(g => `<button class="lg-btn ghost sm" data-hide="${g.id}" aria-pressed="${!sh.hidden.includes(g.id)}">${g.i} ${esc(g.n)}</button>`).join('')}
        ${sh.custom.map(g => `<button class="lg-btn ghost sm" data-delc="${esc(g.id)}" aria-pressed="true">💝 ${esc(g.n)} · ${g.kr} kr ✕</button>`).join('')}</div></div>
    <div style="display:flex;gap:12px;flex-wrap:wrap"><button class="lg-btn ghost" id="lgBack">⟵ Tilbage</button><button class="lg-btn ghost" id="lgNewPin">Skift kode</button></div>
    <p class="lg-note">Koden er kun en lille lås i spillet – ikke en sikker adgangskode.</p>`);
  const B = G$('lgBody'), find = v => { const [pid, oid] = v.split('|'); const p = data.players.find(x => x.id === pid); return {p, o: p && piggy(p).orders.find(x => x.id === oid)}; };
  B.querySelectorAll('[data-give]').forEach(x => x.onclick = () => { const {p, o} = find(x.dataset.give); if (o) { o.status = 'givet'; o.doneAt = Date.now(); save(p); snd('ok'); } showParent(true); });
  B.querySelectorAll('[data-undo]').forEach(x => x.onclick = () => { const {p, o} = find(x.dataset.undo); if (p && o && o.status === 'venter') { piggy(p).kr += o.kr; o.status = 'fortrudt'; o.doneAt = Date.now(); save(p); } showParent(true); });
  B.querySelectorAll('[data-bonus]').forEach(x => x.onclick = () => { const [pid, v] = x.dataset.bonus.split('|'), p = data.players.find(y => y.id === pid); if (p) { piggy(p).kr += +v; piggy(p).total += +v; save(p); snd('star'); } showParent(true); });
  B.querySelectorAll('[data-set]').forEach(x => x.onclick = () => { sh[x.dataset.set] = +x.dataset.v; save('shop'); snd('click'); showParent(true); });
  B.querySelectorAll('[data-hide]').forEach(x => x.onclick = () => { const id = x.dataset.hide; sh.hidden = sh.hidden.includes(id) ? sh.hidden.filter(y => y !== id) : sh.hidden.concat(id); save('shop'); showParent(true); });
  B.querySelectorAll('[data-delc]').forEach(x => x.onclick = () => { const id = x.dataset.delc; sh.custom = sh.custom.filter(y => y.id !== id); const ch = data.players.filter(p => piggy(p).goal === id); ch.forEach(p => { piggy(p).goal = ''; }); save('shop', ...ch); showParent(true); });
  G$('lgBack').onclick = () => (me ? showPiggy() : showPlayers());
  G$('lgNewPin').onclick = () => showParent(false, true);
}

/* ================= 4) Ordkanonen =================
   Kanonen skyder ord ud. Mikrofonen lytter hele runden, og et ord springer, når det bliver hørt.
   Et ord, der ikke bliver hørt, koster ingen point – det falder bare ned. */
const CANNON_DA = ('kat hund hus bil sol båd hest mus ræv ugle fisk bog bord stol seng sko hat æble pære mælk brød kage tog fly skib skov sne regn vind måne lampe taske ost gris får ged kop ske nøgle hjul kniv sten træ blad mad '
  + 'blomst stjerne cykel vindue trappe skole lærer banan citron tomat agurk kanin pingvin elefant giraf tiger zebra brille jakke bukser kjole støvle hjelm slange bamse dukke bold egern have dør tag mur væg '
  + 'skoletaske fodboldbane sommerferie juletræ rutsjebane brandbil politibil ambulance regnbue snemand solbriller tandbørste køleskab computer telefon fjernsyn gulerod kartoffel jordbær hindbær blåbær '
  + 'chokolade pandekage spaghetti hoppeborg trampolin svømmehal legeplads skraldebil helikopter dinosaur krokodille flodhest sommerfugl mariehøne pindsvin frikadelle fødselsdag julemanden badeværelse '
  + 'køkkenbord sovepose rygsæk paraply kompas papegøje skildpadde ballerina guitar trommer klaver violin fløjte rumskib astronaut vulkan pyramide fyrtårn vandfald bjerg strand bølge').split(' ');
const CANNON_EN = ('cat dog house car sun boat horse mouse fox owl fish book table chair bed shoe hat apple pear milk bread cake train plane ship forest snow rain wind moon lamp bag cheese pig goat cup spoon key wheel knife stone tree leaf food '
  + 'flower star bicycle window stairs school teacher banana lemon tomato rabbit penguin elephant giraffe tiger zebra glasses jacket dress boots helmet snake teddy doll ball squirrel garden door roof wall '
  + 'schoolbag football summer rainbow snowman sunglasses toothbrush fridge computer telephone television carrot potato strawberry chocolate pancake spaghetti trampoline playground helicopter dinosaur crocodile '
  + 'butterfly ladybird hedgehog birthday bathroom umbrella compass parrot tortoise guitar drums piano violin rocket astronaut volcano pyramid lighthouse waterfall mountain beach').split(' ');
function cannonWords(p, cfg) {
  const ok = n => n.length >= cfg.mn && n.length <= cfg.mx;
  if (bookOpen()) {   // ord fra hendes egen bog, tæt på der hvor hun læser – uden navne (stort begyndelsesbogstav)
    const r = bookSentences(p, 40, 3, 60), seen = new Set(), out = [];
    r.list.forEach(x => x.words.forEach(w => { const c = cleanW(w); if (!/^\p{Ll}+$/u.test(c)) return; const n = E.normW(c); if (ok(n) && !seen.has(n)) { seen.add(n); out.push(c); } }));
    if (out.length >= 15) return {words: shuffle(out), src: 'book', next: r.next};
  }
  const all = lang() === 'en' ? CANNON_EN : CANNON_DA;
  let words = all.filter(w => ok(E.normW(w)));
  if (words.length < 12) words = all.filter(w => w.length >= cfg.mn - 1 && w.length <= cfg.mx + 4);
  return {words: shuffle(words), src: 'builtin', next: null};
}
function wordHit(tok, w) {   // tolerant: ét bogstav forkert i ord på 5–7 bogstaver, to i længere ord
  if (tok === w) return true;
  if (w.length <= 4 || Math.abs(tok.length - w.length) > 2) return false;
  const d = Math.round((1 - E.simW(tok, w)) * Math.max(tok.length, w.length));
  return w.length <= 7 ? d <= 1 : d <= 2;
}
const CANNON_SVG = `<svg viewBox="-4 -30 134 120" width="120" aria-hidden="true"><g class="barrel"><rect x="34" y="22" width="78" height="30" rx="12" fill="#3b3486" stroke="#1d1b4f" stroke-width="4" transform="rotate(-32 40 52)"/>
  <rect x="92" y="2" width="14" height="38" rx="5" fill="#ffd23f" stroke="#1d1b4f" stroke-width="4" transform="rotate(-32 40 52)"/></g>
  <circle cx="40" cy="62" r="22" fill="#ff9f1c" stroke="#1d1b4f" stroke-width="4"/><circle cx="40" cy="62" r="7" fill="#1d1b4f"/>
  <path d="M40 40 v44 M18 62 h44 M25 47 l30 30 M25 77 l30 -30" stroke="#1d1b4f" stroke-width="3"/></svg>`;
function playCannon(b = 1, forceTap = false) {
  leaveScreen(); topBar('game');
  const p = me, cfg = BANE.cannon(b), L = lang(), my = scr;
  const src = cannonWords(p, cfg);
  let tap = forceTap || !micAvailable();
  let pool = src.words.slice(), pi = 0;
  const nextWord = () => { if (pi >= pool.length) { pool = shuffle(pool); pi = 0; } return pool[pi++]; };
  let running = false, paused = false, elapsed = 0, lastT = 0, score = 0, heat = 0, hits = 0, spawned = 0, streak = 0, bestStreak = 0, lastSpawn = -1e9, sess = 0, goTok = 0;
  const rts = []; let toks = [], used = new Set(), live = [];
  body(`<div class="lg-hud"><span class="lg-chip">Bane ${b} ${TIER(b)[1]}</span><span class="lg-chip">💥 <span id="lgPts">0</span></span>
      <span class="lg-heat" title="Varme: læs hurtigt efter hinanden for at gange pointene op"><i id="lgHeat"></i><b id="lgMult">🔥 x1</b></span>
      <div class="lg-timer"><i id="lgTime"></i></div><span class="lg-chip">⏱ <span id="lgSec">${cfg.round}</span></span>
      <button class="lg-x" id="lgPauseC" aria-label="Pause" title="Pause" disabled>⏸</button></div>
    <div class="lg-arena" id="lgArena"><div class="lg-can" id="lgCan">${CANNON_SVG}</div><div class="lg-amsg" id="lgAMsg"></div></div>
    <div class="lg-heard" id="lgHeard" aria-live="polite"></div>
    <div class="lg-note">${srcLabel(src.src)}</div>`);
  const AR = G$('lgArena'), MSG = G$('lgAMsg'), HEARD = G$('lgHeard'), CAN = G$('lgCan');
  const mult = () => heat >= 90 ? 4 : heat >= 60 ? 3 : heat >= 30 ? 2 : 1;
  const hud = () => { G$('lgPts').textContent = score; G$('lgHeat').style.width = heat + '%'; G$('lgMult').textContent = '🔥 x' + mult(); };
  const heardMsg = t => { HEARD.textContent = tap ? '👆 Tryk på ordet, når det er læst højt.' : '🎤 Jeg hører: ' + (t ? t.split(/\s+/).slice(-6).join(' ') : '…'); };
  function intro(note = '') {
    MSG.classList.remove('hide');
    MSG.innerHTML = `<span class="lg-lini bob">${lini('happy', 90)}</span>
      <div class="lg-say nob" style="max-width:440px">${note || (tap ? 'Kanonen skyder ord ud. Læs hvert ord højt – så trykker en voksen på det, og det springer. Jo hurtigere, jo flere point!' : 'Kanonen skyder ord ud. Læs hvert ord højt, før lunten brænder ud – så springer det. Jo hurtigere, jo flere point!')}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="lg-btn mint lg-big" id="lgCGo">${tap ? '▶ Start' : '🎤 Start kanonen'}</button>${!tap && !forceTap ? '<button class="lg-btn ghost sm" id="lgCTap">Uden mikrofon</button>' : ''}</div>`;
    G$('lgCGo').onclick = () => {
      if (!tap) { listeningFlag = true; heardMsg(''); startListen(); }
      MSG.classList.add('hide'); G$('lgPauseC').disabled = false;
      const tk = ++goTok;
      countdown(() => { if (my !== scr || tk !== goTok) return; running = true; lastT = performance.now(); });
    };
    if (G$('lgCTap')) G$('lgCTap').onclick = () => { tap = true; heardMsg(''); intro(); };
  }
  function startListen() {
    const s0 = ++sess; toks = []; used = new Set(); live.forEach(o => { o.start = 0; });
    return E.listen({
      lang: L,
      onLive: () => {},
      onText: t => { if (my !== scr || s0 !== sess) return; toks = t.split(/\s+/).map(E.normW).filter(Boolean); heardMsg(t); match(); },
      onEnd: () => {   // Chrome stopper selv efter et stykke tid – start igen, så længe runden kører
        if (my !== scr || s0 !== sess) return;
        if (running && !paused) { if (startListen() === false) pauseGame('Mikrofonen stoppede.'); }
        else listeningFlag = false;
      },
      onFail: code => {
        if (my !== scr || s0 !== sess) return; listeningFlag = false;
        if (!running && !paused) { goTok++; G$('lgBody').querySelectorAll('.lg-count').forEach(x => x.remove()); G$('lgPauseC').disabled = true; tap = true; heardMsg(''); intro(code === 'not_granted' || code === 'unavailable' ? 'Mikrofonen kan ikke bruges her. Læs ordene højt for en voksen, som trykker på dem.' : 'Mikrofonen startede ikke. Spil med en voksen, der trykker – eller prøv igen.'); }
        else pauseGame('Mikrofonen stoppede.');
      }
    });
  }
  function clearBubbles() { live.forEach(o => { o.dead = true; clearTimeout(o.t); o.el.remove(); }); live = []; }
  function pauseGame(why = '') {
    if (!running) return;
    running = false; paused = true; clearBubbles();
    if (listeningFlag) { sess++; listeningFlag = false; try { E.listenCancel(); } catch (e) {} }
    MSG.classList.remove('hide');
    MSG.innerHTML = `<div class="lg-say nob">${why ? esc(why) + ' ' : ''}Pause.</div><button class="lg-btn mint lg-big" id="lgCRes">${tap ? '▶ Fortsæt' : '🎤 Fortsæt'}</button>`;
    G$('lgCRes').onclick = () => { MSG.classList.add('hide'); paused = false; if (!tap) { listeningFlag = true; startListen(); } running = true; lastT = performance.now(); lastSpawn = -1e9; };
  }
  G$('lgPauseC').onclick = () => { if (running) pauseGame(); };
  function spawn(now) {
    const w = nextWord(), el = document.createElement('div');
    el.className = 'lg-bub' + (tap ? ' tap' : ''); el.style.setProperty('--life', cfg.life + 'ms');
    el.innerHTML = `<span class="tx">${esc(w)}</span><i class="fuse"><b></b></i>`;
    el.style.visibility = 'hidden'; AR.appendChild(el);
    const aw = AR.clientWidth, ah = AR.clientHeight, bw = el.offsetWidth, bh = el.offsetHeight;
    let best = null, bestD = -1;
    for (let k = 0; k < 14; k++) {
      const x = 0.04 * aw + Math.random() * Math.max(10, 0.92 * aw - bw), y = 0.06 * ah + Math.random() * Math.max(10, 0.6 * ah - bh);
      const d = live.length ? Math.min(...live.map(o => Math.hypot(o.x - x, o.y - y))) : 999;
      if (d > bestD) { bestD = d; best = [x, y]; }
    }
    const [x, y] = best, cx = 92, cy = ah - 80;
    el.style.left = x + 'px'; el.style.top = y + 'px';
    el.style.transform = `translate(${cx - x - bw / 2}px,${cy - y - bh / 2}px) scale(.25)`; el.style.visibility = '';
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transform = ''; }));
    const o = {w, n: E.normW(w), el, x, y, born: now, start: toks.length, dead: false};
    o.t = setTimeout(() => expire(o), cfg.life + 450);
    if (tap) el.onclick = () => pop(o);
    live.push(o); spawned++; lastSpawn = now;
    CAN.classList.remove('kick'); void CAN.offsetWidth; CAN.classList.add('kick'); snd('boom', true);
  }
  function sparks(el) {
    const r = el.getBoundingClientRect(), a = AR.getBoundingClientRect();
    for (let k = 0; k < 10; k++) {
      const sp = document.createElement('i'); sp.className = 'lg-spark';
      const ang = Math.random() * Math.PI * 2, dist = 40 + Math.random() * 50;
      sp.style.left = (r.left - a.left + r.width / 2) + 'px'; sp.style.top = (r.top - a.top + r.height / 2) + 'px';
      sp.style.setProperty('--dx', Math.cos(ang) * dist + 'px'); sp.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
      sp.style.background = pick(['#ffd23f', '#ff6b9a', '#2ee6b6', '#ffffff', '#5b8cff']);
      AR.appendChild(sp); setTimeout(() => sp.remove(), 600);
    }
  }
  function pop(o) {
    if (o.dead || !running) return;
    o.dead = true; clearTimeout(o.t);
    const rt = performance.now() - o.born; rts.push(rt); hits++; streak++; bestStreak = Math.max(bestStreak, streak);
    heat = Math.min(100, heat + 22);
    const pts = Math.round((100 + Math.max(0, Math.round(100 * (1 - rt / cfg.life)))) * mult()); score += pts;
    floatAt(o.el, '+' + pts + (mult() > 1 ? ' x' + mult() : '')); sparks(o.el); snd('pop', true); vib(12);
    o.el.classList.add('pop'); setTimeout(() => o.el.remove(), 380);
    live = live.filter(x => x !== o); hud();
    if (!live.length) lastSpawn = Math.min(lastSpawn, performance.now() - cfg.gap + 650);   // næste ord kommer hurtigt, når skærmen er tom
  }
  function expire(o) {
    if (o.dead) return; o.dead = true; streak = 0; heat = Math.max(0, heat - 10); hud();
    o.el.classList.add('miss'); snd('fizz', true); setTimeout(() => o.el.remove(), 650);
    live = live.filter(x => x !== o);
  }
  function match() {
    if (!running) return;
    const c = []; toks.forEach((t, i) => { c.push([i, t, 0]); if (i + 1 < toks.length) c.push([i, t + toks[i + 1], 1]); });   // også to ord sat sammen: "skole taske" → skoletaske
    live.slice().forEach(o => {
      if (o.dead) return;
      for (const [i, t, two] of c) {
        if (i < o.start - 1 || used.has(i) || (two && used.has(i + 1))) continue;   // kun ord sagt efter at ordet blev skudt ud
        if (wordHit(t, o.n)) { used.add(i); if (two) used.add(i + 1); pop(o); break; }
      }
    });
  }
  const iv = setInterval(() => {
    if (my !== scr) return;
    const now = performance.now();
    if (running) {
      elapsed += (now - lastT) / 1000; lastT = now;
      heat = Math.max(0, heat - 0.5); hud();
      const left = Math.max(0, cfg.round - elapsed);
      G$('lgTime').style.transform = `scaleX(${left / cfg.round})`; G$('lgSec').textContent = Math.ceil(left);
      if (left <= 0) { finish(); return; }
      const gap = cfg.gap * (1 - heat / 500);
      if (left > 1.5 && live.length < cfg.maxOn && now - lastSpawn >= gap) spawn(now);
    }
  }, 100); timers.push(iv);
  function finish() {
    running = false; clearBubbles();
    if (listeningFlag) { sess++; listeningFlag = false; try { E.listenCancel(); } catch (e) {} }
    const avg = rts.length ? rts.reduce((a, x) => a + x, 0) / rts.length / 1000 : 0, ratio = spawned ? hits / spawned : 0;
    const stars = hits >= 4 ? (ratio >= .75 && hits >= 10 ? 3 : ratio >= .5 ? 2 : 1) : 0;
    const recd = score > (p.best.cannon || 0); if (recd) p.best.cannon = score;
    p.best.cannonHits = Math.max(p.best.cannonHits || 0, hits);
    const rtRec = hits >= 5 && (!p.best.cannonRt || avg < p.best.cannonRt); if (rtRec) p.best.cannonRt = +avg.toFixed(2);
    p.stats.words += hits;
    if (src.next && bookOpen()) p.pos[E.rec.key] = src.next;
    results({mode: 'cannon', bane: b, score, stars, xp: Math.min(250, Math.round(score / 80) + 10 + b * 2), again: () => playCannon(b, tap && !micAvailable()), selfRated: tap,
      extra: (recd && score ? '<div class="lg-banner">🏆 Ny rekord!</div>' : '') + (rtRec ? `<div class="lg-banner">⚡ Hurtigste tid pr. ord: ${avg.toFixed(1).replace('.', ',')} s</div>` : ''),
      rows: [['ord læst', `${hits} af ${spawned}`], ['tid pr. ord i snit', avg ? avg.toFixed(1).replace('.', ',') + ' s' : '–'], ['længste stribe', bestStreak]]});
  }
  screenCleanup = () => { running = false; clearBubbles(); if (listeningFlag) { sess++; listeningFlag = false; try { E.listenCancel(); } catch (e) {} } };
  heardMsg(''); intro();
}

/* ================= badges ================= */
/* ================= 5) Ordstablen =================
   Tetris med læsning: almindelige klodser falder ned og sættes på plads (flyt, drej, drop). Når en hel linje er fyldt,
   forsvinder den ikke af sig selv – den bliver til en sætning fra bogen. Læs den højt, så springer linjen, og alt ovenover
   falder ned. Ulæste linjer bliver liggende og fylder brønden op, så det gælder om at læse dem, før stablen når loftet. */
const STACK = b => { const t = Math.min(3, Math.floor((b - 1) / 3)), j = (b - 1) % 3; return {tier: t, goal: 5 + b, maxW: [4, 5, 6, 7][t], fall: Math.max(0.2, [0.95, 0.72, 0.52, 0.38][t] - j * 0.05)}; };
const TETRO = {
  I: {s: 4, c: [[0, 1], [1, 1], [2, 1], [3, 1]], col: '#35d6f0'}, O: {s: 2, c: [[0, 0], [1, 0], [0, 1], [1, 1]], col: '#ffd23f'},
  T: {s: 3, c: [[1, 0], [0, 1], [1, 1], [2, 1]], col: '#b05cf0'}, S: {s: 3, c: [[1, 0], [2, 0], [0, 1], [1, 1]], col: '#4fd66b'},
  Z: {s: 3, c: [[0, 0], [1, 0], [1, 1], [2, 1]], col: '#ff5a5a'}, J: {s: 3, c: [[0, 0], [0, 1], [1, 1], [2, 1]], col: '#4a7bff'},
  L: {s: 3, c: [[2, 0], [0, 1], [1, 1], [2, 1]], col: '#ff9b2f'},
};
function playStack(b = 1, forceTap = false) {
  leaveScreen(); topBar('game');
  const p = me, L = lang(), my = scr, cfg = STACK(b);
  let tap = forceTap || !micAvailable();
  const COLS = 10, ROWS = 18, CHMAX = 26, BONUS_MAX = 36, LONGW = 7, UNLOCK_S = 7;   // bonus-linjer må være lidt længere; lange ord på klodser giver dobbelt; låsen slipper efter 7 s
  /* ---- sætningerne: en hel sætning pr. linje, hvis den kan være der – ellers i gode stykker ---- */
  const pas = getPassage(p, cfg.goal * 7 + 25, cfg.goal * 12 + 60);
  const chunks = [];
  pas.sents.forEach(x => {
    const ws = x.words.filter(w => /[\p{L}\p{N}]/u.test(w)); if (!ws.length) return;
    if (ws.join(' ').length <= CHMAX) { chunks.push(ws); return; }
    let acc = [];
    phrasesOf(ws, cfg.maxW, L).forEach(ph => {
      if (acc.length && (acc.concat(ph).join(' ')).length > CHMAX) { chunks.push(acc); acc = []; }
      if (ph.join(' ').length > CHMAX) { ph.forEach(w => { if (acc.length && (acc.concat([w]).join(' ')).length > CHMAX) { chunks.push(acc); acc = []; } acc.push(w); }); }
      else acc = acc.concat(ph);
    });
    if (acc.length) chunks.push(acc);
  });
  if (!chunks.length) { showHome(); gToast('Der var ingen tekst at læse her.'); return; }
  let ci = 0;
  const NAMES = nameSetOf(pas.sents.map(x => x.words)), isName = w => NAMES.has(E.normW(cleanW(w)));
  const nextChunk = () => chunks[ci % chunks.length];
  // ordene på klodserne: et nyt ord hver gang, fortløbende i teksten fra den næste sætning og videre frem
  let flat = null, pw = 0;
  const flatOf = () => flat || (flat = chunks.flatMap((ws, c) => ws.map(w => ({w: cleanW(w), c}))).filter(x => x.w.length >= 2 && !isName(x.w)));
  function pieceWord() {
    const F = flatOf(), nF = F.length; if (!nF) return null;
    const absC = i => Math.floor(i / nF) * chunks.length + F[i % nF].c;   // hvilken sætning (talt fortløbende) ordet hører til
    if (absC(pw) < ci) { while (absC(pw) < ci) pw++; }   // linjerne har indhentet ordene: hop frem til næste sætning
    return F[pw++ % nF].w;
  }
  /* ---- tilstand ---- */
  const grid = Array.from({length: ROWS}, () => Array(COLS).fill(null));
  let lines = [], piece = null, nextK = null, bag = [], running = false, paused = false, over = false, finished = false, lastT = 0, playT = 0, fallAcc = 0, lockT = 0, soft = false;
  let score = 0, read = 0, wordsRead = 0, wordsPiece = 0, longPiece = 0, nLines = 0, bonusRead = 0, bonusPerfect = 0, combo = 0, comboT = 0, bestCombo = 0, peak = 0, placed = 0, multi = 0;
  let sess = 0, goTok = 0, toks = [], usedTo = 0, shake = 0, flash = 0, flashCol = '255,215,70';
  const parts = [], rings = [], floats = [];
  const bf = E.bookFont ? E.bookFont() : null, FF = (bf && bf.family) || '"Atkinson Hyperlegible", system-ui, sans-serif';
  body(`<div class="lg-hud"><span class="lg-chip">Bane ${b} ${TIER(b)[1]}</span>
      <span class="lg-chip">📖 <span id="kDone">0</span>/${cfg.goal}</span><span class="lg-chip">⭐ <span id="kPts">0</span></span>
      <span class="lg-chip lg-multc" id="kMultC">x<span id="kMult">1</span></span><span class="lg-sp"></span>
      <button class="lg-x" id="kPause" aria-label="Pause" title="Pause (P)" disabled>⏸</button></div>
    <div class="lg-next" id="kNext"></div>
    <div class="lg-run stack" id="kA"><canvas id="kCv"></canvas>
      ${E.TOUCH_UI ? '<div class="lg-sctl l"><button data-c="left" aria-label="Venstre">◀</button><button data-c="right" aria-label="Højre">▶</button></div><div class="lg-sctl r"><button data-c="rot" aria-label="Drej">⟳</button><button data-c="drop" aria-label="Drop">⬇</button></div>' : ''}
      <div class="lg-amsg" id="kMsg"></div><div class="lg-rbig" id="kBig"></div></div>
    <div class="lg-heard" id="kHeard"></div>
    <div class="lg-note">${E.TOUCH_UI ? 'Stryg til siden for at flytte, tryk for at dreje, stryg ned for at droppe – eller brug knapperne.' : 'Piletaster: ← → flyt · ↑ drej · ↓ hurtigere · mellemrum drop · P pause.'} ${srcLabel(pas.src)}</div>`);
  const A = G$('kA'), cv = G$('kCv'), cx2 = cv.getContext('2d'), MSG = G$('kMsg'), HEARD = G$('kHeard'), BIG = G$('kBig');
  const heardMsg = t => { HEARD.textContent = tap ? '👆 Tryk på en læse-linje, når den er læst højt.' : '🎤 Jeg hører: ' + (t ? t.split(/\s+/).slice(-6).join(' ') : '…'); };
  const bigMsg = (t, cls = '', ms = 1100) => { BIG.textContent = t; BIG.className = 'lg-rbig show ' + cls; clearTimeout(bigMsg.t); bigMsg.t = setTimeout(() => { BIG.className = 'lg-rbig'; }, ms); };
  const mult = () => Math.min(5, 1 + Math.floor(combo / 2));
  function hud() {
    if (!G$('kPts')) return;
    G$('kPts').textContent = score; G$('kDone').textContent = read; G$('kMult').textContent = mult(); G$('kMultC').classList.toggle('hot', mult() >= 3);
    G$('kNext').innerHTML = `Næste sætning: <b>${esc(nextChunk().join(' '))}</b>`;
  }
  /* ---- klodserne ---- */
  const takeK = () => { if (!bag.length) bag = shuffle(Object.keys(TETRO)); return bag.pop(); };
  const cellsOf = pc => pc.cells.map(([x, y]) => [pc.x + x, pc.y + y]);
  const fits = (cells) => cells.every(([x, y]) => x >= 0 && x < COLS && y < ROWS && (y < 0 || !grid[y][x]));
  function spawn() {
    const k = nextK || takeK(); nextK = takeK();
    const t = TETRO[k], wd = pieceWord(); piece = {k, cells: t.c.map(q => q.slice()), s: t.s, col: t.col, x: Math.floor((COLS - t.s) / 2), y: k === 'I' ? -1 : 0, word: wd, wn: wd ? numN(E.normW(wd), L) : null, long: !!wd && wd.length >= LONGW, read: false, t0: toks.length, born: playT};
    lockT = 0; fallAcc = 0;
    if (!fits(cellsOf(piece))) { piece.y -= 1; if (!fits(cellsOf(piece))) gameOver(); }
  }
  function tryMove(dx, dy) { const nc = piece.cells.map(([x, y]) => [piece.x + x + dx, piece.y + y + dy]); if (fits(nc)) { piece.x += dx; piece.y += dy; return true; } return false; }
  function rotate() {
    if (piece.k === 'O') return;
    const s = piece.s, rc = piece.cells.map(([x, y]) => [s - 1 - y, x]);
    for (const [kx, ky] of [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1]]) {   // væg-spark: prøv lidt til siden, hvis der ikke er plads
      if (fits(rc.map(([x, y]) => [piece.x + x + kx, piece.y + y + ky]))) { piece.cells = rc; piece.x += kx; piece.y += ky; lockT = 0; snd('click', true); return; }
    }
  }
  function ghostY() { let d = 0; while (fits(piece.cells.map(([x, y]) => [piece.x + x, piece.y + y + d + 1]))) d++; return piece.y + d; }
  function lock() {
    const cs = cellsOf(piece);
    if (cs.some(([, y]) => y < 0)) { gameOver(); return; }
    cs.forEach(([x, y]) => { grid[y][x] = {col: piece.col}; });
    placed++; score += 10; piece = null; shake = Math.max(shake, 0.12); snd('pop', true);
    // fulde linjer bliver til sætninger
    let nNew = 0;
    for (let r = 0; r < ROWS; r++) if (grid[r].every(Boolean) && !lines.some(l => l.row === r)) {
      let ws = chunks[ci % chunks.length]; ci++; nLines++;
      const bonus = nLines % 3 === 0;
      if (bonus) { const nx = chunks[ci % chunks.length]; if (ws.concat(nx).join(' ').length <= BONUS_MAX) { ws = ws.concat(nx); ci++; } }
      lines.push({row: r, ws, text: ws.join(' '), n: ws.map(x => numN(E.normW(x), L)), nm: ws.map(isName), bonus, prog: 0, t: performance.now(), t0: toks.length}); nNew++;
    }
    if (nNew) {
      multi = Math.max(multi, nNew); flash = 0.35; flashCol = '255,215,70';
      bigMsg(nNew >= 4 ? 'TETRIS! 4 linjer – læs dem! 🎉' : nNew >= 2 ? `${nNew} linjer – læs dem højt!` : 'Fuld linje – læs den højt!', 'turbo', 1300); snd('level', true);
      score += [0, 40, 100, 300, 800][Math.min(4, nNew)];
    }
    peak = Math.max(peak, stackH());
    if (nNew) hud();
    if (lines.length >= 4) bigMsg('Læs linjerne, før de fylder brønden! 📖', 'oops', 1300);
    hud(); spawn();
  }
  const stackH = () => { for (let r = 0; r < ROWS; r++) if (grid[r].some(Boolean)) return ROWS - r; return 0; };
  const pieceLocked = () => !!piece && !!piece.word && !piece.read && !tap && playT - piece.born < UNLOCK_S;
  let lockMsgT = 0;
  function steer(cmd) {
    if (!running || paused || !piece) return;
    if ((cmd === 'rot' || cmd === 'drop') && pieceLocked()) {   // drej og drop kræver, at ordet på klodsen er læst
      piece.nudge = performance.now(); snd('click', true);
      if (performance.now() - lockMsgT > 1500) { lockMsgT = performance.now(); heardMsg(`🔒 Læs ordet på klodsen for at ${cmd === 'rot' ? 'dreje' : 'droppe'} den: ${piece.word}`); }
      return;
    }
    if (cmd === 'left' || cmd === 'right') { if (tryMove(cmd === 'left' ? -1 : 1, 0)) { lockT = 0; snd('click', true); } }
    else if (cmd === 'rot') rotate();
    else if (cmd === 'drop') { const gy = ghostY(); score += (gy - piece.y) * 2; piece.y = gy; lock(); }
  }
  const onKey = e => {
    if (!isOpen() || my !== scr) return;
    const k = e.key, m = {ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'rot', w: 'rot', W: 'rot', x: 'rot', X: 'rot', ' ': 'drop'}[k];
    if (k === 'ArrowDown' || k === 's' || k === 'S') { e.preventDefault(); soft = true; return; }
    if (m) { e.preventDefault(); if (e.repeat && (m === 'drop' || m === 'rot')) return; const ae = document.activeElement; if (ae && ae !== document.body && ae.blur) ae.blur(); steer(m); return; }
    if (k === 'p' || k === 'P') { e.preventDefault(); if (running && !paused) pauseGame(); }
  };
  const onKeyUp = e => { if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') soft = false; };
  document.addEventListener('keydown', onKey); document.addEventListener('keyup', onKeyUp);
  let sw = null;
  cv.addEventListener('pointerdown', e => { sw = {x: e.clientX, y: e.clientY}; });
  cv.addEventListener('pointerup', e => {
    if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) { if (tap && tapAt(e)) return; steer('rot'); return; }
    if (Math.abs(dx) > Math.abs(dy)) { const n = Math.max(1, Math.round(Math.abs(dx) / Math.max(20, CS))); for (let k = 0; k < n; k++) steer(dx < 0 ? 'left' : 'right'); }
    else if (dy > 0) steer('drop');
  });
  cv.style.touchAction = 'none';
  A.querySelectorAll('.lg-sctl button').forEach(x => x.addEventListener('pointerdown', e => { e.preventDefault(); steer(x.dataset.c); }));
  /* ---- mikrofon: hvilken linje læser hun? ---- */
  const hitW = (t, w) => !!t && !!w && (t === w || numN(t, L) === w || wordHit(t, w));
  function seqm(nw, from, nm = []) {
    let m = 0, end = from, sk = 0;
    for (let q = from; q < toks.length && m < nw.length; q++) {
      const t = toks[q], t2 = q + 1 < toks.length ? t + toks[q + 1] : null;
      if (nm[m] && !hitW(t, nw[m])) {   // et navn (fx Peeta): det, hun siger på dets plads, tæller – medmindre det tydeligt er ordet efter
        if (t.length < 2) continue;
        if (m + 1 < nw.length && !nm[m + 1] && hitW(t, nw[m + 1])) m += 2; else m++;
        end = q + 1; continue;
      }
      if (hitW(t, nw[m])) { m++; end = q + 1; }
      else if (t2 && hitW(t2, nw[m])) { m++; q++; end = q + 1; }
      else if (m + 1 < nw.length && (nw[m].length <= 3 || m > 0) && hitW(t, nw[m + 1])) { m += 2; end = q + 1; sk++; }
      else if (m === 0 && nw.length > 2 && hitW(t, nw[1]) && nw[1].length >= 3) { m = 2; end = q + 1; sk++; }
    }
    return {m, end, sk};
  }
  function match() {
    if (!running || paused) return;
    if (piece && piece.wn && !piece.read) {   // ordet på klodsen, der falder: læst? så falder den langsomt
      for (let q = Math.max(piece.t0, usedTo); q < toks.length; q++) if (hitW(toks[q], piece.wn) || (q + 1 < toks.length && hitW(toks[q] + toks[q + 1], piece.wn))) {
        piece.read = true; wordsPiece++; if (piece.long) longPiece++; const pts = (piece.long ? 30 : 15) * mult(); score += pts;
        const cs = cellsOf(piece), mx = cs.reduce((a, [x]) => a + x, 0) / cs.length, my2 = cs.reduce((a, [, y]) => a + y, 0) / cs.length;
        floats.push({text: `${piece.word} ✓ +${pts}${piece.long ? ' x2' : ''}`, t: performance.now(), col: '#bff7e4', x: BX + (mx + 0.5) * CS, y: BY + (my2 + 0.5) * CS});
        snd(piece.long ? 'level' : 'coin', true); if (piece.long) vib(10); hud(); break;
      }
    }
    if (!lines.length) return;
    let best = null, part = null;
    lines.forEach(l => { const r = seqm(l.n, Math.max(usedTo, l.t0 || 0), l.nm); l.prog = 0; if (r.m >= l.n.length) { if (!best || r.end < best.end || (r.end === best.end && l.row > best.l.row)) best = {l, end: r.end, sk: r.sk}; } else if (r.m && (!part || r.m / l.n.length > part.f)) part = {l, m: r.m, f: r.m / l.n.length}; });
    if (best) { usedTo = best.end; clearLine(best.l, best.sk === 0); }
    else if (part && part.f >= 0.25) part.l.prog = part.m;   // ordene, hun er i gang med, lyser op
  }
  function startListen() {
    const s0 = ++sess; toks = []; usedTo = 0; listeningFlag = true; lines.forEach(l => { l.t0 = 0; }); if (piece) piece.t0 = 0;
    const r = E.listen({
      lang: L,
      onLive: () => {},
      onText: t => { if (my !== scr || s0 !== sess) return; toks = t.split(/\s+/).map(E.normW).filter(Boolean); if (usedTo > toks.length) usedTo = toks.length; lines.forEach(l => { if (l.t0 > toks.length) l.t0 = toks.length; }); if (piece && piece.t0 > toks.length) piece.t0 = toks.length; heardMsg(t); match(); },
      onEnd: () => {
        if (my !== scr || s0 !== sess) return;
        if (running && !paused && !over) { if (startListen() === false) pauseGame('Mikrofonen stoppede.'); }
        else listeningFlag = false;
      },
      onFail: code => {
        if (my !== scr || s0 !== sess) return; listeningFlag = false;
        if (!running) { goTok++; G$('lgBody').querySelectorAll('.lg-count').forEach(x => x.remove()); G$('kPause').disabled = true; tap = true; heardMsg(''); intro(code === 'not_granted' || code === 'unavailable' ? 'Mikrofonen kan ikke bruges her – en voksen kan trykke linjerne væk i stedet.' : 'Mikrofonen startede ikke. Prøv igen – eller lad en voksen trykke.'); }
        else pauseGame('Mikrofonen stoppede.');
      }
    });
    if (r === false) listeningFlag = false;
    return r;
  }
  function micOff() { sess++; if (listeningFlag) { listeningFlag = false; try { E.listenCancel(); } catch (e) {} } }
  /* ---- en læst linje springer ---- */
  let BX = 0, BY = 0, CS = 30, PX = 0;
  function burstRow(row, now) {   // klodserne i en række flyver
    const y0 = BY + row * CS + CS / 2;
    grid[row].forEach((c, x) => { if (c) parts.push({x: BX + (x + 0.5) * CS, y: y0, vx: (Math.random() - .5) * 400, vy: -150 - Math.random() * 300, sq: CS * 0.42, rot: (Math.random() - .5) * 10, t: now, col: c.col}); });
  }
  function dropRow(r0) { grid.splice(r0, 1); grid.unshift(Array(COLS).fill(null)); lines.forEach(q => { if (q.row < r0) q.row++; }); }
  function clearLine(l, perfect = tap) {
    if (over || !lines.includes(l)) return;
    const bonusHit = l.bonus && perfect;
    const now = performance.now(), y0 = BY + l.row * CS + CS / 2;
    if (now - comboT < 5000) combo++; else combo = 1; comboT = now; bestCombo = Math.max(bestCombo, combo);
    const pts = (l.ws.length * 25 + l.text.length * 2) * mult() * (bonusHit ? 2 : 1); score += pts; read++; wordsRead += l.ws.length; if (l.bonus) bonusRead++;
    // bogstaverne og klodserne flyver
    const chars = [...l.text].filter(ch => ch.trim());
    chars.forEach((ch, k) => parts.push({ch, x: BX + (k + 0.5) / chars.length * COLS * CS, y: y0, vx: (Math.random() - .5) * 520, vy: -300 - Math.random() * 420, rot: (Math.random() - .5) * 12, t: now, col: '#ffd23f'}));
    grid[l.row].forEach((c, x) => parts.push({x: BX + (x + 0.5) * CS, y: y0, vx: (Math.random() - .5) * 400, vy: -150 - Math.random() * 300, sq: CS * 0.42, rot: (Math.random() - .5) * 10, t: now, col: c ? c.col : '#fff'}));
    rings.push({x: BX + COLS * CS / 2, y: y0, t: now, w: COLS * CS});
    floats.push({text: `+${pts}`, t: now, col: bonusHit ? '#ffd23f' : '#ffffff', x: BX + COLS * CS / 2, y: y0});
    if (bonusHit) bigMsg('⭐ Bonus-linje uden fejl – en række ekstra væk!', 'turbo', 1400); else if (l.bonus) bigMsg('Bonus-linje læst ⭐', 'turbo', 1100);
    else if (combo >= 3) bigMsg(`Combo x${combo}! 🔥`, 'turbo', 900);
    snd('combo', true); vib(15); shake = Math.max(shake, 0.4);
    // fjern linjen: alt ovenover falder én ned
    const r0 = l.row;
    lines = lines.filter(q => q !== l); dropRow(r0); lines.forEach(q => { q.prog = 0; });
    if (bonusHit) {   // bonus: den nederste række klodser uden sætning forsvinder også
      bonusPerfect++;
      let rx = -1; for (let r = ROWS - 1; r >= 0; r--) if (grid[r].some(Boolean) && !lines.some(q => q.row === r)) { rx = r; break; }
      if (rx >= 0) { burstRow(rx, now); rings.push({x: BX + COLS * CS / 2, y: BY + rx * CS + CS / 2, t: now, w: COLS * CS}); dropRow(rx); }
      confetti(30);
    }
    if (piece && !fits(cellsOf(piece))) { while (!fits(cellsOf(piece)) && piece.y > -3) piece.y--; }
    hud();
    if (read >= cfg.goal) { running = false; later(() => finish(true), 1000); bigMsg('Bane klaret! 🎉', 'turbo', 1500); confetti(90); }
  }
  function tapAt(e) {   // uden mikrofon: en voksen trykker på linjen, når den er læst
    const r = cv.getBoundingClientRect(), y = e.clientY - r.top, x = e.clientX - r.left;
    if (x < BX || x > BX + COLS * CS) return false;
    const row = Math.floor((y - BY) / CS), l = lines.find(q => q.row === row);
    if (l && running && !paused) { clearLine(l); return true; }
    return false;
  }
  function gameOver() { if (over) return; over = true; running = false; piece = null; micOff(); bigMsg('Klodserne nåede loftet!', 'oops', 1800); snd('bad', true); flash = 0.8; flashCol = '255,60,60'; later(() => finish(false), 1500); }
  /* ---- start og pause ---- */
  function intro(note = '') {
    MSG.classList.remove('hide');
    MSG.innerHTML = `<span class="lg-lini bob">${lini('happy', 80)}</span>
      <div class="lg-say nob lg-rules" style="max-width:560px">${note ? esc(note) + '<br><br>' : ''}<b>Sæt klodserne på plads, så de fylder hele linjer.</b><br>
        ${E.TOUCH_UI ? '◀ ▶ flyt · ⟳ drej · ⬇ drop' : '← → flyt · <b>↑</b> drej · <b>↓</b> hurtigere · <b>mellemrum</b> drop'}<br>
        🔤 Hver klods har et nyt ord fra teksten – ordene fortsætter, så du læser videre i bogen. Læs det højt – så kan du ${tap ? 'få point, og den falder langsomt' : '<b>dreje og droppe</b> den (🔒 indtil da), og den falder langsomt'}. Gyldne lange ord giver dobbelt.<br>
        ⭐ Hver tredje linje er en lyserød bonus-linje. Læser du den uden fejl, forsvinder en række klodser mere.<br>
        📖 Når en linje er fuld, bliver den til en sætning fra bogen. ${tap ? 'Læs den højt – så trykker en voksen på den, og den springer.' : 'Læs den højt – så springer den, og alt ovenover falder ned.'}<br>
        ⚠️ Ulæste linjer bliver liggende og fylder brønden op. Flere linjer på én gang giver ekstra point.<br>
        🏁 Læs <b>${cfg.goal} linjer</b>, før klodserne når loftet!</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="lg-btn mint lg-big" id="kGo">${tap ? '▶ Start' : '🎤 Start'}</button>${!tap && !forceTap ? '<button class="lg-btn ghost" id="kTap">Uden mikrofon (en voksen trykker)</button>' : ''}</div>`;
    G$('kGo').onclick = () => {
      if (!tap && startListen() === false) return;
      heardMsg(''); MSG.classList.add('hide'); G$('kPause').disabled = false;
      const tk = ++goTok;
      countdown(() => { if (my !== scr || tk !== goTok) return; running = true; lastT = performance.now(); spawn(); });
    };
    if (G$('kTap')) G$('kTap').onclick = () => { tap = true; heardMsg(''); intro(); };
  }
  function pauseGame(why = '') {
    if (!running || paused) return;
    paused = true; micOff();
    MSG.classList.remove('hide');
    MSG.innerHTML = `<div class="lg-say nob">${why ? esc(why) + ' ' : ''}Pause.</div><button class="lg-btn mint lg-big" id="kRes">${tap ? '▶' : '🎤'} Fortsæt</button>`;
    G$('kRes').onclick = () => { MSG.classList.add('hide'); if (!tap) startListen(); paused = false; lastT = performance.now(); };
  }
  G$('kPause').onclick = () => pauseGame();
  const onVis = () => { if (document.hidden) pauseGame(); };
  document.addEventListener('visibilitychange', onVis);
  /* ---- tegning ---- */
  function rr(x, y, w, h, r) { cx2.beginPath(); cx2.moveTo(x + r, y); cx2.arcTo(x + w, y, x + w, y + h, r); cx2.arcTo(x + w, y + h, x, y + h, r); cx2.arcTo(x, y + h, x, y, r); cx2.arcTo(x, y, x + w, y, r); cx2.closePath(); }
  function cell(x, y, col, alpha = 1) {
    const px = BX + x * CS, py = BY + y * CS, g = Math.max(1, CS * 0.06);
    cx2.globalAlpha = alpha; cx2.fillStyle = col; rr(px + g, py + g, CS - g * 2, CS - g * 2, CS * 0.18); cx2.fill();
    cx2.fillStyle = 'rgba(255,255,255,.35)'; rr(px + g * 2, py + g * 2, CS - g * 4, (CS - g * 4) * 0.32, CS * 0.12); cx2.fill();
    cx2.fillStyle = 'rgba(0,0,0,.18)'; rr(px + g * 2, py + CS * 0.7, CS - g * 4, CS * 0.22, CS * 0.1); cx2.fill(); cx2.globalAlpha = 1;
  }
  function drawLine(l, now) {   // en fuld linje med sætningen, der skal læses
    const x = BX + 1, y = BY + l.row * CS + 1, w = COLS * CS - 2, h = CS - 2, age = Math.min(1, (now - l.t) / 350);
    cx2.shadowColor = '#ffe680'; cx2.shadowBlur = 10 + Math.sin(now / 180) * 5;
    const g = cx2.createLinearGradient(x, 0, x + w, 0);
    if (l.bonus) { cx2.shadowColor = '#ff9ff3'; g.addColorStop(0, '#ffe0fb'); g.addColorStop(0.5, '#ffc2f0'); g.addColorStop(1, '#ffe0fb'); }
    else { g.addColorStop(0, '#fff6c8'); g.addColorStop(0.5, '#ffe27a'); g.addColorStop(1, '#fff6c8'); }
    cx2.fillStyle = g; rr(x, y + h * (1 - age) / 2, w, h * age, h * 0.25); cx2.fill(); cx2.shadowBlur = 0;
    cx2.strokeStyle = l.bonus ? '#b8329a' : '#c48a00'; cx2.lineWidth = 2; cx2.stroke();
    if (age < 1) return;
    if (l.bonus) { cx2.font = `${CS * 0.55}px system-ui`; cx2.textAlign = 'center'; cx2.textBaseline = 'middle'; cx2.fillText('⭐', x + CS * 0.4, y + h / 2 + 1); }
    let fs = CS * 0.62; cx2.font = `700 ${fs}px ${FF}`; let tw = cx2.measureText(l.text).width;
    const avail = w - 12 - (l.bonus ? CS * 0.9 : 0);
    if (tw > avail) { fs *= avail / tw; cx2.font = `700 ${fs}px ${FF}`; tw = avail; }
    let tx = x + w / 2 - tw / 2 + (l.bonus ? CS * 0.4 : 0); cx2.textAlign = 'left'; cx2.textBaseline = 'middle';
    l.ws.forEach((wd, k) => { const lit = k < l.prog; cx2.fillStyle = lit ? '#e8453c' : '#1d1b4f'; cx2.fillText(wd, tx, y + h / 2 + 1); tx += cx2.measureText(wd + ' ').width; });
  }
  function drawMini(k, x, y, sz) { const t = TETRO[k]; t.c.forEach(([cx, cy]) => { cx2.fillStyle = t.col; rr(x + cx * sz + 1, y + cy * sz + 1, sz - 2, sz - 2, sz * 0.2); cx2.fill(); }); }
  function draw(now) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    cx2.setTransform(dpr, 0, 0, dpr, 0, 0);
    const reserve = E.TOUCH_UI ? 78 : 0, side = w > 560;   // plads til knapperne og til "næste" ved siden af
    CS = Math.min((h - 16 - reserve) / ROWS, (w * (side ? 0.62 : 0.92)) / COLS); BX = side ? (w - CS * COLS) / 2 - CS * 2 : (w - CS * COLS) / 2; BY = (h - reserve - CS * ROWS) / 2 + 2; PX = BX + COLS * CS + CS * 0.8;
    cx2.save(); if (shake) cx2.translate((Math.random() - .5) * 12 * shake, (Math.random() - .5) * 8 * shake);
    const g = cx2.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d1b4f'); g.addColorStop(1, '#2d2a7a'); cx2.fillStyle = g; cx2.fillRect(-20, -20, w + 40, h + 40);
    cx2.fillStyle = 'rgba(0,0,0,.25)'; rr(BX - 6, BY - 6, CS * COLS + 12, CS * ROWS + 12, 12); cx2.fill();
    cx2.strokeStyle = 'rgba(255,255,255,.05)'; cx2.lineWidth = 1;
    for (let c = 1; c < COLS; c++) { cx2.beginPath(); cx2.moveTo(BX + c * CS, BY); cx2.lineTo(BX + c * CS, BY + CS * ROWS); cx2.stroke(); }
    for (let r = 1; r < ROWS; r++) { cx2.beginPath(); cx2.moveTo(BX, BY + r * CS); cx2.lineTo(BX + CS * COLS, BY + r * CS); cx2.stroke(); }
    const sh = stackH(), dz = clamp((sh - (ROWS - 6)) / 5, 0, 1);   // loftet bliver rødt, når stablen nærmer sig
    cx2.fillStyle = `rgba(255,70,70,${0.08 + dz * (0.25 + 0.12 * Math.sin(now / 150))})`; cx2.fillRect(BX - 6, BY - 6, CS * COLS + 12, CS * 3);
    for (let r = 0; r < ROWS; r++) { if (lines.some(l => l.row === r)) continue; for (let c = 0; c < COLS; c++) if (grid[r][c]) cell(c, r, grid[r][c].col); }
    lines.forEach(l => drawLine(l, now));
    if (piece) {
      const gy = ghostY(); piece.cells.forEach(([x, y]) => { if (gy + y >= 0) { cx2.strokeStyle = 'rgba(255,255,255,.35)'; cx2.lineWidth = 2; rr(BX + (piece.x + x) * CS + 3, BY + (gy + y) * CS + 3, CS - 6, CS - 6, CS * 0.18); cx2.stroke(); } });
      piece.cells.forEach(([x, y]) => { if (piece.y + y >= 0) cell(piece.x + x, piece.y + y, piece.col); });
      if (piece.word) {   // ordet på klodsen
        const cs = cellsOf(piece), mx = cs.reduce((a, [x]) => a + x, 0) / cs.length, my2 = cs.reduce((a, [, y]) => a + y, 0) / cs.length;
        const tx = BX + (mx + 0.5) * CS, ty = BY + (my2 + 0.5) * CS;
        const lk = pieceLocked(), nd = piece.nudge ? Math.max(0, 1 - (now - piece.nudge) / 400) : 0, ox = nd ? Math.sin(now / 25) * CS * 0.18 * nd : 0;
        const label = (lk ? '🔒 ' : '') + piece.word + (piece.read ? ' ✓' : '') + (piece.long && !piece.read ? ' x2' : '');
        cx2.font = `800 ${CS * 0.66}px ${FF}`; cx2.textAlign = 'center'; cx2.textBaseline = 'middle';
        const tw = cx2.measureText(label).width + CS * 0.5;
        if (piece.long && !piece.read) { cx2.shadowColor = '#ffd23f'; cx2.shadowBlur = 12 + Math.sin(now / 150) * 5; }
        cx2.fillStyle = piece.read ? 'rgba(46,230,182,.96)' : piece.long ? 'rgba(255,214,79,.98)' : 'rgba(255,255,255,.96)'; rr(tx + ox - tw / 2, ty - CS * 0.44, tw, CS * 0.88, CS * 0.3); cx2.fill(); cx2.shadowBlur = 0;
        if (nd) { cx2.strokeStyle = `rgba(232,69,60,${nd})`; cx2.lineWidth = 3; cx2.stroke(); }
        cx2.fillStyle = '#1d1b4f'; cx2.fillText(label, tx + ox, ty + 1);
      }
    }
    // næste klods
    if (nextK) {
      const sz = CS * (side ? 0.8 : 0.45), nx = side ? PX : BX + COLS * CS - sz * 4.4, ny = side ? BY + CS * 0.6 : BY + 4;
      cx2.fillStyle = 'rgba(255,255,255,.08)'; rr(nx - 8, ny - (side ? 28 : 6), sz * 4.6 + 16, sz * 2.4 + (side ? 40 : 12), 10); cx2.fill();
      if (side) { cx2.fillStyle = 'rgba(255,255,255,.75)'; cx2.font = `700 ${Math.max(13, CS * 0.42)}px Fredoka,system-ui`; cx2.textAlign = 'left'; cx2.textBaseline = 'middle'; cx2.fillText('Næste', nx, ny - 12); }
      drawMini(nextK, nx + (TETRO[nextK].s === 4 ? 0 : sz * 0.6), ny + 4, sz);
      if (side && lines.length) { cx2.fillStyle = lines.length >= 3 ? '#ff8f8f' : 'rgba(255,255,255,.75)'; cx2.font = `700 ${Math.max(13, CS * 0.42)}px Fredoka,system-ui`; cx2.fillText(`📖 ${lines.length} linje${lines.length === 1 ? '' : 'r'} at læse`, nx, ny + sz * 2.4 + 34); }
    }
    for (let k = rings.length - 1; k >= 0; k--) { const q = rings[k], a = (now - q.t) / 500; if (a > 1) { rings.splice(k, 1); continue; } cx2.globalAlpha = 1 - a; cx2.strokeStyle = '#ffd23f'; cx2.lineWidth = 6 * (1 - a) + 1; cx2.beginPath(); cx2.ellipse(q.x, q.y, q.w * 0.5 * (0.7 + a * 0.5), CS * (0.5 + a * 2), 0, 0, 7); cx2.stroke(); cx2.globalAlpha = 1; }
    for (let k = parts.length - 1; k >= 0; k--) {
      const q = parts[k], a = (now - q.t) / 1000; if (a > 1.2) { parts.splice(k, 1); continue; }
      const x = q.x + q.vx * a, y = q.y + q.vy * a + 750 * a * a; cx2.globalAlpha = Math.max(0, 1 - a / 1.2);
      cx2.save(); cx2.translate(x, y); cx2.rotate(q.rot * a);
      if (q.ch) { cx2.fillStyle = q.col; rr(-CS * .32, -CS * .32, CS * .64, CS * .64, 5); cx2.fill(); cx2.fillStyle = '#1d1b4f'; cx2.font = `700 ${CS * 0.46}px ${FF}`; cx2.textAlign = 'center'; cx2.textBaseline = 'middle'; cx2.fillText(q.ch, 0, 1); }
      else { cx2.fillStyle = q.col; rr(-q.sq / 2, -q.sq / 2, q.sq, q.sq, 4); cx2.fill(); }
      cx2.restore(); cx2.globalAlpha = 1;
    }
    for (let k = floats.length - 1; k >= 0; k--) { const q = floats[k], a = (now - q.t) / 1300; if (a > 1) { floats.splice(k, 1); continue; } cx2.globalAlpha = 1 - a; cx2.font = `800 ${Math.max(18, CS * 0.7)}px Fredoka,system-ui`; cx2.textAlign = 'center'; cx2.textBaseline = 'middle'; cx2.strokeStyle = 'rgba(29,27,79,.7)'; cx2.lineWidth = 4; cx2.strokeText(q.text, q.x, q.y - a * 50); cx2.fillStyle = q.col; cx2.fillText(q.text, q.x, q.y - a * 50); cx2.globalAlpha = 1; }
    cx2.restore();
    if (flash) { cx2.fillStyle = `rgba(${flashCol},${flash * 0.35})`; cx2.fillRect(0, 0, w, h); }
  }
  function frame(now) {
    if (my !== scr) return;
    const dt = Math.min(0.05, (now - (lastT || now)) / 1000); lastT = now;
    if (running && !paused && piece) {
      playT += dt;
      const speedUp = 1 - Math.min(0.35, read * 0.03);   // hurtigere, efterhånden som hun læser linjer
      const iv = cfg.fall * speedUp * (soft ? 0.08 : piece.read ? 2.2 : 1);
      if (fits(piece.cells.map(([x, y]) => [piece.x + x, piece.y + y + 1]))) {
        lockT = 0; fallAcc += dt;
        while (fallAcc >= iv && piece) { fallAcc -= iv; if (!tryMove(0, 1)) break; if (soft) score += 1; }
      } else { lockT += dt; if (lockT > 0.45) lock(); }
    } else if (running && !paused) playT += dt;
    shake = Math.max(0, shake - dt * 2.5); flash = Math.max(0, flash - dt * 2);
    draw(now);
    if (my === scr && !finished) requestAnimationFrame(frame);
  }
  function finish(win) {
    if (finished) return; finished = true; running = false; over = true; micOff();
    const mins = Math.max(0.1, playT / 60), wpm = Math.round(wordsRead / mins), pk = peak / ROWS;
    const stars = !win ? 0 : pk <= 0.5 ? 3 : pk <= 0.75 ? 2 : 1;
    if (win && pas.next && bookOpen()) p.pos[E.rec.key] = pas.next;
    p.best.stack = Math.max(p.best.stack || 0, score); if (multi >= 2) p.best.stackRows = Math.max(p.best.stackRows || 0, multi);
    p.stats.words += wordsRead;
    results({mode: 'stack', bane: b, score, stars, xp: Math.min(250, Math.round(wordsRead / 2) + 10 + b * 2 + (win ? 20 : 0)), again: () => playStack(b, tap && !micAvailable()), selfRated: tap,
      extra: win ? '<div class="lg-banner">🧱 Du læste alle linjerne!</div>' : '<div class="lg-banner" style="background:linear-gradient(90deg,#ff6b6b,#ff3d7f)">Klodserne nåede loftet – prøv igen!</div><div class="lg-note">Tip: læs en linje, så snart den lyser – så bliver der plads til nye klodser.</div>',
      rows: [['linjer læst', `${read} af ${cfg.goal}`], ['ord læst i linjerne', wordsRead], ['ord læst på klodser', `${wordsPiece}${longPiece ? ` (${longPiece} lange)` : ''}`], ['bonus-linjer uden fejl', `${bonusPerfect} af ${bonusRead}`], ['klodser sat', placed], ['flest linjer på én gang', multi], ['højeste combo', bestCombo], ['højeste stak', `${peak} af ${ROWS} rækker`]]});
  }
  screenCleanup = () => { finished = true; running = false; micOff(); document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onKeyUp); document.removeEventListener('visibilitychange', onVis); };
  hud(); heardMsg(''); intro();
  requestAnimationFrame(frame);
  // til test
  A.__setText = (arr, nms = []) => { chunks.splice(0, chunks.length, ...arr.map(t => t.split(' '))); ci = 0; flat = null; pw = 0; nms.forEach(n => NAMES.add(n)); };
  A.__state = () => ({names: [...NAMES], longPiece, bonusRead, bonusPerfect, locked: pieceLocked(), running, paused, over, finished, read, wordsPiece, goal: cfg.goal, score, height: stackH(), peak, lines: lines.length, combo, placed, multi, piece: piece ? {k: piece.k, x: piece.x, y: piece.y, cells: piece.cells, word: piece.word, read: piece.read, long: piece.long} : null, next: nextChunk().join(' '), tap});
  A.__lines = () => lines.map(l => ({row: l.row, text: l.text, bonus: !!l.bonus}));
  A.__grid = () => grid.map(r => r.map(c => (c ? 1 : 0)).join('')).join('|');
  A.__fill = rows => { for (let r = ROWS - rows; r < ROWS; r++) for (let c = 0; c < COLS - 1; c++) grid[r][c] = {col: '#888'}; };   // test: næsten fulde linjer
}
const BADGES = [
  {id: 'first', i: '🌟', n: 'Første runde', d: 'Spil din første runde', t: p => p.stats.rounds >= 1},
  {id: 'goal', i: '🎯', n: 'Dagens mål', d: `Spil ${DAILY_GOAL} runder på én dag`, t: p => p.day.date === today() && p.day.rounds >= DAILY_GOAL},
  {id: 'str3', i: '🔥', n: '3 dage i træk', d: 'Spil tre dage i træk', t: p => streakNow(p) >= 3},
  {id: 'str7', i: '🌋', n: 'En hel uge', d: 'Spil syv dage i træk', t: p => streakNow(p) >= 7},
  {id: 'combo9', i: '⚡', n: 'Lynøje', d: 'Ni første ord i træk i Første-ord-jagt', t: p => (p.best.firstCombo || 0) >= 9},
  {id: 'first1000', i: '🏹', n: 'Ordjæger', d: '1.000 point i Første-ord-jagt', t: p => (p.best.first || 0) >= 1000},
  {id: 'spd100', i: '🚗', n: 'Kører bil', d: 'Klar Fartbanen ved 120 ord/min', t: p => Math.max(p.best.wpm || 0, p.best.flowWpm || 0) >= 120},
  {id: 'spd160', i: '🚆', n: 'Togfører', d: 'Klar Fartbanen ved 160 ord/min', t: p => Math.max(p.best.wpm || 0, p.best.flowWpm || 0) >= 160},
  {id: 'voice1', i: '🎤', n: 'Stemmen', d: 'Klar en runde Stemmeløbet', t: p => (p.best.voice || 0) > 0},
  {id: 'train1', i: '🚆', n: 'Nåede toget', d: 'Nå toget på Fartbanen', t: p => ((p.flow && p.flow.ok) || 0) >= 1},
  {id: 'reread', i: '🔁', n: 'Øvelse gør mester', d: 'Nå toget, efter du har læst stykket igen', t: p => ((p.flow && p.flow.reOk) || 0) >= 1},
  {id: 'flow10', i: '🌊', n: 'Flow', d: '10 flow-sætninger i ét løb på Fartbanen', t: p => (p.best.flowSent || 0) >= 10},
  {id: 'run3', i: '🛹', n: 'Løberen', d: 'Klar et løb i Frikvarter med 3 stjerner', t: p => (p.banes.speed && Object.values(p.banes.speed).some(v => v >= 3)) || false},
  {id: 'turbo', i: '⚡', n: 'Skilte-stribe', d: '10 skilte i træk i Frikvarter', t: p => (p.best.runStreak || 0) >= 10},
  {id: 'stackgold', i: '✨', n: 'Dobbelt-linje', d: 'Fyld to linjer på én gang i Ordstablen', t: p => (p.best.stackRows || 0) >= 2},
  {id: 'cannon25', i: '💥', n: 'Kanonér', d: 'Læs 25 ord i én runde Ordkanonen', t: p => (p.best.cannonHits || 0) >= 25},
  {id: 'starter', i: '🥇', n: 'Startmester', d: 'Få startbonus i 25 sætninger', t: p => (p.stats.startOk || 0) >= 25},
  {id: 'tier2', i: '🌿', n: 'Mellem-niveau', d: 'Åbn bane 4 i et af spillene', t: p => ['first', 'flow', 'speed', 'voice', 'cannon', 'stack'].some(m => unlockedUpTo(p, m) >= 4)},
  {id: 'tier4', i: '🏔️', n: 'Ekspert', d: 'Åbn bane 10 i et af spillene', t: p => ['first', 'flow', 'speed', 'voice', 'cannon', 'stack'].some(m => unlockedUpTo(p, m) >= 10)},
  {id: 'gift1', i: '🎁', n: 'Første gave', d: 'Indløs din første gave fra sparegrisen', t: p => piggy(p).orders.some(o => o.status !== 'fortrudt')},
  {id: 'save100', i: '🐷', n: 'Sparegris', d: 'Spar 100 kr sammen i alt', t: p => piggy(p).total >= 100},
  {id: 'lv5', i: '📖', n: 'Sidevender', d: 'Nå niveau 5', t: p => levelOf(p.xp) >= 5},
  {id: 'lv12', i: '🐉', n: 'Bogdrage', d: 'Nå niveau 12', t: p => levelOf(p.xp) >= 12},
];
function checkBadges(p) { const nw = []; BADGES.forEach(b => { if (!p.badges[b.id] && b.t(p)) { p.badges[b.id] = Date.now(); nw.push(b); } }); return nw; }
function showBadges() {
  leaveScreen(); topBar('game');
  const p = me;
  body(`<div class="lg-hero"><span class="lg-lini bob">${lini('wow', 100)}</span><div><h1>Mine badges</h1><p>${Object.keys(p.badges).length} af ${BADGES.length} samlet</p></div></div>
    <div class="lg-badges">${BADGES.map(b => `<div class="lg-badge${p.badges[b.id] ? '' : ' lock'}"><span class="bi">${b.i}</span><b>${esc(b.n)}</b>${esc(b.d)}</div>`).join('')}</div>
    <div><button class="lg-btn ghost" id="lgBack">⟵ Tilbage</button></div>`);
  G$('lgBack').onclick = showHome;
}

/* ================= åbn / luk ================= */
// læseren kan på smalle skærme gøre siden lidt bredere end skærmen – spillet holder sig til det synlige område
function fitRoot() { if (!isOpen()) return; const vv = window.visualViewport, w = Math.round(vv ? vv.width : innerWidth); root.style.right = 'auto'; root.style.width = Math.min(w, document.documentElement.clientWidth || w) + 'px'; }
window.addEventListener('resize', fitRoot);
if (window.visualViewport) visualViewport.addEventListener('resize', fitRoot);
async function open() {
  if (E.reading && E.stopReading) E.stopReading();
  try { if (E.stopAuto) E.stopAuto(); } catch (e) {}
  isOpenFlag = true; root.classList.remove('hide'); fitRoot();
  G$('lgTop').innerHTML = ''; G$('lgBody').innerHTML = `<div class="lg-wrap lg-in" style="align-items:center;padding-top:12vh"><span class="lg-lini bob">${lini('happy', 160)}</span><h1 class="fd" style="font-size:44px;margin:10px 0 0">Læsestjerne</h1></div>`;
  me = null; await load();   // læs altid frisk – en søster kan have spillet på en anden enhed
  if (!isOpen()) return;
  me = data.players.find(p => p.id === E.LS.get('lh-game-cur', '')) || null;
  if (me) showHome(); else if (data.players.length) showPlayers(); else showNewPlayer();
}
function close() {
  leaveScreen(); isOpenFlag = false; root.classList.add('hide');
}
root.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); close(); } });
document.addEventListener('keydown', e => { if (isOpen() && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }, true);
return {open, close, isOpen, _test: {get data() { return data; }, get me() { return me; }, get q() { return curQ; }, get listening() { return listeningFlag; }, save: () => save()}};
};
