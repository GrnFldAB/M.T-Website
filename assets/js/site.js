// monoterra.eu page behaviour. Loaded as a file so the page can forbid inline scripts.
// Visitors who ask their device for less motion get a still page
var REDUCE_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── FRAMING GUARD: this page is not meant to be shown inside another site ──
(function () {
  if (window.top === window.self) return;
  try { window.top.location = window.self.location.href; } catch (e) { /* blocked: show a notice */ }
  var note = document.createElement('p');
  note.className = 'frame-notice';
  note.textContent = 'This page is shown inside another website. Open monoterra.eu directly.';
  document.body.insertBefore(note, document.body.firstChild);
}());

// ── TERMINAL LINES: orchestrated stagger ──
(function () {
  var lines = document.querySelectorAll('.terminal-line');
  lines.forEach(function (line, i) {
    if (REDUCE_MOTION) { line.classList.add('appeared'); return; }
    setTimeout(function () {
      line.classList.add('appeared');
    }, 150 + i * 60);
  });
}());

// ── SCROLL REVEAL via IntersectionObserver ──
(function () {
  var els = document.querySelectorAll('.reveal');
  if (REDUCE_MOTION || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('visible'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  els.forEach(function (el) { io.observe(el); });
}());

// ── MOBILE DRAWER TOGGLE ──
(function () {
  var btn = document.querySelector('.hamburger-btn');
  var drawer = document.getElementById('mobileDrawer');
  if (!btn || !drawer) return;
  // While the menu is open, the page behind it is inert so focus stays in the menu
  var behind = [document.querySelector('main'), document.querySelector('.site-footer'), document.querySelector('.nav-cta-mobile'), document.querySelector('.nav-logo'), document.querySelector('.skip-link'), document.getElementById('cookieBanner'), document.getElementById('backToTop')];
  drawer.setAttribute('aria-modal', 'true');
  function setOpen(open) {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    drawer.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    behind.forEach(function (el) { if (el) el.inert = open; });
    if (open) { var first = drawer.querySelector('a'); if (first) first.focus(); }
  }
  btn.addEventListener('click', function () {
    setOpen(btn.getAttribute('aria-expanded') !== 'true');
  });
  drawer.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () { setOpen(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer.classList.contains('open')) {
      setOpen(false);
      btn.focus();
    }
  });
}());

// ── SVG LAZY LOAD via IntersectionObserver ──
(function () {
  var containers = document.querySelectorAll('[data-lazy-svg]');
  if (!containers.length) return;
  if (!('IntersectionObserver' in window)) {
    containers.forEach(function (c) { c.classList.add('loaded'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('loaded');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05, rootMargin: '200px' });
  containers.forEach(function (c) { io.observe(c); });
}());

// ── HERO SCROLL FADE + NAV BLUR + BACK TO TOP ──
(function () {
  var nav = document.querySelector('.global-nav');
  var hero = document.getElementById('hero');
  var btt = document.getElementById('backToTop');
  var cta = document.getElementById('cta');
  if (!nav || !hero || !btt) return;

  var heroHeight = hero.offsetHeight;
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var scrollY = window.pageYOffset;

      // Nav blur: activate after scrolling past hero
      if (scrollY > heroHeight * 0.5) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }

      // Back to top: show after 2 viewport heights
      var ctaInView = cta && cta.getBoundingClientRect().top < window.innerHeight;
      if (scrollY > window.innerHeight * 2 && !ctaInView) {
        btt.classList.add('visible');
      } else {
        btt.classList.remove('visible');
      }

      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  // Recalculate hero height on resize
  window.addEventListener('resize', function () {
    heroHeight = hero.offsetHeight;
  }, { passive: true });

  btt.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: REDUCE_MOTION ? 'auto' : 'smooth' });
  });
}());

// ── COOKIE CONSENT ──
(function () {
  var banner = document.getElementById('cookieBanner');
  var acceptBtn = document.getElementById('cookieAccept');
  var declineBtn = document.getElementById('cookieDecline');
  if (!banner || !acceptBtn || !declineBtn) return;

  // Check if already dismissed
  try {
    if (localStorage.getItem('mt_cookie_consent')) return;
  } catch (e) { /* localStorage unavailable, show banner anyway */ }

  // Show banner after short delay
  setTimeout(function () {
    banner.classList.add('visible');
  }, 1500);

  function dismiss(value) {
    banner.classList.remove('visible');
    banner.classList.add('dismissed');
    try {
      localStorage.setItem('mt_cookie_consent', value);
    } catch (e) { /* silent fail */ }
  }

  acceptBtn.addEventListener('click', function () { dismiss('accepted'); });
  declineBtn.addEventListener('click', function () { dismiss('declined'); });
}());

