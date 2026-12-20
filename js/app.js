/* ==========================================================================
   이재진 스튜디오 · 공통 스크립트 v1.0 (바닐라 JS, 빌드 불필요)
   ★ 교체 지점: 아래 SITE / CATEGORIES / NOTES 만 고치면 메뉴, 홈 그리드, 작업 페이지가 모두 바뀐다.
   ★ 메뉴 항목과 홈 타일은 같은 CATEGORIES 에서 만든다 → 서로 어긋날 수 없다 (레퍼런스 문제 ① 수정).
   ========================================================================== */
'use strict';

/* ---------- 1. 데이터: content/*.json 에서 불러온다 (관리자 화면에서 고친 내용이 여기로 들어온다) ---------- */
let DATA = {}, SITE = {}, CATEGORIES = [], NOTES = [], DIMS = {};

const slug = (t, i) => (String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')) || ('cat-' + (i + 1));
const imgPath = (p) => String(p || '').replace(/^\/+/, '');
async function getJSON(url, optional) {
  try {
    const r = await fetch(url + '?v=' + Date.now(), { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } catch (e) { if (optional) return {}; throw e; }
}
const WORK_FILES = ['fashion', 'beauty', 'commercial', 'jewellery'];   // 메뉴에 나오는 작업 분류 (파일 이름과 같다)
const flat = (v) => (Array.isArray(v) ? v : v ? [v] : []).map((x) => (x && typeof x === 'object' ? x.image : x)).filter(Boolean).map(imgPath);
async function loadContent() {
  const inline = window.__CONTENT;                       // 미리보기용 단일 파일 번들에서는 내용이 안에 들어 있다
  let parts, works, notes, dims;
  if (inline) { parts = inline.parts; works = inline.works; notes = inline.notes; dims = inline.dims || {}; }
  else {
    [parts, works, notes, dims] = await Promise.all([
      Promise.all(['site', 'home', 'about', 'contact'].map((n) => getJSON(`content/${n}.json`))),
      Promise.all(WORK_FILES.map((k) => getJSON(`content/works/${k}.json`, true))),
      getJSON('content/notes.json', true), getJSON('content/dims.json', true)]);
  }
  DATA = Object.assign({}, ...parts); DIMS = dims || {};
  const br = DATA.brand || {};
  const digits = String(br.tel || '').replace(/[^0-9]/g, '');
  SITE = { name: br.name || '', en: br.en || '', tel: br.tel || '', telHref: digits ? '+82' + digits.replace(/^0/, '') : '', email: br.email || '', address: br.address || '', hours: br.hours || '', insta: br.insta || '' };
  CATEGORIES = works.map((c, ci) => ({ key: WORK_FILES[ci], en: c.en || WORK_FILES[ci].toUpperCase(), ko: c.ko || c.en || '', tile: ['a', 'b', 'c', 'd'][ci % 4], cover: imgPath(c.cover), intro: c.intro || '',
    projects: (c.projects || []).map((p, pi) => ({ id: `${WORK_FILES[ci]}-${pi + 1}`, en: p.name || '', desc: p.desc || '', columns: String(p.columns || 'auto'), cuts: flat(p.photos) })) }))
    .filter((c) => c.en || c.ko);
  NOTES = ((notes && notes.notes) || []).slice().sort((x, y) => String(y.date).localeCompare(String(x.date))).map((n, i) => ({
    id: i + 1, date: String(n.date || '').slice(0, 10).replace(/-/g, '.'), tag: 'NOTES', cover: imgPath(n.cover), title: n.title || '', excerpt: n.excerpt || '',
    body: String(n.body || '').split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean), gallery: flat(n.gallery) }));
}

/* 글자·사진 자리 채우기: data-t="hero.title" 같은 표시를 content/site.json 의 값으로 바꾼다 */
const pick = (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), DATA);
function bindContent() {
  $$('[data-t]').forEach((el) => { const v = pick(el.dataset.t); if (v == null || v === '') { el.hidden = true; } else { el.hidden = false; el.textContent = v; } });
  $$('[data-paras]').forEach((el) => { el.innerHTML = String(pick(el.dataset.paras) || '').split(/\n\s*\n/).filter((t) => t.trim()).map((t, i) => `<p${i ? ' style="margin-top:16px"' : ''}>${esc(t.trim())}</p>`).join(''); });
  $$('[data-img]').forEach((el) => { el.src = imgPath(pick(el.dataset.img)); });
}

/* ---------- 2. 도구 ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const page = document.body.dataset.page || 'home';
const params = new URLSearchParams(location.search);

const ICON = {
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
};

const catUrl = (k) => `works.html?cat=${k}`;
const cutCount = (c) => c.projects.reduce((n, p) => n + p.cuts.length, 0);

/* 사진 프레임: 크기를 알면 미리 자리를 잡아 흔들림을 막고, 로딩 중에는 스켈레톤을 보여 준다 */
const ratioOf = (src, fallback) => { const d = DIMS[src]; return d ? `${d[0]}/${d[1]}` : fallback; };
function frame(src, ratio, alt, cls = '') {
  return `<span class="img-frame ${cls}" style="aspect-ratio:${ratio}"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async"></span>`;
}
function bindImages(root = document) {
  $$('.img-frame img', root).forEach((img) => {
    const f = img.parentElement;
    const done = () => f.classList.add('is-loaded');
    if (img.complete) done(); else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }
  });
}

