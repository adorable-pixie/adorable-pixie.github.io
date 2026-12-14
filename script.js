/* =========================================================
   婚礼邀请函 · 交互
   开函动画 / 欢迎效果 / 花瓣 / 滚动揭示 / 倒计时 / 背景音乐
   ========================================================= */
(function () {
  'use strict';

  var body = document.body;
  var cover = document.getElementById('cover');
  var welcome = document.getElementById('welcome');
  var invitation = document.getElementById('invitation');
  var openBtn = document.getElementById('openBtn');

  var bgm = document.getElementById('bgm');
  var musicBtn = document.getElementById('musicBtn');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var opened = false;

  /* ---------------- 背景音乐 ---------------- */
  var MUSIC_VOLUME = 0.5;
  var musicUserPaused = false;
  var musicFadeTimer = null;

  function setMusicUI(playing) {
    if (!musicBtn) return;
    musicBtn.classList.toggle('is-playing', playing);
    musicBtn.classList.toggle('is-muted', !playing);
    musicBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    musicBtn.setAttribute('aria-label', playing ? '暂停音乐' : '播放音乐');
  }

  function fadeInMusic() {
    window.clearInterval(musicFadeTimer);

    var volume = 0;
    bgm.volume = 0;

    musicFadeTimer = window.setInterval(function () {
      volume += 0.04;

      if (volume >= MUSIC_VOLUME) {
        volume = MUSIC_VOLUME;
        window.clearInterval(musicFadeTimer);
      }

      bgm.volume = volume;
    }, 80);
  }

  function startMusic() {
    if (!bgm || musicUserPaused || !bgm.paused) return;

    var playing = bgm.play();

    if (playing && typeof playing.then === 'function') {
      playing.then(function () {
        setMusicUI(true);
        fadeInMusic();
      }).catch(function () {
        setMusicUI(false);
      });
    }
  }

  if (musicBtn) {
    musicBtn.addEventListener('click', function (event) {
      event.stopPropagation();

      if (bgm.paused) {
        musicUserPaused = false;
        startMusic();
      } else {
        musicUserPaused = true;
        bgm.pause();
        window.clearInterval(musicFadeTimer);
        setMusicUI(false);
      }
    });
  }

  // 浏览器限制自动播放时，在首次交互时补播
  document.addEventListener('pointerdown', function (event) {
    if (event.target.closest && event.target.closest('#musicBtn')) return;
    startMusic();
  });

  document.addEventListener('keydown', function () {
    startMusic();
  });

  /* ---------------- 花瓣 ---------------- */
  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function buildPetals(container, count, options) {
    if (!container) return;
    var opts = options || {};
    var frag = document.createDocumentFragment();

    for (var i = 0; i < count; i++) {
      var petal = document.createElement('span');
      var size = rand(opts.min || 7, opts.max || 17);

      petal.className = 'petal';
      petal.style.left = rand(0, 100).toFixed(2) + '%';
      petal.style.width = size.toFixed(1) + 'px';
      petal.style.height = (size * rand(0.68, 0.86)).toFixed(1) + 'px';
      petal.style.opacity = rand(opts.minOpacity || 0.35, opts.maxOpacity || 0.8).toFixed(2);
      petal.style.animationDuration = rand(opts.minDuration || 11, opts.maxDuration || 22).toFixed(1) + 's';
      petal.style.animationDelay = '-' + rand(0, 20).toFixed(1) + 's';
      petal.style.setProperty('--drift', rand(-110, 110).toFixed(0) + 'px');
      petal.style.setProperty('--spin', rand(360, 900).toFixed(0) + 'deg');

      frag.appendChild(petal);
    }

    container.appendChild(frag);
  }

  buildPetals(document.getElementById('welcomePetals'), 24, {
    min: 8, max: 20, minOpacity: 0.4, maxOpacity: 0.9
  });

  buildPetals(document.getElementById('mainPetals'), 16, {
    min: 6, max: 14, minOpacity: 0.18, maxOpacity: 0.45,
    minDuration: 16, maxDuration: 30
  });

  /* ---------------- 滚动揭示 ---------------- */
  var revealObserver = null;

  function startReveal() {
    var items = document.querySelectorAll('.reveal');

    if (!('IntersectionObserver' in window)) {
      for (var i = 0; i < items.length; i++) items[i].classList.add('in');
      return;
    }

    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -7% 0px' });

    for (var j = 0; j < items.length; j++) revealObserver.observe(items[j]);
  }

  /* ---------------- 倒计时 ---------------- */
  var targetTime = new Date('2027-03-27T18:18:00+08:00').getTime();
  var countdownTimer = null;

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function updateCountdown() {
    var diff = targetTime - Date.now();
    if (diff < 0) diff = 0;

    var days = Math.floor(diff / 86400000);
    var hours = Math.floor((diff % 86400000) / 3600000);
    var minutes = Math.floor((diff % 3600000) / 60000);
    var seconds = Math.floor((diff % 60000) / 1000);

    var d = document.querySelector('[data-cd="days"]');
    var h = document.querySelector('[data-cd="hours"]');
    var m = document.querySelector('[data-cd="minutes"]');
    var s = document.querySelector('[data-cd="seconds"]');

    if (d) d.textContent = days;
    if (h) h.textContent = pad(hours);
    if (m) m.textContent = pad(minutes);
    if (s) s.textContent = pad(seconds);
  }

  function startCountdown() {
    if (countdownTimer) return;
    updateCountdown();
    countdownTimer = setInterval(updateCountdown, 1000);
  }

  /* ---------------- 开函流程 ---------------- */
  function revealSite() {
    body.classList.add('is-revealed');
    body.classList.remove('is-locked');
    document.documentElement.classList.remove('is-locked');
    invitation.classList.add('is-shown');
    window.scrollTo(0, 0);
    startReveal();
    startCountdown();
  }

  function finish() {
    cover.classList.add('is-gone');
    welcome.classList.add('is-gone');
  }

  function openInvitation() {
    if (opened) return;
    opened = true;

    body.classList.add('is-opening');
    startMusic();

    if (reduceMotion) {
      welcome.setAttribute('aria-hidden', 'true');
      revealSite();
      finish();
      return;
    }

    window.setTimeout(function () {
      welcome.classList.add('is-active');
      welcome.setAttribute('aria-hidden', 'false');
    }, 320);

    window.setTimeout(function () {
      welcome.classList.add('is-leaving');
    }, 3250);

    window.setTimeout(function () {
      revealSite();
    }, 3850);

    window.setTimeout(function () {
      finish();
      welcome.setAttribute('aria-hidden', 'true');
    }, 5200);
  }

  if (openBtn) {
    openBtn.addEventListener('click', function (event) {
      event.stopPropagation();
      openInvitation();
    });
  }

  cover.addEventListener('click', openInvitation);

  document.addEventListener('keydown', function (e) {
    if (!opened && (e.key === 'Enter' || e.key === ' ')) {
      openInvitation();
    }
  });

  /* ---------------- 初始化 ---------------- */
  document.documentElement.classList.add('is-locked');
  updateCountdown();
  setMusicUI(false);

  // 先尝试自动播放；被浏览器拦截时会在首次点击时自动开始
  startMusic();
})();