// ── CTA: copy email address (for visitors without a default mail app) ──
(function () {
  document.querySelectorAll('.cta-copy[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      function done() {
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = 'Copy'; }, 2000);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { window.prompt('Copy the address:', text); });
      } else {
        window.prompt('Copy the address:', text);
      }
    });
  });
}());

// ── PROBLEM SECTION: on phones, the three cards sit behind "Why this matters" ──
(function () {
  var more = document.querySelector('.problem-more');
  if (more && window.matchMedia('(max-width: 768px)').matches) more.open = false;
}());

// ── DATA STORY: scrollytelling visual swap ──
(function () {
  var segments = document.querySelectorAll('.ds-segment[data-ds-visual]');
  var slides = document.querySelectorAll('.ds-visual-slide[data-ds-slide]');
  if (!segments.length || !slides.length) return;
  var slideMap = {};
  slides.forEach(function (s) { slideMap[s.dataset.dsSlide] = s; });
  var current = 'schematic';
  var steps = document.querySelectorAll('.ds-step[data-ds-step]');
  function activate(name) {
    if (name === current) return;
    slides.forEach(function (s) { s.classList.remove('ds-active'); });
    if (slideMap[name]) slideMap[name].classList.add('ds-active');
    steps.forEach(function (st) { st.classList.toggle('ds-step--active', st.dataset.dsStep === name); });
    current = name;
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var vh = window.innerHeight;
      var trigger = vh * 0.5;
      var active = 'schematic';
      segments.forEach(function (seg) {
        var rect = seg.getBoundingClientRect();
        if (rect.top < trigger) active = seg.dataset.dsVisual;
      });
      activate(active);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
}());

// ── EPCIS CODE BLOCK: syntax highlighting + cycling last line ──
(function () {
  var codeEl = document.getElementById('epcisCode');
  if (!codeEl) return;
  var epcisData = {
    "epcis:EPCISDocument": {
      "schemaVersion": "2.0",
      "creationDate": "<iso-8601>",
      "sender": { "identifier": "MONOTERRA-AB", "gs1CompanyPrefix": "<prefix>" },
      "eventList": [{
        "type": "ObjectEvent",
        "action": "OBSERVE",
        "epcList": ["urn:epc:id:sgtin:<prefix>.<item>.<serial>"],
        "bizStep": "urn:epcglobal:cbv:bizstep:shipping",
        "ilmd": {
          "mt:fibreSpecification": {
            "diameter_microns": "<value>",
            "comfortFactor_pct": "<value>",
            "certifications": ["<cert>", "<cert>"],
            "processingChemistry": "mechanical-finishing"
          },
          "mt:provenance": {
            "sourceRegion": "<country>",
            "estateType": "<estate-type>",
            "clipYear": "<yyyy>",
            "dataType": "primary"
          },
          "mt:complianceFields": {
            "csrdScope3Cat1": true,
            "espr_monoMaterial": true,
            "dpp_readiness": "PLACEHOLDER"
          }
        }
      }]
    }
  };
  var cycleValues = [
    "batch-level provenance available"
  ];
  var cycleIdx = 0;
  function syntaxHighlight(json) {
    var str = JSON.stringify(json, null, 2);
    str = str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return str.replace(/("(\\u[\da-fA-F]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function (match) {
      var cls = 'code-str';
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          cls = 'code-key';
          match = match.replace(/:$/, '') + '<span class="code-struct">:</span>';
        }
      } else if (/true|false/.test(match)) {
        cls = 'code-bool';
      } else if (/null/.test(match)) {
        cls = 'code-struct';
      }
      return '<span class="' + cls + '">' + match + '</span>';
    }).replace(/([{}\[\],])/g, '<span class="code-struct">$1</span>');
  }
  function renderWithCycle() {
    var data = JSON.parse(JSON.stringify(epcisData));
    data["epcis:EPCISDocument"].eventList[0].ilmd["mt:complianceFields"].dpp_readiness = cycleValues[cycleIdx];
    var html = syntaxHighlight(data);
    var safeVal = cycleValues[cycleIdx].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    html = html.replace(
      new RegExp('(<span class="code-str">"' + safeVal + '"<\\/span>)'),
      '<span class="code-gen-line">$1</span>'
    );
    codeEl.innerHTML = html;
  }
  renderWithCycle();
}());

