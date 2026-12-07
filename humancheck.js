/* humancheck.js — «Вы человек?» в стиле 2099: стекло, частицы, 3D, неон.
 *
 * Подключение (уже в index.html):
 *   <script src="https://syntexhypersoft.github.io/SyntexHyperSoft-Database/humancheck.js?t=..."></script>
 *   HumanCheck.run(boot)   // или boot(), если скрипт не загрузился
 *
 * Настройки ниже: LOGO_URL, SLOW_AFTER_MS, MIN_PHASE_MS, SLOW_TEXT.
 */
(function (global) {
  'use strict';

  const LOGO_URL = 'https://syntexhypersoft.github.io/SyntexHyperSoft-Database/SyntexHyperSoftLogo.png';
  const SLOW_AFTER_MS = 5000;
  const MIN_PHASE_MS = 500;
  const SLOW_TEXT = 'Проверка идет дольше чем обычно? Проверьте интернет соединение и наличие стабильной работы VPN/Proxy/DNS сервера если используете и повторите попытку снова!';
  const REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CSS = `
@property --ang { syntax: '<angle>'; inherits: false; initial-value: 0deg; }

#humanCheck { position: fixed; inset: 0; z-index: 300; overflow: hidden; color: #eaf2ff; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Inter", sans-serif;
  background: radial-gradient(ellipse at 50% 35%, #0c1230 0%, #04050c 55%, #000 100%);
  transition: opacity 0.6s ease, filter 0.6s ease; }
#humanCheck.hc-out { opacity: 0; filter: blur(14px) brightness(1.8); pointer-events: none; }
#humanCheck[hidden], #humanCheck [hidden] { display: none !important; }

#hcFx { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }

.hc-scene { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; perspective: 1400px; }
.hc-glow { position: absolute; width: 420px; height: 420px; border-radius: 50%;
  background: radial-gradient(circle, rgba(99,102,241,0.55) 0%, rgba(236,72,153,0.22) 42%, transparent 70%);
  filter: blur(28px); animation: hcBlob 7s ease-in-out infinite; pointer-events: none; }

.hc-card { position: relative; width: min(400px, calc(100vw - 32px)); border-radius: 24px; padding: 0;
  background: linear-gradient(150deg, rgba(255,255,255,0.16), rgba(255,255,255,0.03) 60%, rgba(255,255,255,0.08));
  backdrop-filter: blur(20px) saturate(170%); -webkit-backdrop-filter: blur(20px) saturate(170%);
  border: 1px solid rgba(255,255,255,0.16);
  box-shadow: 0 40px 90px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -1px 0 rgba(255,255,255,0.05);
  transform-style: preserve-3d; transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
  transition: transform 0.18s ease-out, border-color 0.4s, box-shadow 0.4s;
  animation: hcCardIn 1.1s cubic-bezier(0.2, 0.8, 0.2, 1) backwards; overflow: hidden; }
.hc-card::before { content: ""; position: absolute; inset: -1px; border-radius: 25px; padding: 1.5px; pointer-events: none;
  background: conic-gradient(from var(--ang), #22d3ee, #a78bfa, #f472b6, #22d3ee);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; opacity: 0.85; animation: hcSpinBorder 5s linear infinite; }
.hc-card::after { content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(100deg, transparent 35%, rgba(255,255,255,0.14) 50%, transparent 65%);
  transform: translateX(-100%); animation: hcSweep 3.8s ease-in-out infinite; }
.hc-card.hc-done { border-color: rgba(74,222,128,0.6);
  box-shadow: 0 0 70px rgba(74,222,128,0.35), 0 40px 90px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.3);
  animation: hcPop 0.7s cubic-bezier(0.2, 0.9, 0.3, 1.2); }
.hc-card.hc-done::after { animation: none; opacity: 0; }

.hc-main { display: flex; align-items: center; gap: 18px; padding: 24px 22px 20px; }

.hc-orb { position: relative; width: 66px; height: 66px; flex: 0 0 66px; transform-style: preserve-3d; }
.hc-orb span { position: absolute; border-radius: 50%; }
.hc-ring { inset: 0; border: 2px solid transparent; }
.hc-ring.r1 { border-top-color: #22d3ee; box-shadow: 0 0 14px #22d3ee; animation: hcOrbit1 1.8s linear infinite; }
.hc-ring.r2 { border-top-color: #a78bfa; box-shadow: 0 0 14px #a78bfa; animation: hcOrbit2 2.4s linear infinite; }
.hc-ring.r3 { border-top-color: #f472b6; box-shadow: 0 0 14px #f472b6; animation: hcOrbit3 3s linear infinite; }
.hc-core { inset: 22px; background: radial-gradient(circle, #ffffff 0%, #67e8f9 38%, transparent 72%); animation: hcCore 1.2s ease-in-out infinite; }
@keyframes hcOrbit1 { from { transform: rotateX(70deg) rotateZ(0deg); } to { transform: rotateX(70deg) rotateZ(360deg); } }
@keyframes hcOrbit2 { from { transform: rotateY(70deg) rotateZ(0deg); } to { transform: rotateY(70deg) rotateZ(-360deg); } }
@keyframes hcOrbit3 { from { transform: rotateX(60deg) rotateY(50deg) rotateZ(0deg); } to { transform: rotateX(60deg) rotateY(50deg) rotateZ(360deg); } }
@keyframes hcCore { 0%, 100% { transform: scale(0.8); opacity: 0.7; } 50% { transform: scale(1.15); opacity: 1; } }

.hc-check { position: relative; width: 46px; height: 46px; flex: 0 0 46px; border-radius: 14px; cursor: pointer; padding: 0;
  display: flex; align-items: center; justify-content: center;
  border: 1.5px solid rgba(255,255,255,0.35); background: rgba(255,255,255,0.07);
  box-shadow: 0 0 0 rgba(34,211,238,0); transition: all 0.25s ease; }
.hc-check:hover { border-color: #22d3ee; box-shadow: 0 0 26px rgba(34,211,238,0.5); transform: scale(1.05); }
.hc-check:active { transform: scale(0.94); }
.hc-check:focus-visible { outline: 2px solid #67e8f9; outline-offset: 4px; }
.hc-check:disabled { cursor: default; }
.hc-check svg { width: 26px; height: 26px; stroke: #4ade80; stroke-width: 3.2; fill: none; stroke-linecap: round; stroke-linejoin: round;
  opacity: 0; transform: scale(0.3) rotate(-30deg); transition: all 0.4s cubic-bezier(0.2, 0.9, 0.3, 1.4);
  filter: drop-shadow(0 0 6px #4ade80); }
.hc-check.on { border-color: #4ade80; background: rgba(74,222,128,0.16);
  box-shadow: 0 0 34px rgba(74,222,128,0.6), inset 0 0 16px rgba(74,222,128,0.4); }
.hc-check.on svg { opacity: 1; transform: scale(1) rotate(0deg); }

.hc-text { flex: 1; min-width: 0; }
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
.hc-retry:hover { transform: translateY(-1px); box-shadow: 0 0 20px rgba(167,139,250,0.5); }
.hc-retry:focus-visible { outline: 2px solid #67e8f9; outline-offset: 2px; }

.hc-foot { display: flex; align-items: center; justify-content: flex-end; gap: 12px; padding: 13px 20px;
  border-top: 1px solid rgba(255,255,255,0.1); font-size: 14px; color: #9fb0cc; letter-spacing: 0.02em; }
.hc-foot img { width: 30px; height: 30px; object-fit: contain; opacity: 0; }
.hc-foot img.ready { opacity: 1; animation: hcLogoIn 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both, hcLogoGlow 2.8s ease-in-out 0.9s infinite; }

.hc-bottom { position: absolute; left: 0; right: 0; bottom: 18px; text-align: center; font-size: 13px; color: #6b7a96; letter-spacing: 0.04em; padding: 0 16px; }

@keyframes hcCardIn { from { opacity: 0; transform: translateY(60px) scale(0.85) rotateX(25deg); filter: blur(10px); } to { opacity: 1; transform: none; filter: none; } }
@keyframes hcPop { 0% { transform: scale(1); } 40% { transform: scale(1.04); } 100% { transform: scale(1); } }
@keyframes hcSpinBorder { to { --ang: 360deg; } }
@keyframes hcSweep { 0%, 100% { transform: translateX(-100%); } 50%, 60% { transform: translateX(100%); } }
@keyframes hcBlob { 0%, 100% { transform: translate(-40px, -20px) scale(1); } 50% { transform: translate(40px, 20px) scale(1.12); } }
@keyframes hcShimmer { to { background-position: -250% 0; } }
@keyframes hcIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@keyframes hcLogoIn { from { opacity: 0; transform: scale(0.4) rotate(-200deg); filter: blur(10px); } to { opacity: 1; transform: none; filter: none; } }
@keyframes hcLogoGlow { 0%, 100% { filter: drop-shadow(0 0 3px rgba(103,232,249,0.5)); } 50% { filter: drop-shadow(0 0 10px rgba(167,139,250,0.9)); } }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 6s !important; }
}
`;

  const HTML = `
<div id="humanCheck" hidden role="dialog" aria-label="Проверка, что вы человек">
  <canvas id="hcFx"></canvas>
  <div class="hc-scene">
    <div class="hc-glow"></div>
    <div class="hc-card" id="hcCard">
      <div class="hc-main">
        <div class="hc-orb" id="hcOrb" aria-hidden="true">
          <span class="hc-ring r1"></span><span class="hc-ring r2"></span><span class="hc-ring r3"></span><span class="hc-core"></span>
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
        <img src="{{LOGO}}" alt="SyntexHyperSoft">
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
    const canvas = $('hcFx');
    const ctx = canvas.getContext('2d');

    // ---------- частицы и искры ----------
    const fx = { w: 0, h: 0, dots: [], sparks: [], mx: -9999, my: -9999, raf: 0, running: false };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      fx.w = window.innerWidth;
      fx.h = window.innerHeight;
      canvas.width = fx.w * dpr;
      canvas.height = fx.h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = REDUCED ? 0 : Math.min(90, Math.floor((fx.w * fx.h) / 12000));
      fx.dots = Array.from({ length: n }, () => ({
        x: Math.random() * fx.w, y: Math.random() * fx.h,
        vx: rand(-0.22, 0.22), vy: rand(-0.22, 0.22),
        r: rand(0.8, 2.2), c: COLORS[(Math.random() * COLORS.length) | 0]
      }));
    }

    function frame() {
      ctx.clearRect(0, 0, fx.w, fx.h);
      const dots = fx.dots;
      for (const d of dots) {
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0) d.x = fx.w; else if (d.x > fx.w) d.x = 0;
        if (d.y < 0) d.y = fx.h; else if (d.y > fx.h) d.y = 0;
      }
      ctx.lineWidth = 0.6;
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j];
          const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < 7000) {
            ctx.strokeStyle = `rgba(125,211,252,${(0.2 * (1 - d2 / 7000)).toFixed(3)})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const mx = a.x - fx.mx, my = a.y - fx.my, m2 = mx * mx + my * my;
        if (m2 < 20000) {
          ctx.strokeStyle = `rgba(167,139,250,${(0.5 * (1 - m2 / 20000)).toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(fx.mx, fx.my); ctx.stroke();
        }
      }
      for (const d of dots) {
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = d.c;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      }
      fx.sparks = fx.sparks.filter(p => p.life > 0);
      for (const p of fx.sparks) {
        p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy = p.vy * 0.96 + 0.04; p.life -= 0.018;
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.4 + p.life), 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      fx.raf = requestAnimationFrame(frame);
    }

    function burst(x, y, n, colors) {
      if (REDUCED) return;
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2, sp = rand(2, 9);
        fx.sparks.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: rand(1.2, 3),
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
    }

    window.addEventListener('resize', () => { if (fx.running) resize(); });

    // 3D-наклон карточки за курсором
    root.addEventListener('pointermove', e => {
      fx.mx = e.clientX; fx.my = e.clientY;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - (r.left + r.width / 2)) / r.width;
      const py = (e.clientY - (r.top + r.height / 2)) / r.height;
      card.style.setProperty('--ry', (px * 14).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-py * 12).toFixed(2) + 'deg');
    });

    // ---------- логика проверки (как раньше) ----------
    // Проверка идёт, пока иконка (логотип в футере) не загрузится полностью.
    function logoReady() {
      return new Promise(resolve => {
        const finish = () => {
          const reveal = () => { logo.classList.add('ready'); resolve(); };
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
