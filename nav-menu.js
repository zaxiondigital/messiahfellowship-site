/* Messiah Fellowship – close menus after a link is chosen
   The site navigates without reloading the page, so after clicking a link in the
   Ministries / Outreach drop-down the mouse is still over it (and the link keeps
   focus), which kept the drop-down open. This closes it straight away; it opens
   again normally the next time you hover or tab into it. */
(function () {
  'use strict';
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('.nav-links a');
    if (!link) return;

    var group = link.closest('.navbar-ministries');
    if (group && link.closest('.ministries-content')) {
      group.classList.add('dd-closed');
      var reopen = function () {
        group.classList.remove('dd-closed');
        group.removeEventListener('mouseleave', reopen);
      };
      group.addEventListener('mouseleave', reopen);
      // touch / keyboard: no mouseleave will come, so release after a moment
      setTimeout(function () { if (!group.matches(':hover')) reopen(); }, 400);
    }
    // drop focus so :focus-within doesn't hold the menu open
    setTimeout(function () {
      var a = document.activeElement;
      if (a && a.closest && a.closest('.nav-links')) a.blur();
    }, 0);
  });

  /* ---------- Header logo = link to Home ----------
     Uses the existing Home menu link so navigation stays in-app (no reload).
     Already on Home → smooth scroll to the top. Keyboard + screen-reader ready. */
  function goHome() {
    var p = location.pathname.replace(/\/+$/, '');
    if (p === '' ) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    var home = document.querySelector('.nav-links a[href="/"]');
    if (home) home.click(); else location.href = '/';
    window.scrollTo(0, 0);
  }
  function prepareLogo() {
    var logo = document.querySelector('.navbar .logo');
    if (!logo || logo.getAttribute('role') === 'link') return;
    logo.setAttribute('role', 'link');
    logo.setAttribute('tabindex', '0');
    logo.setAttribute('aria-label', 'Messiah Fellowship – Home');
    logo.setAttribute('title', 'Home');
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.navbar .logo')) { e.preventDefault(); goHome(); }
  });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.navbar .logo')) {
      e.preventDefault(); goHome();
    }
  });
  /* ---------- "Meet Our Pastors" (home) opens the Our Pastors page ----------
     /pastors/ is a separate page (not part of the app), so this is a normal page load. */
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.meet-pastor')) { e.preventDefault(); location.href = '/pastors/'; }
  });

  /* ---------- "Find Out More" (home welcome section) opens About ----------
     Uses the About menu link so it stays in-app (no reload), then starts at the top. */
  document.addEventListener('click', function (e) {
    if (!(e.target.closest && e.target.closest('.cta-btn'))) return;
    e.preventDefault();
    var about = document.querySelector('.nav-links a[href="/about"]');
    if (about) about.click(); else location.href = '/about';
    window.scrollTo(0, 0);
  });

  /* ---------- "Apply" buttons open the admission form (/apply/) ----------
     Home "Apply for Admission", Bible College hero "Apply for Admission" and
     each course's "Apply Now" (that one preselects its course).
     Capture phase, so the home college box's own link to /bible-college
     doesn't win. /apply/ is a separate page, so this is a normal page load. */
  var COURSES = ['bth', 'dipth', 'cth'];   // same order as the course cards
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest) return;
    var url = null, b;
    if (t.closest('.college-box .btn-outline') || t.closest('app-bible-college .hero-content button')) {
      url = '/apply/';
    } else if ((b = t.closest('app-bible-college .course-container .card button'))) {
      var cards = Array.prototype.slice.call(document.querySelectorAll('app-bible-college .course-container .card'));
      var key = COURSES[cards.indexOf(b.closest('.card'))];
      url = '/apply/' + (key ? '?course=' + key : '');
    }
    if (!url) return;
    e.preventDefault();
    e.stopPropagation();
    location.href = url;
  }, true);

  /* ---------- Welcome bar "Service Times" → the Sunday schedule on the home page ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.hero-btn-services');
    if (!a) return;
    e.preventDefault();
    var t = document.querySelector('.about-section .sub-heading') || document.querySelector('.about-section');
    if (!t) return;
    var hdr = document.querySelector('app-header');
    var y = t.getBoundingClientRect().top + window.scrollY - (hdr ? hdr.offsetHeight : 0) - 24;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- Sticky header: soft shadow once the page is scrolled ---------- */
  var scrolledQueued = false;
  // on after 48px, off again only near the very top: the header changes height,
  // so a single threshold would make it flicker on and off
  function markScrolled() {
    scrolledQueued = false;
    var el = document.documentElement, y = window.scrollY;
    if (y > 48) el.classList.add('is-scrolled'); else if (y < 8) el.classList.remove('is-scrolled');
  }
  window.addEventListener('scroll', function () { if (!scrolledQueued) { scrolledQueued = true; requestAnimationFrame(markScrolled); } }, { passive: true });
  markScrolled();

  /* ---------- Home hero video: make sure it autoplays ----------
     Browsers only autoplay videos that are muted. When the app creates or
     updates the <video>, the HTML "muted" attribute does not switch the sound
     off (the .muted property stays false), so the video stayed frozen.
     Set it in script and start playback; re-run when the home page is redrawn. */
  function heroVideo() {
    var v = document.querySelector('.hero-video video');
    if (!v || v.dataset.mfAuto) return;
    v.dataset.mfAuto = '1';
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.loop = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    var go = function () { if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } };
    if (v.readyState >= 2) go(); else v.addEventListener('canplay', go, { once: true });
    go();
  }
  new MutationObserver(heroVideo).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', heroVideo); else heroVideo();

  /* ---------- Home outreach cards: "Know More ›" is a real link ----------
     The whole card already opens the page in-app; the link gives it a real
     destination (right-click → new tab, hover preview, screen readers).
     - plain click / Enter: let the card do its fast in-app navigation
     - Ctrl/Cmd/Shift/middle click: browser opens the link; the card must not also navigate */
  var KNOW_MORE = {
    'WIDOW CARE MINISTRY': '/widowcare', 'MEDICAL MINISTRY': '/medical', 'FLOOD RELIEF': '/floodrelief',
    'KAMALA ARTS & CRAFT': '/kamalaarts', 'VEGETABLE DISTRIBUTION': '/vegetables'
  };
  function knowMoreLinks() {
    document.querySelectorAll('.outreach-card').forEach(function (card) {
      var a = card.querySelector('.date-know a'), t = card.querySelector('.date-know span');
      if (!a || !t) return;
      var href = KNOW_MORE[t.textContent.trim()];
      if (!href) return;
      if (a.getAttribute('href') !== href) a.setAttribute('href', href);
      if (!a.hasAttribute('aria-label')) {
        a.setAttribute('aria-label', 'Know more about ' + t.textContent.trim().toLowerCase().replace(/\b\w/g, function (c) { return c.toUpperCase(); }));
      }
      if (card.getAttribute('tabindex') !== '-1') card.setAttribute('tabindex', '-1');   // the link is the one tab stop
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.outreach-card .date-know a[href]');
    if (!a) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) { e.stopPropagation(); return; }   // new tab/window
    e.preventDefault();                                     // the card's own in-app navigation runs
  }, true);
  document.addEventListener('auxclick', function (e) {
    if (e.target.closest && e.target.closest('.outreach-card .date-know a[href]')) e.stopPropagation();
  }, true);
  new MutationObserver(function () { knowMoreLinks(); }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', knowMoreLinks); else knowMoreLinks();

  /* ---------- Page title follows in-app navigation ----------
     The app never set titles, so after moving between pages the tab kept the
     first page's title. Same titles as each page's own <title>. */
  var TITLES = {
    '': 'Messiah Fellowship | Full Gospel Pentecostal Church in Vijayawada',
    'about': 'About Us | Messiah Fellowship Vijayawada',
    'bible-college': 'Bible College | Messiah Fellowship Vijayawada',
    'children': 'Children’s Ministry & Sunday School | Messiah Fellowship',
    'contact': 'Contact Us | Messiah Fellowship Vijayawada',
    'events': 'Events | Messiah Fellowship Vijayawada',
    'floodrelief': 'Flood Relief | Messiah Fellowship Vijayawada',
    'give': 'Give & Tithe Online | Messiah Fellowship',
    'inthenews': 'In the News | Messiah Fellowship Vijayawada',
    'kamalaarts': 'Kamala Arts | Messiah Fellowship Vijayawada',
    'pastors': 'Our Pastors | Messiah Fellowship Vijayawada',
    'medical': 'Medical Ministry & Free Health Camps | Messiah Fellowship',
    'men': "Men's Ministry | Messiah Fellowship Vijayawada",
    'prayer': 'Prayer Tower & Healing Prayer | Messiah Fellowship Vijayawada',
    'vegetables': 'Vegetable Distribution Program | Messiah Fellowship',
    'widowcare': 'Widow Care Ministry | Messiah Fellowship Vijayawada',
    'women': "Women's Ministry | Messiah Fellowship Vijayawada",
    'youth': 'Youth Ministry | Messiah Fellowship Vijayawada'
  };
  /* hidden page H1 (see tools/add-h1.pl) for pages whose design has no H1;
     other pages have their own, so the hidden one is removed there */
  var H1 = {
    '': 'Messiah Fellowship – Full Gospel Pentecostal Church in Vijayawada',
    'contact': 'Contact Messiah Fellowship',
    'events': 'Events at Messiah Fellowship',
    'floodrelief': 'Flood Relief',
    'give': 'Tithes & Offerings',
    'kamalaarts': 'Kamala Arts & Craft',
    'medical': 'Medical Ministry & Free Health Camps',
    'men': 'Men’s Ministry: Morning Prayer & Breakfast',
    'widowcare': 'Widow Care Ministry'
  };
  function syncTitle() {
    var key = location.pathname.replace(/^\/+|\/+$/g, '');
    if (TITLES.hasOwnProperty(key)) document.title = TITLES[key];
    if (!TITLES.hasOwnProperty(key) || key === 'pastors') return;   // static pages / 404: leave as is
    var h = document.getElementById('page-h1');
    if (H1.hasOwnProperty(key)) {
      if (!h) { h = document.createElement('h1'); h.id = 'page-h1'; h.className = 'sr-only'; document.body.insertBefore(h, document.body.firstChild); }
      h.textContent = H1[key];
    } else if (h) { h.remove(); }
  }

  /* ---------- Links that only worked with a mouse / weren't links ---------- */
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=Messiah+Fellowship+Autonagar+Gate+Vijayawada';
  function asLink(el, label) {
    if (!el || el.dataset.mfLink) return;
    el.dataset.mfLink = '1';
    el.setAttribute('role', 'link');
    el.setAttribute('tabindex', '0');
    if (label) el.setAttribute('aria-label', label);
  }
  function enhance() {
    // footer "Volunteer" → Contact (routerlink attr = same look as the other footer links)
    document.querySelectorAll('app-footer .footer-col p:not([routerlink])').forEach(function (p) {
      var t = p.textContent.trim();
      if (t === 'Volunteer') { p.setAttribute('routerlink', '/contact'); p.dataset.mfGo = '/contact'; asLink(p); }
    });
    // phone & email (Contact page + footer) → tap to call / email
    document.querySelectorAll('.contact-info span, app-footer p.contact').forEach(function (el) {
      var t = el.textContent.trim();
      if (/^\+?[\d\s-]{8,}$/.test(t)) { el.dataset.mfHref = 'tel:' + t.replace(/[^\d+]/g, ''); asLink(el, 'Call ' + t); }
      else if (/^[^@\s]+@[^@\s]+\.[a-z]+$/i.test(t)) { el.dataset.mfHref = 'mailto:' + t; asLink(el, 'Email ' + t); }
    });
    // Contact page map → Google Maps directions
    // (only while it is still a picture; the live Google Map handles its own clicks)
    var map = document.querySelector('.contact-left img.map-img');
    if (map && !map.dataset.mfLink) { map.dataset.mfOpen = MAPS; asLink(map, 'Open directions to Messiah Fellowship in Google Maps'); map.alt = 'Map: Messiah Fellowship, 100 Feet Road, Autonagar Gate, Vijayawada'; }
    addressRow();
  }
  // Contact page: full address under phone & email in the maroon card; tap = directions.
  // On app pages it waits until the app owns the card (hydration), like the other additions.
  function addressRow() {
    var ci = document.querySelector('.contact-section .contact-info');
    if (!ci || ci.querySelector('.mf-address')) return;
    var host = ci.closest('app-contact');                 // the page component is marked once the app owns it
    if (document.querySelector('script[src*="main-"]') && (!host || host.__ngContext__ === undefined)) return;
    var s = document.createElement('span');
    s.className = 'mf-address';
    s.dataset.mfOpen = MAPS;
    var icon = document.createElement('img');
    icon.src = 'images/icons/map-pin.svg'; icon.alt = ''; icon.width = 25;
    var txt = document.createElement('span');
    txt.className = 'mf-address-text';
    txt.innerHTML = 'Messiah Fellowship, 55-1-5, 100 Feet Road, Near Autonagar Gate, Auto Nagar, Vijayawada, Andhra Pradesh 520007<small>Get directions ›</small>';
    s.appendChild(icon); s.appendChild(txt);
    ci.appendChild(s);
    asLink(s, 'Get directions to Messiah Fellowship, 100 Feet Road, Auto Nagar, Vijayawada, in Google Maps');
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-mf-href],[data-mf-open],[data-mf-go]');
    if (!el) return;
    if (el.dataset.mfHref) { location.href = el.dataset.mfHref; return; }
    if (el.dataset.mfOpen) { window.open(el.dataset.mfOpen, '_blank', 'noopener'); return; }
    var a = document.querySelector('.nav-links a[href="' + el.dataset.mfGo + '"]');
    if (a) a.click(); else location.href = el.dataset.mfGo;
    window.scrollTo(0, 0);
  });
  // keyboard: Enter opens cards / footer links / the links above (they're not <a>)
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || !e.target.matches) return;
    if (e.target.matches('.outreach-card, [routerlink]:not(a), [data-mf-link]')) { e.preventDefault(); e.target.click(); }
  });
  var queued = false;
  new MutationObserver(function () {
    if (queued) return; queued = true;
    requestAnimationFrame(function () { queued = false; enhance(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enhance); else enhance();
  ['pushState', 'replaceState'].forEach(function (m) {
    var orig = history[m];
    history[m] = function () { var r = orig.apply(this, arguments); setTimeout(syncTitle, 0); return r; };
  });
  window.addEventListener('popstate', function () { setTimeout(syncTitle, 0); });

  new MutationObserver(prepareLogo).observe(document.documentElement, { childList: true, subtree: true });

  // footer bottom bar: "· Privacy Policy" link. On app pages it is added only once the
  // app has taken over the footer (hydration), so the app never sees an unexpected node.
  var IS_APP = !!document.querySelector('script[src*="main-"]');
  function privacyLink() {
    var fb = document.querySelector('app-footer .footer-bottom');
    if (!fb || fb.querySelector('.mf-legal')) return true;
    if (IS_APP && fb.__ngContext__ === undefined) return false;
    var s = document.createElement('span');
    s.className = 'mf-legal';
    s.appendChild(document.createTextNode(' · '));
    var a = document.createElement('a');
    a.href = '/privacy/';
    a.textContent = 'Privacy Policy';
    s.appendChild(a);
    fb.appendChild(s);
    // credit line under the copyright
    var c = document.createElement('span');
    c.className = 'mf-credit';
    c.appendChild(document.createTextNode('Designed & developed by '));
    var z = document.createElement('a');
    z.href = 'https://www.zaxiondigital.com';
    z.target = '_blank';
    z.rel = 'noopener';
    z.textContent = 'Zaxion Digital';
    c.appendChild(z);
    fb.appendChild(c);
    return true;
  }
  var legalTries = 0, legalTimer = setInterval(function () {
    addressRow();
    if ((privacyLink() && !document.querySelector('.contact-section .contact-info:not(:has(.mf-address))')) || ++legalTries > 40) clearInterval(legalTimer);
  }, 250);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', prepareLogo); else prepareLogo();
})();
