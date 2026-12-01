/* ==========================================================================
   PSY1120 portfolio — progressive enhancement only.
   Everything here is optional: the page is fully readable with JS disabled.
   1. header height → CSS variable   2. reading progress
   3. scrollspy nav                   4. back-to-top
   5. before/after toggles            6. spot-the-slop deck, print transcripts
   7. image placeholders              8. video placeholders
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var header      = document.querySelector('.site-header');
  var progressBar = document.querySelector('.progress__bar');
  var navList     = document.querySelector('.site-nav__list');
  var navLinks    = navList ? Array.prototype.slice.call(navList.querySelectorAll('a[href^="#"]')) : [];
  var toTop       = document.querySelector('.to-top');
  var firstSect   = document.querySelector('main > .section');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hasIO       = 'IntersectionObserver' in window;

  /* 1. Measured header height, so scroll offsets stay right at every width */
  function syncHeaderHeight() {
    if (header) root.style.setProperty('--header-h', header.offsetHeight + 'px');
  }
  syncHeaderHeight();
  window.addEventListener('load', syncHeaderHeight);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncHeaderHeight);

  /* 2. Reading progress (rAF-throttled) */
  var ticking = false;
  function paint() {
    ticking = false;
    if (progressBar) {
      var max = root.scrollHeight - window.innerHeight;
      var pct = max > 0 ? (window.pageYOffset / max) * 100 : 0;
      progressBar.style.width = Math.min(100, Math.max(0, pct)).toFixed(2) + '%';
    }
    pickActive();
  }
  function requestPaint() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(paint);
  }
  window.addEventListener('scroll', requestPaint, { passive: true });

  /* 3. Scrollspy: the section crossing the band just under the header wins */
  var sections = navLinks
    .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
    .filter(Boolean);
  var visible = [];
  var spy = null;
  var activeId = null;

  function setActive(section) {
    var id = section ? section.id : null;
    if (id === activeId) return;
    activeId = id;
    navLinks.forEach(function (a) {
      if (id && a.getAttribute('href') === '#' + id) {
        a.setAttribute('aria-current', 'true');
        revealInStrip(a);
      } else {
        a.removeAttribute('aria-current');
      }
    });
  }

  /* Keep the active item in view when the nav is a scrollable strip */
  function revealInStrip(a) {
    if (!navList || navList.scrollWidth <= navList.clientWidth + 1) return;
    var target = a.offsetLeft - (navList.clientWidth - a.offsetWidth) / 2;
    if (typeof navList.scrollTo === 'function') {
      navList.scrollTo({ left: target, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    } else {
      navList.scrollLeft = target;
    }
  }

  function pickActive() {
    if (!sections.length) return;
    var atBottom = window.innerHeight + window.pageYOffset >= root.scrollHeight - 2;
    if (atBottom) { setActive(sections[sections.length - 1]); return; }
    if (hasIO) {
      var current = null;
      sections.forEach(function (s) { if (visible.indexOf(s) !== -1) current = s; });
      setActive(current);
    } else {
      /* Fallback without IntersectionObserver: compare offsets */
      var line = window.pageYOffset + (header ? header.offsetHeight : 0) + 1;
      var current = null;
      sections.forEach(function (s) { if (s.offsetTop <= line) current = s; });
      setActive(current);
    }
  }

  function buildSpy() {
    if (!hasIO) return;
    if (spy) spy.disconnect();
    visible = [];
    var top = (header ? header.offsetHeight : 0) + 1;
    spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var i = visible.indexOf(e.target);
        if (e.isIntersecting && i === -1) visible.push(e.target);
        if (!e.isIntersecting && i !== -1) visible.splice(i, 1);
      });
      pickActive();
    }, { rootMargin: '-' + top + 'px 0px -55% 0px', threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }
  buildSpy();

  /* Highlight at once on click; the observer takes over as the page scrolls */
  navLinks.forEach(function (a) {
    a.addEventListener('click', function () {
      var s = document.getElementById(a.getAttribute('href').slice(1));
      if (s) setActive(s);
    });
  });

  /* Rebuild on resize: header height (and so the band) changes at breakpoints */
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    syncHeaderHeight();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { buildSpy(); requestPaint(); }, 150);
  });

  /* 4. Back to top: appears once the first section has scrolled past */
  if (toTop) {
    if (firstSect && hasIO) {
      new IntersectionObserver(function (entries) {
        var e = entries[0];
        var passed = !e.isIntersecting && e.boundingClientRect.top < 0;
        toTop.classList.toggle('is-visible', passed);
      }, { threshold: 0 }).observe(firstSect);
    } else {
      toTop.classList.add('is-visible');
    }
    toTop.addEventListener('click', function (ev) {
      ev.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      var mark = document.querySelector('.wordmark');
      if (mark) mark.focus({ preventScroll: true });
    });
  }

  /* 5. Before/after toggles: data-view on the block drives the CSS */
  Array.prototype.forEach.call(document.querySelectorAll('.compare'), function (block) {
    var controls = block.querySelector('.compare__controls');
    if (!controls) return;
    controls.addEventListener('click', function (ev) {
      var btn = ev.target.closest('button[data-view]');
      if (!btn) return;
      block.setAttribute('data-view', btn.getAttribute('data-view'));
      Array.prototype.forEach.call(controls.querySelectorAll('button[data-view]'), function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
    });
  });

  /* 6. Spot the slop: pick one image per pair, then reveal. Keyboard:
        Tab to an image, Enter or Space to pick, Tab to Reveal. The deck
        scrolls sideways one pair at a time with Previous / Next. */
  Array.prototype.forEach.call(document.querySelectorAll('.spot'), function (block) {
    var deck   = block.querySelector('.spot__deck');
    var rounds = Array.prototype.slice.call(block.querySelectorAll('.spot__round'));
    var prev   = block.querySelector('.spot__prev');
    var next   = block.querySelector('.spot__next');
    var pos    = block.querySelector('.spot__pos');
    var tally  = block.querySelector('.spot__tally');
    if (!deck || !rounds.length) return;
    var total = rounds.length, revealed = 0, right = 0, index = 0;

    function paintTally() {
      if (tally) tally.textContent = revealed ? right + ' of ' + revealed + ' right' : '';
    }

    rounds.forEach(function (round, n) {
      var count = round.querySelector('.spot__count');
      if (count) count.textContent = 'Pair ' + (n + 1) + ' of ' + total;
      var choices = Array.prototype.slice.call(round.querySelectorAll('.spot__choice'));
      var reveal  = round.querySelector('.spot__reveal');
      var result  = round.querySelector('.spot__result');
      var answer  = round.getAttribute('data-answer');
      var picked  = null;

      choices.forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (round.classList.contains('is-revealed')) return;
          picked = btn.getAttribute('data-choice');
          choices.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
          if (reveal) reveal.disabled = false;
          if (result) result.textContent = 'You picked Image ' + picked.toUpperCase() + '. Reveal when ready.';
        });
      });

      if (reveal) reveal.addEventListener('click', function () {
        if (!picked || round.classList.contains('is-revealed')) return;
        round.classList.add('is-revealed');
        choices.forEach(function (b) {
          var isAnswer = b.getAttribute('data-choice') === answer;
          b.classList.toggle('is-answer', isAnswer);
          b.setAttribute('aria-disabled', 'true');
        });
        var ok = picked === answer;
        revealed += 1;
        if (ok) right += 1;
        if (result) {
          result.textContent = (ok ? 'Right. ' : 'Not this one. ') + 'Image ' + answer.toUpperCase() + ' is the labelled AI image.';
          result.focus();
        }
        reveal.disabled = true;
        reveal.textContent = 'Revealed';
        paintTally();
      });
    });

    function paintNav() {
      if (pos) pos.textContent = 'Pair ' + (index + 1) + ' of ' + total;
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === total - 1;
    }
    function go(n) {
      index = Math.max(0, Math.min(total - 1, n));
      deck.scrollTo({ left: rounds[index].offsetLeft - rounds[0].offsetLeft, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      paintNav();
    }
    if (prev) prev.addEventListener('click', function () { go(index - 1); });
    if (next) next.addEventListener('click', function () { go(index + 1); });

    /* Keep the counter right when the deck is swiped or focus moves into
       another pair (the browser scrolls it into view). */
    var scrollTimer;
    deck.addEventListener('scroll', function () {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () {
        var w = deck.clientWidth || 1;
        index = Math.max(0, Math.min(total - 1, Math.round(deck.scrollLeft / w)));
        paintNav();
      }, 80);
    }, { passive: true });

    paintNav();
    paintTally();
  });

  /* 6b. Open every transcript for printing, then restore */
  var openedForPrint = [];
  window.addEventListener('beforeprint', function () {
    openedForPrint = Array.prototype.filter.call(document.querySelectorAll('details.transcript'), function (d) { return !d.open; });
    openedForPrint.forEach(function (d) { d.open = true; });
  });
  window.addEventListener('afterprint', function () {
    openedForPrint.forEach(function (d) { d.open = false; });
    openedForPrint = [];
  });

  /* 7. Image placeholders: mark boxes whose image is missing or has loaded */
  Array.prototype.forEach.call(document.querySelectorAll('.media img, .persona__portrait img'), function (img) {
    var box = img.parentNode;
    function loaded()  { box.classList.add('is-loaded');  box.classList.remove('is-missing'); }
    function missing() { box.classList.add('is-missing'); box.classList.remove('is-loaded'); }
    img.addEventListener('load', loaded);
    img.addEventListener('error', missing);
    if (img.complete) { img.naturalWidth > 0 ? loaded() : missing(); }
  });

  /* 8. Video slots: same idea; hide the player controls while there is no file */
  Array.prototype.forEach.call(document.querySelectorAll('.media video'), function (video) {
    var box = video.parentNode;
    var sources = video.querySelectorAll('source');
    var last = sources[sources.length - 1];
    function loaded()  { box.classList.add('is-loaded');  box.classList.remove('is-missing'); video.setAttribute('controls', ''); }
    function missing() { box.classList.add('is-missing'); box.classList.remove('is-loaded'); video.removeAttribute('controls'); }
    video.addEventListener('loadedmetadata', loaded);
    (last || video).addEventListener('error', missing);
    if (video.readyState >= 1) loaded();
    else if (video.networkState === 3) missing();   /* NETWORK_NO_SOURCE: already failed */
  });

  paint();
})();
