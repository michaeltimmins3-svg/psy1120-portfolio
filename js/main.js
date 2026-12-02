/* ==========================================================================
   PSY1120 portfolio: progressive enhancement only.
   The page is readable with JS disabled; only Spot the slop needs it.
   0. edit-mode snapshot              1. header height to CSS variable
   2. reading progress                3. scrollspy nav
   4. back-to-top                     5. image placeholders
   6. intro video placeholder         7. classmate recording (audio or video)
   8. transcripts (hide when empty)   9. Spot the slop
   10. edit mode (?edit=1)
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;

  /* 0. Edit mode: snapshot the page exactly as loaded, before anything
        below changes the DOM. The download is rebuilt from this snapshot,
        so nothing this script adds ends up in the saved file. */
  var editMode = /(?:^|[?&])edit=1(?:&|$)/.test(window.location.search);
  var pristine = editMode ? root.outerHTML : null;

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

  /* 5. Image placeholders: mark boxes whose image is missing or has loaded */
  function watchImage(img) {
    var box = img.parentNode;
    function loaded()  { box.classList.add('is-loaded');  box.classList.remove('is-missing'); }
    function missing() { box.classList.add('is-missing'); box.classList.remove('is-loaded'); }
    img.addEventListener('load', loaded);
    img.addEventListener('error', missing);
    if (img.complete && img.getAttribute('src')) { img.naturalWidth > 0 ? loaded() : missing(); }
  }
  Array.prototype.forEach.call(document.querySelectorAll('.media img, .persona__portrait img'), watchImage);

  /* 6. Intro video slot: hide the player controls while there is no file */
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

  /* 7. Classmate recording: show media/classmates.mp4 if it exists,
        otherwise media/classmates.mp3, otherwise a labelled placeholder. */
  Array.prototype.forEach.call(document.querySelectorAll('.recording__player'), function (player) {
    var state = { video: 'pending', audio: 'pending' };
    function settle() {
      var hasVideo = state.video === 'ok';
      player.classList.toggle('has-video', hasVideo);
      player.classList.toggle('has-audio', !hasVideo && state.audio === 'ok');
      player.classList.toggle('is-empty', state.video === 'fail' && state.audio === 'fail');
    }
    function watch(media, key) {
      if (!media) { state[key] = 'fail'; return; }
      var sources = media.querySelectorAll('source');
      var last = sources[sources.length - 1];
      media.addEventListener('loadedmetadata', function () { state[key] = 'ok'; settle(); });
      (last || media).addEventListener('error', function () { state[key] = 'fail'; settle(); });
      if (media.readyState >= 1) state[key] = 'ok';
      else if (media.networkState === 3) state[key] = 'fail';
    }
    watch(player.querySelector('video'), 'video');
    watch(player.querySelector('audio'), 'audio');
    settle();
  });

  /* 8. Transcripts: hide the box until it has text; open them all to print */
  var transcripts = Array.prototype.slice.call(document.querySelectorAll('details.transcript'));
  transcripts.forEach(function (d) {
    var body = d.querySelector('.transcript__body');
    if (!body || !body.textContent.trim()) d.hidden = true;
  });
  var openedForPrint = [];
  window.addEventListener('beforeprint', function () {
    openedForPrint = transcripts.filter(function (d) { return !d.hidden && !d.open; });
    openedForPrint.forEach(function (d) { d.open = true; });
  });
  window.addEventListener('afterprint', function () {
    openedForPrint.forEach(function (d) { d.open = false; });
    openedForPrint = [];
  });

  /* 9. Spot the slop, driven by window.SPOT_PAIRS (js/spot-pairs.js).
        Pick an image, press Reveal, then Next pair; a final count at the
        end. Every control is a real button, so Tab, Enter and Space work. */
  (function () {
    var host = document.getElementById('spot-game');
    var pairs = (window.SPOT_PAIRS || []).filter(function (p) {
      return p && p.a && p.b && (p.ai === 'a' || p.ai === 'b');
    });
    if (!host || !pairs.length) return;
    if (pairs.length > 8) {
      if (window.console) console.warn('Spot the slop: only the first 8 pairs are used.');
      pairs = pairs.slice(0, 8);
    }

    function make(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text) n.textContent = text;
      return n;
    }

    host.innerHTML = '';
    var status  = make('p', 'spot__status');
    var round   = make('div', 'spot__round');
    var pairEl  = make('div', 'spot__pair');
    var actions = make('div', 'spot__actions');
    var reveal  = make('button', 'btn spot__reveal', 'Reveal');
    var next    = make('button', 'btn btn--ghost spot__next', 'Next pair');
    var result  = make('p', 'spot__result');
    var explain = make('p', 'spot__explain');
    var final   = make('div', 'spot__final');
    var finalText = make('p', 'spot__score');
    var again   = make('button', 'btn btn--ghost spot__again', 'Start again');
    reveal.type = next.type = again.type = 'button';
    result.setAttribute('aria-live', 'polite');
    finalText.setAttribute('tabindex', '-1');
    final.appendChild(finalText);
    final.appendChild(again);

    var choices = ['a', 'b'].map(function (key) {
      var btn = make('button', 'spot__choice');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', 'false');
      var box = make('span', 'media');
      var img = document.createElement('img');
      box.appendChild(img);
      btn.appendChild(box);
      btn.appendChild(make('span', 'spot__label', 'Image ' + key.toUpperCase()));
      btn.addEventListener('click', function () { pick(key); });
      pairEl.appendChild(btn);
      watchImage(img);
      return { key: key, btn: btn, box: box, img: img };
    });

    actions.appendChild(reveal);
    actions.appendChild(next);
    actions.appendChild(result);
    round.appendChild(pairEl);
    round.appendChild(actions);
    round.appendChild(explain);
    host.appendChild(status);
    host.appendChild(round);
    host.appendChild(final);

    var index = 0, score = 0, picked = null;

    function load(i) {
      var p = pairs[i];
      index = i;
      picked = null;
      status.textContent = 'Pair ' + (i + 1) + ' of ' + pairs.length + '. Which image is AI-generated?';
      choices.forEach(function (c) {
        c.box.classList.remove('is-loaded', 'is-missing');
        c.box.setAttribute('data-placeholder', p[c.key]);
        c.img.alt = p['alt' + c.key.toUpperCase()] || 'Image ' + c.key.toUpperCase() + ', pair ' + (i + 1);
        c.img.src = p[c.key];
        c.btn.disabled = false;
        c.btn.setAttribute('aria-pressed', 'false');
        c.btn.classList.remove('is-ai');
      });
      reveal.disabled = true;
      reveal.hidden = false;
      next.hidden = true;
      result.textContent = '';
      explain.textContent = '';
      explain.hidden = true;
      round.hidden = false;
      final.hidden = true;
    }

    function pick(key) {
      picked = key;
      choices.forEach(function (c) { c.btn.setAttribute('aria-pressed', c.key === key ? 'true' : 'false'); });
      reveal.disabled = false;
      result.textContent = 'You picked Image ' + key.toUpperCase() + '.';
    }

    reveal.addEventListener('click', function () {
      if (!picked) return;
      var p = pairs[index];
      var ok = picked === p.ai;
      if (ok) score += 1;
      choices.forEach(function (c) {
        c.btn.disabled = true;
        c.btn.classList.toggle('is-ai', c.key === p.ai);
      });
      result.textContent = (ok ? 'Right: ' : 'Not this time: ') + 'Image ' + p.ai.toUpperCase() + ' is the AI image.';
      if (p.note) { explain.textContent = p.note; explain.hidden = false; }
      reveal.hidden = true;
      next.textContent = index === pairs.length - 1 ? 'See your score' : 'Next pair';
      next.hidden = false;
      next.focus();
    });

    next.addEventListener('click', function () {
      if (index < pairs.length - 1) {
        load(index + 1);
        choices[0].btn.focus();
      } else {
        round.hidden = true;
        status.textContent = 'All ' + pairs.length + (pairs.length === 1 ? ' pair' : ' pairs') + ' done.';
        finalText.textContent = 'You spotted ' + score + ' of ' + pairs.length;
        final.hidden = false;
        finalText.focus();
      }
    });

    again.addEventListener('click', function () {
      score = 0;
      load(0);
      choices[0].btn.focus();
    });

    load(0);
  })();

  /* 10. Edit mode: visit the page with ?edit=1. Every [data-editable]
         element becomes editable; "Download updated page" saves index.html
         rebuilt from the load-time snapshot with only the text changed. */
  if (editMode) (function () {
    var live = Array.prototype.slice.call(document.querySelectorAll('[data-editable]'));
    var dirty = false;
    root.classList.add('is-editing');
    live.forEach(function (el) { el.setAttribute('contenteditable', 'true'); });

    /* Links inside or around editable text must not navigate while editing */
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('a');
      if (a && (a.closest('[data-editable]') || a.querySelector('[data-editable]'))) ev.preventDefault();
    }, true);

    /* Enter finishes the line (Shift+Enter for a line break); paste as plain text */
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' && !ev.shiftKey && ev.target.closest && ev.target.closest('[data-editable]')) {
        ev.preventDefault();
        ev.target.blur();
      }
    });
    document.addEventListener('paste', function (ev) {
      if (!ev.target.closest || !ev.target.closest('[data-editable]')) return;
      ev.preventDefault();
      var text = (ev.clipboardData || window.clipboardData).getData('text/plain');
      document.execCommand('insertText', false, text.replace(/\s*\n\s*/g, ' '));
    });
    document.addEventListener('input', function () { dirty = true; });
    window.addEventListener('beforeunload', function (ev) {
      if (dirty) { ev.preventDefault(); ev.returnValue = ''; }
    });

    function cleanHTML(html) {
      return html.replace(/&nbsp;/g, ' ').replace(/(<br\s*\/?>\s*)+$/i, '');
    }

    function buildPage() {
      var doc = new DOMParser().parseFromString('<!DOCTYPE html>' + pristine, 'text/html');
      var targets = doc.querySelectorAll('[data-editable]');
      if (targets.length !== live.length) throw new Error('Editable elements do not line up');
      live.forEach(function (el, i) { targets[i].innerHTML = cleanHTML(el.innerHTML); });
      /* Keep the conveyor's duplicate loop cards in step with the originals */
      var src = doc.querySelectorAll('.conveyor__card:not(.conveyor__card--dup) .conveyor__src');
      var dup = doc.querySelectorAll('.conveyor__card--dup .conveyor__src');
      Array.prototype.forEach.call(dup, function (d, i) { if (src[i]) d.innerHTML = src[i].innerHTML; });
      /* Write boolean attributes the way the source file does, so git diffs stay small */
      return ('<!DOCTYPE html>\n' + doc.documentElement.outerHTML + '\n')
        .replace(/ (data-editable|controls|playsinline|default|crossorigin|hidden)=""/g, ' $1')
        .replace('<html lang="en-IE"><head>', '<html lang="en-IE">\n<head>')
        .replace(/<\/script><\/body><\/html>\n$/, '</script>\n</body>\n</html>\n');
    }

    var bar = make('div', 'edit-bar');
    var label = make('span', 'edit-bar__label', 'Edit mode');
    var save = make('button', 'btn edit-bar__save', 'Download updated page');
    save.type = 'button';
    bar.appendChild(label);
    bar.appendChild(save);
    document.body.appendChild(bar);

    save.addEventListener('click', function () {
      var page;
      try { page = buildPage(); } catch (e) { label.textContent = 'Could not build the page: ' + e.message; return; }
      var url = URL.createObjectURL(new Blob([page], { type: 'text/html;charset=utf-8' }));
      var a = document.createElement('a');
      a.href = url;
      a.download = 'index.html';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1000);
      dirty = false;
      label.textContent = 'Downloaded. Replace index.html with it.';
    });

    function make(tag, cls, text) {
      var n = document.createElement(tag);
      n.className = cls;
      if (text) n.textContent = text;
      return n;
    }
  })();

  paint();
})();
