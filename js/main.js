(function () {
  'use strict';

  /* ============================================================
     0. Data: hosts (fictional, placeholder avatars only)
     ============================================================ */
  var HOSTS = [
    { name: 'Amara', country: 'BR', flag: '🇧🇷', category: 'Music', photo: 'assets/avatars/Amara.jpg' },
    { name: 'Lena',   country: 'SE', flag: '🇸🇪', category: 'Chat', photo: 'assets/avatars/Lena.jpg' },
    { name: 'Yuki',   country: 'JP', flag: '🇯🇵', category: 'Gaming', photo: 'assets/avatars/Yuki.jpg' },
    { name: 'Nadia',  country: 'ID', flag: '🇮🇩', category: 'Dance', photo: 'assets/avatars/Nadia.jpg' },
    { name: 'Sofia',  country: 'IT', flag: '🇮🇹', category: 'Chat', photo: 'assets/avatars/Sofia.jpg' },
    { name: 'Aylin',  country: 'TR', flag: '🇹🇷', category: 'Music', photo: 'assets/avatars/Aylin.jpg' },
    { name: 'Mei',    country: 'TW', flag: '🇹🇼', category: 'Art', photo: 'assets/avatars/Mei.jpg' },
    { name: 'Priya',  country: 'IN', flag: '🇮🇳', category: 'Dance', photo: 'assets/avatars/Priya.jpg' },
    { name: 'Elif',   country: 'DE', flag: '🇩🇪', category: 'Chat', photo: 'assets/avatars/Elif.jpg' },
    { name: 'Wanjiru',country: 'KE', flag: '🇰🇪', category: 'Music', photo: 'assets/avatars/Wanjiru.jpg' },
    { name: 'Camila', country: 'MX', flag: '🇲🇽', category: 'Chat', photo: 'assets/avatars/Camila.jpg' },
    { name: 'Hana',   country: 'KR', flag: '🇰🇷', category: 'Gaming', photo: 'assets/avatars/Hana.jpg' },
    { name: 'Zara',   country: 'GB', flag: '🇬🇧', category: 'Art', photo: 'assets/avatars/Zara.jpg' },
    { name: 'Ines',   country: 'PT', flag: '🇵🇹', category: 'Dance', photo: 'assets/avatars/Ines.jpg' },
    { name: 'Noor',   country: 'AE', flag: '🇦🇪', category: 'Chat', photo: 'assets/avatars/Noor.jpg' },
    { name: 'Freya',  country: 'NO', flag: '🇳🇴', category: 'Music', photo: 'assets/avatars/Freya.jpg' }
  ];

  var CARD_COUNT = 12;
  var GRADIENTS = [
    ['#9b4bff', '#ff3fa4'],
    ['#22d3ee', '#9b4bff'],
    ['#ff3fa4', '#22d3ee'],
    ['#7c3aed', '#ff3fa4'],
    ['#22d3ee', '#7c3aed']
  ];

  function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function pick(arr) { return arr[rand(0, arr.length - 1)]; }

  /* Build a safe, original placeholder avatar as inline SVG data URI:
     abstract gradient blob + initial letter. No external / copied imagery. */
  function avatarDataUri(name, seed) {
    var g = GRADIENTS[seed % GRADIENTS.length];
    var initial = name.charAt(0).toUpperCase();
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 300">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="' + g[0] + '"/>' +
          '<stop offset="100%" stop-color="' + g[1] + '"/>' +
        '</linearGradient></defs>' +
        '<rect width="240" height="300" fill="url(#g)"/>' +
        '<circle cx="' + (60 + seed * 17 % 120) + '" cy="' + (40 + seed * 23 % 80) + '" r="70" fill="rgba(255,255,255,0.08)"/>' +
        '<circle cx="180" cy="220" r="90" fill="rgba(0,0,0,0.18)"/>' +
        '<text x="120" y="175" font-family="sans-serif" font-size="90" font-weight="700" ' +
          'fill="rgba(255,255,255,0.85)" text-anchor="middle" dominant-baseline="middle">' + initial + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  /* ============================================================
     1. i18n
     ============================================================ */
  var i18n = { dict: {}, lang: 'en' };

  function detectLang() {
    var supported = ['en','id','es','pt','fr','de','it','ro','tr','ru','uk','pl','nl','sv','ar','hi','th','vi','ja','ko','zh-CN','zh-TW','ms','fil'];
    var candidates = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']);
    for (var i = 0; i < candidates.length; i++) {
      var c = candidates[i];
      if (supported.indexOf(c) !== -1) return c;
      var base = c.split('-')[0];
      // special-case Chinese variants
      if (base === 'zh') {
        return /TW|HK|MO/i.test(c) ? 'zh-TW' : 'zh-CN';
      }
      var match = supported.filter(function (s) { return s.split('-')[0] === base; });
      if (match.length) return match[0];
    }
    return 'en';
  }

  function applyTranslations(dict) {
    document.documentElement.lang = i18n.lang.split('-')[0];
    if (i18n.lang === 'ar') document.documentElement.dir = 'rtl';
    else document.documentElement.dir = 'ltr';

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      var pairs = el.getAttribute('data-i18n-attr').split(',');
      pairs.forEach(function (pair) {
        var parts = pair.split(':');
        var attr = parts[0].trim();
        var key = parts[1].trim();
        if (dict[key]) el.setAttribute(attr, dict[key]);
      });
    });
  }

  function loadTranslations() {
    i18n.lang = detectLang();
    fetch('lang/translations.json')
      .then(function (r) { return r.json(); })
      .then(function (all) {
        var dict = all[i18n.lang] || all.en;
        i18n.dict = dict;
        applyTranslations(dict);
        buildLiveGrid(dict);
      })
      .catch(function () {
        buildLiveGrid({});
      });
  }

  /* ============================================================
     2. Live grid
     ============================================================ */
  function buildLiveGrid(dict) {
    var grid = document.getElementById('liveGrid');
    if (!grid) return;
    grid.innerHTML = '';

    for (var i = 0; i < CARD_COUNT; i++) {
      var host = HOSTS[i % HOSTS.length];
      var viewers = rand(120, 4200);
      var isLive = Math.random() > 0.12;

      var card = document.createElement('article');
      card.className = 'live-card';
      card.dataset.viewers = viewers;
      card.dataset.live = isLive ? '1' : '0';

      card.innerHTML =
        '<div class="card-media">' +
          '<span class="live-tag' + (isLive ? '' : ' is-offline') + '">' +
            '<span class="dot-white" aria-hidden="true"></span>' +
            '<span class="tag-label">' + (isLive ? (dict.live_badge || 'LIVE') : 'OFFLINE') + '</span>' +
          '</span>' +
          '<span class="viewer-tag">' +
            '<svg viewBox="0 0 24 24" fill="none"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/></svg>' +
            '<span class="viewer-count">' + viewers.toLocaleString() + '</span>' +
          '</span>' +
          '<div class="avatar-frame"><img src="' + avatarDataUri(host.name, i) + '" alt="' + host.name + ' — ' + host.category + ' host avatar" loading="lazy" width="240" height="300"></div>' +
          '<div class="card-info">' +
            '<div class="card-name"><span class="flag">' + host.flag + '</span> ' + host.name + '</div>' +
            '<div class="card-meta"><span>' + host.country + '</span></div>' +
            '<span class="card-tag">' + host.category + '</span>' +
          '</div>' +
        '</div>';

      grid.appendChild(card);
    }

    observeCards();
    animateLiveGrid(dict);
  }

  function observeCards() {
    var cards = document.querySelectorAll('.live-card');
    if (!('IntersectionObserver' in window)) {
      cards.forEach(function (c) { c.classList.add('in-view'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, idx) {
        if (entry.isIntersecting) {
          setTimeout(function () { entry.target.classList.add('in-view'); }, idx * 70);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    cards.forEach(function (c) { io.observe(c); });
  }

  function animateLiveGrid(dict) {
    // Viewer counts tick up/down randomly
    setInterval(function () {
      document.querySelectorAll('.live-card[data-live="1"]').forEach(function (card) {
        if (Math.random() > 0.55) return;
        var el = card.querySelector('.viewer-count');
        var current = parseInt(card.dataset.viewers, 10);
        var delta = rand(-15, 40);
        current = Math.max(80, current + delta);
        card.dataset.viewers = current;
        if (el) el.textContent = current.toLocaleString();
      });
    }, 2200);

    // Occasionally flip a card's online status
    setInterval(function () {
      var cards = document.querySelectorAll('.live-card');
      if (!cards.length) return;
      var card = cards[rand(0, cards.length - 1)];
      var tag = card.querySelector('.live-tag');
      var nowLive = card.dataset.live === '1';
      var next = Math.random() > 0.5;
      card.dataset.live = next ? '1' : '0';
      if (tag) {
        tag.classList.toggle('is-offline', !next);
        var label = tag.querySelector('.tag-label');
        if (label) label.textContent = next ? ((i18n.dict && i18n.dict.live_badge) || 'LIVE') : 'OFFLINE';
      }
    }, 4000);

    // Header stat counters drift
    var statViewers = document.getElementById('statViewers');
    var statHosts = document.getElementById('statHosts');
    var liveNowCount = document.getElementById('liveNowCount');
    setInterval(function () {
      if (statViewers) {
        var v = parseInt(statViewers.textContent.replace(/,/g, ''), 10) || 50000;
        statViewers.textContent = Math.max(20000, v + rand(-120, 220)).toLocaleString();
      }
      if (statHosts) {
        var h = parseInt(statHosts.textContent.replace(/,/g, ''), 10) || 2000;
        statHosts.textContent = Math.max(800, h + rand(-6, 9)).toLocaleString();
      }
      if (liveNowCount) {
        var l = parseInt(liveNowCount.textContent, 10) || 100;
        liveNowCount.textContent = Math.max(40, l + rand(-3, 5));
      }
    }, 2600);
  }

  /* ============================================================
     3. Particles (lightweight, CSS-driven)
     ============================================================ */
  function spawnParticles() {
    var host = document.getElementById('heroParticles');
    if (!host) return;
    var count = window.innerWidth < 640 ? 12 : 24;
    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      p.className = 'particle';
      var size = rand(2, 5);
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.left = rand(0, 100) + '%';
      p.style.bottom = '-' + rand(0, 40) + 'px';
      p.style.animationDuration = rand(10, 22) + 's';
      p.style.animationDelay = '-' + rand(0, 20) + 's';
      host.appendChild(p);
    }
  }

  /* ============================================================
     4. Ripple effect on buttons
     ============================================================ */
  function bindRipples() {
    document.querySelectorAll('.btn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        var rect = btn.getBoundingClientRect();
        var ripple = document.createElement('span');
        var size = Math.max(rect.width, rect.height);
        ripple.className = 'ripple';
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
        ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
        btn.appendChild(ripple);
        setTimeout(function () { ripple.remove(); }, 650);
      });
    });
  }

  /* ============================================================
     5. Init
     ============================================================ */
  document.addEventListener('DOMContentLoaded', function () {
    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    spawnParticles();
    bindRipples();
    loadTranslations();
  });
})();