// ── CIRCULARITY: halo glow + disassembly letter scatter ──
(function () {
  var section = document.getElementById('circularity');
  var line1 = document.getElementById('circLine1');
  var word = document.getElementById('disassembleWord');
  if (!section || !line1 || !word) return;
  if (REDUCE_MOTION) return;
  // The readable word stays put. An aria-hidden echo of it sits on top and drifts apart.
  var text = word.textContent;
  var echo = document.createElement('span');
  echo.className = 'disassemble-echo';
  echo.setAttribute('aria-hidden', 'true');
  var letters = [];
  for (var i = 0; i < text.length; i++) {
    var span = document.createElement('span');
    span.textContent = text[i];
    span.className = 'disassemble-letter';
    span.dataset.dx = String((Math.random() - 0.5) * 140);
    span.dataset.dy = String(30 + Math.random() * 70);
    span.dataset.rot = String((Math.random() - 0.5) * 50);
    echo.appendChild(span);
    letters.push(span);
  }
  word.appendChild(echo);
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var rect = section.getBoundingClientRect();
      var vh = window.innerHeight;
      var sectionCenter = rect.top + rect.height / 2;
      var dist = Math.abs(sectionCenter - vh / 2) / (vh / 2);
      var haloStrength = Math.max(0, 1 - dist);
      if (haloStrength > 0.15) {
        var s = haloStrength * haloStrength;
        line1.style.textShadow = '0 0 ' + (60 * s) + 'px rgba(250,250,248,' + (0.3 * s) + '), 0 0 ' + (120 * s) + 'px rgba(250,250,248,' + (0.1 * s) + ')';
      } else {
        line1.style.textShadow = '';
      }
      // Scatter triggers when section's top 60% reaches viewport center
      var triggerPoint = section.offsetTop + section.offsetHeight * 0.35;
      var scrollPast = window.pageYOffset + vh * 0.5 - triggerPoint;
      if (scrollPast > 0) {
        var progress = Math.min(scrollPast / 200, 1);
        letters.forEach(function (span) {
          var dx = parseFloat(span.dataset.dx) * progress;
          var dy = parseFloat(span.dataset.dy) * progress;
          var rot = parseFloat(span.dataset.rot) * progress;
          span.style.transform = 'translate(' + dx + 'px, ' + dy + 'px) rotate(' + rot + 'deg)';
          span.style.opacity = String(Math.max(0, 0.5 - progress * 0.6));
        });
      } else {
        letters.forEach(function (span) {
          span.style.transform = '';
          span.style.opacity = '';
        });
      }
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
}());

// ── MATERIAL ACCORDION: single-open toggle ──
(function () {
  var cards = document.querySelectorAll('[data-accordion]');
  if (!cards.length) return;

  cards.forEach(function (card) {
    var btn = card.querySelector('.feature-card-trigger');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var isOpen = btn.getAttribute('aria-expanded') === 'true';
      // Close all
      cards.forEach(function (c) {
        var b = c.querySelector('.feature-card-trigger');
        var p = c.querySelector('.feature-card-panel');
        if (b) b.setAttribute('aria-expanded', 'false');
        if (p) p.classList.remove('is-open');
      });
      // Open clicked (if it was closed)
      if (!isOpen) {
        var panel = card.querySelector('.feature-card-panel');
        btn.setAttribute('aria-expanded', 'true');
        if (panel) {
          panel.offsetHeight;
          panel.classList.add('is-open');
        }
      }
    });
  });
}());

// ── EXECUTION ACCORDION: single-open toggle ──
(function () {
  var items = document.querySelectorAll('[data-exec-accordion]');
  if (!items.length) return;
  items.forEach(function (item) {
    var btn = item.querySelector('.exec-trigger');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var isOpen = btn.getAttribute('aria-expanded') === 'true';
      items.forEach(function (it) {
        var b = it.querySelector('.exec-trigger');
        var p = it.querySelector('.exec-panel');
        if (b) b.setAttribute('aria-expanded', 'false');
        if (p) p.classList.remove('is-open');
      });
      if (!isOpen) {
        var panel = item.querySelector('.exec-panel');
        btn.setAttribute('aria-expanded', 'true');
        if (panel) {
          panel.offsetHeight;
          panel.classList.add('is-open');
        }
      }
    });
  });
}());

