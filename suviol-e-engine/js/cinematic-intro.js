/* ============================================================================
   [2027-01-01] SUVIOL E-SUPERVISION · 시네마틱 오프닝 모달 (7.5초 · 1280x720 · AAC 스테레오)
   · 대시보드 배너 위 「▶ 오프닝」 버튼 → 2.39:1 레터박스 → 배너 16:9 로 스르륵 걷히는 영화 오프닝 모달 재생
   · 기본 볼륨 35% · 음소거 토글 · 볼륨 슬라이더 · 닫기(✕ / Esc / 배경 클릭 / 영상 끝) · '다음부터 오프닝 생략' 체크
   · 세션 첫 대시보드 진입 시 1회 자동 재생(생략 체크 시 미재생 · 자동재생 차단 시 음소거 폴백 → 그래도 막히면 ▶ 버튼 표시)
   · 잠금 화면(se-locked) 동안에는 절대 열지 않음 · 영상 오류 시 조용히 닫고 배너 유지 · 외부 CDN 0
   ========================================================================== */
(function () {
  'use strict';
  if (window.__ESUPCinema) return;
  var PREF_KEY = 'esup_cinematic_intro_prefs_v1';
  var AUTO_KEY = 'esup_cinematic_intro_auto_v1';
  var DUR = 7.5;
  var ST = { open: false, srcSet: false, autoTried: false, autoT: 0, raf: 0, lastFocus: null, prefs: { mute: false, vol: 35, skip: false }, pollN: 0 };

  function $(id) { return document.getElementById(id); }
  function clamp(v, a, b) { v = Number(v); if (!isFinite(v)) v = a; return Math.max(a, Math.min(b, v)); }
  function prefsLoad() {
    var d = { mute: false, vol: 35, skip: false };
    try { var raw = localStorage.getItem(PREF_KEY); if (raw) { var o = JSON.parse(raw); if (o && typeof o === 'object') { d.mute = !!o.mute; d.vol = Math.round(clamp(o.vol, 0, 100)); d.skip = !!o.skip; } } } catch (e) {}
    return d;
  }
  function prefsSave() { ST.prefs = { mute: !!ST.prefs.mute, vol: Math.round(clamp(ST.prefs.vol, 0, 100)), skip: !!ST.prefs.skip }; try { localStorage.setItem(PREF_KEY, JSON.stringify(ST.prefs)); } catch (e) {} }

  function injectCss() {
    if ($('esup-cine-css')) return;
    var s = document.createElement('style'); s.id = 'esup-cine-css';
    s.textContent = [
      /* 배너 위 ▶ 오프닝 버튼 */
      '.esup-ops-banner .esup-ops-intro{position:absolute;left:8px;top:8px;z-index:3;display:inline-flex;align-items:center;gap:4px;min-height:26px!important;min-width:0!important;padding:0 10px;border-radius:8px;border:1px solid rgba(53,217,255,.55);background:rgba(4,12,22,.78);color:#d6f4ff;font-size:11px;font-weight:800;letter-spacing:.02em;line-height:1;cursor:pointer;white-space:nowrap}',
      '.esup-ops-banner .esup-ops-intro:hover{border-color:#35d9ff;color:#fff;background:rgba(8,30,48,.9)}',
      '.esup-ops-banner .esup-ops-intro:focus-visible{outline:2px solid #35d9ff;outline-offset:2px}',
      '@media (max-width:640px){.esup-ops-banner .esup-ops-intro{min-height:24px!important;padding:0 8px;font-size:10px;left:6px;top:6px}}',
      /* 모달 */
      '.esup-cine-wrap{position:fixed;inset:0;z-index:4000;display:flex;align-items:center;justify-content:center;padding:14px;background:radial-gradient(120% 100% at 50% 40%,rgba(3,10,20,.80),rgba(1,4,10,.95));opacity:0;transition:opacity .32s ease;font-family:var(--sans,"Noto Sans KR",system-ui,sans-serif)}',
      '.esup-cine-wrap[hidden]{display:none!important}',
      '.esup-cine-wrap.on{opacity:1}',
      '.esup-cine-back{position:absolute;inset:0;background:transparent}',
      '.esup-cine-box{position:relative;width:min(96vw,1280px,calc((100vh - 96px) * 16 / 9));aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#01050b;border:1px solid rgba(120,190,240,.28);box-shadow:0 30px 80px rgba(0,0,0,.75),0 0 0 1px rgba(0,0,0,.6);transform:scale(.985);transition:transform .36s cubic-bezier(.2,.7,.2,1)}',
      '.esup-cine-wrap.on .esup-cine-box{transform:none}',
      '.esup-cine-box:focus{outline:none}',
      '.esup-cine-vid{position:absolute;inset:0;width:100%;height:100%;display:block;object-fit:contain;background:#01050b}',
      '.esup-cine-vid::-webkit-media-controls{display:none!important}',
      '.esup-cine-top{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 11px;pointer-events:none;z-index:3}',
      '.esup-cine-brand{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:900;letter-spacing:.16em;color:#e3f6ff;text-shadow:0 1px 8px rgba(0,0,0,.75);white-space:nowrap;min-width:0}',
      '.esup-cine-brand i{width:6px;height:6px;border-radius:50%;background:#35d9ff;box-shadow:0 0 10px #35d9ff;flex:none}',
      '.esup-cine-brand span{font-weight:600;letter-spacing:.06em;font-size:9.5px;color:#8fb9d8;overflow:hidden;text-overflow:ellipsis}',
      '.esup-cine-ctl{display:flex;align-items:center;gap:5px;pointer-events:auto;flex:none}',
      '.esup-cine-wrap .esup-cine-btn{display:inline-flex;align-items:center;justify-content:center;min-height:28px!important;min-width:0!important;padding:0 10px;border-radius:8px;border:1px solid rgba(53,217,255,.45);background:rgba(4,12,22,.78);color:#d6f4ff;font-size:11px;font-weight:800;line-height:1;cursor:pointer;white-space:nowrap}',
      '.esup-cine-wrap .esup-cine-btn:hover{border-color:#35d9ff;color:#fff}',
      '.esup-cine-wrap .esup-cine-btn:focus-visible{outline:2px solid #35d9ff;outline-offset:2px}',
      '.esup-cine-close{border-color:rgba(245,165,36,.6);color:#ffe2ae}',
      '.esup-cine-vol{display:inline-flex;align-items:center}',
      '.esup-cine-wrap .esup-cine-vol input{width:80px!important;height:22px!important;min-height:0!important;min-width:0!important;margin:0;accent-color:#35d9ff;cursor:pointer}',
      '.esup-cine-volv{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:10px;color:#a9d6ea;min-width:30px;text-align:right}',
      '.esup-cine-opt{position:absolute;right:12px;bottom:10px;z-index:4;display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:700;color:#bfe0ef;text-shadow:0 1px 6px rgba(0,0,0,.8);cursor:pointer;white-space:nowrap}',
      '.esup-cine-wrap .esup-cine-opt input{accent-color:#35d9ff;width:14px!important;height:14px!important;min-height:0!important;min-width:0!important;margin:0;cursor:pointer}',
      '.esup-cine-prog{position:absolute;left:0;right:0;bottom:0;height:2px;background:rgba(60,190,255,.18);z-index:4;pointer-events:none}',
      '.esup-cine-prog i{display:block;height:100%;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#1f8fd0,#35d9ff,#d8f6ff)}',
      '.esup-cine-wrap .esup-cine-playbig{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:5;display:none;align-items:center;justify-content:center;gap:8px;min-height:54px!important;padding:0 22px;border-radius:999px;border:1px solid rgba(53,217,255,.6);background:rgba(4,16,26,.86);color:#e6f8ff;font-size:15px;font-weight:900;cursor:pointer}',
      '.esup-cine-wrap .esup-cine-playbig.on{display:inline-flex}',
      '.esup-cine-wrap .esup-cine-playbig:hover{border-color:#35d9ff}',
      '.esup-cine-msg{position:absolute;left:0;right:0;bottom:40px;text-align:center;font-size:12px;font-weight:700;color:#9fc4e2;z-index:5;pointer-events:none;display:none}',
      '.esup-cine-msg.on{display:block}',
      '@media (max-width:640px){',
      ' .esup-cine-brand span{display:none}.esup-cine-brand{font-size:10px}',
      ' .esup-cine-ctl{gap:4px}.esup-cine-wrap .esup-cine-btn{min-height:26px!important;min-width:0!important;padding:0 8px;font-size:10px}',
      ' .esup-cine-wrap .esup-cine-vol input{width:54px!important}.esup-cine-volv{display:none}',
      ' .esup-cine-opt{right:8px;bottom:7px;font-size:10px}',
      '}',
      '@media (prefers-reduced-motion:reduce){.esup-cine-wrap,.esup-cine-box{transition:none}}',
      '@media print{.esup-cine-wrap{display:none!important}}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(s);
  }

  function syncUi() {
    var p = ST.prefs, mb = $('esupCineMute'), v = $('esupCineVol'), vv = $('esupCineVolV'), chk = $('esupCineSkipChk');
    var vidM = $('esupCineVid'); var muteNow = (ST.open && vidM && vidM.muted) ? true : !!p.mute;
    if (mb) { mb.textContent = muteNow ? '🔇' : '🔊'; mb.setAttribute('aria-pressed', muteNow ? 'true' : 'false'); var tt = muteNow ? '소리 켜기' : '소리 끄기'; mb.setAttribute('title', tt); mb.setAttribute('aria-label', tt); }
    if (v && String(v.value) !== String(p.vol)) v.value = p.vol;
    if (vv) vv.textContent = p.vol + '%';
    if (chk) chk.checked = !!p.skip;
  }
  function applyAudio() {
    var vid = $('esupCineVid'); if (!vid) return;
    try { vid.volume = Math.max(0, Math.min(1, ST.prefs.vol / 100)); vid.muted = !!ST.prefs.mute; } catch (e) {}
  }
  function progTick() {
    if (!ST.open) return;
    var vid = $('esupCineVid'), pr = $('esupCineProg');
    if (vid && pr) {
      var d = (isFinite(vid.duration) && vid.duration > 0) ? vid.duration : DUR;
      pr.style.transform = 'scaleX(' + Math.max(0, Math.min(1, (vid.currentTime || 0) / d)).toFixed(4) + ')';
    }
    ST.raf = requestAnimationFrame(progTick);
  }

  function ensureSrc() {
    var vid = $('esupCineVid'); if (!vid || ST.srcSet) return vid;
    var src = vid.getAttribute('data-src') || '';
    if (src) {
      try { vid.src = src; } catch (e) { return vid; }
      try { vid.load(); } catch (e2) {}
      ST.srcSet = true;
    }
    return vid;
  }

  function open(opts) {
    opts = opts || {};
    var wrap = $('esupCineWrap'), box = $('esupCineBox'), vid = $('esupCineVid');
    if (!wrap || !box || !vid) return false;
    if (ST.open) return true;
    injectCss();
    ST.prefs = prefsLoad();
    ST.open = true; ST.lastFocus = document.activeElement;
    syncUi();
    wrap.hidden = false;
    requestAnimationFrame(function () { try { wrap.classList.add('on'); } catch (e) {} });
    ensureSrc();
    if (!opts.auto) { try { vid.muted = !!ST.prefs.mute; } catch (eM) {} }
    applyAudio();
    try { vid.currentTime = 0; } catch (e0) {}
    var big = $('esupCinePlayBig'), msg = $('esupCineMsg');
    if (big) big.classList.remove('on');
    if (msg) msg.classList.remove('on');
    try { var app = $('app'); if (app && !document.documentElement.classList.contains('se-locked')) app.inert = true; } catch (e1) {}
    var doTryPlay = function (mutedFirst) {
      try {
        if (mutedFirst) vid.muted = true;
        var pr = vid.play();
        if (pr && pr.catch) pr.catch(function () {
          if (!mutedFirst && !vid.muted) {
            /* 소리 있는 자동재생 차단 → 음소거로 한 번 더 시도(배너 루프와 동일한 폴백) */
            try { vid.muted = true; syncUi(); var p2 = vid.play(); if (p2 && p2.catch) p2.catch(function () { showBig(); }); } catch (e3) { showBig(); }
          } else showBig();
        });
      } catch (e) { showBig(); }
    };
    function showBig() {
      var bigEl = $('esupCinePlayBig'), msgEl = $('esupCineMsg');
      if (bigEl) bigEl.classList.add('on');
      if (msgEl) { msgEl.textContent = '브라우저가 자동 재생을 막았습니다 · ▶ 를 눌러 재생하세요'; msgEl.classList.add('on'); }
    }
    if (opts.auto) { doTryPlay(true); setTimeout(function () { try { syncUi(); } catch (e) {} }, 60); } else { applyAudio(); syncUi(); doTryPlay(false); }
    try { box.focus({ preventScroll: true }); } catch (eF) { try { box.focus(); } catch (eF2) {} }
    try { cancelAnimationFrame(ST.raf); ST.raf = requestAnimationFrame(progTick); } catch (eR) {}
    return true;
  }

  function close() {
    var wrap = $('esupCineWrap'), vid = $('esupCineVid');
    if (!ST.open) return;
    ST.open = false;
    try { if (ST.raf) cancelAnimationFrame(ST.raf); ST.raf = 0; } catch (e) {}
    try { if (vid) { vid.pause(); } } catch (e2) {}
    if (wrap) { try { wrap.classList.remove('on'); } catch (e3) {} setTimeout(function () { try { if (!ST.open) wrap.hidden = true; } catch (e) {} }, 300); }
    try { var app = $('app'); if (app && !document.documentElement.classList.contains('se-locked')) app.inert = false; } catch (e4) {}
    try { if (ST.lastFocus && ST.lastFocus.focus) ST.lastFocus.focus({ preventScroll: true }); } catch (e5) {}
  }

  function bind() {
    var wrap = $('esupCineWrap'), vid = $('esupCineVid'), btn = $('esupIntroBtn');
    if (!wrap || !vid) return;
    if (btn) btn.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); open({ auto: false }); });
    wrap.addEventListener('click', function (ev) {
      var t = ev.target;
      if (t && t.closest) {
        var act = t.closest('[data-esup-cine]');
        if (act) {
          var k = act.getAttribute('data-esup-cine');
          if (k === 'close') { ev.preventDefault(); close(); return; }
          if (k === 'mute') { ev.preventDefault(); var vv = $('esupCineVid'); var curMuted = (vv && ST.open) ? !!vv.muted : !!ST.prefs.mute; ST.prefs.mute = !curMuted; prefsSave(); applyAudio(); syncUi(); return; }
          if (k === 'playbig') { ev.preventDefault(); var b = $('esupCinePlayBig'); if (b) b.classList.remove('on'); var m = $('esupCineMsg'); if (m) m.classList.remove('on'); ST.prefs.mute = false; prefsSave(); syncUi(); applyAudio(); try { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} return; }
        }
      }
      if (t && t.classList && (t.classList.contains('esup-cine-back') || t.classList.contains('esup-cine-wrap'))) close();
    });
    wrap.addEventListener('input', function (ev) {
      var t = ev.target;
      if (t && t.id === 'esupCineVol') { ST.prefs.vol = Math.round(clamp(t.value, 0, 100)); prefsSave(); syncUi(); applyAudio(); if (ST.prefs.mute && ST.prefs.vol > 0) { ST.prefs.mute = false; prefsSave(); syncUi(); applyAudio(); } }
    });
    wrap.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t && t.id === 'esupCineSkipChk') { ST.prefs.skip = !!t.checked; prefsSave(); }
    });
    document.addEventListener('keydown', function (ev) { if (ST.open && (ev.key === 'Escape' || ev.key === 'Esc')) { try { ev.preventDefault(); ev.stopPropagation(); } catch (e0) {} close(); } }, true);
    vid.addEventListener('ended', function () { setTimeout(function () { if (ST.open) close(); }, 220); });
    vid.addEventListener('error', function () { if (ST.open) close(); });
  }

  /* 세션 첫 대시보드 진입 시 1회 자동 재생 (잠금 해제 + 대시보드 표시 + 생략 아님) */
  function autoPoll() {
    try {
      if (ST.open || ST.autoTried) return;
      ST.pollN++;
      if (ST.pollN > 900) { clearInterval(ST.autoT); ST.autoT = 0; return; }
      if (document.documentElement.classList.contains('se-locked')) return;
      var dash = document.getElementById('mod-dashboard');
      if (!dash || dash.hidden || dash.offsetParent === null) return;
      try { if (sessionStorage.getItem(AUTO_KEY) === '1') { ST.autoTried = true; return; } } catch (eS) {}
      ST.prefs = prefsLoad();
      if (ST.prefs.skip) { ST.autoTried = true; return; }
      ST.autoTried = true;
      try { sessionStorage.setItem(AUTO_KEY, '1'); } catch (eS2) {}
      setTimeout(function () { if (!ST.open) open({ auto: true }); }, 650);
    } catch (e) {}
  }

  function state() {
    var vid = $('esupCineVid');
    return { open: ST.open, hidden: $('esupCineWrap') ? $('esupCineWrap').hidden : null, srcSet: ST.srcSet, prefs: ST.prefs,
      video: vid ? { cur: +(vid.currentTime || 0).toFixed(2), dur: isFinite(vid.duration) ? +(vid.duration || 0).toFixed(2) : null, paused: vid.paused, muted: vid.muted, volume: +vid.volume.toFixed(2), ready: vid.readyState, w: vid.videoWidth, h: vid.videoHeight } : null };
  }

  window.__ESUPCinema = { open: open, close: close, state: state, prefs: prefsLoad };
  function init() {
    injectCss(); bind();
    if (!ST.autoT) ST.autoT = setInterval(autoPoll, 400);
    autoPoll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
