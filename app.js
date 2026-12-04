// 1. Organic Canvas Background
(() => {
  const mq = matchMedia('(prefers-reduced-motion: reduce)'), canvas = document.getElementById('shapes-canvas');
  let reduce = mq.matches;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const shapes = [
    { type: 'clover', lobes: 10, x: .15, y: .20, r: .22, c: '--md-sys-color-primary-container', a: .28, rot: .4, spR: .0018, ph: 0, spPh: .011, ampX: 28, ampY: 24, wave: .08 },
    { type: 'pill',              x: .85, y: .22, r: .20, c: '--md-sys-color-tertiary-container', a: .25, rot: .55, spR: -.0015, ph: 1.8, spPh: .013, ampX: 24, ampY: 26 },
    { type: 'clover', lobes: 7,  x: .88, y: .68, r: .23, c: '--md-sys-color-secondary-container', a: .26, rot: -.8, spR: .0016, ph: 3.5, spPh: .010, ampX: 26, ampY: 30, wave: .075 },
    { type: 'clover', lobes: 4,  x: .14, y: .80, r: .21, c: '--md-sys-color-surface-container-high', a: .38, rot: 1.1, spR: -.0017, ph: 5.2, spPh: .012, ampX: 25, ampY: 22, wave: .065 }
  ];
  let w = 0, h = 0, rafId = 0, colors = {};
  const updateColors = () => { const s = getComputedStyle(document.documentElement); shapes.forEach(sh => colors[sh.c] = s.getPropertyValue(sh.c).trim() || '#2E5330'); };
  const render = () => {
    ctx.clearRect(0, 0, w, h); const minDim = Math.min(w, h);
    for (const s of shapes) {
      if (!reduce) { s.rot += s.spR; s.ph += s.spPh; }
      const cx = s.x * w + Math.cos(s.ph) * s.ampX, cy = s.y * h + Math.sin(s.ph * .85) * s.ampY, r = Math.max(100, minDim * s.r);
      const scale = 1 + Math.sin(s.ph * 1.2) * 0.045;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(s.rot); ctx.scale(scale, scale); ctx.fillStyle = colors[s.c]; ctx.globalAlpha = s.a; ctx.beginPath();
      if (s.type === 'pill') {
        const pw = r * 1.5, ph = r * .75;
        if (typeof ctx.roundRect === 'function') ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2);
        else ctx.rect(-pw / 2, -ph / 2, pw, ph);
      } else {
        const amp = r * s.wave * (.85 + .25 * Math.sin(s.ph));
        for (let i = 0; i <= 90; i++) { const th = (i / 90) * Math.PI * 2, rad = r + amp * Math.cos(s.lobes * th); ctx[i ? 'lineTo' : 'moveTo'](rad * Math.cos(th), rad * Math.sin(th)); }
      }
      ctx.fill(); ctx.restore();
    }
    if (!reduce && !document.hidden) rafId = requestAnimationFrame(render);
    else if (!reduce) rafId = 0;
  };
  const resize = () => { w = canvas.width = innerWidth; h = canvas.height = innerHeight; updateColors(); if (reduce) render(); };
  addEventListener('resize', resize); resize();
  if (!reduce) rafId = requestAnimationFrame(render);
  mq.addEventListener?.('change', e => {
    reduce = e.matches;
    if (reduce) { cancelAnimationFrame(rafId); rafId = 0; render(); }
    else if (!document.hidden && !rafId) rafId = requestAnimationFrame(render);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(rafId); rafId = 0; }
    else if (reduce) render();
    else if (!rafId) rafId = requestAnimationFrame(render);
  });
  const syncDock = () => document.getElementById('topbar')?.classList.toggle('docked', scrollY > 8);
  syncDock();
  addEventListener('scroll', syncDock, { passive: true });
})();