/* 토스트: 2초 안팎 저절로 사라지는 짧은 알림 */
function toast(msg) {
  let region = $('.toast-region');
  if (!region) { region = document.createElement('div'); region.className = 'toast-region'; region.setAttribute('role', 'status'); region.setAttribute('aria-live', 'polite'); document.body.append(region); }
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; region.append(t);
  setTimeout(() => { t.classList.add('is-leaving'); setTimeout(() => t.remove(), 260); }, 2200);
}

window.__toast = toast;


/* ---------- 목록형 내용: 히어로 사진, 단계, 숫자, 일하는 방식, 연락처 ---------- */
function renderLists() {
  const D = DATA;
  const hero = $('#hero-track');
  if (hero) hero.innerHTML = ((D.hero && D.hero.slides) || []).map((sl, i, arr) => `<div class="hero__slide" aria-roledescription="slide" aria-label="${i + 1} / ${arr.length}"><img src="${esc(imgPath(sl.image))}" alt="${esc(sl.alt || '')}"${i ? ' loading="lazy"' : ''}></div>`).join('');
  const steps = (list) => (list || []).map((x, i) => `<li class="step reveal" style="--i:${i}"><span class="step__no">${String(i + 1).padStart(2, '0')}</span><h3 class="h3">${esc(x.title)}</h3><p>${esc(x.text || '')}</p></li>`).join('');
  const pl = $('#process-list'); if (pl) pl.innerHTML = steps(D.process && D.process.steps);
  const vl = $('#values-list'); if (vl) vl.innerHTML = steps(D.about && D.about.values);
  const kp = $('#kpis'); if (kp) kp.innerHTML = ((D.numbers && D.numbers.items) || []).map((k, i) => `<div class="kpi reveal" style="--i:${i}"><div class="kpi__num" data-count="${Number(k.value) || 0}" data-suffix="${esc(k.suffix || '')}">${(Number(k.value) || 0).toLocaleString()}${esc(k.suffix || '')}</div><p class="kpi__label">${esc(k.label || '')}</p></div>`).join('');
  const il = $('#info-list'); if (il) il.innerHTML = [
    ['Phone', SITE.tel && `<a href="tel:${SITE.telHref}">${esc(SITE.tel)}</a>`], ['Email', SITE.email && `<a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>`],
    ['Address', esc(SITE.address)], ['Hours', esc(SITE.hours)], ['Instagram', SITE.insta && esc(SITE.insta)]
  ].filter((r) => r[1]).map((r) => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');
}

/* ---------- 3. 공통 영역: 헤더 · 오버레이 메뉴 · 푸터 · 하단 고정 버튼 ---------- */
function navItems() {
  const items = [{ label: 'ABOUT', href: 'about.html', key: 'about' }];
  CATEGORIES.forEach((c) => items.push({ label: `${c.ko}`, sub: c.en, href: catUrl(c.key), key: 'works:' + c.key }));
  items.push({ label: 'NOTES', href: 'index.html#notes', key: 'notes' }, { label: '문의', href: 'contact.html', key: 'contact' });
  return items;
}
function currentKey() {
  if (page === 'works') return 'works:' + (params.get('cat') || CATEGORIES[0].key);
  return page;
}
function renderChrome() {
  const items = navItems();
  const cur = currentKey();
  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `<div class="site-header__in">
    <a class="logo logo--text" href="index.html" aria-label="${esc(SITE.name)} 홈"><span>${esc(SITE.en || SITE.name)}</span></a>
    <nav class="site-nav" aria-label="상단 메뉴">${items.filter((it) => it.key !== 'notes').map((it) => `<a href="${it.href}"${it.key === cur ? ' aria-current="page"' : ''}>${esc(it.key === 'about' ? 'ABOUT' : it.label)}</a>`).join('')}</nav>
    <div class="header-actions">
      <button class="icon-btn menu-btn" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="drawer">${ICON.menu}</button>
    </div></div>`;
  const drawer = document.createElement('div');
  drawer.className = 'drawer'; drawer.id = 'drawer'; drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'true'); drawer.setAttribute('aria-label', '전체 메뉴');
  drawer.innerHTML = `<div class="drawer__top"><a class="logo" href="index.html"><span class="logo__mark" aria-hidden="true">LJ</span><span>${esc(SITE.name)}</span></a>
    <button class="icon-btn drawer-close" type="button" aria-label="메뉴 닫기">${ICON.close}</button></div>
    <div class="drawer__body"><nav class="drawer__nav" aria-label="주요 메뉴">${items.map((it, i) => `<a href="${it.href}"${it.key === cur ? ' aria-current="page"' : ''}><small>${String(i + 1).padStart(2, '0')}</small><span>${esc(it.label)}${it.sub ? ` <small style="color:var(--ink-sub)">${esc(it.sub)}</small>` : ''}</span></a>`).join('')}</nav>
    <div class="drawer__foot"><p><strong>${esc(SITE.name)}</strong></p><p>${esc(SITE.address)}</p><p><a href="tel:${SITE.telHref}" style="border-bottom:2px solid var(--ink)">${esc(SITE.tel)}</a> · ${esc(SITE.email)}</p>
    <a class="btn btn--primary" href="contact.html" style="justify-self:start">촬영 문의하기</a></div></div>`;
  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = `<div class="wrap">
    <div class="footer-cta"><p>${esc((DATA.footer && DATA.footer.cta) || '촬영이 필요하신가요?')}</p><a class="btn btn--light" href="contact.html">촬영 문의하기 ${ICON.arrow}</a></div>
    <div class="footer-grid">
      <div><h3>Studio</h3><p><strong>${esc(SITE.name)}</strong><br>${esc(SITE.en)}</p></div>
      <div><h3>Contact</h3><ul><li>${esc(SITE.address)}</li><li><a href="tel:${SITE.telHref}">${esc(SITE.tel)}</a></li><li>${esc(SITE.email)}</li><li>${esc(SITE.hours)}</li></ul></div>
      <div><h3>Works</h3><ul>${CATEGORIES.map((c) => `<li><a href="${catUrl(c.key)}">${esc(c.ko)}</a></li>`).join('')}</ul></div>
      <div><h3>More</h3><ul><li><a href="about.html">About</a></li><li><a href="index.html#notes">Studio Notes</a></li><li><a href="contact.html">문의</a></li></ul></div>
    </div>
    <p class="copy">© ${new Date().getFullYear()} ${esc(SITE.name)}.${DATA.footer && DATA.footer.copy ? ' ' + esc(DATA.footer.copy) : ''}</p></div>`;
  const bottom = document.createElement('div');
  bottom.className = 'bottom-cta'; if (page === 'contact') bottom.hidden = true;
  bottom.innerHTML = `<a class="btn btn--ghost" href="tel:${SITE.telHref}" aria-label="전화하기">전화</a><a class="btn btn--primary" href="contact.html">촬영 문의</a>`;
  const skip = document.createElement('a'); skip.className = 'skip-link'; skip.href = '#main'; skip.textContent = '본문으로 건너뛰기';
  document.body.prepend(skip, header, drawer);
  document.body.append(footer, bottom);

  /* 메뉴 열기·닫기: Esc, 닫기 버튼, 링크 이동 */
  const openBtn = $('.menu-btn', header), closeBtn = $('.drawer-close', drawer);
  const setDrawer = (open) => {
    drawer.classList.toggle('is-open', open);
    document.body.classList.toggle('is-locked', open);
    openBtn.setAttribute('aria-expanded', String(open));
    if (open) closeBtn.focus(); else openBtn.focus({ preventScroll: true });
  };
  openBtn.addEventListener('click', () => setDrawer(true));
  closeBtn.addEventListener('click', () => setDrawer(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false); });
  $$('.drawer__nav a, .drawer__foot a', drawer).forEach((a) => a.addEventListener('click', () => { if (a.getAttribute('href').startsWith('index.html#') && page === 'home') setDrawer(false); }));

  /* 히어로 위에서는 투명 헤더, 스크롤하면 흰 헤더 */
  const overHero = (page === 'home' || page === 'note');
  const onScroll = () => {
    const limit = (page === 'home' ? ($('.hero')?.offsetHeight || 600) : ($('.post-hero')?.offsetHeight || 600)) - 96;
    header.classList.toggle('is-over-hero', overHero && scrollY < limit);
  };
  if (overHero) { addEventListener('scroll', onScroll, { passive: true }); onScroll(); }
  /* 하단 고정 버튼은 푸터가 보이면 숨긴다 (푸터 안에 같은 버튼이 있다) */
  const io = new IntersectionObserver(([e]) => bottom.classList.toggle('is-hidden', e.isIntersecting), { threshold: 0.05 });
  io.observe(footer);
}

