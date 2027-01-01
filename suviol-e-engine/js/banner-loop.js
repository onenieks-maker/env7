/* ============================================================================
   [2027-01-01] SUVIOL E-SUPERVISION · 대시보드 상단 배너 모션 루프
   · ops-banner.webp(정적) + ops-banner-loop.mp4(5초 무음 루프 · Ken Burns + 틸 스캔)
   · 자동재생 muted/loop/playsinline · poster=ops-banner.webp
   · 오류(로드 실패·코덱 미지원)·prefers-reduced-motion·숨김 탭 → 정적 webp 폴백
   · 우측 작게 일시정지/재생 토글 · 화면 밖으로 나가면 자동 일시정지(CPU 절약)
   ========================================================================== */
(function () {
  'use strict';
  function init() {
    var fig = document.getElementById('esupOpsBanner');
    var vid = document.getElementById('esupOpsVid');
    var btn = document.getElementById('esupOpsToggle');
    if (!fig || !vid) return;
    var src = vid.getAttribute('data-src') || '';
    var userPaused = false, failed = false, inView = true;

    function mq() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
    function setBtn(paused) {
      if (!btn) return;
      btn.textContent = paused ? '▶' : '⏸';
      btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      var tt = paused ? '배너 모션 재생' : '배너 모션 일시정지';
      btn.setAttribute('title', tt); btn.setAttribute('aria-label', tt);
    }
    function fail() {
      if (failed) return; failed = true;
      try { fig.classList.remove('is-playing', 'has-vid'); } catch (e) {}
      try { vid.pause(); vid.removeAttribute('src'); if (vid.load) vid.load(); } catch (e2) {}
      try { vid.style.display = 'none'; } catch (e3) {}
    }
    function tryPlay() {
      if (failed || userPaused || mq() || !inView || document.hidden) return;
      try {
        var p = vid.play();
        if (p && p.catch) p.catch(function () { /* 자동재생 차단 — 정적 webp 유지(버튼으로 수동 재생 가능) */ setBtn(true); });
      } catch (e) {}
    }
    function onPlaying() {
      if (failed) return;
      try { fig.classList.add('has-vid', 'is-playing'); } catch (e) {}
      setBtn(vid.paused);
    }
    function onPause() {
      try { fig.classList.remove('is-playing'); } catch (e) {}
      if (!failed) setBtn(true);
    }

    vid.addEventListener('playing', onPlaying);
    vid.addEventListener('pause', onPause);
    vid.addEventListener('error', fail, true);
    if (vid.querySelector) { /* source 자식 미사용: data-src 로 통합 */ }

    if (btn) btn.addEventListener('click', function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      if (failed) return;
      if (vid.paused) { userPaused = false; setBtn(false); try { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
      else { userPaused = true; try { vid.pause(); } catch (e2) {} setBtn(true); }
    });

    /* 화면 밖/숨김 탭 → 일시정지, 복귀 → 재개(사용자가 멈춘 경우 제외) */
    try {
      if (window.IntersectionObserver) {
        new IntersectionObserver(function (es) {
          for (var i = 0; i < es.length; i++) inView = es[i].isIntersecting;
          if (inView) tryPlay(); else { try { vid.pause(); } catch (e) {} }
        }, { threshold: 0.05 }).observe(fig);
      }
    } catch (eIO) {}
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { try { vid.pause(); } catch (e) {} } else tryPlay();
    });

    function applyMotionPref() {
      if (mq()) { try { vid.pause(); } catch (e) {} fail(); }
    }
    try { if (window.matchMedia) { var m = window.matchMedia('(prefers-reduced-motion: reduce)'); if (m.addEventListener) m.addEventListener('change', applyMotionPref); else if (m.addListener) m.addListener(applyMotionPref); } } catch (eM) {}

    if (mq()) { fail(); return; }           /* 모션 축소 설정 — 정적 ops-banner.webp 유지 */
    if (!src) { fail(); return; }
    vid.muted = true; vid.loop = true; vid.playsInline = true;
    try { vid.setAttribute('muted', ''); vid.setAttribute('playsinline', ''); } catch (e0) {}
    try { vid.src = src; } catch (e1) { fail(); return; }
    try { vid.load(); } catch (e2) {}
    setBtn(false);
    tryPlay();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
