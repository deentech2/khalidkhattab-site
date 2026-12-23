/* ==========================================================================
   Dr. Khalid Khattab — Qur'an & Arabic
   Language switch (EN default / AR), Qur'an radio, lightbox, menu.
   No dependencies.
   ========================================================================== */

(function () {
  'use strict';

  /* ----------------------------------------------------------------------
     1. Language
     ---------------------------------------------------------------------- */

  var STORE_LANG = 'kk-lang';
  var TITLE_EN = "Dr. Khalid Khattab — Qur'an & Arabic Teacher for Non-Native Speakers";
  var TITLE_AR = 'د. خالد خطاب — معلّم القرآن والعربية لغير الناطقين بها';
  var DESC_EN = "Dr. Khalid Khattab teaches Qur'an recitation, Tajweed and Arabic to non-Arabic speakers. Ijazah in Hafs 'an 'Asim and the ten Qira'at, Tajweed teaching certification from the University of Minnesota, four years of one-to-one online lessons.";
  var DESC_AR = 'د. خالد خطاب، معلّم القرآن والتجويد واللغة العربية لغير الناطقين بها. إجازة في حفص عن عاصم وفي القراءات العشر، وشهادة تدريس التجويد من جامعة مينيسوتا، وأربع سنوات من الدروس الفردية عبر الإنترنت.';

  var nodes = Array.prototype.slice.call(document.querySelectorAll('[data-ar]'));
  nodes.forEach(function (el) {
    el.setAttribute('data-en', el.innerHTML);
  });

  var metaDesc = document.querySelector('meta[name="description"]');
  var langButtons = Array.prototype.slice.call(document.querySelectorAll('.lang-switch button'));
  var currentLang = 'en';

  function applyLang(lang, persist) {
    currentLang = lang === 'ar' ? 'ar' : 'en';
    var ar = currentLang === 'ar';

    document.documentElement.setAttribute('lang', ar ? 'ar' : 'en');
    document.documentElement.setAttribute('dir', ar ? 'rtl' : 'ltr');

    nodes.forEach(function (el) {
      var value = ar ? el.getAttribute('data-ar') : el.getAttribute('data-en');
      if (value !== null) el.innerHTML = value;
    });

    document.title = ar ? TITLE_AR : TITLE_EN;
    if (metaDesc) metaDesc.setAttribute('content', ar ? DESC_AR : DESC_EN);

    langButtons.forEach(function (b) {
      var on = b.getAttribute('data-lang') === currentLang;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    if (persist) {
      try { localStorage.setItem(STORE_LANG, currentLang); } catch (e) {}
    }

    updateRadioLabel();
    syncRadioText();
  }

  langButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      applyLang(b.getAttribute('data-lang'), true);
    });
  });

  var saved = null;
  try { saved = localStorage.getItem(STORE_LANG); } catch (e) {}

  var requested = null;
  try { requested = new URLSearchParams(window.location.search).get('lang'); } catch (e) {}

  // English is the default for every new visitor.
  var initial = requested === 'ar' || requested === 'en' ? requested : saved;
  applyLang(initial === 'ar' ? 'ar' : 'en', requested === 'ar' || requested === 'en');

  /* ----------------------------------------------------------------------
     2. Mobile menu
     ---------------------------------------------------------------------- */

  var toggle = document.getElementById('menuToggle');
  var mobileNav = document.getElementById('mobileNav');

  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
      mobileNav.hidden = open;
    });
    mobileNav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        toggle.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      }
    });
  }

  /* ----------------------------------------------------------------------
     3. Qur'an radio
     Trusted live streams, automatic switching when one fails.
     Browsers block unmuted autoplay, so we start muted and lift the mute
     on the first interaction. Pauses if any video on the page plays.
     ---------------------------------------------------------------------- */

  var STREAMS = [
    { name: 'Tarateel', url: 'https://qurango.net/radio/tarateel' },
    { name: 'Maher Al Muaiqly', url: 'https://qurango.net/radio/maher' },
    { name: 'Ahmad Al Ajmy', url: 'https://qurango.net/radio/ahmad_alajmy' },
    { name: 'Abdul Basit Abdus Samad', url: 'https://qurango.net/radio/abdulbasit_abdulsamad' },
    { name: 'Abu Bakr Al Shatri', url: 'https://qurango.net/radio/shaik_abu_bakr_al_shatri' },
    { name: 'Tarateel (backup)', url: 'https://backup.qurango.net/radio/tarateel' },
    { name: 'Maher Al Muaiqly (backup)', url: 'https://backup.qurango.net/radio/maher' },
    { name: 'Ahmad Al Ajmy (backup)', url: 'https://backup.qurango.net/radio/ahmad_alajmy' }
  ];

  var LABELS = {
    en: {
      idle: 'Tap to play',
      loading: 'Connecting…',
      playing: 'Live now',
      muted: 'Sound off, tap to listen',
      error: 'Tap to retry',
      paused: 'Paused'
    },
    ar: {
      idle: 'اضغط للتشغيل',
      loading: 'جارٍ الاتصال…',
      playing: 'يُبث الآن',
      muted: 'الصوت مكتوم، اضغط للسماع',
      error: 'اضغط للمحاولة',
      paused: 'متوقف'
    }
  };

  var btn = document.getElementById('radioBtn');
  var stateEl = document.getElementById('radioState');
  var live = document.getElementById('radioLive');

  var audio = null;
  var streamIndex = 0;
  var state = 'idle';          // idle | loading | playing | paused | error
  var wantsSound = false;      // true once the visitor has asked for sound
  var stallTimer = null;
  var failures = 0;

  function label(key) {
    var set = LABELS[currentLang] || LABELS.en;
    return set[key] || '';
  }

  function updateRadioLabel() {
    if (!stateEl) return;
    var key = state || 'idle';
    if (state === 'playing' && !wantsSound) key = 'muted';
    stateEl.textContent = label(key);
  }

  function syncRadioText() {
    updateRadioLabel();
    if (!btn) return;
    var on = state === 'playing';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', currentLang === 'ar'
      ? (on ? 'إيقاف إذاعة القرآن' : 'تشغيل إذاعة القرآن')
      : (on ? "Pause Qur'an radio" : "Play Qur'an radio"));
  }

  function setState(next) {
    state = next;
    if (btn) {
      btn.classList.toggle('is-playing', next === 'playing');
      if (next === 'playing') btn.classList.remove('is-hinting');
    }
    syncRadioText();
    if (live) {
      live.textContent = next === 'playing'
        ? (currentLang === 'ar' ? 'إذاعة القرآن تعمل الآن' : "Qur'an radio is playing")
        : '';
    }
  }

  function clearStall() {
    if (stallTimer) { clearTimeout(stallTimer); stallTimer = null; }
  }

  function armStall(ms) {
    clearStall();
    stallTimer = setTimeout(function () {
      if (state === 'loading' || state === 'playing') tryNext();
    }, ms || 14000);
  }

  function stopAudio() {
    if (!audio) return;
    try {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    } catch (e) {}
  }

  function makeAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'none';
    audio.addEventListener('playing', function () {
      clearStall();
      failures = 0;
      setState('playing');
    });
    audio.addEventListener('waiting', function () {
      if (state === 'playing') armStall(15000);
    });
    audio.addEventListener('error', function () {
      if (state === 'loading' || state === 'playing') tryNext();
    });
    audio.addEventListener('stalled', function () {
      if (state === 'loading' || state === 'playing') tryNext();
    });
    audio.addEventListener('pause', function () {
      // The browser stopped us on its own (not the visitor).
      if (state === 'playing' && audio.paused) setState('idle');
    });
    return audio;
  }

  function tryNext() {
    clearStall();
    failures += 1;
    if (failures > STREAMS.length) {
      setState('error');
      stopAudio();
      return;
    }
    start(streamIndex + 1);
  }

  function start(index) {
    streamIndex = ((index % STREAMS.length) + STREAMS.length) % STREAMS.length;
    var a = makeAudio();
    setState('loading');
    armStall(14000);

    a.muted = !wantsSound;
    a.volume = wantsSound ? 0.9 : 1;
    a.src = STREAMS[streamIndex].url;

    var p = a.play();
    if (p && typeof p.then === 'function') {
      p.then(function () {
        clearStall();
        setState('playing');
      }).catch(function () {
        clearStall();
        if (!wantsSound) { setState('idle'); }   // browser refused the silent start
        else { tryNext(); }
      });
    }
  }

  function play() {
    wantsSound = true;
    failures = 0;
    if (audio && audio.src && audio.paused && state !== 'error') {
      audio.muted = false;
      audio.volume = 0.9;
      var p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(function () { clearStall(); setState('playing'); })
         .catch(function () { start(streamIndex); });
      }
      return;
    }
    start(streamIndex);
  }

  function pause() {
    wantsSound = false;
    clearStall();
    setState('paused');
    stopAudio();
    try { sessionStorage.setItem('kk-radio-off', '1'); } catch (e) {}
  }

  function unmute() {
    if (!audio) return;
    wantsSound = true;
    audio.muted = false;
    audio.volume = 0.9;
    updateRadioLabel();
  }

  if (btn) {
    btn.addEventListener('click', function () {
      try { sessionStorage.removeItem('kk-radio-off'); } catch (e) {}
      if (state === 'playing') {
        if (!wantsSound) unmute();      // silent autoplay: this tap turns the sound on
        else pause();
        return;
      }
      play();
    });
  }

  // Autoplay: browsers only allow a muted start. We start silent, then lift
  // the mute on the first interaction anywhere outside the radio button.
  function autoplayMuted() {
    var off = false;
    try { off = sessionStorage.getItem('kk-radio-off') === '1'; } catch (e) {}
    if (off) { setState('paused'); return; }

    if (btn) btn.classList.add('is-hinting');
    wantsSound = false;
    failures = 0;
    streamIndex = 0;
    start(0);
  }

  var gestureDone = false;
  function onFirstGesture(e) {
    if (gestureDone) return;
    var onButton = btn && e && e.target instanceof Element && btn.contains(e.target);
    if (onButton) return;  // the radio button handles its own tap
    gestureDone = true;
    if (state === 'playing' && !wantsSound) unmute();
  }

  ['pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll'].forEach(function (evt) {
    window.addEventListener(evt, onFirstGesture, { passive: true });
  });

  // The radio yields to any video on the page.
  document.addEventListener('play', function (e) {
    if (e.target && e.target.tagName === 'VIDEO' && state === 'playing') pause();
  }, true);

  if (btn) {
    if (document.readyState === 'complete') setTimeout(autoplayMuted, 500);
    else window.addEventListener('load', function () { setTimeout(autoplayMuted, 500); });
  }

  /* ----------------------------------------------------------------------
     4. Certificate lightbox
     ---------------------------------------------------------------------- */

  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbClose = document.getElementById('lbClose');
  var lastFocus = null;

  function openLightbox(src, alt) {
    if (!lightbox) return;
    lastFocus = document.activeElement;
    lbImg.src = src;
    lbImg.alt = alt || '';
    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lbImg.src = '';
    document.body.classList.remove('no-scroll');
    if (lastFocus) lastFocus.focus();
  }

  Array.prototype.forEach.call(document.querySelectorAll('.cert-open'), function (b) {
    b.addEventListener('click', function () {
      var img = b.querySelector('img');
      openLightbox(b.getAttribute('data-full'), img ? img.alt : '');
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });

  /* ----------------------------------------------------------------------
     5. Small touches
     ---------------------------------------------------------------------- */

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

})();