/* ---------- 4. 등장 모션: 페이드 업 (첫 화면 요소는 바로 보인다) ---------- */
function initReveal() {
  const els = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  let fired = false;
  const io = new IntersectionObserver((entries) => { fired = true; entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  els.forEach((e) => io.observe(e));
  setTimeout(() => { if (!fired) els.forEach((e) => e.classList.add('is-in')); }, 2500);   // 안전장치: 관찰자가 한 번도 안 불렸을 때만 (빈 화면 방지)
}

/* 숫자 카운트 업 */
function initCountUp() {
  const els = $$('[data-count]');
  const run = (el) => {
    const to = Number(el.dataset.count), suf = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = to.toLocaleString() + suf; return; }
    const t0 = performance.now(), dur = 1200;
    const tick = (t) => { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString() + suf; if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } }), { threshold: 0.5 });
  els.forEach((e) => { e.textContent = '0' + (e.dataset.suffix || ''); io.observe(e); });
}

/* ---------- 5. 홈 ---------- */
function initHome() {
  /* 히어로 캐러셀: 가로 스크롤 스냅 + 이전/다음 + 페이지 인디케이터 + 방향키 */
  const track = $('.hero__track'), dots = $('.dots'), prev = $('[data-hero="prev"]'), next = $('[data-hero="next"]');
  const slides = $$('.hero__slide', track);
  dots.innerHTML = slides.map((_, i) => `<button class="dot" type="button" aria-label="${i + 1}번째 사진으로 이동" data-i="${i}"></button>`).join('');
  const dotEls = $$('.dot', dots);
  const idx = () => Math.round(track.scrollLeft / track.clientWidth);
  const go = (i) => track.scrollTo({ left: i * track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
  const sync = () => { const i = idx(); dotEls.forEach((d, k) => d.setAttribute('aria-current', String(k === i))); slides.forEach((sl, k) => sl.classList.toggle('is-active', k === i)); prev.disabled = i === 0; next.disabled = i === slides.length - 1; };
  /* 자동 재생: 인디케이터 진행 바(6초)가 끝나면 다음 사진. 마우스·포커스·터치 중이거나 탭이 가려지면 멈춘다 */
  const heroEl = $('.hero');
  dots.addEventListener('animationend', (e) => { if (e.animationName === 'dot-fill') go((idx() + 1) % slides.length); });
  const pause = (on) => heroEl.classList.toggle('is-paused', on);
  heroEl.addEventListener('pointerenter', () => pause(true)); heroEl.addEventListener('pointerleave', () => pause(false));
  heroEl.addEventListener('focusin', () => pause(true)); heroEl.addEventListener('focusout', () => pause(false));
  heroEl.addEventListener('touchstart', () => pause(true), { passive: true }); heroEl.addEventListener('touchend', () => setTimeout(() => pause(false), 4000), { passive: true });
  document.addEventListener('visibilitychange', () => pause(document.hidden));
  dotEls.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.i))));
  prev.addEventListener('click', () => go(Math.max(0, idx() - 1)));
  next.addEventListener('click', () => go(Math.min(slides.length - 1, idx() + 1)));
  track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
  track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); } });
  sync();

  /* 사진 그리드: 모서리 없는 정사각 타일 3열. 카테고리마다 한 줄 = 글자 타일 1 + 사진 2 (글자 타일 위치는 줄마다 돌아간다) */
  $('#bento').innerHTML = CATEGORIES.map((c, i) => {
    const empty = c.projects.length === 0;
    const pics = [...new Set([c.cover, ...c.projects.flatMap((p) => p.cuts)].filter(Boolean))].slice(0, 2);
    while (pics.length < 2) pics.push('');
    const href = catUrl(c.key), n = cutCount(c);
    const label = `${c.en} ${c.ko}`;
    const text = `<a class="tile tile--text reveal" style="--i:${i}" href="${href}" aria-label="${esc(c.ko)} ${empty ? '준비 중' : n + '컷'} 보러 가기"><span class="tile__en">${esc(c.en)}</span><span class="tile__ko">${esc(c.ko)}</span></a>`;
    const photo = (src, k) => `<a class="tile tile--photo${src ? '' : ' tile--dark'} reveal" style="--i:${i}" href="${href}" aria-label="${esc(c.ko)} ${empty ? '준비 중' : n + '컷'} 보러 가기">${src ? `<img src="${esc(src)}" alt="" loading="lazy" decoding="async">` : ''}<span class="tile__hover" aria-hidden="true"><span class="tile__en">${esc(c.en)}</span><span class="tile__ko">${esc(c.ko)}</span></span></a>`;
    const cells = [photo(pics[0], 0), photo(pics[1], 1)];
    cells.splice(i % 3, 0, text);
    return cells.join('');
  }).join('');

  /* 노트 카드 */
  $('#notes-grid').innerHTML = NOTES.map((n, i) => `<a class="note-card reveal" style="--i:${i}" href="note.html?id=${n.id}">${frame(n.cover, '16/10', '')}<time datetime="${n.date.replace(/\./g, '-')}">${n.date} · ${n.tag}</time><h3 class="h3">${esc(n.title)}</h3><p class="caption">${esc(n.excerpt)}</p></a>`).join('');
  bindImages();
}

