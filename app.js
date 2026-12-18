(() => {
  const $ = id => document.getElementById(id), q = s => document.querySelector(s), qa = s => document.querySelectorAll(s);
  const T = {
    ru: { skip: 'Перейти к содержимому', sub: 'Просто страница со ссылками на меня', lang: 'Язык', hero: 'Обо мне', links: 'Ссылки', player: 'Музыкальный плеер', seek: 'Перемотка', play: 'Воспроизвести', pause: 'Пауза', mute: 'Выключить звук', unmute: 'Включить звук', audioUnavailable: 'Аудио недоступно' },
    en: { skip: 'Skip to content', sub: 'Just a page with links to me', lang: 'Language', hero: 'About me', links: 'Links', player: 'Music player', seek: 'Seek', play: 'Play', pause: 'Pause', mute: 'Mute', unmute: 'Unmute', audioUnavailable: 'Audio unavailable' },
    lb: { skip: 'Gitt op den Inhalt', sub: 'Just eng Säit mat Linken op mech', lang: 'Sprooch', hero: 'Iwwer mech', links: 'Linken', player: 'Musekspiller', seek: 'Spull', play: 'Ofspillen', pause: 'Paus', mute: 'Toun ausmaachen', unmute: 'Toun umaachen', audioUnavailable: 'Audio net verfügbar' }
  };
  const hasLang = k => Object.hasOwn(T, k);

  // Canvas background & sticky topbar
  const mq = matchMedia('(prefers-reduced-motion: reduce)'), c = $('shapes-canvas'), ctx = c?.getContext('2d');
  if (ctx) {
    let red = mq.matches, w = 0, h = 0, raf = 0, last = 0;
    const st = getComputedStyle(document.documentElement);
    const sh = [
      [10, .15, .2, .22, '--pc', .28, .4, .0018, 0, .011, 28, 24, .08],
      [0, .85, .22, .2, '--tc', .25, .55, -.0015, 1.8, .013, 24, 26, 0],
      [7, .88, .68, .23, '--sc', .26, -.8, .0016, 3.5, .01, 26, 30, .075],
      [4, .14, .8, .21, '--sh', .38, 1.1, -.0017, 5.2, .012, 25, 22, .065]
    ].map(([l, x, y, r, cv, a, rt, sr, ph, sp, ax, ay, wv]) => ({
      l, x, y, r, col: st.getPropertyValue(cv).trim() || '#2E5330', a, rt, sr, ph, sp, ax, ay, wv,
      pts: l ? Array.from({ length: 91 }, (_, i) => { const th = i / 90 * Math.PI * 2; return [Math.cos(th), Math.sin(th), Math.cos(l * th)]; }) : null
    }));
    const draw = (ts, step = true) => {
      ctx.clearRect(0, 0, w, h);
      const md = Math.min(w, h), dt = step && !red && last ? Math.min(50, ts - last) / 8.333 : 1;
      if (step && !red) last = ts;
      for (const s of sh) {
        if (step && !red) { s.rt += s.sr * dt; s.ph += s.sp * dt; }
        const r = Math.max(100, md * s.r), sc = 1 + Math.sin(s.ph * 1.2) * .045;
        ctx.save(); ctx.translate(s.x * w + Math.cos(s.ph) * s.ax, s.y * h + Math.sin(s.ph * .85) * s.ay); ctx.rotate(s.rt); ctx.scale(sc, sc);
        ctx.fillStyle = s.col; ctx.globalAlpha = s.a; ctx.beginPath();
        if (!s.pts) { const pw = r * 1.5, ph = r * .75; ctx.roundRect ? ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2) : ctx.rect(-pw / 2, -ph / 2, pw, ph); }
        else { const amp = r * s.wv * (.85 + .25 * Math.sin(s.ph)); for (let i = 0; i < s.pts.length; i++) { const [cx, sy, cl] = s.pts[i], rd = r + amp * cl; ctx[i ? 'lineTo' : 'moveTo'](rd * cx, rd * sy); } }
        ctx.fill(); ctx.restore();
      }
      if (step) raf = !red && !document.hidden ? requestAnimationFrame(draw) : 0;
    };
    const sync = () => {
      if (document.hidden || red) { cancelAnimationFrame(raf); raf = 0; last = 0; if (!document.hidden && red) draw(0, false); }
      else if (!raf) raf = requestAnimationFrame(draw);
    };
    const resize = () => { w = c.width = c.clientWidth || innerWidth; h = c.height = c.clientHeight || innerHeight; draw(0, false); };
    addEventListener('resize', resize); resize(); sync();
    mq.addEventListener?.('change', e => { red = e.matches; sync(); });
    document.addEventListener('visibilitychange', sync);
  }
  const dock = () => $('topbar')?.classList.toggle('docked', scrollY > 8);
  dock(); addEventListener('scroll', dock, { passive: true });

  // Reveal & i18n
  document.documentElement.classList.add('js');
  let lang = 'ru';
  try { const s = localStorage.getItem('bio-lang'); if (hasLang(s)) lang = s; } catch {}
  const io = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: .18 });
  qa('.reveal').forEach(el => !io || !el.offsetParent ? el.classList.add('in') : io.observe(el));

  const btn = $('langBtn'), menu = $('langMenu');
  if (btn && menu) {
    const open = v => { menu.hidden = !v; btn.setAttribute('aria-expanded', v); };
    btn.onclick = e => { e.stopPropagation(); open(menu.hidden); };
    btn.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(true); (menu.querySelector('[aria-selected="true"]') || menu.querySelector('.menu-item'))?.focus(); } };
    document.addEventListener('pointerdown', e => !menu.hidden && !e.target.closest?.('.lang-w') && open(false));
    q('.lang-w')?.addEventListener('focusout', e => !menu.hidden && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && open(false));
    addEventListener('keydown', e => e.key === 'Escape' && !menu.hidden && (open(false), btn.focus()));
    menu.onkeydown = e => {
      const its = [...menu.querySelectorAll('.menu-item')], i = its.indexOf(document.activeElement);
      const k = { ArrowDown: (i + 1) % its.length, ArrowUp: (i - 1 + its.length) % its.length, Home: 0, End: its.length - 1 }[e.key];
      if (k !== undefined) { e.preventDefault(); its[k]?.focus(); }
    };
    const apply = () => {
      const d = T[lang], desc = `kotpro203 — ${d.sub[0].toLowerCase()}${d.sub.slice(1)}`;
      document.documentElement.lang = lang; $('langCur').textContent = lang.toUpperCase(); document.title = 'kotpro203 — bio';
      ['meta[name="description"]', 'meta[name="twitter:description"]', '#ogDesc'].forEach(s => q(s)?.setAttribute('content', desc));
      qa('[data-i18n]').forEach(el => { const k = el.dataset.i18n; el.textContent = d[k === 'hero-sub' ? 'sub' : k] || el.textContent; });
      btn.setAttribute('aria-label', `${d.lang}: ${lang.toUpperCase()}`);
      q('.hero')?.setAttribute('aria-label', d.hero); q('.grid')?.setAttribute('aria-label', d.links);
      menu.querySelectorAll('.menu-item').forEach(b => b.setAttribute('aria-selected', String(b.dataset.lang === lang)));
      dispatchEvent(new CustomEvent('bio-lang', { detail: lang }));
    };
    menu.querySelectorAll('.menu-item').forEach(b => b.onclick = () => {
      if (!hasLang(b.dataset.lang)) return;
      lang = b.dataset.lang; try { localStorage.setItem('bio-lang', lang); } catch {} apply(); open(false); btn.focus();
    });
    apply();
  }

  // Audio player
  const a = $('audioEl'), pb = $('playBtn'), pi = $('playIco'), bar = $('progressBar'), fill = $('progressFill'), ct = $('curTime'), dt = $('durTime'), mb = $('muteBtn'), mi = $('muteIco'), pc = $('playerCard'), status = $('playerStatus');
  if (a && pb) {
    const S = () => { const l = document.documentElement.lang; return hasLang(l) ? T[l] : T.ru; }, hasDur = () => Number.isFinite(a.duration) && a.duration > 0;
    const fmt = s => !s || !Number.isFinite(s) || s <= 0 ? '0:00' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    const updPlay = p => { pi.querySelector('use')?.setAttribute('href', p ? '#i-pause' : '#i-play'); pb.setAttribute('aria-label', S()[p ? 'pause' : 'play']); };
    const updMute = () => { mi.querySelector('use')?.setAttribute('href', a.muted ? '#i-volume-off' : '#i-volume-up'); mb.setAttribute('aria-label', S()[a.muted ? 'unmute' : 'mute']); };
    const updLbl = () => { pc?.setAttribute('aria-label', S().player); bar?.setAttribute('aria-label', S().seek); updPlay(!a.paused && !a.ended); updMute(); if (status) status.textContent = a.error ? S().audioUnavailable : ''; };
    addEventListener('bio-lang', updLbl);

    const setProg = p => { if (!hasDur()) return; fill.style.width = `${p * 100}%`; ct.textContent = fmt(p * a.duration); bar.setAttribute('aria-valuenow', Math.round(p * 100)); };
    let pid = null;
    const syncProgress = () => { if (pid === null && !a.error && hasDur()) setProg(Math.max(0, Math.min(1, a.currentTime / a.duration))); };
    pb.onclick = () => {
      if (!a.paused) { a.pause(); return; }
      if (a.ended || (hasDur() && a.currentTime >= a.duration)) a.currentTime = 0;
      a.play().catch(() => {}); // Playback events, not a queued promise, own the UI state.
    };
    const syncPlayback = () => updPlay(!a.paused && !a.ended);
    a.onplay = a.onpause = syncPlayback;
    a.onended = () => { syncPlayback(); syncProgress(); };
    const syncAvailability = () => {
      const unavailable = !!a.error, seekable = hasDur() && !unavailable;
      pb.disabled = mb.disabled = unavailable;
      bar.setAttribute('aria-disabled', String(!seekable));
      bar.tabIndex = seekable ? 0 : -1;
      dt.textContent = seekable ? fmt(a.duration) : '--:--';
      if (seekable) syncProgress();
      else {
        const captured = pid;
        pid = null;
        if (captured !== null) { try { bar.releasePointerCapture(captured); } catch {} }
        fill.style.width = '0%'; ct.textContent = '0:00'; bar.setAttribute('aria-valuenow', 0);
      }
      updLbl();
    };
    a.onloadedmetadata = a.ondurationchange = a.onerror = a.onemptied = syncAvailability;
    const posOf = e => { const r = bar.getBoundingClientRect(); return r.width > 0 ? Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) : 0; };
    const endDrag = e => { if (pid !== e.pointerId) return; pid = null; try { bar.releasePointerCapture(e.pointerId); } catch {} syncProgress(); };
    bar.onpointerdown = e => { if (pid !== null || e.pointerType === 'mouse' && e.button !== 0 || a.error || !hasDur()) return; pid = e.pointerId; try { bar.setPointerCapture(pid); } catch {} setProg(posOf(e)); };
    bar.onpointermove = e => { if (pid === e.pointerId) setProg(posOf(e)); };
    bar.onpointerup = e => { if (pid !== e.pointerId || e.pointerType === 'mouse' && e.button !== 0) return; pid = null; try { bar.releasePointerCapture(e.pointerId); } catch {} if (hasDur()) { const p = posOf(e); a.currentTime = p * a.duration; setProg(p); } };
    bar.onpointercancel = bar.onlostpointercapture = endDrag;
    bar.onkeydown = e => {
      if (a.error || !hasDur()) return;
      const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
      if (d) { e.preventDefault(); a.currentTime = Math.max(0, Math.min(a.duration, a.currentTime + d)); setProg(a.currentTime / a.duration); }
      else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); const end = e.key === 'End'; a.currentTime = end ? a.duration : 0; setProg(+end); }
    };
    a.ontimeupdate = a.onseeked = syncProgress;
    mb.onclick = () => { a.muted = !a.muted; updMute(); };
    syncAvailability();
  }

  const cover = q('.player-cover');
  if (cover) {
    const hideBrokenCover = () => { cover.hidden = true; };
    cover.addEventListener('error', hideBrokenCover, { once: true });
    if (cover.complete && !cover.naturalWidth) hideBrokenCover();
  }

  const unpreload = () => requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove('preload')));
  document.readyState === 'complete' ? unpreload() : (addEventListener('load', unpreload, { once: true }), setTimeout(unpreload, 1500));
})();
