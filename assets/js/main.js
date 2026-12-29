/* ==========================================================================
   Hera — Portofolio (herayafpm.github.io)
   JavaScript murni, tanpa dependensi.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Tahun di footer ---------- */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Tema terang / gelap ---------- */
  var themeToggle = $('#theme-toggle');
  var metaTheme = $('#meta-theme-color');
  function syncThemeMeta() {
    if (metaTheme) metaTheme.setAttribute('content', doc.dataset.theme === 'light' ? '#f5f7f5' : '#0a0f0d');
    if (themeToggle) {
      var isLight = doc.dataset.theme === 'light';
      themeToggle.setAttribute('aria-label', isLight ? 'Aktifkan tema gelap' : 'Aktifkan tema terang');
      themeToggle.setAttribute('title', isLight ? 'Aktifkan tema gelap' : 'Aktifkan tema terang');
    }
  }
  syncThemeMeta();
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = doc.dataset.theme === 'light' ? 'dark' : 'light';
      doc.dataset.theme = next;
      try { localStorage.setItem('hera-theme', next); } catch (e) { /* abaikan */ }
      syncThemeMeta();
    });
  }

  /* ---------- Header saat digulir ---------- */
  var header = $('#site-header');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 10);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Menu seluler ---------- */
  var navToggle = $('#nav-toggle');
  function setNav(open) {
    if (!header || !navToggle) return;
    header.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
  }
  function closeNav() { setNav(false); }
  if (navToggle && header) {
    navToggle.addEventListener('click', function () {
      setNav(!header.classList.contains('is-open'));
    });
    $$('.nav-link').forEach(function (link) { link.addEventListener('click', closeNav); });
    document.addEventListener('click', function (e) {
      if (header.classList.contains('is-open') && !header.contains(e.target)) closeNav();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('is-open')) {
        closeNav();
        navToggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) closeNav();
    });
  }

  /* ---------- Sorot tautan navigasi sesuai bagian aktif ---------- */
  var navLinks = $$('.nav-link');
  var sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (link) {
          if (link.getAttribute('href') === id) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
    sections.forEach(function (section) { spy.observe(section); });
  }

  /* ---------- Animasi muncul saat digulir ---------- */
  var revealEls = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Angka berjalan (count-up) ---------- */
  var counters = $$('[data-count]');
  function animateCount(el) {
    var duration = 1100;
    var start = null;
    if (reduceMotion) { el.textContent = el.dataset.count; return; }
    function tick(now) {
      // Target dibaca ulang agar tetap sinkron bila data GitHub tiba di tengah animasi.
      var target = parseInt(el.dataset.count, 10) || 0;
      if (start === null) start = now;
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = String(target);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    var countObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { countObserver.observe(el); });
  } else {
    counters.forEach(function (el) { el.textContent = el.dataset.count; });
  }

  /* ======================================================================
     Data GitHub langsung dari API publik
     ====================================================================== */
  var USER = 'herayafpm';
  var API = 'https://api.github.com';
  var FEATURED = { heepos: true, heemalscan: true };
  var SKIP = { herayafpm: true, raydragneel: true, 'herayafpm.github.io': true };
  var CACHE_KEY = 'hera-gh-cache-v1';
  var CACHE_TTL = 10 * 60 * 1000; // 10 menit per sesi

  var LANG_COLORS = {
    PHP: '#4F5D95', Dart: '#00B4AB', Java: '#b07219', JavaScript: '#f1e05a',
    TypeScript: '#3178c6', Python: '#3572A5', HTML: '#e34c26', CSS: '#563d7c',
    Vue: '#41b883', Svelte: '#ff3e00', Go: '#00ADD8', Rust: '#dea584',
    'C#': '#178600', 'C++': '#f34b7d', C: '#555555', Blade: '#f7523f',
    Dockerfile: '#384d54', PowerShell: '#012456', Shell: '#89e051',
    Solidity: '#AA6746', Ruby: '#701516', Kotlin: '#A97BFF', Swift: '#F05138',
    'Jupyter Notebook': '#DA5B0B', SCSS: '#c6538c', 'Lainnya': '#64748b'
  };

  var fmtNumber = new Intl.NumberFormat('id-ID');
  var fmtMonthYear = new Intl.DateTimeFormat('id-ID', { month: 'short', year: 'numeric' });
  var fmtLongMonthYear = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' });
  var fmtDateTime = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  function langColor(name) {
    return LANG_COLORS[name] || '#8b949e';
  }

  function slimRepo(r) {
    return {
      name: String(r.name || ''),
      url: String(r.html_url || ''),
      description: r.description ? String(r.description) : '',
      language: r.language ? String(r.language) : '',
      stars: Number(r.stargazers_count) || 0,
      pushedAt: r.pushed_at || '',
      fork: !!r.fork,
      archived: !!r.archived,
      owner: r.owner && r.owner.login ? String(r.owner.login) : ''
    };
  }

  function slimUser(u) {
    return {
      publicRepos: Number(u.public_repos) || 0,
      followers: Number(u.followers) || 0,
      following: Number(u.following) || 0,
      createdAt: u.created_at || ''
    };
  }

  function readCache() {
    try {
      var raw = sessionStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !data.savedAt || Date.now() - data.savedAt > CACHE_TTL) return null;
      if (!data.user || !Array.isArray(data.repos)) return null;
      return data;
    } catch (e) { return null; }
  }

  function writeCache(data) {
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch (e) { /* abaikan */ }
  }

  function fetchJson(url) {
    return new Promise(function (resolve, reject) {
      var controller = ('AbortController' in window) ? new AbortController() : null;
      var timer = setTimeout(function () { if (controller) controller.abort(); reject(new Error('timeout')); }, 9000);
      fetch(url, {
        signal: controller ? controller.signal : undefined,
        headers: { Accept: 'application/vnd.github+json' }
      }).then(function (res) {
        clearTimeout(timer);
        if (!res.ok) throw new Error('GitHub API ' + res.status);
        return res.json();
      }).then(resolve).catch(function (err) { clearTimeout(timer); reject(err); });
    });
  }

  function ownPublicRepos(repos) {
    return repos.filter(function (r) {
      return !r.fork && String(r.owner).toLowerCase() === USER;
    });
  }

  /* --- Statistik profil --- */
  function renderStats(user, own) {
    var totalStars = own.reduce(function (sum, r) { return sum + (r.stars || 0); }, 0);

    // Kartu profil GitHub
    setText('[data-gh="repos"]', fmtNumber.format(user.publicRepos));
    setText('[data-gh="followers"]', fmtNumber.format(user.followers));
    setText('[data-gh="following"]', fmtNumber.format(user.following));
    setText('[data-gh="stars"]', fmtNumber.format(totalStars));
    if (user.createdAt) {
      var joined = new Date(user.createdAt);
      if (!isNaN(joined.getTime())) {
        setText('[data-gh="joined"]', 'Bergabung sejak ' + fmtLongMonthYear.format(joined));
      }
    }

    // Statistik di hero
    var heroRepos = $('[data-stat="repos"]');
    if (heroRepos) {
      heroRepos.dataset.count = String(user.publicRepos);
      if (reduceMotion) heroRepos.textContent = fmtNumber.format(user.publicRepos);
    }
    var heroFollowers = $('[data-stat="followers"]');
    if (heroFollowers) heroFollowers.textContent = fmtNumber.format(user.followers);
  }

  function setText(selector, text) {
    $$(selector).forEach(function (el) { el.textContent = text; });
  }

  /* --- Daftar repositori yang terakhir diperbarui --- */
  function renderRepos(own) {
    var grid = $('#repo-grid');
    if (!grid) return;

    var candidates = own.filter(function (r) {
      var key = r.name.toLowerCase();
      return !FEATURED[key] && !SKIP[key] && !r.archived;
    }).sort(function (a, b) {
      return new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime();
    }).slice(0, 6);

    grid.textContent = '';

    if (!candidates.length) {
      var empty = document.createElement('p');
      empty.className = 'repos-status';
      empty.textContent = 'Belum ada repositori publik lain untuk ditampilkan.';
      grid.appendChild(empty);
      return;
    }

    var frag = document.createDocumentFragment();
    candidates.forEach(function (repo) {
      var card = document.createElement('article');
      card.className = 'repo-card';

      var heading = document.createElement('h4');
      heading.className = 'repo-name';
      var link = document.createElement('a');
      link.href = repo.url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = repo.name;
      heading.appendChild(link);
      card.appendChild(heading);

      if (repo.description) {
        var desc = document.createElement('p');
        desc.className = 'repo-desc';
        desc.textContent = repo.description;
        card.appendChild(desc);
      }

      var meta = document.createElement('div');
      meta.className = 'repo-meta';

      if (repo.language) {
        var lang = document.createElement('span');
        lang.className = 'repo-lang';
        var dot = document.createElement('i');
        dot.style.setProperty('--lang-color', langColor(repo.language));
        lang.appendChild(dot);
        lang.appendChild(document.createTextNode(repo.language));
        meta.appendChild(lang);
      }

      if (repo.stars > 0) {
        var stars = document.createElement('span');
        stars.className = 'repo-stars';
        stars.textContent = '★ ' + fmtNumber.format(repo.stars);
        meta.appendChild(stars);
      }

      if (repo.pushedAt) {
        var updated = document.createElement('span');
        updated.className = 'repo-updated';
        updated.textContent = 'Diperbarui ' + fmtMonthYear.format(new Date(repo.pushedAt));
        meta.appendChild(updated);
      }

      card.appendChild(meta);
      frag.appendChild(card);
    });

    grid.appendChild(frag);
  }

  /* --- Komposisi bahasa repositori publik --- */
  function renderLanguages(own) {
    var bar = $('#lang-bar');
    var legend = $('#lang-legend');
    if (!bar || !legend) return;

    var counts = {};
    var total = 0;
    own.forEach(function (r) {
      if (!r.language) return;
      counts[r.language] = (counts[r.language] || 0) + 1;
      total += 1;
    });
    if (!total) return;

    var sorted = Object.keys(counts).map(function (name) {
      return { name: name, count: counts[name] };
    }).sort(function (a, b) { return b.count - a.count; });

    var items = sorted.slice(0, 6).map(function (it) { return { name: it.name, count: it.count }; });
    var rest = sorted.slice(6).reduce(function (sum, it) { return sum + it.count; }, 0);
    if (rest > 0) items.push({ name: 'Lainnya', count: rest });

    var acc = 0;
    items.forEach(function (it, index) {
      if (index === items.length - 1) it.pct = 100 - acc;
      else it.pct = Math.round((it.count / total) * 100);
      acc += it.pct;
    });

    // Bilah komposisi
    bar.textContent = '';
    items.forEach(function (it) {
      var seg = document.createElement('span');
      seg.style.background = langColor(it.name);
      seg.style.width = '0%';
      seg.dataset.width = it.pct + '%';
      seg.title = it.name + ': ' + it.pct + '%';
      bar.appendChild(seg);
    });
    bar.setAttribute('aria-label', 'Komposisi bahasa repositori publik: ' + items.map(function (it) {
      return it.name + ' ' + it.pct + '%';
    }).join(', '));

    // Legenda
    legend.textContent = '';
    items.forEach(function (it) {
      var li = document.createElement('li');
      var swatch = document.createElement('i');
      swatch.style.setProperty('--lang-color', langColor(it.name));
      var name = document.createElement('span');
      name.textContent = it.name;
      var pct = document.createElement('b');
      pct.textContent = it.pct + '%';
      li.appendChild(swatch);
      li.appendChild(name);
      li.appendChild(pct);
      legend.appendChild(li);
    });

    // Animasi lebar bilah setelah elemen terpasang
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        $$('span', bar).forEach(function (seg) { seg.style.width = seg.dataset.width; });
      });
    });
  }

  function applyGitHubData(data) {
    var own = ownPublicRepos(data.repos);
    renderStats(data.user, own);
    renderRepos(own);
    renderLanguages(own);
    var stamp = new Date(data.savedAt || Date.now());
    setText('#gh-updated', 'Data GitHub terakhir diambil ' + fmtDateTime.format(stamp) + ' · sumber: GitHub API publik');
  }

  function loadGitHub() {
    var cached = readCache();
    if (cached) {
      applyGitHubData(cached);
      return;
    }
    Promise.all([
      fetchJson(API + '/users/' + USER),
      fetchJson(API + '/users/' + USER + '/repos?per_page=100&type=owner&sort=pushed')
    ]).then(function (results) {
      var data = {
        savedAt: Date.now(),
        user: slimUser(results[0]),
        repos: results[1].map(slimRepo)
      };
      writeCache(data);
      applyGitHubData(data);
    }).catch(function () {
      setText('#gh-updated', 'Data langsung dari GitHub sedang tidak tersedia — menampilkan data bawaan halaman.');
    });
  }

  loadGitHub();
})();