/* ---------- 6. 작업 페이지 + 라이트박스 ---------- */
const Lightbox = (() => {
  let el, list = [], i = -1, opener = null, tx = 0;
  function build() {
    el = document.createElement('div');
    el.className = 'lightbox'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '사진 크게 보기');
    el.innerHTML = `<div class="lightbox__bar"><span class="lightbox__count" aria-live="polite"></span><button class="icon-btn" type="button" data-lb="close" aria-label="닫기">${ICON.close}</button></div>
      <div class="lightbox__stage"><button class="icon-btn lightbox__nav lightbox__nav--prev" type="button" data-lb="prev" aria-label="이전 사진">${ICON.prev}</button><img alt=""><button class="icon-btn lightbox__nav lightbox__nav--next" type="button" data-lb="next" aria-label="다음 사진">${ICON.next}</button></div>
      <p class="lightbox__caption"></p><div class="lightbox__strip" role="group" aria-label="썸네일"></div>`;
    document.body.append(el);
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-lb]'); if (!b) return; ({ close, prev: () => show(i - 1), next: () => show(i + 1) })[b.dataset.lb](); });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show(i + 1);
      else if (e.key === 'ArrowLeft') show(i - 1);
      else if (e.key === 'Tab') { const f = $$('button:not([disabled])', el); const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
    });
    const stage = $('.lightbox__stage', el);
    stage.addEventListener('touchstart', (e) => { tx = e.changedTouches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1)); }, { passive: true });
  }
  function show(n) {
    if (n < 0 || n >= list.length) return;
    const dir = n - i; i = n;
    const it = list[i];
    const img = $('.lightbox__stage img', el); img.src = it.src; img.alt = it.alt;
    img.classList.remove('is-next', 'is-prev', 'is-first'); void img.offsetWidth; img.classList.add(dir > 0 ? 'is-next' : dir < 0 ? 'is-prev' : 'is-first');
    $('.lightbox__count', el).textContent = `${i + 1} / ${list.length}`;
    $('.lightbox__caption', el).textContent = it.caption;
    $('[data-lb="prev"]', el).disabled = i === 0; $('[data-lb="next"]', el).disabled = i === list.length - 1;
    $$('.lightbox__strip button', el).forEach((b, k) => { b.setAttribute('aria-current', String(k === i)); if (k === i) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'auto' }); });
  }
  function open(items, start, trigger) {
    if (!el) build();
    list = items; opener = trigger; i = start;
    $('.lightbox__strip', el).innerHTML = items.map((it, k) => `<button type="button" aria-label="${k + 1}번째 사진"><img src="${it.src}" alt=""></button>`).join('');
    $$('.lightbox__strip button', el).forEach((b, k) => b.addEventListener('click', () => show(k)));
    el.classList.add('is-open'); document.body.classList.add('is-locked');
    show(start); $('[data-lb="close"]', el).focus();
  }
  function close() { el.classList.remove('is-open'); document.body.classList.remove('is-locked'); opener?.focus({ preventScroll: true }); }
  return { open };
})();