// 2. Reveal Animations & i18n
(() => {
  const LANGS = ['ru', 'en', 'lb'];
  const io = ('IntersectionObserver' in window) && new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18 });
  document.querySelectorAll('.reveal').forEach(el => (!io || !el.offsetParent) ? el.classList.add('in') : io.observe(el));
  const I18N = {
    title: { ru: 'kotpro203 — bio', en: 'kotpro203 — bio', lb: 'kotpro203 — bio' }, skip: { ru: 'Перейти к содержимому', en: 'Skip to content', lb: 'Gitt op den Inhalt' },
    'hero-sub': { ru: 'Просто страница со ссылками на меня', en: 'Just a page with links to me', lb: 'Just eng Säit mat Linken op mech' }, 'meta-desc': { ru: 'kotpro203 — просто страница со ссылками на меня', en: 'kotpro203 — just a page with links to me', lb: 'kotpro203 — just eng Säit mat Linken op mech' }
  };
  let lang = 'ru';
  try { const s = localStorage.getItem('bio-lang'); if (LANGS.includes(s)) lang = s; } catch (_) {}
  const btn = document.getElementById('langBtn'), menu = document.getElementById('langMenu');
  if (!btn || !menu) return;
  const setOpen = v => { menu.hidden = !v; btn.setAttribute('aria-expanded', v); };
  btn.onclick = e => { e.stopPropagation(); setOpen(menu.hidden); };
  btn.onkeydown = e => { if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); setOpen(true); (menu.querySelector('[aria-selected="true"]') || menu.querySelector('.menu-item'))?.focus(); } };
  document.addEventListener('pointerdown', e => { if (!e.target.closest?.('.lang-w')) setOpen(false); });
  document.querySelector('.lang-w')?.addEventListener('focusout', e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setOpen(false); btn.focus(); } });
  menu.onkeydown = e => {
    const items = [...menu.querySelectorAll('.menu-item')], i = items.indexOf(document.activeElement);
    const k = { ArrowDown: (i + 1) % items.length, ArrowUp: (i - 1 + items.length) % items.length, Home: 0, End: items.length - 1 }[e.key];
    if (k !== undefined) { e.preventDefault(); items[k]?.focus(); }
  };
  const apply = () => {
    document.documentElement.lang = lang; document.getElementById('langCur').textContent = lang.toUpperCase(); document.title = I18N.title[lang];
    document.querySelector('meta[name="description"]')?.setAttribute('content', I18N['meta-desc'][lang]); document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', I18N['meta-desc'][lang]); document.getElementById('ogDesc')?.setAttribute('content', I18N['meta-desc'][lang]);
    document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = I18N[el.dataset.i18n]?.[lang] || el.textContent);
    btn.setAttribute('aria-label', (lang === 'lb' ? 'Sprooch' : (lang === 'en' ? 'Language' : 'Язык')) + ': ' + lang.toUpperCase());
    document.querySelector('.hero')?.setAttribute('aria-label', lang === 'lb' ? 'Iwwer mech' : (lang === 'en' ? 'About me' : 'Обо мне'));
    document.querySelector('.grid')?.setAttribute('aria-label', lang === 'lb' ? 'Linken' : (lang === 'en' ? 'Links' : 'Ссылки'));
    menu.querySelectorAll('.menu-item').forEach(b => b.setAttribute('aria-selected', b.dataset.lang === lang ? 'true' : 'false'));
    window.dispatchEvent(new CustomEvent('bio-lang', { detail: lang }));
  };
  menu.querySelectorAll('.menu-item').forEach(b => b.onclick = () => {
    if (!LANGS.includes(b.dataset.lang)) return;
    lang = b.dataset.lang;
    try { localStorage.setItem('bio-lang', lang); } catch (_) {}
    apply(); setOpen(false); btn.focus();
  });
  apply();
})();

