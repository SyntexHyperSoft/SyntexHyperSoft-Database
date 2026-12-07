/* humancheck.js — «Вы человек?» в стиле 2099.
 * Подключение (уже в index.html):
 *   <script src="https://syntexhypersoft.github.io/SyntexHyperSoft-Database/humancheck.js?t=..."></script>
 *   HumanCheck.run(boot)   // или boot(), если скрипт не загрузился
 * Настройки: LOGO_URL, SLOW_AFTER_MS, MIN_PHASE_MS, SLOW_TEXT.
 */
(function (global) {
  'use strict';

  const LOGO_URL = 'https://syntexhypersoft.github.io/SyntexHyperSoft-Database/SyntexHyperSoftLogo.png';
  const SLOW_AFTER_MS = 5000;
  const MIN_PHASE_MS = 500;
  const SLOW_TEXT = 'Проверка идет дольше чем обычно? Проверьте интернет соединение и наличие стабильной работы VPN/Proxy/DNS сервера если используете и повторите попытку снова!';
  const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const NOISE = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")";

  const CSS = `
@property --ang { syntax: '<angle>'; inherits: false; initial-value: 0deg; }

#humanCheck { position: fixed; inset: 0; z-index: 300; overflow: hidden; color: #eaf2ff; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Inter", sans-serif;
  background: radial-gradient(ellipse at 50% 35%, #0c1230 0%, #04050c 55%, #000 100%);
  transform: translate3d(0,0,0); backface-visibility: hidden;
  transition: opacity 0.6s ease, filter 0.6s ease; }
#humanCheck.hc-out { opacity: 0; filter: blur(14px) brightness(1.8); pointer-events: none; }
#humanCheck[hidden], #humanCheck [hidden] { display: none !important; }

.hc-aurora { position: absolute; inset: -20%; pointer-events: none; filter: blur(60px); opacity: 0.75; mix-blend-mode: screen; }
.hc-aurora span { position: absolute; width: 55vmax; height: 55vmax; border-radius: 50%; will-change: transform; backface-visibility: hidden; }
.hc-aurora .a1 { left: -10%; top: -10%; background: radial-gradient(circle, rgba(34,211,238,0.55), transparent 65%); animation: hcAur1 14s ease-in-out infinite; }
.hc-aurora .a2 { right: -15%; top: 20%; background: radial-gradient(circle, rgba(167,139,250,0.6), transparent 65%); animation: hcAur2 18s ease-in-out infinite; }
.hc-aurora .a3 { left: 20%; bottom: -20%; background: radial-gradient(circle, rgba(244,114,182,0.5), transparent 65%); animation: hcAur3 16s ease-in-out infinite; }
@keyframes hcAur1 { 0%, 100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(12vw,8vh,0) scale(1.15); } }
@keyframes hcAur2 { 0%, 100% { transform: translate3d(0,0,0) scale(1.05); } 50% { transform: translate3d(-14vw,10vh,0) scale(0.9); } }
@keyframes hcAur3 { 0%, 100% { transform: translate3d(0,0,0) scale(0.95); } 50% { transform: translate3d(8vw,-12vh,0) scale(1.2); } }

.hc-scan { position: absolute; inset: 0; pointer-events: none; opacity: 0.07; will-change: transform;
  background: repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 3px); animation: hcScan 6s linear infinite; }
@keyframes hcScan { to { transform: translate3d(0,3px,0); } }
.hc-vig { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.75) 100%); }

#hcFx { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }

.hc-scene { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; perspective: 1400px; perspective-origin: 50% 40%; }
.hc-glow { position: absolute; width: 440px; height: 440px; border-radius: 50%; will-change: transform;
  background: radial-gradient(circle, rgba(99,102,241,0.55) 0%, rgba(236,72,153,0.22) 42%, transparent 70%);
  filter: blur(28px); animation: hcBlob 7s ease-in-out infinite; pointer-events: none; }

.hc-card { position: relative; width: min(400px, calc(100vw - 32px)); border-radius: 24px; padding: 0;
  background: linear-gradient(150deg, rgba(255,255,255,0.16), rgba(255,255,255,0.03) 60%, rgba(255,255,255,0.08));
  backdrop-filter: blur(20px) saturate(170%); -webkit-backdrop-filter: blur(20px) saturate(170%);
  border: 1px solid rgba(255,255,255,0.16);
  box-shadow: 0 40px 90px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -1px 0 rgba(255,255,255,0.05);
  transform-style: preserve-3d; transform: translate3d(0,0,0) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
  will-change: transform; backface-visibility: hidden;
  transition: transform 0.18s ease-out, border-color 0.4s, box-shadow 0.4s;
  animation: hcCardIn 1.1s cubic-bezier(0.2, 0.8, 0.2, 1) backwards; overflow: hidden; overflow: clip; }
.hc-card::before { content: ""; position: absolute; inset: -1px; border-radius: 25px; padding: 1.5px; pointer-events: none;
  background: conic-gradient(from var(--ang), #22d3ee, #a78bfa, #f472b6, #22d3ee);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; opacity: 0.9; animation: hcSpinBorder 5s linear infinite; }
.hc-card::after { content: ""; position: absolute; inset: 0; pointer-events: none; will-change: transform;
  background: linear-gradient(100deg, transparent 35%, rgba(255,255,255,0.14) 50%, transparent 65%);
  transform: translate3d(-100%,0,0); animation: hcSweep 3.8s ease-in-out infinite; }
.hc-sheen { position: absolute; inset: 0; pointer-events: none; border-radius: inherit;
  background: radial-gradient(420px circle at var(--mx, 50%) var(--my, 30%), rgba(255,255,255,0.16), transparent 55%); }
.hc-noise { position: absolute; inset: 0; pointer-events: none; opacity: 0.09; mix-blend-mode: overlay; background-image: ${NOISE}; background-size: 180px 180px; }
.hc-card.hc-done { border-color: rgba(74,222,128,0.6);
  box-shadow: 0 0 70px rgba(74,222,128,0.35), 0 40px 90px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.3);
  animation: hcPop 0.7s cubic-bezier(0.2, 0.9, 0.3, 1.2); }
.hc-card.hc-done::after { animation: none; opacity: 0; }
.hc-card.hc-flash { animation: hcFlash 0.6s ease-out; }

.hc-main { position: relative; display: flex; align-items: center; gap: 18px; padding: 24px 22px 20px; transform-style: preserve-3d; }

.hc-orb { position: relative; width: 66px; height: 66px; flex: 0 0 66px; transform-style: preserve-3d; transform: translate3d(0,0,42px); }
.hc-orb span { position: absolute; border-radius: 50%; will-change: transform; backface-visibility: hidden; }
.hc-ring { inset: 0; border: 2px solid transparent; }
.hc-ring.r1 { border-top-color: #22d3ee; box-shadow: 0 0 14px #22d3ee; animation: hcOrbit1 1.8s linear infinite; }
.hc-ring.r2 { border-top-color: #a78bfa; box-shadow: 0 0 14px #a78bfa; animation: hcOrbit2 2.4s linear infinite; }
.hc-ring.r3 { border-top-color: #f472b6; box-shadow: 0 0 14px #f472b6; animation: hcOrbit3 3s linear infinite; }
.hc-radar { inset: -4px; background: conic-gradient(from 0deg, rgba(103,232,249,0) 0deg, rgba(103,232,249,0.55) 40deg, rgba(103,232,249,0) 75deg);
  -webkit-mask: radial-gradient(circle, transparent 46%, #000 48%); mask: radial-gradient(circle, transparent 46%, #000 48%);
  animation: hcRadar 2s linear infinite; opacity: 0.85; }
.hc-core { inset: 22px; background: radial-gradient(circle, #ffffff 0%, #67e8f9 38%, transparent 72%); animation: hcCore 1.2s ease-in-out infinite; }
@keyframes hcOrbit1 { from { transform: rotateX(70deg) rotateZ(0deg); } to { transform: rotateX(70deg) rotateZ(360deg); } }
@keyframes hcOrbit2 { from { transform: rotateY(70deg) rotateZ(0deg); } to { transform: rotateY(70deg) rotateZ(-360deg); } }
@keyframes hcOrbit3 { from { transform: rotateX(60deg) rotateY(50deg) rotateZ(0deg); } to { transform: rotateX(60deg) rotateY(50deg) rotateZ(360deg); } }
@keyframes hcCore { 0%, 100% { transform: translate3d(0,0,0) scale(0.8); opacity: 0.7; } 50% { transform: translate3d(0,0,0) scale(1.15); opacity: 1; } }
@keyframes hcRadar { to { transform: rotate(360deg); } }

.hc-check { position: relative; width: 46px; height: 46px; flex: 0 0 46px; border-radius: 14px; cursor: pointer; padding: 0;
  display: flex; align-items: center; justify-content: center; transform: translate3d(0,0,30px);
  border: 1.5px solid rgba(255,255,255,0.35); background: rgba(255,255,255,0.07);
  box-shadow: 0 0 0 rgba(34,211,238,0); transition: border-color 0.25s, background 0.25s, box-shadow 0.25s, transform 0.25s; }
.hc-check:hover { border-color: #22d3ee; box-shadow: 0 0 26px rgba(34,211,238,0.5); transform: translate3d(0,0,30px) scale(1.06); }
.hc-check:active { transform: translate3d(0,0,30px) scale(0.94); }
.hc-check:focus-visible { outline: 2px solid #67e8f9; outline-offset: 4px; }
.hc-check:disabled { cursor: default; }
.hc-check svg { width: 26px; height: 26px; stroke: #4ade80; stroke-width: 3.2; fill: none; stroke-linecap: round; stroke-linejoin: round;
  stroke-dasharray: 30; stroke-dashoffset: 30; opacity: 0; transform: translate3d(0,0,0) scale(0.3) rotate(-30deg);
  transition: stroke-dashoffset 0.5s ease 0.1s, opacity 0.3s ease, transform 0.4s cubic-bezier(0.2, 0.9, 0.3, 1.4);
  filter: drop-shadow(0 0 6px #4ade80); will-change: transform; }
.hc-check.on { border-color: #4ade80; background: rgba(74,222,128,0.16);
  box-shadow: 0 0 34px rgba(74,222,128,0.6), inset 0 0 16px rgba(74,222,128,0.4); }
.hc-check.on svg { opacity: 1; stroke-dashoffset: 0; transform: translate3d(0,0,0) scale(1) rotate(0deg); }

.hc-text { flex: 1; min-width: 0; transform: translate3d(0,0,18px); }
.hc-label { font-size: 18px; line-height: 1.35; font-weight: 600; overflow-wrap: anywhere; padding-bottom: 2px;
  background: linear-gradient(90deg, #ffffff 0%, #7dd3fc 35%, #ffffff 55%, #c4b5fd 80%, #ffffff 100%);
  background-size: 250% 100%; -webkit-background-clip: text; background-clip: text; color: transparent;
  animation: hcShimmer 2.6s linear infinite; }
.hc-slow { margin-top: 12px; padding: 12px 14px; border-radius: 14px; font-size: 14px; line-height: 1.5; color: #c9d6ee;
  background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); overflow-wrap: anywhere; }
.hc-slow:not([hidden]) { animation: hcIn 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.hc-retry { margin-top: 12px; padding: 9px 18px; border-radius: 10px; cursor: pointer; font-family: inherit; font-size: 14px; color: #fff;
  background: linear-gradient(120deg, rgba(34,211,238,0.25), rgba(167,139,250,0.25)); border: 1px solid rgba(255,255,255,0.3);
  transition: transform 0.2s, box-shadow 0.2s; }
.hc-retry:hover { transform: translate3d(0,-1px,0); box-shadow: 0 0 20px rgba(167,139,250,0.5); }
.hc-retry:focus-visible { outline: 2px solid #67e8f9; outline-offset: 2px; }

.hc-foot { position: relative; display: flex; align-items: center; justify-content: flex-end; gap: 12px; padding: 13px 20px;
  border-top: 1px solid rgba(255,255,255,0.1); font-size: 14px; color: #9fb0cc; letter-spacing: 0.02em; }
.hc-logo-wrap { position: relative; width: 30px; height: 30px; flex: 0 0 30px; }
.hc-logo-glow { position: absolute; inset: -8px; border-radius: 50%; opacity: 0; will-change: opacity, transform;
  background: radial-gradient(circle, rgba(103,232,249,0.6), rgba(167,139,250,0.25) 50%, transparent 70%); }
.hc-logo-wrap.ready .hc-logo-glow { animation: hcGlowPulse 2.8s ease-in-out 0.9s infinite; }
.hc-foot img { position: relative; width: 30px; height: 30px; object-fit: contain; opacity: 0; will-change: transform, opacity; }
.hc-foot img.ready { opacity: 1; animation: hcLogoIn 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both; }

.hc-bottom { position: absolute; left: 0; right: 0; bottom: 18px; text-align: center; font-size: 13px; color: #6b7a96; letter-spacing: 0.04em; padding: 0 16px; }

@keyframes hcCardIn { from { opacity: 0; transform: translate3d(0,60px,0) scale(0.85) rotateX(25deg); filter: blur(10px); } to { opacity: 1; transform: translate3d(0,0,0); filter: none; } }
@keyframes hcPop { 0% { transform: translate3d(0,0,0) scale(1); } 40% { transform: translate3d(0,0,0) scale(1.04); } 100% { transform: translate3d(0,0,0) scale(1); } }
@keyframes hcFlash { 0% { box-shadow: 0 0 0 rgba(34,211,238,0), 0 40px 90px rgba(0,0,0,0.65); } 40% { box-shadow: 0 0 60px rgba(34,211,238,0.5), 0 40px 90px rgba(0,0,0,0.65); } 100% { box-shadow: 0 0 0 rgba(34,211,238,0), 0 40px 90px rgba(0,0,0,0.65); } }
@keyframes hcSpinBorder { to { --ang: 360deg; } }
@keyframes hcSweep { 0%, 100% { transform: translate3d(-100%,0,0); } 50%, 60% { transform: translate3d(100%,0,0); } }
@keyframes hcBlob { 0%, 100% { transform: translate3d(-40px,-20px,0) scale(1); } 50% { transform: translate3d(40px,20px,0) scale(1.12); } }
@keyframes hcShimmer { to { background-position: -250% 0; } }
@keyframes hcIn { from { opacity: 0; transform: translate3d(0,8px,0); } to { opacity: 1; transform: translate3d(0,0,0); } }
@keyframes hcLogoIn { from { opacity: 0; transform: translate3d(0,0,0) scale(0.4) rotate(-200deg); filter: blur(10px); } to { opacity: 1; transform: translate3d(0,0,0); filter: none; } }
@keyframes hcGlowPulse { 0%, 100% { opacity: 0.35; transform: scale(0.95); } 50% { opacity: 1; transform: scale(1.1); } }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 6s !important; }
}
`;

  const HTML = `
<div id="humanCheck" hidden role="dialog" aria-label="Проверка, что вы человек">
  <div class="hc-aurora" aria-hidden="true"><span class="a1"></span><span class="a2"></span><span class="a3"></span></div>
  <div class="hc-scan" aria-hidden="true"></div>
  <div class="hc-vig" aria-hidden="true"></div>
  <canvas id="hcFx"></canvas>
  <div class="hc-scene">
    <div class="hc-glow"></div>
    <div class="hc-card" id="hcCard">
      <div class="hc-sheen" aria-hidden="true"></div>
      <div class="hc-noise" aria-hidden="true"></div>
      <div class="hc-main">
        <div class="hc-orb" id="hcOrb" aria-hidden="true">
          <span class="hc-radar"></span><span class="hc-ring r1"></span><span class="hc-ring r2"></span><span class="hc-ring r3"></span><span class="hc-core"></span>
        </div>
        <button type="button" class="hc-check" id="hcCheck" role="checkbox" aria-checked="false" aria-label="Подтвердите, что вы человек" hidden disabled>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
        </button>
        <div class="hc-text">
          <div class="hc-label" id="hcLabel">Проверяем браузер...</div>
          <div class="hc-slow" id="hcSlow" hidden>
            <div>{{SLOW}}</div>
            <button type="button" class="hc-retry" id="hcRetry">Повторить проверку</button>
          </div>
        </div>
      </div>
      <div class="hc-foot">
        <span>SyntexHyperSoft-Milana AI Protect</span>
        <span class="hc-logo-wrap" id="hcLogoWrap"><span class="hc-logo-glow"></span><img src="{{LOGO}}" alt="SyntexHyperSoft"></span>
      </div>
    </div>
  </div>
  <div class="hc-bottom">SyntexHyperSoft—A Technology-Driven Independent Software Development Studio</div>
</div>
`;

  function buildHtml() {
    return HTML.replace('{{LOGO}}', LOGO_URL).replace('{{SLOW}}', SLOW_TEXT).trim();
  }

  function mount() {
    if (document.getElementById('humanCheck')) return;
    const style = document.createElement('style');
    style.id = 'humanCheckStyle';
    style.textContent = CSS;
    document.head.appendChild(style);
    const holder = document.createElement('div');
    holder.innerHTML = buildHtml();
    document.body.appendChild(holder.firstElementChild);
  }

  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const rand = (a, b) => a + Math.random() * (b - a);
  const COLORS = ['#22d3ee', '#a78bfa', '#f472b6', '#4ade80', '#60a5fa'];

  // Светящиеся спрайты: рисуются через drawImage, это быстрее, чем градиент на каждую точку
  function makeSprite(color) {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.25, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 32, 32);
    return c;
  }

  function run(done) {
    mount();
    const $ = id => document.getElementById(id);
    const root = $('humanCheck');
    const card = $('hcCard');
    const orb = $('hcOrb');
    const cb = $('hcCheck');
    const label = $('hcLabel');
    const slow = $('hcSlow');
    const retry = $('hcRetry');
    const logo = root.querySelector('.hc-foot img');
    const logoWrap = $('hcLogoWrap');
    const canvas = $('hcFx');
    const ctx = canvas.getContext('2d', { alpha: true });

    // ---------- частицы, линии, искры (оптимизировано) ----------
    const SPR = {};
    COLORS.concat(['#ffffff']).forEach(c => { SPR[c] = makeSprite(c); });

    const fx = { w: 0, h: 0, dots: [], sparks: [], mx: -9999, my: -9999, raf: 0, running: false, tiltRaf: 0 };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      fx.w = window.innerWidth;
      fx.h = window.innerHeight;
      canvas.width = Math.round(fx.w * dpr);
      canvas.height = Math.round(fx.h * dpr);
      canvas.style.width = fx.w + 'px';
      canvas.style.height = fx.h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = REDUCED ? 0 : Math.min(90, Math.floor((fx.w * fx.h) / 12000));
      fx.dots = Array.from({ length: n }, () => ({
        x: Math.random() * fx.w, y: Math.random() * fx.h,
        vx: rand(-0.22, 0.22), vy: rand(-0.22, 0.22),
        r: rand(0.8, 2.2), c: COLORS[(Math.random() * COLORS.length) | 0]
      }));
    }

    const LINK_D2 = 7000;
    const MOUSE_D2 = 20000;
    const BUCKETS = 5;

    function frame() {
      ctx.clearRect(0, 0, fx.w, fx.h);
      const dots = fx.dots;
      for (const d of dots) {
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0) d.x = fx.w; else if (d.x > fx.w) d.x = 0;
        if (d.y < 0) d.y = fx.h; else if (d.y > fx.h) d.y = 0;
      }

      // Линии группируем по яркости: один stroke на уровень вместо тысяч вызовов
      const cyan = [], violet = [];
      for (let k = 0; k < BUCKETS; k++) { cyan.push(new Path2D()); violet.push(new Path2D()); }
      const n = dots.length;
      for (let i = 0; i < n; i++) {
        const a = dots[i];
        for (let j = i + 1; j < n; j++) {
          const b = dots[j];
          const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < LINK_D2) {
            const k = Math.min(BUCKETS - 1, ((1 - d2 / LINK_D2) * BUCKETS) | 0);
            cyan[k].moveTo(a.x, a.y); cyan[k].lineTo(b.x, b.y);
          }
        }
        const mx = a.x - fx.mx, my = a.y - fx.my, m2 = mx * mx + my * my;
        if (m2 < MOUSE_D2) {
          const k = Math.min(BUCKETS - 1, ((1 - m2 / MOUSE_D2) * BUCKETS) | 0);
          violet[k].moveTo(a.x, a.y); violet[k].lineTo(fx.mx, fx.my);
        }
      }
      ctx.lineWidth = 0.7;
      for (let k = 0; k < BUCKETS; k++) {
        ctx.strokeStyle = 'rgba(125,211,252,' + ((k + 1) / BUCKETS * 0.22).toFixed(3) + ')';
        ctx.stroke(cyan[k]);
        ctx.strokeStyle = 'rgba(167,139,250,' + ((k + 1) / BUCKETS * 0.55).toFixed(3) + ')';
        ctx.stroke(violet[k]);
      }

      // Точки — спрайтами
      ctx.globalAlpha = 0.9;
      for (const d of dots) {
        const s = d.r * 6;
        ctx.drawImage(SPR[d.c], d.x - s / 2, d.y - s / 2, s, s);
      }

      // Искры
      if (fx.sparks.length) {
        fx.sparks = fx.sparks.filter(p => p.life > 0);
        for (const p of fx.sparks) {
          p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy = p.vy * 0.96 + 0.04; p.life -= 0.018;
          ctx.globalAlpha = Math.max(p.life, 0);
          const s = p.r * 8 * (0.4 + p.life);
          ctx.drawImage(SPR[p.c], p.x - s / 2, p.y - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
      fx.raf = requestAnimationFrame(frame);
    }

    function burst(x, y, count, colors) {
      if (REDUCED) return;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2, sp = rand(2, 9);
        fx.sparks.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: rand(0.8, 2.2),
          life: 1, c: colors[(Math.random() * colors.length) | 0] });
      }
    }

    function startFx() {
      if (fx.running) return;
      fx.running = true;
      resize();
      frame();
    }

    function stopFx() {
      fx.running = false;
      cancelAnimationFrame(fx.raf);
      cancelAnimationFrame(fx.tiltRaf);
    }

    window.addEventListener('resize', () => { if (fx.running) resize(); }, { passive: true });

    // ---------- 3D-наклон и блик за курсором (один кадр на обновление) ----------
    function updateTilt() {
      fx.tiltRaf = 0;
      const r = card.getBoundingClientRect();
      const px = (fx.mx - (r.left + r.width / 2)) / r.width;
      const py = (fx.my - (r.top + r.height / 2)) / r.height;
      card.style.setProperty('--ry', (px * 14).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-py * 12).toFixed(2) + 'deg');
      card.style.setProperty('--mx', ((fx.mx - r.left) / r.width * 100).toFixed(1) + '%');
      card.style.setProperty('--my', ((fx.my - r.top) / r.height * 100).toFixed(1) + '%');
    }

    root.addEventListener('pointermove', e => {
      fx.mx = e.clientX;
      fx.my = e.clientY;
      if (!fx.tiltRaf) fx.tiltRaf = requestAnimationFrame(updateTilt);
    }, { passive: true });

    // ---------- логика проверки (без изменений) ----------
    // Проверка идёт, пока иконка (логотип в футере) не загрузится полностью.
    function logoReady() {
      return new Promise(resolve => {
        const finish = () => {
          const reveal = () => { logoWrap.classList.add('ready'); logo.classList.add('ready'); resolve(); };
          if (typeof logo.decode === 'function') logo.decode().then(reveal, reveal);
          else reveal();
        };
        if (logo.complete && logo.naturalWidth > 0) return finish();
        logo.addEventListener('load', finish, { once: true });
        logo.onerror = () => {
          setTimeout(() => { logo.src = LOGO_URL + '?r=' + Date.now(); }, 2000);
        };
      });
    }

    let gen = 0; // номер фазы: устаревшие таймеры и запросы игнорируются
    const setSlow = on => { slow.hidden = !on; };

    function busy(text, next) {
      const g = ++gen;
      orb.hidden = false;
      cb.hidden = true;
      cb.disabled = true;
      cb.classList.remove('on');
      cb.setAttribute('aria-checked', 'false');
      label.textContent = text;
      setSlow(false);

      setTimeout(() => { if (g === gen) setSlow(true); }, SLOW_AFTER_MS);

      Promise.all([wait(MIN_PHASE_MS), logoReady()]).then(() => {
        if (g !== gen) return;
        next();
      });
    }

    function ask() {
      const g = ++gen;
      setSlow(false);
      orb.hidden = true;
      cb.hidden = false;
      cb.disabled = false;
      cb.classList.remove('on');
      cb.setAttribute('aria-checked', 'false');
      label.textContent = 'Подтвердите, что вы человек';
      cb.onclick = () => {
        if (g !== gen) return;
        cb.onclick = null;
        cb.disabled = true;
        cb.classList.add('on');
        cb.setAttribute('aria-checked', 'true');
        card.classList.remove('hc-flash');
        void card.offsetWidth; // перезапуск анимации вспышки
        card.classList.add('hc-flash');
        const r = cb.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, 60, ['#4ade80', '#22d3ee', '#ffffff']);
        setTimeout(() => busy('Проверяем...', finish), 350);
      };
    }

    function finish() {
      const g = ++gen;
      orb.hidden = true;
      cb.hidden = false;
      cb.disabled = true;
      cb.classList.add('on');
      cb.setAttribute('aria-checked', 'true');
      label.textContent = 'Проверка пройдена';
      setSlow(false);
      card.classList.add('hc-done');
      const r = card.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 140, ['#4ade80', '#22d3ee', '#a78bfa', '#ffffff']);
      setTimeout(() => {
        if (g !== gen) return;
        root.classList.add('hc-out');
        setTimeout(() => {
          if (g !== gen) return;
          stopFx();
          root.hidden = true;
          if (typeof done === 'function') done();
        }, 600);
      }, 900);
    }

    retry.onclick = () => {
      logo.src = LOGO_URL + '?r=' + Date.now();
      busy('Проверяем браузер...', ask);
    };

    root.classList.remove('hc-out');
    root.hidden = false;
    startFx();
    busy('Проверяем браузер...', ask);
  }

  // Предзагрузка иконки сразу, чтобы к показу она уже была в кэше.
  const preload = new Image();
  preload.src = LOGO_URL;

  global.HumanCheck = { run };
})(window);