function initWorks() {
  const cat = CATEGORIES.find((c) => c.key === params.get('cat')) || CATEGORIES[0];
  if (!cat) { $('#projects').innerHTML = '<div class="empty"><p class="lede">아직 올라온 작업이 없어요.</p></div>'; return; }
  document.title = `${cat.ko} | ${SITE.name}`;
  $('#cat-en').textContent = cat.en; $('#cat-ko').textContent = cat.ko; $('#cat-intro').textContent = cat.intro;

  /* 탭 바: 메뉴와 같은 CATEGORIES 에서 만든다 */
  $('#tabs').innerHTML = CATEGORIES.map((c) => `<a class="tab" href="${catUrl(c.key)}"${c.key === cat.key ? ' aria-current="page"' : ''}>${esc(c.ko)}<small>${c.projects.length ? cutCount(c) : '준비 중'}</small></a>`).join('');
  const cur = $('.tab[aria-current="page"]'); cur?.scrollIntoView({ inline: 'center', block: 'nearest' });

  const root = $('#projects');
  /* 빈 상태: 다음에 누를 것 하나를 준다 */
  if (!cat.projects.length) {
    $('#jump').hidden = true;
    const other = CATEGORIES.find((c) => c.projects.length);
    root.innerHTML = `<div class="empty reveal"><p class="eyebrow">Coming soon</p><h2 class="h3">${esc(cat.ko)} 작업은 아직 올리지 않았어요</h2><p class="lede">샘플 문구입니다. 곧 정리해서 올릴 예정이고, 급하시면 문의로 필요한 작업을 먼저 알려 주세요.</p>
      <div class="empty__actions"><a class="btn btn--primary" href="contact.html">${esc(cat.ko)} 촬영 문의하기</a>${other ? `<a class="btn btn--ghost" href="${catUrl(other.key)}">${esc(other.ko)} 작업 보기</a>` : ''}</div></div>`;
    initReveal(); return;
  }

  /* 프로젝트 점프 칩: 긴 페이지에서 원하는 브랜드로 바로 이동 */
  $('#jump-chips').innerHTML = cat.projects.map((p) => `<a class="chip" href="#${p.id}">${esc(p.en)}</a>`).join('');

  const SHOW = 6;
  root.innerHTML = cat.projects.map((p) => {
    const cuts = p.cuts.map((name, n) => ({ n, name, alt: `${p.en} 컷 ${n + 1}` }));
    const rest = cuts.length - SHOW;
    return `<section class="project" id="${p.id}" aria-labelledby="t-${p.id}">
      <div class="project__head"><h2 class="project__title" id="t-${p.id}">${esc(p.en)}${p.desc ? `<small>${esc(p.desc)}</small>` : ''}</h2><p class="project__meta">${cuts.length} cuts</p></div>
      <div class="masonry"${/^[234]$/.test(p.columns) ? ` data-cols="${p.columns}"` : ''}>${cuts.map((c) => `<button class="cut" type="button" data-p="${p.id}" data-i="${c.n}"${c.n >= SHOW ? ' hidden' : ''} aria-label="${esc(c.alt)} 크게 보기">${frame(c.name, ratioOf(c.name, '4/5'), c.alt)}</button>`).join('')}</div>
      ${rest > 0 ? `<div class="more-wrap"><button class="btn btn--ghost" type="button" data-more="${p.id}">컷 ${rest}장 더보기</button></div>` : ''}</section>`;
  }).join('');
  bindImages(root);

  root.addEventListener('click', (e) => {
    const cutBtn = e.target.closest('.cut');
    if (cutBtn) {
      const p = cat.projects.find((x) => x.id === cutBtn.dataset.p);
      const items = p.cuts.map((name, n) => ({ src: name, alt: `${p.en} 컷 ${n + 1}`, caption: p.en }));
      Lightbox.open(items, Number(cutBtn.dataset.i), cutBtn); return;
    }
    const more = e.target.closest('[data-more]');
    if (more) {
      const sec = more.closest('.project');
      const hidden = $$('.cut[hidden]', sec); hidden.forEach((h) => h.hidden = false);
      bindImages(sec); more.parentElement.remove(); hidden[0]?.focus(); toast(`컷 ${hidden.length}장을 더 불러왔어요`);
    }
  });

  /* 현재 보고 있는 프로젝트 칩 강조 */
  const chips = $$('#jump-chips .chip');
  const spy = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) chips.forEach((c) => { if (c.getAttribute('href') === '#' + en.target.id) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); }); }), { rootMargin: '-35% 0px -60% 0px' });
  $$('.project', root).forEach((s) => spy.observe(s));
  chips.forEach((c) => c.addEventListener('click', () => { chips.forEach((x) => x.removeAttribute('aria-current')); c.setAttribute('aria-current', 'true'); }));
  if (location.hash) $(location.hash)?.scrollIntoView();
}

