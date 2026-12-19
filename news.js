/* =====================================================================
   Messiah Fellowship – In the News (/inthenews)
   Builds the newspaper clippings list from news-data.js: Year and Month
   filters, then one card per article (clipping first, English translation
   below, tap the clipping to see it full size). Newest first.
   The block is added inside the page's .news-content only after the app
   has taken over the page (hydration), so the app never sees unexpected
   nodes; it is re-added if the visitor navigates back to the page.
   The chosen filter is kept in the address (#2026 or #2026-10) so a link
   can be shared.
   ===================================================================== */
(function () {
  'use strict';
  var IS_APP = !!document.querySelector('script[src*="main-"]');
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];
  var dataState = 0, waiting = [];

  function loadData(cb) {
    if (window.MF_NEWS) return cb();
    waiting.push(cb);
    if (dataState) return;
    dataState = 1;
    var s = document.createElement('script');
    s.src = '/news-data.js';
    s.onload = function () { var w = waiting; waiting = []; w.forEach(function (f) { f(); }); };
    s.onerror = function () { dataState = 0; };
    document.head.appendChild(s);
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function parts(d) { var p = d.split('-'); return { y: +p[0], m: +p[1], d: +p[2] }; }
  function longDate(d) { var p = parts(d); return p.d + ' ' + MONTHS[p.m - 1] + ' ' + p.y; }

  /* ---------- full-size clipping viewer ---------- */
  var dialog;
  function openClip(item) {
    if (!dialog) {
      dialog = el('dialog', 'mf-news-dialog');
      dialog.setAttribute('aria-label', 'Newspaper clipping');
      var close = el('button', 'mf-news-close', '×');
      close.type = 'button';
      close.setAttribute('aria-label', 'Close');
      close.addEventListener('click', function () { dialog.close(); });
      var fig = el('figure', 'mf-news-dialog-fig');
      fig.appendChild(el('img'));
      fig.appendChild(el('figcaption'));
      dialog.appendChild(close);
      dialog.appendChild(fig);
      dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
      document.body.appendChild(dialog);
    }
    var img = dialog.querySelector('img');
    img.src = item.img;
    img.alt = item.paper + ' clipping, ' + longDate(item.date) + ': ' + item.title;
    dialog.querySelector('figcaption').textContent = item.paper + ' · ' + longDate(item.date) + ' · ' + item.edition;
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
  }

  /* ---------- one article ---------- */
  function card(item) {
    var a = el('article', 'mf-news-card');
    var head = el('header', 'mf-news-head');
    head.appendChild(el('span', 'mf-news-paper', item.paper));
    var t = el('time', 'mf-news-date', longDate(item.date));
    t.setAttribute('datetime', item.date);
    head.appendChild(t);
    a.appendChild(head);

    var clip;
    if (item.video) {                                   // TV report: video player instead of a clipping
      a.classList.add('mf-news-card--video');
      head.firstChild.appendChild(el('span', 'mf-news-badge', item.badge || 'TV'));
      clip = el('div', 'mf-news-video' + (item.portrait ? ' mf-news-video--portrait' : ''));
      var v = el('video');
      v.controls = true;
      v.preload = 'none';
      v.setAttribute('playsinline', '');
      if (item.poster) v.poster = item.poster;
      v.setAttribute('aria-label', item.paper + ' TV report, ' + longDate(item.date) + ': ' + item.title);
      var src = el('source'); src.src = item.video; src.type = 'video/mp4';
      v.appendChild(src);
      v.addEventListener('play', function () {          // one video at a time
        document.querySelectorAll('.mf-news video').forEach(function (o) { if (o !== v) o.pause(); });
      });
      clip.appendChild(v);
    } else {
      clip = el('button', 'mf-news-clip');
      clip.type = 'button';
      clip.setAttribute('aria-label', 'View the full ' + item.paper + ' clipping');
      var img = el('img');
      img.src = item.img;
      img.alt = item.paper + ' clipping, ' + longDate(item.date) + ': ' + item.title;
      img.loading = 'lazy';
      img.decoding = 'async';
      if (item.w) { img.width = item.w; img.height = item.h; }
      clip.appendChild(img);
      clip.appendChild(el('span', 'mf-news-zoom', 'View full size'));
      clip.addEventListener('click', function () { openClip(item); });
    }
    a.appendChild(clip);

    var body = el('div', 'mf-news-body');
    body.appendChild(el('p', 'mf-news-label', item.video ? (item.label || 'TV report · in Telugu · English summary') : 'English translation'));
    body.appendChild(el('h4', 'mf-news-title', item.title));
    var text = el('div', 'mf-news-text');
    item.text.forEach(function (p) { text.appendChild(el('p', null, p)); });
    if (item.caption) text.appendChild(el('p', 'mf-news-caption', 'Photo: ' + item.caption));
    body.appendChild(text);
    var more = el('button', 'mf-news-more', 'Read full translation');
    more.type = 'button';
    more.hidden = true;
    more.addEventListener('click', function () {
      var open = text.classList.toggle('is-open');
      more.textContent = open ? 'Show less' : 'Read full translation';
      more.setAttribute('aria-expanded', open);
    });
    body.appendChild(more);
    var meta = el('p', 'mf-news-meta', item.paper + ' · ' + item.edition + (item.topic ? ' · ' + item.topic : ''));
    body.appendChild(meta);

    if (item.featured && item.quote) {                 // full-width card: clipping | quote + translation
      a.classList.add('mf-news-card--feature');
      var side = el('div', 'mf-news-side');
      var q = el('figure', 'mf-news-quote');
      q.appendChild(el('span', 'mf-news-quote-mark', '“'));
      var bq = el('blockquote');
      bq.appendChild(el('p', 'mf-news-quote-en', item.quote));
      if (item.quoteTe) { var te = el('p', 'mf-news-quote-te', item.quoteTe); te.lang = 'te'; bq.appendChild(te); }
      q.appendChild(bq);
      q.appendChild(el('span', 'mf-news-quote-line'));
      var by = el('figcaption');
      by.appendChild(el('strong', null, item.quoteBy));
      if (item.quoteRole) by.appendChild(el('span', null, item.quoteRole));
      q.appendChild(by);
      side.appendChild(q);
      side.appendChild(body);
      var row = el('div', 'mf-news-feature');
      row.appendChild(clip);
      row.appendChild(side);
      a.appendChild(row);
    } else {
      a.appendChild(body);
    }
    a._fit = function () {                     // fold only long translations (well over ~21 lines' worth)
      if (text.classList.contains('is-open')) return;
      text.classList.remove('is-clamped');
      var limit = 21 * parseFloat(getComputedStyle(text).fontSize || 16);
      var fold = text.scrollHeight > limit * 1.3;
      text.classList.toggle('is-clamped', fold);
      more.hidden = !fold;
      more.setAttribute('aria-expanded', 'false');
    };
    return a;
  }

  /* ---------- filters + list ---------- */
  function build() {
    var items = window.MF_NEWS.slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    var years = [];
    items.forEach(function (i) { var y = parts(i.date).y; if (years.indexOf(y) < 0) years.push(y); });

    var root = el('section', 'mf-news');
    root.setAttribute('aria-label', 'Newspaper clippings');
    var bar = el('div', 'mf-news-filters');
    var yearRow = el('div', 'mf-news-row');
    yearRow.appendChild(el('span', 'mf-news-row-label', 'Year'));
    var yearGroup = el('div', 'mf-news-chips');
    yearGroup.setAttribute('role', 'group');
    yearGroup.setAttribute('aria-label', 'Year');
    yearRow.appendChild(yearGroup);
    var monthRow = el('div', 'mf-news-row');
    monthRow.appendChild(el('span', 'mf-news-row-label', 'Month'));
    var monthGroup = el('div', 'mf-news-chips');
    monthGroup.setAttribute('role', 'group');
    monthGroup.setAttribute('aria-label', 'Month');
    monthRow.appendChild(monthGroup);
    var count = el('p', 'mf-news-count');
    count.setAttribute('aria-live', 'polite');
    bar.appendChild(yearRow);
    bar.appendChild(monthRow);
    bar.appendChild(count);
    root.appendChild(bar);
    var list = el('div', 'mf-news-list');
    root.appendChild(list);

    var state = { y: years[0], m: 0 };
    var h = (location.hash.match(/^#(\d{4})(?:-(\d{1,2}))?$/) || []);
    if (h[1] && years.indexOf(+h[1]) >= 0) { state.y = +h[1]; state.m = h[2] ? +h[2] : 0; }

    function chip(label, pressed, onClick) {
      var b = el('button', 'mf-news-chip', label);
      b.type = 'button';
      b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
      b.addEventListener('click', onClick);
      return b;
    }

    function render(fromUser) {
      var inYear = items.filter(function (i) { return parts(i.date).y === state.y; });
      var months = [];
      inYear.forEach(function (i) { var m = parts(i.date).m; if (months.indexOf(m) < 0) months.push(m); });
      if (state.m && months.indexOf(state.m) < 0) state.m = 0;

      yearGroup.textContent = '';
      years.forEach(function (y) {
        yearGroup.appendChild(chip(String(y), y === state.y, function () { state.y = y; state.m = 0; render(true); }));
      });
      monthGroup.textContent = '';
      monthGroup.appendChild(chip('All months', !state.m, function () { state.m = 0; render(true); }));
      months.forEach(function (m) {
        monthGroup.appendChild(chip(MONTHS[m - 1], m === state.m, function () { state.m = m; render(true); }));
      });

      var shown = state.m ? inYear.filter(function (i) { return parts(i.date).m === state.m; }) : inYear;
      count.textContent = shown.length + (shown.length === 1 ? ' article' : ' articles') + ' · ' +
        (state.m ? MONTHS[state.m - 1] + ' ' : '') + state.y;

      list.textContent = '';
      var cards = [], group = null, current = 0;
      shown.forEach(function (i) {
        var m = parts(i.date).m;
        if (m !== current) {
          current = m;
          list.appendChild(el('h3', 'mf-news-month', MONTHS[m - 1] + ' ' + state.y));
          group = el('div', 'mf-news-grid');
          list.appendChild(group);
        }
        var c = card(i);
        group.appendChild(c);
        cards.push(c);
      });
      requestAnimationFrame(function () { cards.forEach(function (c) { c._fit(); }); });
      setTimeout(function () { cards.forEach(function (c) { c._fit(); }); }, 400);

      if (fromUser) {
        var tag = '#' + state.y + (state.m ? '-' + (state.m < 10 ? '0' : '') + state.m : '');
        try { history.replaceState(history.state, '', location.pathname + location.search + tag); } catch (e) {}
        var top = bar.getBoundingClientRect().top;
        if (top < 0) window.scrollBy({ top: top - 110, behavior: 'smooth' });
      }
    }
    render(false);
    return root;
  }

  /* ---------- mount on the In the News page ---------- */
  function mount() {
    var host = document.querySelector('app-inthenews');
    if (!host) return;
    var content = host.querySelector('.news-content');
    if (!content || content.querySelector('.mf-news')) return;
    if (IS_APP && host.__ngContext__ === undefined) return;   // wait for hydration
    loadData(function () {
      if (!content.isConnected || content.querySelector('.mf-news')) return;
      content.appendChild(build());
    });
  }
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
  var tries = 0, timer = setInterval(function () { mount(); if (++tries > 80) clearInterval(timer); }, 250);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
