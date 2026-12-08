/* 국공립새빛어린이집 — 공통 스크립트 */
(function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');

  /* 머리글: 스크롤하면 바탕과 선이 생김 */
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* 휴대폰 메뉴 */
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('menu-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });
    document.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', function () { header.classList.remove('menu-open'); });
    });
  }

  /* 첫 화면: 사진·영상이 실제로 불러와지면 hero--media */
  var hero = document.getElementById('hero');
  if (hero) {
    var hImg = hero.querySelector('.hero-media img');
    if (hImg && hImg.complete) {
      if (hImg.naturalWidth > 0) hero.classList.add('hero--media');
      else hero.classList.add('hero--plain');
    }
  }

  /* 이미 실패한 사진 자리 처리 (스크립트보다 먼저 실패한 경우) */
  document.querySelectorAll('.ph img').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) img.parentNode.classList.add('no-photo');
  });
  document.querySelectorAll('.season img').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) img.parentNode.classList.add('no-photo');
  });

  /* 교실 사진 띠: 없는 사진은 빼고, 3장 미만이면 숨김 */
  function checkStrips() {
    document.querySelectorAll('.strip-wrap').forEach(function (wrap) {
      wrap.querySelectorAll('.strip-item img').forEach(function (img) {
        if (img.complete && img.naturalWidth === 0) img.closest('.strip-item').remove();
      });
      if (wrap.querySelectorAll('.strip-item').length < 3) wrap.classList.add('is-hidden');
    });
    document.querySelectorAll('.g-item img').forEach(function (img) {
      if (img.complete && img.naturalWidth === 0) img.closest('.g-item').remove();
    });
  }
  window.addEventListener('load', checkStrips);

  /* 스크롤하면 천천히 떠오르기 */
  var items = document.querySelectorAll('.reveal, .reveal-img');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* 사진 크게 보기 (data-lightbox) */
  var lb, lbImg, lbCap, group = [], idx = 0;
  function buildLightbox() {
    lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', '사진 크게 보기');
    lb.innerHTML =
      '<button class="lb-btn lb-close" aria-label="닫기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
      '<button class="lb-btn lb-prev" aria-label="이전 사진"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>' +
      '<img alt="">' +
      '<button class="lb-btn lb-next" aria-label="다음 사진"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>' +
      '<p></p>';
    document.body.appendChild(lb);
    lbImg = lb.querySelector('img');
    lbCap = lb.querySelector('p');
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }
  function show(i) {
    idx = (i + group.length) % group.length;
    var img = group[idx].querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = img.alt + '  (' + (idx + 1) + ' / ' + group.length + ')';
  }
  function close() { lb.classList.remove('open'); document.body.style.overflow = ''; }
  document.addEventListener('click', function (e) {
    var item = e.target.closest('[data-lightbox]');
    if (!item) return;
    if (!lb) buildLightbox();
    var name = item.getAttribute('data-lightbox');
    group = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox="' + name + '"]'));
    show(group.indexOf(item));
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
    lb.querySelector('.lb-close').focus();
  });
  document.querySelectorAll('[data-lightbox]').forEach(function (el) {
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter') el.click(); });
  });
})();
