// Atrom Mind Care v2 — homepage interactions
// All motion/behavior here is user-triggered only: no autoplay, no scroll-hijacking.
// Comfort settings persist to localStorage so choices carry across visits.

(function () {
  const root = document.documentElement;
  const STORAGE_KEY = 'atrom-comfort-settings';

  const defaults = {
    fontSize: '1',
    font: 'default',
    spacing: 'default',
    contrast: 'default',
    motion: 'default',
    guide: 'off',
  };

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Object.assign({}, defaults, saved);
    } catch (e) {
      return Object.assign({}, defaults);
    }
  }

  function saveSettings(settings) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) { /* storage unavailable — settings just won't persist */ }
  }

  function applySettings(settings) {
    root.style.setProperty('--fs-scale', settings.fontSize);
    root.classList.toggle('reading-font', settings.font === 'reading');
    root.classList.toggle('spacious', settings.spacing === 'spacious');
    root.classList.toggle('contrast-boost', settings.contrast === 'boost');
    root.classList.toggle('motion-off', settings.motion === 'off');
    root.classList.toggle('reading-guide-on', settings.guide === 'on');

    // sync chip pressed-state + aria-pressed for every settings group
    document.querySelectorAll('.comfort-options').forEach(function (group) {
      const key = group.getAttribute('data-setting');
      group.querySelectorAll('.comfort-chip').forEach(function (chip) {
        const pressed = chip.getAttribute('data-value') === settings[key];
        chip.setAttribute('aria-pressed', String(pressed));
      });
    });
  }

  let settings = loadSettings();
  applySettings(settings);

  document.querySelectorAll('.comfort-options').forEach(function (group) {
    const key = group.getAttribute('data-setting');
    group.querySelectorAll('.comfort-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        settings = Object.assign({}, settings);
        settings[key] = chip.getAttribute('data-value');
        applySettings(settings);
        saveSettings(settings);
      });
    });
  });

  const resetBtn = document.getElementById('comfortReset');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      settings = Object.assign({}, defaults);
      applySettings(settings);
      saveSettings(settings);
    });
  }

  // Comfort panel open/close
  const comfortToggle = document.getElementById('comfortToggle');
  const comfortPanel = document.getElementById('comfortPanel');
  if (comfortToggle && comfortPanel) {
    comfortToggle.addEventListener('click', function () {
      const isOpen = comfortPanel.classList.toggle('open');
      comfortToggle.setAttribute('aria-expanded', String(isOpen));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && comfortPanel.classList.contains('open')) {
        comfortPanel.classList.remove('open');
        comfortToggle.setAttribute('aria-expanded', 'false');
        comfortToggle.focus();
      }
    });
  }

  // Reading guide — follows the pointer only while explicitly enabled
  const guideEl = document.getElementById('readingGuide');
  if (guideEl) {
    document.addEventListener('mousemove', function (e) {
      if (!root.classList.contains('reading-guide-on')) return;
      guideEl.style.top = (e.clientY - 22) + 'px';
    });
  }

  // Mobile nav toggle
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Testimonial slider — manual, user-controlled only, plus arrow-key support
  const track = document.getElementById('testimonialTrack');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');

  function scrollByCard(direction) {
    if (!track) return;
    const card = track.querySelector('.testimonial-card');
    if (!card) return;
    const gap = 24;
    const distance = card.getBoundingClientRect().width + gap;
    track.scrollBy({ left: direction * distance, behavior: root.classList.contains('motion-off') ? 'auto' : 'smooth' });
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { scrollByCard(-1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { scrollByCard(1); });
  if (track) {
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { scrollByCard(1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { scrollByCard(-1); e.preventDefault(); }
    });
  }

  // Read-aloud for the hero intro — Web Speech API, fully client-side, user-triggered
  const listenBtn = document.getElementById('listenHero');
  const listenLabel = document.getElementById('listenHeroLabel');
  const heroText = document.querySelector('.hero-sub');
  if (listenBtn && heroText && 'speechSynthesis' in window) {
    listenBtn.addEventListener('click', function () {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        listenBtn.setAttribute('aria-pressed', 'false');
        listenLabel.textContent = 'Listen to this introduction';
        return;
      }
      const utterance = new SpeechSynthesisUtterance(heroText.textContent.trim());
      utterance.rate = 0.95;
      utterance.onend = function () {
        listenBtn.setAttribute('aria-pressed', 'false');
        listenLabel.textContent = 'Listen to this introduction';
      };
      window.speechSynthesis.speak(utterance);
      listenBtn.setAttribute('aria-pressed', 'true');
      listenLabel.textContent = 'Stop listening';
    });
  } else if (listenBtn) {
    listenBtn.style.display = 'none';
  }
})();