/* ---------- 7. 노트 상세 ---------- */
function initNote() {
  const id = Number(params.get('id')) || 1;
  const n = NOTES.find((x) => x.id === id) || NOTES[0];
  if (!n) { $('#post').innerHTML = '<div class="wrap" style="padding:120px 0"><p class="lede">아직 올라온 글이 없어요.</p><p style="margin-top:16px"><a class="btn btn--primary" href="index.html">홈으로 가기</a></p></div>'; return; }
  const at = NOTES.indexOf(n), prev = NOTES[at - 1], next = NOTES[at + 1];
  document.title = `${n.title} | ${SITE.name}`;
  $('#post').innerHTML = `
    <section class="post-hero"><img src="${esc(n.cover)}" alt=""><div class="post-hero__in wrap--narrow"><p class="eyebrow" style="color:#fff">${n.tag}</p><h1 class="display" style="font-size:clamp(2rem,6vw,4rem)">${esc(n.title)}</h1><p class="post-meta"><time datetime="${n.date.replace(/\./g, '-')}">${n.date}</time><span>by ${esc(SITE.name)}</span></p></div></section>
    <article class="post-body wrap--narrow">${n.body.map((t) => `<p>${esc(t)}</p>`).join('')}
      ${n.gallery.map((g) => `<figure>${frame(g, ratioOf(g, '3/2'), '')}</figure>`).join('')}</article>
    <section class="post-end"><div class="wrap--narrow">
      <nav class="post-nav" aria-label="이전 글과 다음 글">
        <a class="prev" href="${prev ? 'note.html?id=' + prev.id : '#'}"${prev ? '' : ' aria-disabled="true" tabindex="-1"'}><span class="caption">← 이전 글</span><strong>${prev ? esc(prev.title) : '이전 글이 없어요'}</strong></a>
        <a class="next" href="${next ? 'note.html?id=' + next.id : '#'}"${next ? '' : ' aria-disabled="true" tabindex="-1"'}><span class="caption">다음 글 →</span><strong>${next ? esc(next.title) : '마지막 글이에요'}</strong></a></nav>
      <div class="post-cta"><p>이런 촬영이 필요하신가요?</p><a class="btn btn--light" href="contact.html">촬영 문의하기 ${ICON.arrow}</a></div>
      <p style="margin-top:var(--s5)"><a class="link-arrow" href="index.html#notes">노트 전체 보기</a></p></div></section>`;
  bindImages();
  const bar = $('.progress');
  const upd = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; };
  addEventListener('scroll', upd, { passive: true }); upd();
}

/* ---------- 8. 문의 폼: 라벨 · 인라인 에러 · 칩 · 스테퍼 · 글자 수 카운터 ---------- */
function initContact() {
  const form = $('#inquiry'), success = $('#success');
  const items = $$('#items .chip', form), dateEl = $('#date'), flex = $('#flex'), msg = $('#message'), cnt = $('#msg-count');
  const cutsOut = $('#cuts-out'), dec = $('#cuts-dec'), inc = $('#cuts-inc');
  let cuts = 10;
  const MAX = 500;

  items.forEach((c) => c.addEventListener('click', () => { c.setAttribute('aria-pressed', String(c.getAttribute('aria-pressed') !== 'true')); clearErr('items'); }));
  flex.addEventListener('click', () => { const on = flex.getAttribute('aria-pressed') !== 'true'; flex.setAttribute('aria-pressed', String(on)); dateEl.disabled = on; if (on) dateEl.value = ''; });
  const setCuts = (v) => { cuts = Math.max(1, Math.min(99, v)); cutsOut.textContent = cuts; dec.disabled = cuts <= 1; inc.disabled = cuts >= 99; };
  dec.addEventListener('click', () => setCuts(cuts - 1)); inc.addEventListener('click', () => setCuts(cuts + 1)); setCuts(10);
  msg.addEventListener('input', () => { cnt.textContent = `${msg.value.length} / ${MAX}`; clearErr('message'); });
  ['name', 'phone', 'email'].forEach((k) => $('#' + k).addEventListener('input', () => clearErr(k)));
  $('#consent').addEventListener('change', () => clearErr('consent'));

  function setErr(k, text) { const f = $(`[data-field="${k}"]`); f.classList.add('has-error'); $('.error-msg', f).textContent = text; $$('input,textarea', f).forEach((i) => i.setAttribute('aria-invalid', 'true')); }
  function clearErr(k) { const f = $(`[data-field="${k}"]`); f.classList.remove('has-error'); $$('input,textarea', f).forEach((i) => i.removeAttribute('aria-invalid')); }
  function validate() {
    const bad = [];
    const v = (k) => $('#' + k).value.trim();
    if (v('name').length < 1) bad.push(['name', '이름을 입력해 주세요.']);
    if (!/^\d{9,11}$/.test(v('phone').replace(/[^\d]/g, ''))) bad.push(['phone', '연락처를 숫자 9~11자리로 입력해 주세요. 예: 010-0000-0000']);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) bad.push(['email', '이메일 형식을 확인해 주세요. 예: name@example.com']);
    if (!items.some((c) => c.getAttribute('aria-pressed') === 'true')) bad.push(['items', '촬영 품목을 하나 이상 골라 주세요.']);
    if (v('message').length < 10) bad.push(['message', '문의 내용을 10자 이상 적어 주세요.']);
    if (!$('#consent').checked) bad.push(['consent', '개인정보 수집에 동의해야 문의를 접수할 수 있어요.']);
    return bad;
  }
  function buildSummary() {
    const picked = items.filter((c) => c.getAttribute('aria-pressed') === 'true').map((c) => c.textContent.trim()).join(', ');
    return [`이름: ${$('#name').value.trim()}`, `연락처: ${$('#phone').value.trim()}`, `이메일: ${$('#email').value.trim()}`, `촬영 품목: ${picked}`,
      `희망 일정: ${flex.getAttribute('aria-pressed') === 'true' || !dateEl.value ? '협의 가능' : dateEl.value}`, `예상 컷 수: ${cuts}컷`, '', '문의 내용', msg.value.trim()].join('\n');
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    $$('.field', form).forEach((f) => f.classList.remove('has-error'));
    const bad = validate();
    if (bad.length) {
      bad.forEach(([k, t]) => setErr(k, t));
      const first = $(`[data-field="${bad[0][0]}"]`); first.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
      ($('input,textarea,button', first))?.focus({ preventScroll: true });
      toast(`확인할 항목이 ${bad.length}개 있어요`); return;
    }
    const btn = $('#submit'); btn.classList.add('is-loading'); btn.disabled = true;
    setTimeout(() => {   // 로딩 버튼 → 성공 상태 (서버 전송은 아직 연결 전)
      btn.classList.remove('is-loading'); btn.classList.add('is-success'); btn.innerHTML = `${ICON.check.replace('<svg', '<svg width="20" height="20" fill="none" stroke="#fff" stroke-width="3"')} 정리 완료`;
      setTimeout(() => {
        const text = buildSummary();
        $('#summary').textContent = text;
        $('#mailto').href = `mailto:${SITE.email}?subject=${encodeURIComponent('[촬영 문의] ' + $('#name').value.trim())}&body=${encodeURIComponent(text)}`;
        form.hidden = true; success.classList.add('is-shown'); $('#success-title').focus(); scrollTo({ top: $('.form-card').offsetTop - 120, behavior: 'auto' });
      }, 500);
    }, 800);
  });
  $('#copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#summary').textContent); toast('문의 내용을 복사했어요'); } catch { toast('복사하지 못했어요. 직접 선택해서 복사해 주세요'); } });
  $('#again').addEventListener('click', () => { success.classList.remove('is-shown'); form.hidden = false; const b = $('#submit'); b.disabled = false; b.classList.remove('is-success'); b.textContent = '문의 내용 정리하기'; $('#name').focus(); });
}