// ── PHILOSOPHY: scroll-linked fade-in + halo ──
(function () {
  var section = document.querySelector('.philosophy-section');
  var main = section && section.querySelector('.philosophy-main');
  if (!section || !main) return;
  if (REDUCE_MOTION) { main.classList.add('phil-visible'); return; }
  var revealed = false;
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var rect = section.getBoundingClientRect();
      var vh = window.innerHeight;
      // Fade in when section enters viewport
      if (!revealed && rect.top < vh * 0.75) {
        main.classList.add('phil-visible');
        revealed = true;
      }
      // Halo when centered
      var center = rect.top + rect.height / 2;
      var dist = Math.abs(center - vh / 2) / (vh / 2);
      var strength = Math.max(0, 1 - dist);
      if (strength > 0.15) {
        var s = strength * strength;
        main.style.textShadow = '0 0 ' + (40 * s) + 'px rgba(250,250,248,' + (0.45 * s) + '), 0 0 ' + (90 * s) + 'px rgba(250,250,248,' + (0.18 * s) + '), 0 0 ' + (160 * s) + 'px rgba(250,250,248,' + (0.06 * s) + ')';
      } else {
        main.style.textShadow = '';
      }
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
}());

// ── TRANSITION BAND: split on scroll ──
(function () {
  var band = document.getElementById('transition-band');
  if (!band) return;
  var outgoing = band.querySelector('.transition-line--outgoing');
  var incoming = band.querySelector('.transition-line--incoming');
  if (!outgoing || !incoming || REDUCE_MOTION) return;
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var rect = band.getBoundingClientRect();
      var vh = window.innerHeight;
      var bandCenter = rect.top + rect.height / 2;
      // Progress: 0 when band center is at viewport center, 1 when band center reaches top
      var progress = Math.max(0, Math.min(1, (vh / 2 - bandCenter) / (vh * 0.6)));
      var offset = progress * 60; // max 60px separation
      outgoing.style.transform = 'translateY(' + (-offset) + 'px)';
      outgoing.style.opacity = String(Math.max(0.15, 0.6 - progress * 0.45));
      incoming.style.transform = 'translateY(' + offset + 'px)';
      incoming.style.opacity = String(Math.min(1, 0.8 + progress * 0.2));
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
}());

// ── MERINO-WALK VIDEO: scroll-linked fade-in reveal ──
(function () {
  var video = document.getElementById('lytenVideo');
  var section = document.getElementById('merino-walk');
  if (!video || !section) return;
  // Load the 2 MB video only when the section is about to come into view
  var toggle = document.getElementById('videoToggle');
  var userPaused = REDUCE_MOTION;
  function setLabel() { if (toggle) toggle.textContent = video.paused ? 'Play' : 'Pause'; }
  function tryPlay() {
    if (userPaused) { setLabel(); return; }
    var play = video.play();
    if (play && play.then) play.then(setLabel, setLabel); else setLabel();
  }
  function loadVideo() {
    if (video.getAttribute('src') || !video.dataset.src) return;
    video.preload = 'auto';
    video.src = video.dataset.src;
    tryPlay();
  }
  if (toggle) {
    toggle.addEventListener('click', function () {
      if (!video.getAttribute('src')) loadVideo();
      if (video.paused) { userPaused = false; tryPlay(); } else { userPaused = true; video.pause(); setLabel(); }
    });
  }
  video.addEventListener('pause', setLabel);
  video.addEventListener('play', setLabel);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { loadVideo(); io.disconnect(); }
    }, { rootMargin: '600px 0px' });
    io.observe(section);
    // Pause while off screen, resume when back (unless the visitor paused it)
    var vis = new IntersectionObserver(function (entries) {
      if (!video.getAttribute('src')) return;
      if (entries[0].isIntersecting) { tryPlay(); } else if (!video.paused) { video.pause(); }
    });
    vis.observe(video);
  } else {
    loadVideo();
  }
  if (REDUCE_MOTION) { video.style.opacity = '1'; setLabel(); return; }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var rect = section.getBoundingClientRect();
      var vh = window.innerHeight;
      var enterPoint = vh * 0.8;
      var fullPoint = vh * 0.3;
      if (rect.top > enterPoint) {
        video.style.opacity = '0';
      } else if (rect.top <= enterPoint && rect.top > fullPoint) {
        var progress = 1 - ((rect.top - fullPoint) / (enterPoint - fullPoint));
        video.style.opacity = String(Math.min(1, Math.max(0, progress)));
      } else {
        video.style.opacity = '1';
      }
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}());