// 3. Audio Player Logic
(() => {
  const audio = document.getElementById('audioEl'), playBtn = document.getElementById('playBtn'), playIco = document.getElementById('playIco');
  const progressBar = document.getElementById('progressBar'), progressFill = document.getElementById('progressFill'), curTime = document.getElementById('curTime'), durTime = document.getElementById('durTime');
  const muteBtn = document.getElementById('muteBtn'), muteIco = document.getElementById('muteIco'), playerCard = document.getElementById('playerCard');
  if (!audio || !playBtn) return;
  const STRINGS = {
    ru: { player: 'Музыкальный плеер', seek: 'Перемотка', play: 'Воспроизвести', pause: 'Пауза', mute: 'Выключить звук', unmute: 'Включить звук' },
    en: { player: 'Music player', seek: 'Seek', play: 'Play', pause: 'Pause', mute: 'Mute', unmute: 'Unmute' },
    lb: { player: 'Musekspiller', seek: 'Spull', play: 'Ofspillen', pause: 'Paus', mute: 'Toun ausmaachen', unmute: 'Toun umaachen' }
  };
  const getS = k => (STRINGS[document.documentElement.lang] || STRINGS.ru)[k];
  const hasDur = () => Number.isFinite(audio.duration) && audio.duration > 0;
  const fmt = s => (!s || !Number.isFinite(s) || s <= 0) ? '0:00' : Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const updatePlayState = p => { playIco.querySelector('use')?.setAttribute('href', p ? '#i-pause' : '#i-play'); playBtn.setAttribute('aria-label', p ? getS('pause') : getS('play')); };
  const updateMuteState = () => { muteIco.querySelector('use')?.setAttribute('href', audio.muted ? '#i-volume-off' : '#i-volume-up'); muteBtn.setAttribute('aria-label', audio.muted ? getS('unmute') : getS('mute')); };
  const updateLabels = () => { playerCard?.setAttribute('aria-label', getS('player')); progressBar?.setAttribute('aria-label', getS('seek')); updatePlayState(!audio.paused); updateMuteState(); };
  window.addEventListener('bio-lang', updateLabels);

  playBtn.onclick = () => audio.paused ? audio.play().then(() => updatePlayState(true)).catch(() => {}) : (audio.pause(), updatePlayState(false));
  audio.onplay = () => updatePlayState(true); audio.onpause = () => updatePlayState(false);
  audio.onended = () => { updatePlayState(false); progressFill.style.width = '0%'; curTime.textContent = '0:00'; progressBar.setAttribute('aria-valuenow', 0); };
  audio.onloadedmetadata = audio.ondurationchange = () => durTime.textContent = fmt(audio.duration); if (audio.readyState >= 1) durTime.textContent = fmt(audio.duration);

  let dragging = false;
  const getPos = e => { const r = progressBar.getBoundingClientRect(); return r.width > 0 ? Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) : 0; };
  const updateProg = pos => { if (!hasDur()) return; const pct = pos * 100; progressFill.style.width = pct + '%'; curTime.textContent = fmt(pos * audio.duration); progressBar.setAttribute('aria-valuenow', Math.round(pct)); };
  progressBar.onpointerdown = e => { if ((e.pointerType === 'mouse' && e.button !== 0) || !hasDur()) return; dragging = true; try { progressBar.setPointerCapture(e.pointerId); } catch (_) {} updateProg(getPos(e)); };
  progressBar.onpointermove = e => { if (dragging) updateProg(getPos(e)); };
  progressBar.onpointerup = e => { if (dragging) { dragging = false; try { progressBar.releasePointerCapture(e.pointerId); } catch (_) {} if (hasDur()) { const pos = getPos(e); audio.currentTime = pos * audio.duration; updateProg(pos); } } };
  progressBar.onpointercancel = e => { if (dragging) { dragging = false; try { progressBar.releasePointerCapture(e.pointerId); } catch (_) {} if (hasDur()) updateProg(audio.ended ? 0 : audio.currentTime / audio.duration); } };
  progressBar.onkeydown = e => {
    if (!hasDur()) return;
    const dt = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
    if (dt) { e.preventDefault(); const base = audio.ended ? 0 : audio.currentTime; audio.currentTime = Math.max(0, Math.min(audio.duration, base + dt)); updateProg(audio.currentTime / audio.duration); }
    else if (e.key === 'Home') { e.preventDefault(); audio.currentTime = 0; updateProg(0); }
    else if (e.key === 'End') { e.preventDefault(); audio.currentTime = audio.duration; updateProg(1); }
  };
  audio.ontimeupdate = () => { if (!dragging && !audio.ended && hasDur()) { const pct = (audio.currentTime / audio.duration) * 100; progressFill.style.width = pct + '%'; curTime.textContent = fmt(audio.currentTime); progressBar.setAttribute('aria-valuenow', Math.round(pct)); } };
  muteBtn.onclick = () => { audio.muted = !audio.muted; updateMuteState(); };
  updateLabels();
})();

const unpreload = () => requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove('preload')));
document.readyState === 'complete' ? unpreload() : (addEventListener('load', unpreload, { once: true }), setTimeout(unpreload, 1500));