/* ---------- 8-1. 모션 레이어 (UX Woody: 모션은 이름으로 정하고, 뜻이 있는 것만) ----------
   페이지 전환 = 커튼 와이프 · 제목 = 마스크 리빌 · 사진 = 블러 업 + 와이프 리빌 · 히어로 = 켄 번스 + 패럴랙스 + 자동 재생
   스크롤 = 진행 바 · 호버 = 커서 라벨 · 띠 = 마키 · 모든 모션은 prefers-reduced-motion 이면 꺼진다 */
function splitWords(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  let k = 0;
  nodes.forEach((n) => {
    if (!n.nodeValue.trim()) return;
    const frag = document.createDocumentFragment();
    n.nodeValue.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.append(' '); return; }
      const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
      const inner = document.createElement('span'); inner.style.setProperty('--w', k++); inner.textContent = part; w.append(inner); frag.append(w);
    });
    n.replaceWith(frag);
  });
}
function initSplitHeadings() {
  const heads = $$('.display, h1.h1, .h2, .project__title').filter((h) => !h.closest('.drawer, .lightbox'));
  heads.forEach((h) => {
    if (h.classList.contains('project__title')) { const t = h.firstChild; if (t && t.nodeType === 3) { const sp = document.createElement('span'); t.replaceWith(sp); sp.append(t); splitWords(sp); h.setAttribute('aria-label', sp.textContent.replace(/\s+/g, ' ').trim()); } }
    else { const label = h.textContent.replace(/\s+/g, ' ').trim(); splitWords(h); h.setAttribute('aria-label', label); }
    h.classList.add('split');
  });
  if (reduceMotion || !('IntersectionObserver' in window)) { heads.forEach((h) => h.classList.add('is-in')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.2 });
  heads.forEach((h) => io.observe(h));
}

/* 사진: 위에서 아래로 걷히는 와이프 리빌 (열마다 시차) */
function initWipe() {
  $$('.cut, .tile, .note-card .img-frame, .about-img, .post-body figure .img-frame').forEach((el, k) => {
    el.classList.add('reveal', 'reveal--wipe');
    if (!el.style.getPropertyValue('--i')) el.style.setProperty('--i', k % 4);
  });
}

/* 커튼 와이프: 들어올 때 걷히고, 링크를 누르면 덮은 뒤 이동한다 */
function initCurtain() {
  const c = document.createElement('div'); c.className = 'curtain'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<span class="curtain__mark">LJ</span>';
  document.body.append(c);
  if (reduceMotion || !c.animate) { document.documentElement.classList.remove('curtain-in'); return; }
  const ease = 'cubic-bezier(.7,0,.2,1)';
  c.style.visibility = 'visible';
  const enter = c.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], { duration: 750, delay: 150, easing: ease, fill: 'both' });   // both: 시작 전 대기 동안에도 화면을 덮어 깜빡임이 없다
  enter.pause();   // 글꼴과 첫 사진이 준비된 뒤에 걷는다 (덜 그려진 화면이 비치지 않게)
  const firstImg = $('.hero__slide img, .post-hero img, .project .img-frame img');
  const imgReady = firstImg && !firstImg.complete ? new Promise((r) => { firstImg.addEventListener('load', r, { once: true }); firstImg.addEventListener('error', r, { once: true }); }) : Promise.resolve();
  Promise.race([Promise.all([document.fonts ? document.fonts.ready : 0, imgReady]), new Promise((r) => setTimeout(r, 1500))]).then(() => enter.play());
  document.documentElement.classList.remove('curtain-in');   // 들어올 때 HTML이 먼저 깔아둔 검은 화면을 이 커튼이 이어받는다
  const hide = () => { c.style.visibility = 'hidden'; };
  enter.onfinish = hide; setTimeout(hide, 1600);   // 안전장치: 커튼이 화면을 가린 채 남지 않게
  addEventListener('pageshow', (e) => { if (e.persisted) { hide(); document.documentElement.classList.remove('curtain-in'); } });
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const href = a.getAttribute('href');
    if (/^(mailto:|tel:|javascript:)/.test(href) || href === '#') return;
    const isBundleRoute = typeof window.__isRoute === 'function' && window.__isRoute(href);
    const isPageLink = /\.html(\?|#|$)/.test(href) && new URL(a.href, location.href).pathname !== location.pathname;
    if (!isBundleRoute && !isPageLink) return;
    if (isBundleRoute && href === location.hash) return;
    e.preventDefault(); e.stopPropagation();
    c.style.visibility = 'visible';
    const out = c.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 520, easing: ease, fill: 'forwards' });
    out.onfinish = () => { if (isBundleRoute) location.hash = href; else location.href = a.href; setTimeout(hide, 2500); };
  }, true);
}

/* 스크롤 진행 바 (노트 상세는 자기 진행 바가 있다) */
function initScrollLine() {
  if ($('.progress')) return;
  const bar = document.createElement('div'); bar.className = 'scroll-line'; bar.setAttribute('aria-hidden', 'true'); document.body.append(bar);
  let t = false;
  const upd = () => { t = false; const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; };
  addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
}

/* 패럴랙스: 히어로·노트 상단 사진이 스크롤보다 느리게 움직인다 */
function initParallax() {
  if (reduceMotion) return;
  const hero = $('.hero, .post-hero'); if (!hero) return;
  let t = false;
  const upd = () => { t = false; hero.style.setProperty('--py', (Math.min(scrollY, hero.offsetHeight) * 0.1).toFixed(1) + 'px'); };
  addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(upd); } }, { passive: true });
}

/* 마키: 함께한 브랜드 이름이 가로로 흐르는 띠 (홈) */
function initMarquee() {
  if (page !== 'home') return;
  const names = []; CATEGORIES.forEach((c) => c.projects.forEach((p) => names.push(p.en)));
  if (!names.length) return;
  const row = names.map((n) => `<span>${esc(n)}</span><i aria-hidden="true"></i>`).join('');
  const el = document.createElement('div'); el.className = 'marquee'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', '함께한 브랜드: ' + names.join(', '));
  el.innerHTML = `<div class="marquee__track" aria-hidden="true"><div>${row}</div><div>${row}</div></div>`;
  $('.hero')?.after(el);
}

/* 커서 라벨: 마우스를 따라다니는 원. 사진 위에서 VIEW / ZOOM / READ (마우스가 있는 기기에서만) */
function initCursor() {
  if (reduceMotion || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const cur = document.createElement('div'); cur.className = 'cursor'; cur.setAttribute('aria-hidden', 'true'); cur.innerHTML = '<span></span>'; document.body.append(cur);
  const label = cur.firstChild; let x = -200, y = -200, cx = x, cy = y, seen = false;
  const MAP = [['.cut', 'ZOOM'], ['.note-card', 'READ']];
  addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; if (!seen) { seen = true; cx = x; cy = y; } }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const m = MAP.find(([sel]) => e.target.closest(sel));
    if (m) { label.textContent = m[1]; cur.classList.add('is-big'); document.body.classList.add('cursor-hide'); }
    else { cur.classList.remove('is-big'); document.body.classList.remove('cursor-hide'); }
  });
  document.documentElement.addEventListener('pointerleave', () => cur.classList.remove('is-big'));
  (function loop() { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`; requestAnimationFrame(loop); })();
}

/* 메뉴 링크 시차 등장 + 히어로 문구 순차 등장 */
function initStagger() {
  $$('.drawer__nav a').forEach((a, k) => a.style.setProperty('--k', k));
  $$('.hero__copy .wrap > *:not(.display), .post-hero__in > *:not(h1)').forEach((el, k) => { el.classList.add('rise-in'); el.style.setProperty('--k', k + 1); });
}

function initMotion() {
  initSplitHeadings();
  initWipe();
  initMarquee();
  initStagger();
  initParallax();
  initScrollLine();
  initCursor();
  initCurtain();
}

/* ---------- 9. 시작 ---------- */
document.addEventListener('DOMContentLoaded', async () => {
  try { await loadContent(); }
  catch (e) {
    document.body.insertAdjacentHTML('afterbegin', '<p style="padding:24px;font:16px/1.6 sans-serif">내용을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요. (파일을 더블클릭해서 연 경우에는 보이지 않을 수 있어요. 인터넷 주소로 열어 주세요.)</p>');
    return;
  }
  bindContent();
  renderLists();
  renderChrome();
  if (page === 'home') initHome();
  if (page === 'works') initWorks();
  if (page === 'note') initNote();
  if (page === 'contact') initContact();
  bindImages();
  initMotion();
  initReveal();
  initCountUp();
  if (page === 'home' && location.hash === '#notes') $('#notes')?.scrollIntoView();
  if (location.hash && page === 'works') document.getElementById(location.hash.slice(1))?.scrollIntoView();
  document.documentElement.classList.add('is-ready');
});
