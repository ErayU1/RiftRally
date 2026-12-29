/* ============================================================
   ULTIMATE TENNIS — Oyun Motoru
   Saf JavaScript. Harici kütüphane, framework veya varlık dosyası yok.
   Bölümler: Yardımcılar → Ses → Girdi → Arayüz → Varlıklar →
             Fizik & Kurallar → Yapay Zekâ → Çizim → Döngü → Olaylar
   ============================================================ */
(function () {
  'use strict';

  /* ============================================================
     1. SABİTLER, YARDIMCILAR VE VERİLER
     ============================================================ */

  const VIEW_W = 1280;
  const VIEW_H = 720;
  const FIXED_DT = 1 / 120;
  const TAU = Math.PI * 2;

  const CENTER_Y = 406;
  const COURT = Object.freeze({
    left: 225,
    right: 1055,
    top: 180,
    bottom: 632,
    singlesTop: 226,
    singlesBottom: 586,
    centerY: CENTER_Y,
    netX: 640,
    netTop: 150,
    netBottom: 660,
    serviceLeft: 432.5,
    serviceRight: 847.5
  });

  const PLAY_BOUNDS = Object.freeze({ left: 150, right: 1130, top: 148, bottom: 668 });
  const NET_HEIGHT = 56;
  const BALL_R = 9.5;
  const GRAVITY = 1500;
  const Z_SCALE = 0.42;
  const MAX_HIT_Z = 175;
  const HIT_REACH = 86;
  const HIT_SWEET = 28;
  const HIT_BUFFER = 0.2;
  const SWING_TIME = 0.27;
  const HIT_COOLDOWN = 0.28;
  const BASE_SPEED = 388;
  const WIN_SCORE = 5;
  const COUNTDOWN_TIME = 3.6;
  const COUNTDOWN_STEP = 0.9;
  const SERVE_DELAY = 0.95;

  const TEAM = [
    {
      name: 'MAVİ',
      primary: '#27d8ee',
      light: '#a9f6ff',
      secondary: '#0d7ea3',
      dark: '#07364c',
      deep: '#062536',
      rgb: '39, 216, 238'
    },
    {
      name: 'MERCAN',
      primary: '#ff606e',
      light: '#ffc1c6',
      secondary: '#c03550',
      dark: '#652236',
      deep: '#3a1222',
      rgb: '255, 95, 109'
    }
  ];

  const MODES = {
    singles: {
      id: 'singles',
      title: 'TEKLİ MAÇ',
      eyebrow: 'OYUN MODU · 1V1',
      tag: '1V1',
      names: ['OYUNCU 1', 'OYUNCU 2'],
      subLeft: 'TEKLİ MAÇ',
      subRight: 'TEKLİ MAÇ',
      desc: 'Kortun iki yakasında iki rakip. Topu karşılamak, köşeleri bulmak ve ilk 5 puana ulaşmak için klavyenin iki tarafı da senin kontrolünde.'
    },
    doubles: {
      id: 'doubles',
      title: 'ÇİFTLİ MAÇ',
      eyebrow: 'OYUN MODU · 2V2',
      tag: '2V2',
      names: ['MAVİ TAKIM', 'MERCAN TAKIM'],
      subLeft: 'MAVİ TAKIM',
      subRight: 'MERCAN TAKIM',
      desc: 'Dört oyuncu, iki takım ve tek kort. Takım arkadaşınla alanı paylaş; dört ayrı tuş kümesiyle aynı klavyede takım halinde oyna.'
    },
    ai: {
      id: 'ai',
      title: 'YAPAY ZEKÂYA KARŞI',
      eyebrow: 'OYUN MODU · 1V1',
      tag: 'AI',
      names: ['SEN', 'YAPAY ZEKÂ'],
      subLeft: 'SEN',
      subRight: 'YAPAY ZEKÂ',
      desc: 'Topun gelişini okuyan, açıyı hesaplayan ve köşeleri hedefleyen bir rakibe karşı oyna. Seviyeni seç, ritmini bul ve şampiyonluğa uzan.'
    }
  };

  const DIFFICULTY_ORDER = ['easy', 'medium', 'hard'];

  const DIFFICULTIES = {
    easy: {
      id: 'easy',
      name: 'KOLAY',
      tagline: 'ISINMA TURU',
      desc: 'Rakip daha yavaş hareket eder, çoğu topu ortaya iter ve zor açılarda hata yapar.',
      bars: { Hız: 2, Tepki: 2, İsabet: 2 },
      speedFactor: 0.74,
      reaction: 0.34,
      posError: 58,
      aimError: 64,
      errorChance: 0.2,
      power: 0.85,
      cornerChance: 0.18,
      letOutChance: 0.08,
      hitDistFactor: 0.66
    },
    medium: {
      id: 'medium',
      name: 'ORTA',
      tagline: 'GERÇEK RAKİP',
      desc: 'Topu takip eder, açıları görür ve boş alanlara oynar. Dikkatli bir oyun ister.',
      bars: { Hız: 3, Tepki: 4, İsabet: 4 },
      speedFactor: 0.9,
      reaction: 0.18,
      posError: 30,
      aimError: 34,
      errorChance: 0.085,
      power: 0.94,
      cornerChance: 0.5,
      letOutChance: 0.55,
      hitDistFactor: 0.52
    },
    hard: {
      id: 'hard',
      name: 'ZOR',
      tagline: 'ŞAMPİYON SEVİYESİ',
      desc: 'Hızlı, sabırlı ve acımasız. Derin vuruşlarla köşeleri zorlar, kısa topları cezalandırır.',
      bars: { Hız: 5, Tepki: 5, İsabet: 5 },
      speedFactor: 1.03,
      reaction: 0.065,
      posError: 10,
      aimError: 14,
      errorChance: 0.025,
      power: 1.03,
      cornerChance: 0.85,
      letOutChance: 0.88,
      hitDistFactor: 0.36
    }
  };

  const SKINS = [
    { skin: '#e9b58f', shade: '#c98f6c', hair: '#2c1c14' },
    { skin: '#a26c4c', shade: '#805038', hair: '#160f0c' },
    { skin: '#d9a27d', shade: '#b57d5d', hair: '#5a2c18' },
    { skin: '#8a5a3d', shade: '#6c432e', hair: '#0f0b09' }
  ];

  const KEY_LABELS = {
    KeyW: 'W', KeyA: 'A', KeyS: 'S', KeyD: 'D',
    KeyT: 'T', KeyF: 'F', KeyG: 'G', KeyH: 'H',
    KeyI: 'I', KeyJ: 'J', KeyK: 'K', KeyL: 'L',
    KeyR: 'R', KeyU: 'U', KeyQ: 'Q', KeyE: 'E',
    Space: 'Boşluk', Enter: 'Enter',
    ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
    Escape: 'Esc'
  };

  const P1_KEYS = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', hit: 'Space' };
  const P2_SINGLE_KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', hit: 'Enter' };
  const P2_DOUBLE_KEYS = { up: 'KeyT', down: 'KeyG', left: 'KeyF', right: 'KeyH', hit: 'KeyR' };
  const P3_DOUBLE_KEYS = { up: 'KeyI', down: 'KeyK', left: 'KeyJ', right: 'KeyL', hit: 'KeyU' };
  const P4_DOUBLE_KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', hit: 'Enter' };

  const GAME_CODES = new Set([
    'Space', 'Enter', 'Escape',
    'KeyW', 'KeyA', 'KeyS', 'KeyD',
    'KeyT', 'KeyF', 'KeyG', 'KeyH', 'KeyR',
    'KeyI', 'KeyJ', 'KeyK', 'KeyL', 'KeyU',
    'KeyP', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'
  ]);

  const HIT_KEYS = new Set(['Space', 'Enter', 'KeyR', 'KeyU']);

  /* ---------- Küçük yardımcılar ---------- */

  function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function randSign() {
    return Math.random() < 0.5 ? -1 : 1;
  }

  function easeOutCubic(t) {
    const u = 1 - clamp(t, 0, 1);
    return 1 - u * u * u;
  }

  function approach(value, target, maxDelta) {
    if (value < target) return Math.min(target, value + maxDelta);
    if (value > target) return Math.max(target, value - maxDelta);
    return target;
  }

  function formatTime(seconds) {
    const total = Math.max(0, Math.round(seconds));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m + ':' + String(s).padStart(2, '0');
  }

  function $(id) {
    return document.getElementById(id);
  }

  function setHidden(el, hidden) {
    if (!el) return;
    el.classList.toggle('is-hidden', hidden);
    el.setAttribute('aria-hidden', hidden ? 'true' : 'false');
  }

  function svgEscape(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---------- DOM başvuruları ---------- */

  const dom = {
    stage: $('stage'),
    canvas: $('game'),
    hud: $('hud'),
    nameLeft: $('nameLeft'),
    nameRight: $('nameRight'),
    subLeft: $('subLeft'),
    subRight: $('subRight'),
    scoreLeft: $('scoreLeft'),
    scoreRight: $('scoreRight'),
    serveLeft: $('serveLeft'),
    serveRight: $('serveRight'),
    rallyCount: $('rallyCount'),
    hudHint: $('hudHint'),
    btnHudPause: $('btnHudPause'),
    btnHudSound: $('btnHudSound'),

    screenMenu: $('screen-menu'),
    screenSetup: $('screen-setup'),
    screenHelp: $('screen-help'),
    screenCountdown: $('screen-countdown'),
    screenPause: $('screen-pause'),
    screenResult: $('screen-result'),

    btnHelp: $('btnHelp'),
    btnHelpClose: $('btnHelpClose'),
    btnHelpOk: $('btnHelpOk'),
    btnSound: $('btnSound'),
    btnSoundLabel: $('btnSoundLabel'),
    helpContent: $('helpContent'),

    setupPanel: document.querySelector('.setup-panel'),
    setupEyebrow: $('setupEyebrow'),
    setupTitle: $('setupTitle'),
    setupDesc: $('setupDesc'),
    setupContent: $('setupContent'),
    btnSetupBack: $('btnSetupBack'),
    btnSetupStart: $('btnSetupStart'),

    countdownValue: $('countdownValue'),
    countdownSub: $('countdownSub'),

    pointBanner: $('pointBanner'),
    pointBannerTag: $('pointBannerTag'),
    pointBannerWinner: $('pointBannerWinner'),
    pointBannerReason: $('pointBannerReason'),

    pauseScore: $('pauseScore'),
    pauseNote: $('pauseNote'),
    btnResume: $('btnResume'),
    btnRestartPause: $('btnRestartPause'),
    btnMenuPause: $('btnMenuPause'),

    resultPanel: document.querySelector('.result-panel'),
    resultWinner: $('resultWinner'),
    resultScore: $('resultScore'),
    resultStats: $('resultStats'),
    btnReplay: $('btnReplay'),
    btnMenuResult: $('btnMenuResult'),

    toast: $('toast')
  };

  /* ============================================================
     2. SES YÖNETİCİSİ (Web Audio API — tamamen sentetik)
     ============================================================ */

  const Sound = (function () {
    let ctx = null;
    let master = null;
    let enabled = true;
    let noiseBuffer = null;
    let unlocked = false;

    function readPreference() {
      try {
        const v = window.localStorage.getItem('ultimate-tennis-sound');
        if (v === '0') enabled = false;
        else if (v === '1') enabled = true;
      } catch (err) { /* depolama kapalı olabilir */ }
    }

    function savePreference() {
      try {
        window.localStorage.setItem('ultimate-tennis-sound', enabled ? '1' : '0');
      } catch (err) { /* yoksay */ }
    }

    function init() {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = enabled ? 0.55 : 0;
        master.connect(ctx.destination);
        const len = Math.floor(ctx.sampleRate * 0.4);
        noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        return true;
      } catch (err) {
        ctx = null;
        master = null;
        return false;
      }
    }

    function unlock() {
      if (!unlocked) {
        readPreference();
        unlocked = true;
      }
      if (!init()) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
    }

    function setEnabled(value) {
      enabled = !!value;
      savePreference();
      if (master && ctx) {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setTargetAtTime(enabled ? 0.55 : 0, now, 0.025);
      }
      if (enabled) unlock();
    }

    function toggle() {
      setEnabled(!enabled);
      if (enabled) play('click');
      return enabled;
    }

    function tone(freq, duration, type, volume, when, slideTo) {
      if (!ctx || !enabled) return;
      const t0 = ctx.currentTime + (when || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(Math.max(20, freq), t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + duration);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), t0 + Math.min(0.018, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t0);
      osc.stop(t0 + duration + 0.03);
    }

    function noise(duration, volume, filterType, freq, q, when) {
      if (!ctx || !enabled || !noiseBuffer) return;
      const t0 = ctx.currentTime + (when || 0);
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = filterType || 'bandpass';
      filter.frequency.setValueAtTime(freq || 1200, t0);
      filter.Q.value = q || 0.8;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), t0 + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start(t0);
      src.stop(t0 + duration + 0.03);
    }

    function play(name, options) {
      if (!ctx || !enabled) return;
      const opt = options || {};
      const power = clamp(opt.power == null ? 0.8 : opt.power, 0.2, 1.2);
      switch (name) {
        case 'click':
          tone(620, 0.055, 'triangle', 0.08, 0, 820);
          break;
        case 'hit':
          noise(0.055, 0.11 * power, 'bandpass', 1700 + power * 500, 0.9, 0);
          tone(185, 0.095, 'sine', 0.19 * power, 0, 78);
          tone(980, 0.032, 'triangle', 0.035 * power, 0, 620);
          break;
        case 'bounce':
          noise(0.045, 0.055, 'lowpass', 680, 0.7, 0);
          tone(135, 0.085, 'sine', 0.11, 0, 62);
          break;
        case 'net':
          noise(0.16, 0.12, 'lowpass', 760, 0.8, 0);
          tone(110, 0.14, 'triangle', 0.12, 0, 55);
          break;
        case 'point':
          tone(660, 0.11, 'triangle', 0.11, 0);
          tone(880, 0.16, 'triangle', 0.1, 0.085);
          break;
        case 'count':
          tone(540, 0.1, 'sine', 0.12, 0, 500);
          tone(270, 0.06, 'triangle', 0.035, 0);
          break;
        case 'go':
          tone(820, 0.18, 'triangle', 0.13, 0);
          tone(1230, 0.22, 'sine', 0.08, 0.02);
          break;
        case 'win':
          [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach(function (f, i) {
            tone(f, 0.26, 'triangle', 0.1, i * 0.105);
            tone(f / 2, 0.2, 'sine', 0.05, i * 0.105);
          });
          noise(0.45, 0.035, 'highpass', 2600, 0.5, 0.1);
          break;
        default:
          break;
      }
    }

    readPreference();

    return {
      unlock: unlock,
      toggle: toggle,
      setEnabled: setEnabled,
      play: play,
      isEnabled: function () { return enabled; }
    };
  })();

  /* ============================================================
     3. GİRDİ YÖNETİCİSİ
     ============================================================ */

  const Input = {
    keys: new Set(),
    isDown: function (code) {
      return this.keys.has(code);
    },
    clear: function () {
      this.keys.clear();
    }
  };

  /* ============================================================
     4. OYUN DURUMU VE ÇİZİM ALTYAPISI
     ============================================================ */

  const game = {
    state: 'menu',          // menu | setup | help | countdown | serveWait | rally | point | paused | matchOver
    prevState: null,
    ambientTime: 0,
    time: 0,
    countdown: 0,
    countdownStep: -1,
    serveDelay: 0,
    pointTimer: 0,
    pendingWinner: -1,
    hintTimer: 0,
    selectedMode: 'singles',
    selectedDifficulty: 'medium',
    helpFrom: 'menu'
  };

  let match = null;
  let matchConfig = { mode: 'singles', difficulty: 'medium' };
  let hitKeyMap = new Map();
  let toastTimer = 0;

  const canvas = dom.canvas;
  const ctx = canvas.getContext('2d');
  let DPR = 1;
  let staticCanvas = null;
  let staticCtx = null;

  const fx = {
    shake: 0,
    particles: []
  };

  let noiseSeed = 20240517;
  function seededRandom() {
    noiseSeed = (noiseSeed * 1664525 + 1013904223) >>> 0;
    return noiseSeed / 4294967296;
  }

  function roundRectPath(g, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + rad, y);
    g.lineTo(x + w - rad, y);
    g.quadraticCurveTo(x + w, y, x + w, y + rad);
    g.lineTo(x + w, y + h - rad);
    g.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    g.lineTo(x + rad, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - rad);
    g.lineTo(x, y + rad);
    g.quadraticCurveTo(x, y, x + rad, y);
    g.closePath();
  }

  /* ---------- Statik arena ve kort ---------- */

  function drawStaticScene(g) {
    const courtW = COURT.right - COURT.left;
    const courtH = COURT.bottom - COURT.top;
    noiseSeed = 20240517;

    // Arena zemini
    const bg = g.createLinearGradient(0, 0, 0, VIEW_H);
    bg.addColorStop(0, '#07182a');
    bg.addColorStop(0.48, '#061421');
    bg.addColorStop(1, '#040d17');
    g.fillStyle = bg;
    g.fillRect(0, 0, VIEW_W, VIEW_H);

    // Işık huzmeleri
    function lightCone(x0, y0, x1, y1, spread, color) {
      const lg = g.createLinearGradient(x0, y0, x1, y1);
      lg.addColorStop(0, color);
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      g.save();
      g.fillStyle = lg;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1 - spread, y1);
      g.lineTo(x1 + spread, y1);
      g.closePath();
      g.fill();
      g.restore();
    }
    lightCone(180, -20, 640, 560, 300, 'rgba(39,216,238,0.075)');
    lightCone(1100, -20, 700, 560, 280, 'rgba(255,201,74,0.05)');
    lightCone(60, -20, 890, 560, 160, 'rgba(215,255,63,0.04)');

    // Üst tribün
    g.save();
    const standGrad = g.createLinearGradient(0, 0, 0, 132);
    standGrad.addColorStop(0, 'rgba(2,8,15,0.92)');
    standGrad.addColorStop(0.55, 'rgba(7,22,37,0.55)');
    standGrad.addColorStop(1, 'rgba(7,22,37,0)');
    g.fillStyle = standGrad;
    g.fillRect(0, 0, VIEW_W, 136);
    const crowdColors = ['#31536c', '#496a7c', '#8aa0a8', '#1e415a', '#b7c8cd', '#c28a42', '#3f7d8e', '#7a4c62'];
    for (let row = 0; row < 9; row++) {
      const y = 9 + row * 11 + seededRandom() * 3;
      let x = -10 + seededRandom() * 14;
      while (x < VIEW_W + 10) {
        x += 11 + seededRandom() * 13;
        if (seededRandom() < 0.16) continue;
        const c = crowdColors[Math.floor(seededRandom() * crowdColors.length)];
        g.globalAlpha = 0.16 + seededRandom() * 0.28;
        g.fillStyle = c;
        g.beginPath();
        g.arc(x, y, 1.5 + seededRandom() * 1.7, 0, TAU);
        g.fill();
      }
    }
    g.restore();

    // Köşe ışıkları
    function glow(x, y, r, inner, outer) {
      const rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, inner);
      rg.addColorStop(1, outer);
      g.fillStyle = rg;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    glow(110, 110, 330, 'rgba(39,216,238,0.18)', 'rgba(39,216,238,0)');
    glow(1175, 90, 300, 'rgba(255,112,94,0.11)', 'rgba(255,112,94,0)');
    glow(640, 700, 420, 'rgba(215,255,63,0.07)', 'rgba(215,255,63,0)');

    // Kort çevresi (run-off alanı)
    const apronX = 104;
    const apronY = 112;
    const apronW = 1072;
    const apronH = 580;
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.5)';
    g.shadowBlur = 34;
    g.shadowOffsetY = 14;
    roundRectPath(g, apronX, apronY, apronW, apronH, 30);
    const apronGrad = g.createLinearGradient(apronX, apronY, apronX + apronW, apronY + apronH);
    apronGrad.addColorStop(0, '#0f5048');
    apronGrad.addColorStop(0.5, '#0c403f');
    apronGrad.addColorStop(1, '#0a3338');
    g.fillStyle = apronGrad;
    g.fill();
    g.restore();

    g.save();
    roundRectPath(g, apronX, apronY, apronW, apronH, 30);
    g.clip();
    // Çevre zemin dokusu
    g.fillStyle = 'rgba(255,255,255,0.022)';
    for (let x = apronX - 40; x < apronX + apronW + 40; x += 28) {
      g.save();
      g.translate(x, apronY);
      g.rotate(-0.35);
      g.fillRect(0, -60, 10, apronH + 220);
      g.restore();
    }
    const apronShade = g.createLinearGradient(0, apronY, 0, apronY + apronH);
    apronShade.addColorStop(0, 'rgba(255,255,255,0.06)');
    apronShade.addColorStop(0.3, 'rgba(255,255,255,0)');
    apronShade.addColorStop(1, 'rgba(0,0,0,0.2)');
    g.fillStyle = apronShade;
    g.fillRect(apronX, apronY, apronW, apronH);
    g.restore();

    roundRectPath(g, apronX, apronY, apronW, apronH, 30);
    g.strokeStyle = 'rgba(255,255,255,0.1)';
    g.lineWidth = 1.5;
    g.stroke();
    roundRectPath(g, apronX + 9, apronY + 9, apronW - 18, apronH - 18, 23);
    g.strokeStyle = 'rgba(255,255,255,0.045)';
    g.lineWidth = 1;
    g.stroke();

    // Kort yüzeyi
    g.save();
    g.beginPath();
    g.rect(COURT.left, COURT.top, courtW, courtH);
    g.clip();
    const courtGrad = g.createLinearGradient(COURT.left, COURT.top, COURT.right, COURT.bottom);
    courtGrad.addColorStop(0, '#33986e');
    courtGrad.addColorStop(0.45, '#287f61');
    courtGrad.addColorStop(1, '#1f6d55');
    g.fillStyle = courtGrad;
    g.fillRect(COURT.left, COURT.top, courtW, courtH);

    // Biçilmiş çim şeritleri
    const stripeW = 55.33;
    for (let i = 0; i < 15; i++) {
      g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.042)' : 'rgba(0,20,14,0.045)';
      g.fillRect(COURT.left + i * stripeW, COURT.top - 2, stripeW + 0.6, courtH + 4);
    }

    // Merkez ışığı ve kenar gölgesi
    const centerGlow = g.createRadialGradient(640, 406, 20, 640, 406, 520);
    centerGlow.addColorStop(0, 'rgba(255,255,255,0.11)');
    centerGlow.addColorStop(0.55, 'rgba(255,255,255,0.025)');
    centerGlow.addColorStop(1, 'rgba(0,0,0,0.12)');
    g.fillStyle = centerGlow;
    g.fillRect(COURT.left, COURT.top, courtW, courtH);

    // İnce doku benekleri
    for (let i = 0; i < 900; i++) {
      const x = COURT.left + seededRandom() * courtW;
      const y = COURT.top + seededRandom() * courtH;
      const light = seededRandom() > 0.5;
      g.fillStyle = light ? 'rgba(255,255,255,0.035)' : 'rgba(0,20,10,0.04)';
      const s = 0.7 + seededRandom() * 1.8;
      g.fillRect(x, y, s * 2.2, s * 0.8);
    }

    // Kort içi hafif gölge geçişi
    const courtEdge = g.createLinearGradient(COURT.left, 0, COURT.right, 0);
    courtEdge.addColorStop(0, 'rgba(0,0,0,0.18)');
    courtEdge.addColorStop(0.09, 'rgba(0,0,0,0)');
    courtEdge.addColorStop(0.91, 'rgba(0,0,0,0)');
    courtEdge.addColorStop(1, 'rgba(0,0,0,0.18)');
    g.fillStyle = courtEdge;
    g.fillRect(COURT.left, COURT.top, courtW, courtH);
    g.restore();

    // Kort çizgileri
    function traceCourtLines() {
      g.beginPath();
      // Dış çiftler sınırı
      g.rect(COURT.left, COURT.top, courtW, courtH);
      // Tekler kenar çizgileri
      g.moveTo(COURT.left, COURT.singlesTop);
      g.lineTo(COURT.right, COURT.singlesTop);
      g.moveTo(COURT.left, COURT.singlesBottom);
      g.lineTo(COURT.right, COURT.singlesBottom);
      // Servis çizgileri
      g.moveTo(COURT.serviceLeft, COURT.singlesTop);
      g.lineTo(COURT.serviceLeft, COURT.singlesBottom);
      g.moveTo(COURT.serviceRight, COURT.singlesTop);
      g.lineTo(COURT.serviceRight, COURT.singlesBottom);
      // Orta servis çizgisi
      g.moveTo(COURT.serviceLeft, CENTER_Y);
      g.lineTo(COURT.serviceRight, CENTER_Y);
      // Orta işaretleri
      g.moveTo(COURT.left, CENTER_Y);
      g.lineTo(COURT.left + 9, CENTER_Y);
      g.moveTo(COURT.right - 9, CENTER_Y);
      g.lineTo(COURT.right, CENTER_Y);
    }

    g.save();
    g.lineCap = 'butt';
    g.lineJoin = 'miter';
    g.translate(0, 2.5);
    traceCourtLines();
    g.strokeStyle = 'rgba(0,25,15,0.22)';
    g.lineWidth = 5;
    g.stroke();
    g.restore();

    g.save();
    g.lineCap = 'butt';
    g.lineJoin = 'miter';
    traceCourtLines();
    g.strokeStyle = 'rgba(247,251,244,0.94)';
    g.lineWidth = 4;
    g.stroke();
    g.restore();

    // Reklam panoları
    drawBoard(g, 370, 118, 540, 23);
    drawBoard(g, 370, 663, 540, 23);

    // File gölgesi
    const netShade = g.createLinearGradient(608, 0, 676, 0);
    netShade.addColorStop(0, 'rgba(0,0,0,0)');
    netShade.addColorStop(0.5, 'rgba(0,0,0,0.3)');
    netShade.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = netShade;
    g.fillRect(608, 152, 68, 512);

    // File ağı
    g.fillStyle = 'rgba(5,16,26,0.64)';
    g.fillRect(635, 156, 10, 496);
    for (let row = 0, y = 158; y < 650; y += 5.6, row++) {
      for (let col = 0, x = 635.5; x < 644.6; x += 3.6, col++) {
        if ((row + col) % 2 === 0) {
          g.fillStyle = 'rgba(226,240,248,0.34)';
          g.fillRect(x, y, 1.9, 1.9);
        }
      }
    }
    g.fillStyle = 'rgba(255,255,255,0.06)';
    g.fillRect(634.5, 156, 1.5, 496);

    // File üst bandı
    const tape = g.createLinearGradient(637, 0, 643, 0);
    tape.addColorStop(0, '#ffffff');
    tape.addColorStop(0.45, '#eef4f2');
    tape.addColorStop(1, '#b9c7c9');
    g.fillStyle = tape;
    g.fillRect(637.2, 156, 5.6, 496);
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.fillRect(643, 156, 1.2, 496);

    // File orta bandı
    g.fillStyle = '#f4f8f6';
    g.fillRect(635.6, 398, 8.8, 13);
    g.fillStyle = 'rgba(10,25,35,0.28)';
    g.fillRect(637.4, 401.5, 5.2, 1.2);
    g.fillRect(637.4, 405.5, 5.2, 1.2);

    // Direkler
    drawNetPost(g, 640, 151);
    drawNetPost(g, 640, 659);
  }

  function drawBoard(g, x, y, w, h) {
    g.save();
    roundRectPath(g, x, y, w, h, 5);
    const grad = g.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, 'rgba(12,34,54,0.96)');
    grad.addColorStop(1, 'rgba(5,17,30,0.97)');
    g.fillStyle = grad;
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.14)';
    g.lineWidth = 1;
    g.stroke();
    g.clip();

    g.fillStyle = 'rgba(39,216,238,0.85)';
    g.fillRect(x, y, 4, h);
    g.fillStyle = 'rgba(255,95,109,0.85)';
    g.fillRect(x + w - 4, y, 4, h);

    g.font = 'italic 900 12px "Segoe UI", Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if ('letterSpacing' in g) g.letterSpacing = '3px';
    g.fillStyle = 'rgba(231,255,150,0.9)';
    g.fillText('ULTIMATE TENNIS', x + w / 2, y + h / 2 + 1);
    if ('letterSpacing' in g) g.letterSpacing = '0px';

    g.fillStyle = 'rgba(255,255,255,0.3)';
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.arc(x + w / 2 - 178 + i * 8, y + h / 2, 1.4, 0, TAU);
      g.fill();
      g.beginPath();
      g.arc(x + w / 2 + 178 - i * 8, y + h / 2, 1.4, 0, TAU);
      g.fill();
    }
    g.restore();
  }

  function drawNetPost(g, x, y) {
    g.save();
    g.beginPath();
    g.ellipse(x + 3, y + 4, 8, 5, 0, 0, TAU);
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fill();
    const grad = g.createRadialGradient(x - 2.5, y - 3, 0.5, x, y, 8);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, '#cfdadd');
    grad.addColorStop(0.75, '#7c8d95');
    grad.addColorStop(1, '#394850');
    g.beginPath();
    g.arc(x, y, 7.2, 0, TAU);
    g.fillStyle = grad;
    g.fill();
    g.strokeStyle = 'rgba(4,15,24,0.8)';
    g.lineWidth = 1.5;
    g.stroke();
    g.beginPath();
    g.arc(x, y, 2.2, 0, TAU);
    g.fillStyle = 'rgba(6,20,31,0.7)';
    g.fill();
    g.restore();
  }

  function buildStaticLayer() {
    staticCanvas = document.createElement('canvas');
    staticCanvas.width = canvas.width;
    staticCanvas.height = canvas.height;
    staticCtx = staticCanvas.getContext('2d');
    staticCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawStaticScene(staticCtx);
  }

  function resizeCanvas() {
    const nextDpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    const w = Math.round(VIEW_W * nextDpr);
    const h = Math.round(VIEW_H * nextDpr);
    if (canvas.width === w && canvas.height === h && staticCanvas) return;
    DPR = nextDpr;
    canvas.width = w;
    canvas.height = h;
    buildStaticLayer();
  }

  /* ============================================================
     5. OYUNCU, TOP VE PARÇACIK ÇİZİMİ
     ============================================================ */

  function drawPlayer(g, p, time) {
    const team = TEAM[p.team];
    const skin = SKINS[p.skin % SKINS.length];
    const spd = clamp(p.moving || 0, 0, 1);
    const stride = Math.sin(p.runPhase) * 10.5 * spd;
    const bob = Math.abs(Math.sin(p.runPhase)) * 2.2 * spd + Math.sin(time * 2.2 + p.id * 1.7) * 0.55;

    // Zemin gölgesi
    g.save();
    g.translate(p.x + 3, p.y + 4);
    g.scale(1, 0.4);
    g.beginPath();
    g.arc(0, 0, 27, 0, TAU);
    g.fillStyle = 'rgba(0,0,0,0.34)';
    g.fill();
    g.restore();

    // Takım halkası
    g.save();
    g.translate(p.x, p.y + 1.5);
    g.scale(1, 0.38);
    g.beginPath();
    g.arc(0, 0, 23, 0, TAU);
    g.strokeStyle = 'rgba(' + team.rgb + ',0.82)';
    g.lineWidth = 3;
    g.stroke();
    g.beginPath();
    g.arc(0, 0, 29.5, 0, TAU);
    g.strokeStyle = 'rgba(' + team.rgb + ',0.22)';
    g.lineWidth = 1.6;
    g.stroke();
    g.restore();

    g.save();
    g.translate(p.x, p.y - bob);
    g.scale(p.facing, 1);

    // Bacaklar
    function drawLeg(hipX, footX, back) {
      g.lineCap = 'round';
      g.strokeStyle = back ? skin.shade : skin.skin;
      g.lineWidth = 7.6;
      g.beginPath();
      g.moveTo(hipX, -29);
      g.quadraticCurveTo(lerp(hipX, footX, 0.55), -15, footX, -7);
      g.stroke();

      g.strokeStyle = back ? '#ccd7d5' : '#f4f8f5';
      g.lineWidth = 6.2;
      g.beginPath();
      g.moveTo(lerp(hipX, footX, 0.7), -12.6);
      g.lineTo(footX, -7);
      g.stroke();

      g.fillStyle = back ? '#d5dfdd' : '#ffffff';
      g.beginPath();
      g.ellipse(footX + 3.2, -2.6, 8.2, 4.2, 0, 0, TAU);
      g.fill();
      g.strokeStyle = 'rgba(5,20,30,0.3)';
      g.lineWidth = 1;
      g.stroke();

      g.fillStyle = team.primary;
      g.beginPath();
      g.ellipse(footX + 5.8, -1.9, 2.6, 1.8, 0, 0, TAU);
      g.fill();
    }
    drawLeg(-5, -7 + stride, true);
    drawLeg(6, 8 - stride, false);

    // Şort
    g.fillStyle = team.dark;
    roundRectPath(g, -12.5, -36, 25.5, 16, 6.5);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.14)';
    g.lineWidth = 1;
    g.stroke();
    g.fillStyle = team.primary;
    roundRectPath(g, 7.2, -34, 3.4, 11.5, 1.6);
    g.fill();

    // Arka kol
    g.strokeStyle = skin.shade;
    g.lineWidth = 5.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-9, -49);
    g.quadraticCurveTo(-16, -45, -16.5, -37.5);
    g.stroke();
    g.fillStyle = skin.shade;
    g.beginPath();
    g.arc(-16.5, -36.5, 2.8, 0, TAU);
    g.fill();

    // Forma
    const jersey = g.createLinearGradient(-14, -58, 18, -28);
    jersey.addColorStop(0, team.secondary);
    jersey.addColorStop(0.42, team.primary);
    jersey.addColorStop(1, team.primary);
    g.beginPath();
    g.moveTo(-12, -53.5);
    g.quadraticCurveTo(1, -60.5, 13.5, -53);
    g.quadraticCurveTo(18, -45, 15.5, -36);
    g.quadraticCurveTo(13, -28.5, -8.5, -28.5);
    g.quadraticCurveTo(-15.5, -36.5, -14, -46);
    g.closePath();
    g.fillStyle = jersey;
    g.fill();
    g.strokeStyle = 'rgba(3,14,24,0.38)';
    g.lineWidth = 1.2;
    g.stroke();

    // Forma parlaklığı ve yan şerit
    g.save();
    g.beginPath();
    g.moveTo(-12, -53.5);
    g.quadraticCurveTo(1, -60.5, 13.5, -53);
    g.quadraticCurveTo(18, -45, 15.5, -36);
    g.quadraticCurveTo(13, -28.5, -8.5, -28.5);
    g.quadraticCurveTo(-15.5, -36.5, -14, -46);
    g.closePath();
    g.clip();
    const shine = g.createLinearGradient(0, -60, 0, -28);
    shine.addColorStop(0, 'rgba(255,255,255,0.28)');
    shine.addColorStop(0.36, 'rgba(255,255,255,0)');
    shine.addColorStop(1, 'rgba(0,0,0,0.16)');
    g.fillStyle = shine;
    g.fillRect(-20, -64, 44, 40);
    g.strokeStyle = 'rgba(255,255,255,0.42)';
    g.lineWidth = 2.3;
    g.beginPath();
    g.moveTo(-10.5, -50);
    g.quadraticCurveTo(-3.5, -41, -9.5, -31);
    g.stroke();
    g.restore();

    // Yaka
    g.fillStyle = team.deep;
    g.beginPath();
    g.moveTo(1, -57.5);
    g.lineTo(8.5, -55.4);
    g.lineTo(4.2, -49.2);
    g.closePath();
    g.fill();

    // Forma numarası
    g.fillStyle = 'rgba(4,19,31,0.82)';
    g.font = 'italic 900 15px "Segoe UI", Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(String(p.number), 2.5, -41.2);

    // Boyun
    g.fillStyle = skin.shade;
    roundRectPath(g, -1.5, -60, 8, 9, 3);
    g.fill();

    // Saç ve kafa
    g.fillStyle = skin.hair;
    g.beginPath();
    g.ellipse(0.3, -67, 11.8, 11.6, -0.15, 0, TAU);
    g.fill();

    g.fillStyle = skin.skin;
    g.beginPath();
    g.ellipse(2.5, -65.6, 9.6, 9.8, 0.08, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(55,25,15,0.18)';
    g.lineWidth = 0.9;
    g.stroke();

    g.fillStyle = skin.shade;
    g.beginPath();
    g.ellipse(-3.7, -64.2, 2.4, 3, -0.1, 0, TAU);
    g.fill();

    // Saç tutamı
    g.fillStyle = skin.hair;
    g.beginPath();
    g.moveTo(-9.2, -69);
    g.quadraticCurveTo(-2, -81.2, 8.6, -73.8);
    g.quadraticCurveTo(2.2, -72.4, -2.4, -66);
    g.closePath();
    g.fill();

    // Saç bandı
    g.save();
    g.translate(1.5, -70.4);
    g.rotate(-0.12);
    g.fillStyle = team.primary;
    roundRectPath(g, -10.8, -2.3, 21.6, 4.6, 2.2);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.4)';
    g.fillRect(-10, -2.1, 20, 1.3);
    g.restore();

    // Göz, kaş, ağız
    g.fillStyle = '#1c1512';
    g.beginPath();
    g.arc(8.7, -65.1, 1.15, 0, TAU);
    g.fill();
    g.strokeStyle = skin.hair;
    g.lineWidth = 1.15;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(6.2, -68.3);
    g.lineTo(10.5, -67.5);
    g.stroke();
    g.strokeStyle = 'rgba(95,42,34,0.7)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(7.4, -60.8);
    g.quadraticCurveTo(9.2, -60.2, 10.5, -61);
    g.stroke();

    // Raket kolu ve raket
    const swinging = p.swingTimer > 0;
    const progress = swinging ? clamp(1 - p.swingTimer / SWING_TIME, 0, 1) : 0;
    const swingLift = swinging ? Math.sin(progress * Math.PI) : 0;
    const handX = 17 + swingLift * 6 + Math.sin(time * 1.9 + p.id) * 0.5;
    const handY = -44.5 - swingLift * 3 + Math.cos(time * 2 + p.id) * 0.5;
    const racketAngle = swinging
      ? -1.36 + easeOutCubic(clamp(progress * 1.1, 0, 1)) * 2.4
      : -0.72 + Math.sin(time * 1.7 + p.id) * 0.035;

    g.strokeStyle = skin.skin;
    g.lineWidth = 5.7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(8.5, -49.5);
    g.quadraticCurveTo(15.5, -48.5, handX, handY);
    g.stroke();
    g.fillStyle = skin.skin;
    g.beginPath();
    g.arc(handX, handY, 3.5, 0, TAU);
    g.fill();

    g.save();
    g.translate(handX, handY);
    g.rotate(racketAngle);

    // Tutamak
    const gripGrad = g.createLinearGradient(0, -3.2, 0, 3.2);
    gripGrad.addColorStop(0, '#4a3327');
    gripGrad.addColorStop(0.5, '#2a1b15');
    gripGrad.addColorStop(1, '#150d0a');
    g.fillStyle = gripGrad;
    roundRectPath(g, -1.5, -3.2, 20.5, 6.4, 2.6);
    g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.4)';
    g.lineWidth = 0.9;
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.14)';
    for (let gx = 2; gx < 17; gx += 3.4) {
      g.beginPath();
      g.moveTo(gx, -2.8);
      g.lineTo(gx + 2, 2.8);
      g.lineTo(gx + 2.9, 2.8);
      g.lineTo(gx + 0.9, -2.8);
      g.closePath();
      g.fill();
    }
    g.fillStyle = team.primary;
    roundRectPath(g, 17.2, -3.4, 3, 6.8, 1.2);
    g.fill();

    // Boğaz
    g.strokeStyle = '#b9c6cc';
    g.lineWidth = 2.7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(20, -1.7);
    g.lineTo(32.5, -8.2);
    g.moveTo(20, 1.7);
    g.lineTo(32.5, 8.2);
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.45)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(21, -2.2);
    g.lineTo(32.5, -8.6);
    g.stroke();

    // Raket başı çerçevesi
    const headX = 49;
    const headY = 0;
    const frameRx = 21.5;
    const frameRy = 15.6;
    g.beginPath();
    g.ellipse(headX, headY, frameRx, frameRy, 0, 0, TAU);
    g.strokeStyle = 'rgba(4,14,24,0.55)';
    g.lineWidth = 7;
    g.stroke();

    const frameGrad = g.createLinearGradient(28, -17, 70, 17);
    frameGrad.addColorStop(0, '#ffffff');
    frameGrad.addColorStop(0.28, '#d7e1e5');
    frameGrad.addColorStop(0.58, '#8b9aa3');
    frameGrad.addColorStop(0.82, '#c6d2d7');
    frameGrad.addColorStop(1, '#edf3f5');
    g.beginPath();
    g.ellipse(headX, headY, frameRx, frameRy, 0, 0, TAU);
    g.strokeStyle = frameGrad;
    g.lineWidth = 5.3;
    g.stroke();

    // Tel ızgarası
    g.save();
    g.beginPath();
    g.ellipse(headX, headY, 17.8, 11.9, 0, 0, TAU);
    g.clip();
    g.fillStyle = 'rgba(8,24,34,0.2)';
    g.fillRect(headX - 20, headY - 14, 40, 28);
    g.strokeStyle = 'rgba(238,247,244,0.68)';
    g.lineWidth = 0.85;
    for (let sx = headX - 18; sx <= headX + 18; sx += 3.8) {
      g.beginPath();
      g.moveTo(sx, headY - 13);
      g.lineTo(sx, headY + 13);
      g.stroke();
    }
    for (let sy = headY - 12; sy <= headY + 12; sy += 3.3) {
      g.beginPath();
      g.moveTo(headX - 19, sy);
      g.lineTo(headX + 19, sy);
      g.stroke();
    }
    g.restore();

    // Çerçeve parlaması
    g.beginPath();
    g.ellipse(headX, headY, frameRx, frameRy, 0, Math.PI * 1.08, Math.PI * 1.62);
    g.strokeStyle = 'rgba(255,255,255,0.7)';
    g.lineWidth = 1.3;
    g.stroke();

    g.restore();
    g.restore();
  }

  function drawBallShape(g, x, y, z, rotation, radius) {
    const r = radius || BALL_R;
    // Gölge
    const sc = clamp(1 - z / 760, 0.4, 1);
    g.save();
    g.translate(x + 1.5, y + 3.5);
    g.scale(1, 0.42);
    g.beginPath();
    g.arc(0, 0, r * 1.32 * sc, 0, TAU);
    g.fillStyle = 'rgba(0,0,0,' + (0.36 * sc).toFixed(3) + ')';
    g.fill();
    g.restore();

    // Top
    g.save();
    g.translate(x, y - z * Z_SCALE);
    g.rotate(rotation || 0);

    const glow = g.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2.4);
    glow.addColorStop(0, 'rgba(215,255,63,0.24)');
    glow.addColorStop(1, 'rgba(215,255,63,0)');
    g.fillStyle = glow;
    g.beginPath();
    g.arc(0, 0, r * 2.4, 0, TAU);
    g.fill();

    const grad = g.createRadialGradient(-r * 0.38, -r * 0.42, r * 0.1, r * 0.25, r * 0.28, r * 1.15);
    grad.addColorStop(0, '#fcffdc');
    grad.addColorStop(0.28, '#edff7e');
    grad.addColorStop(0.58, '#d8f43b');
    grad.addColorStop(0.84, '#a8cf20');
    grad.addColorStop(1, '#759514');
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.fillStyle = grad;
    g.fill();

    // Dikişler
    g.save();
    g.beginPath();
    g.arc(0, 0, r - 0.6, 0, TAU);
    g.clip();
    g.strokeStyle = 'rgba(255,255,250,0.92)';
    g.lineWidth = r * 0.2;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(-r * 1.12, 0, r * 0.98, -Math.PI * 0.43, Math.PI * 0.43);
    g.stroke();
    g.beginPath();
    g.arc(r * 1.12, 0, r * 0.98, Math.PI * 0.57, Math.PI * 1.43);
    g.stroke();
    g.restore();

    // Kontur ve parlama
    g.strokeStyle = 'rgba(40,62,8,0.52)';
    g.lineWidth = 1.1;
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.stroke();

    g.fillStyle = 'rgba(255,255,255,0.48)';
    g.beginPath();
    g.ellipse(-r * 0.36, -r * 0.42, r * 0.3, r * 0.16, -0.6, 0, TAU);
    g.fill();
    g.restore();
  }

  function drawParticles(g) {
    const arr = fx.particles;
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      const ratio = clamp(p.life / p.maxLife, 0, 1);
      if (p.kind === 'ring') {
        g.beginPath();
        g.arc(p.x, p.y, Math.max(1, p.size), 0, TAU);
        g.strokeStyle = 'rgba(' + p.color + ',' + (ratio * 0.75).toFixed(3) + ')';
        g.lineWidth = Math.max(0.6, 3.2 * ratio);
        g.stroke();
      } else if (p.kind === 'confetti') {
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.fillStyle = 'rgba(' + p.color + ',' + Math.min(1, ratio * 1.8).toFixed(3) + ')';
        g.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        g.restore();
      } else if (p.kind === 'dust') {
        g.beginPath();
        g.arc(p.x, p.y, p.size, 0, TAU);
        g.fillStyle = 'rgba(' + p.color + ',' + (ratio * 0.36).toFixed(3) + ')';
        g.fill();
      } else {
        g.beginPath();
        g.arc(p.x, p.y, Math.max(0.5, p.size * (0.45 + ratio * 0.55)), 0, TAU);
        g.fillStyle = 'rgba(' + p.color + ',' + (ratio * 0.92).toFixed(3) + ')';
        g.fill();
      }
    }
  }

  function spawnRing(x, y, color, size, grow, life) {
    if (fx.particles.length > 520) return;
    fx.particles.push({
      kind: 'ring', x: x, y: y, vx: 0, vy: 0, size: size || 8, grow: grow || 140,
      color: color, life: life || 0.32, maxLife: life || 0.32
    });
  }

  function spawnHitFx(x, y, teamIndex, power) {
    const t = TEAM[teamIndex];
    spawnRing(x, y, t.rgb, 7, 155 + power * 40, 0.3);
    const count = 7 + Math.round(power * 3);
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * TAU;
      const speed = rand(70, 250) * (0.7 + power * 0.3);
      fx.particles.push({
        kind: 'spark', x: x + rand(-4, 4), y: y + rand(-4, 4),
        vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed - 30,
        gravity: 260, drag: 0.93, life: rand(0.22, 0.4), maxLife: 0.4,
        size: rand(1.6, 3.4), color: i % 3 === 0 ? '240,255,180' : t.rgb
      });
    }
  }

  function spawnDustFx(x, y, color) {
    const c = color || '214,231,208';
    spawnRing(x, y, c, 4, 110, 0.22);
    for (let i = 0; i < 5; i++) {
      const ang = Math.random() * TAU;
      const speed = rand(10, 48);
      fx.particles.push({
        kind: 'dust', x: x + rand(-4, 4), y: y + rand(-3, 3),
        vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed * 0.45 - 8,
        gravity: -10, drag: 0.92, life: rand(0.28, 0.48), maxLife: 0.48,
        size: rand(4.5, 9), color: c
      });
    }
  }

  function spawnNetFx(x, y, teamIndex) {
    spawnRing(x, y - 14, '230,244,250', 6, 95, 0.25);
    const colorA = TEAM[teamIndex].rgb;
    for (let i = 0; i < 10; i++) {
      const ang = Math.random() * TAU;
      const speed = rand(60, 210);
      fx.particles.push({
        kind: 'spark', x: x + rand(-3, 3), y: y + rand(-22, -4),
        vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed - 40,
        gravity: 380, drag: 0.94, life: rand(0.22, 0.42), maxLife: 0.42,
        size: rand(1.4, 2.8), color: i % 2 ? '225,242,248' : colorA
      });
    }
  }

  function spawnConfettiFx() {
    const palette = ['215,255,63', '39,216,238', '255,95,109', '255,201,74', '244,250,244', '154,226,59'];
    for (let i = 0; i < 130; i++) {
      fx.particles.push({
        kind: 'confetti',
        x: rand(-20, VIEW_W + 20),
        y: rand(-180, 160),
        vx: rand(-70, 70),
        vy: rand(70, 250),
        gravity: 190,
        drag: 0.992,
        life: rand(2.6, 4.6),
        maxLife: 4.6,
        size: rand(6, 12),
        rot: rand(0, TAU),
        vr: rand(-9, 9),
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  function updateEffects(dt) {
    if (fx.shake > 0) {
      fx.shake = Math.max(0, fx.shake - dt * 24);
      if (fx.shake < 0.05) fx.shake = 0;
    }
    const arr = fx.particles;
    for (let i = arr.length - 1; i >= 0; i--) {
      const p = arr[i];
      p.life -= dt;
      if (p.life <= 0) {
        arr[i] = arr[arr.length - 1];
        arr.pop();
        continue;
      }
      if (p.kind === 'ring') {
        p.size += p.grow * dt;
      } else {
        p.vy += (p.gravity || 0) * dt;
        const drag = Math.pow(p.drag == null ? 1 : p.drag, dt * 60);
        p.vx *= drag;
        p.vy *= drag;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += (p.vr || 0) * dt;
      }
    }
  }

  /* ---------- Menü dekoratif gösterimi ---------- */

  function ambientBallAt(tt) {
    return {
      x: 640 + Math.sin(tt * 0.7) * 214,
      y: 406 + Math.sin(tt * 1.05 + 0.6) * 68,
      z: 40 + Math.abs(Math.sin(tt * 1.8)) * 112,
      rot: tt * 1.7
    };
  }

  function renderAmbient(g) {
    const t = game.ambientTime;
    const leftPlayer = {
      id: 0, team: 0, x: 466 + Math.sin(t * 0.45) * 16, y: 356 + Math.sin(t * 0.62) * 18,
      facing: 1, runPhase: 0, moving: 0.18, swingTimer: 0, skin: 0, number: 1
    };
    const rightPlayer = {
      id: 1, team: 1, x: 836 + Math.sin(t * 0.38 + 1.3) * 16, y: 468 + Math.cos(t * 0.55) * 16,
      facing: -1, runPhase: 0, moving: 0.18, swingTimer: 0, skin: 1, number: 1
    };

    const pair = [leftPlayer, rightPlayer].sort(function (a, b) { return a.y - b.y; });
    drawPlayer(g, pair[0], t);
    drawPlayer(g, pair[1], t);

    // Top izi
    for (let i = 9; i >= 1; i--) {
      const s = ambientBallAt(t - i * 0.022);
      g.beginPath();
      g.arc(s.x, s.y - s.z * Z_SCALE, 9.5 - i * 0.72, 0, TAU);
      g.fillStyle = 'rgba(215,255,63,' + ((1 - i / 10) * 0.16).toFixed(3) + ')';
      g.fill();
    }
    const b = ambientBallAt(t);
    drawBallShape(g, b.x, b.y, b.z, b.rot, BALL_R);

    // Havada süzülen ışık zerreleri
    for (let i = 0; i < 24; i++) {
      const x = (i * 149 + t * (5 + (i % 4) * 2)) % (VIEW_W + 40) - 20;
      const y = 120 + ((i * 67 + Math.sin(t * 0.4 + i) * 24) % 540);
      const a = 0.05 + 0.05 * (0.5 + 0.5 * Math.sin(t * 1.1 + i * 1.7));
      g.beginPath();
      g.arc(x, y, 1.2 + (i % 3) * 0.7, 0, TAU);
      g.fillStyle = 'rgba(215,255,63,' + a.toFixed(3) + ')';
      g.fill();
    }
  }

  function drawMatchBall(g) {
    if (!match) return;
    const b = match.ball;
    if (!b) return;
    if (b.active && b.trail.length > 1) {
      for (let i = 0; i < b.trail.length; i++) {
        const pt = b.trail[i];
        const ratio = (i + 1) / b.trail.length;
        g.beginPath();
        g.arc(pt.x, pt.y, BALL_R * (0.3 + ratio * 0.62), 0, TAU);
        g.fillStyle = 'rgba(215,255,63,' + (ratio * i / b.trail.length * 0.34).toFixed(3) + ')';
        g.fill();
      }
    }
    drawBallShape(g, b.x, b.y, b.z, b.rotation, BALL_R);
  }

  function renderMatch(g) {
    if (!match) return;
    const ordered = match.players.slice().sort(function (a, b) { return a.y - b.y; });
    for (let i = 0; i < ordered.length; i++) drawPlayer(g, ordered[i], game.time);
    drawMatchBall(g);
    drawParticles(g);
  }

  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);

    const ambient = game.state === 'menu' || game.state === 'setup' || game.state === 'help';
    let sx = 0;
    let sy = 0;
    if (!ambient && fx.shake > 0) {
      sx = rand(-1, 1) * fx.shake;
      sy = rand(-1, 1) * fx.shake;
    }

    ctx.save();
    ctx.translate(sx, sy);
    if (staticCanvas) {
      ctx.drawImage(staticCanvas, 0, 0, VIEW_W, VIEW_H);
    } else {
      ctx.fillStyle = '#061421';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    if (ambient) renderAmbient(ctx);
    else renderMatch(ctx);
    ctx.restore();

    // Yumuşak sahne vinyeti
    const vg = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.42, VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.68);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,5,12,0.34)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  /* ============================================================
     6. ARAYÜZ: KURULUM, YARDIM, SES DÜĞMELERİ, BİLDİRİMLER
     ============================================================ */

  function focusSafe(el) {
    if (!el) return;
    window.setTimeout(function () {
      try { el.focus({ preventScroll: true }); } catch (err) { /* yoksay */ }
    }, 40);
  }

  function showToast(message, duration) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      dom.toast.classList.remove('is-visible');
    }, duration || 2600);
  }

  function updateSoundUI() {
    const on = Sound.isEnabled();
    if (dom.btnSoundLabel) dom.btnSoundLabel.textContent = on ? 'SES: AÇIK' : 'SES: KAPALI';
    if (dom.btnSound) {
      dom.btnSound.classList.toggle('is-muted', !on);
      dom.btnSound.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (dom.btnHudSound) {
      dom.btnHudSound.classList.toggle('is-muted', !on);
      dom.btnHudSound.setAttribute('aria-pressed', on ? 'true' : 'false');
      const label = dom.btnHudSound.querySelector('.hud-btn-label');
      if (label) label.textContent = on ? 'SES' : 'SESSİZ';
    }
  }

  function toggleSound() {
    Sound.unlock();
    const on = Sound.toggle();
    updateSoundUI();
    if (!on) showToast('Ses kapatıldı.', 1500);
  }

  function keyHTML(code, accent) {
    const label = KEY_LABELS[code] || code;
    return '<span class="kbd' + (accent ? ' kbd--accent' : '') + '">' + svgEscape(label) + '</span>';
  }

  function moveKeysHTML(keys) {
    return [keys.up, keys.left, keys.down, keys.right].map(function (code) {
      return keyHTML(code, false);
    }).join('');
  }

  function getControlEntries(mode) {
    if (mode === 'singles') {
      return [
        { avatar: '1', color: 'blue', name: 'Oyuncu 1', role: 'Sol taraf · MAVİ', keys: P1_KEYS },
        { avatar: '2', color: 'coral', name: 'Oyuncu 2', role: 'Sağ taraf · MERCAN', keys: P2_SINGLE_KEYS }
      ];
    }
    if (mode === 'doubles') {
      return [
        { avatar: '1', color: 'blue', name: 'Oyuncu 1', role: 'Sol takım · üst koridor', keys: P1_KEYS },
        { avatar: '2', color: 'blue', name: 'Oyuncu 2', role: 'Sol takım · alt koridor', keys: P2_DOUBLE_KEYS },
        { avatar: '3', color: 'coral', name: 'Oyuncu 3', role: 'Sağ takım · üst koridor', keys: P3_DOUBLE_KEYS },
        { avatar: '4', color: 'coral', name: 'Oyuncu 4', role: 'Sağ takım · alt koridor', keys: P4_DOUBLE_KEYS }
      ];
    }
    const diff = DIFFICULTIES[game.selectedDifficulty];
    return [
      { avatar: '1', color: 'blue', name: 'Sen', role: 'Sol taraf · MAVİ', keys: P1_KEYS },
      {
        avatar: 'AI', color: 'coral', name: 'Yapay Zekâ',
        role: diff.name + ' seviye · Sağ taraf · MERCAN',
        roleId: 'aiControlRole',
        note: 'Topun gelişini tahmin eder, açı arar ve seviyesine göre hızını, isabetini değiştirir.'
      }
    ];
  }

  function controlCardHTML(entry) {
    let keysHtml = '';
    if (entry.keys) {
      keysHtml = '<div class="key-row">' +
        '<span class="key-group">' + moveKeysHTML(entry.keys) + ' hareket</span>' +
        '<span class="key-group">' + keyHTML(entry.keys.hit, true) + ' vuruş</span>' +
        '</div>';
    } else if (entry.note) {
      keysHtml = '<div class="key-row"><span class="key-group" style="white-space:normal;line-height:1.4;">' + svgEscape(entry.note) + '</span></div>';
    }
    return '<article class="control-card control-card--' + entry.color + '">' +
      '<span class="control-avatar control-avatar--' + entry.color + '">' + svgEscape(entry.avatar) + '</span>' +
      '<div class="control-info">' +
        '<span class="control-name">' + svgEscape(entry.name) + '</span>' +
        '<span class="control-role"' + (entry.roleId ? ' id="' + entry.roleId + '"' : '') + '>' + svgEscape(entry.role) + '</span>' +
        keysHtml +
      '</div>' +
    '</article>';
  }

  function difficultyCardHTML(id) {
    const d = DIFFICULTIES[id];
    const selected = game.selectedDifficulty === id;
    function barsHTML(label, value) {
      let cells = '';
      for (let i = 1; i <= 5; i++) cells += '<i class="' + (i <= value ? 'is-on' : '') + '"></i>';
      return '<div class="diff-bar-row"><span>' + label + '</span><span class="diff-bar">' + cells + '</span></div>';
    }
    return '<button type="button" class="difficulty-card' + (selected ? ' is-selected' : '') + '" data-difficulty="' + id + '" aria-pressed="' + (selected ? 'true' : 'false') + '">' +
      '<span class="diff-top"><span class="diff-name">' + svgEscape(d.name) + '</span><span class="diff-radio" aria-hidden="true"></span></span>' +
      '<span class="diff-tagline">' + svgEscape(d.tagline) + '</span>' +
      '<span class="diff-desc">' + svgEscape(d.desc) + '</span>' +
      '<span class="diff-bars">' + barsHTML('HIZ', d.bars.Hız) + barsHTML('TEPKİ', d.bars.Tepki) + barsHTML('İSABET', d.bars.İsabet) + '</span>' +
    '</button>';
  }

  const AIM_NOTE_HTML =
    '<div class="aim-note">' +
      '<span class="aim-icon" aria-hidden="true">◎</span>' +
      '<span><strong>Yön ve zamanlama:</strong> Vuruş anında <strong>yukarı / aşağı</strong> tuşları topu rakibin üst veya alt tarafına, <strong>ileri / geri</strong> tuşları ise derine ya da kısaya gönderir. Yön vermezsen güvenli bir ortavuruş yapılır. Topa yakın vurdukça hızın ve isabetin artar.</span>' +
    '</div>';

  function renderSetup() {
    const mode = MODES[game.selectedMode];
    dom.setupEyebrow.textContent = mode.eyebrow;
    dom.setupTitle.textContent = mode.title;
    dom.setupDesc.textContent = mode.desc;
    let html = '';

    if (game.selectedMode === 'ai') {
      html += '<div class="setup-block">' +
        '<p class="section-label">Rakip Seviyesi</p>' +
        '<div class="difficulty-grid">' + DIFFICULTY_ORDER.map(difficultyCardHTML).join('') + '</div>' +
      '</div>';
    }

    const entries = getControlEntries(game.selectedMode);
    const gridClass = entries.length === 2 ? 'controls-grid' : 'controls-grid';
    html += '<div class="setup-block">' +
      '<p class="section-label">' + (game.selectedMode === 'ai' ? 'Senin Kontrollerin' : 'Oyuncular ve Kontroller') + '</p>' +
      '<div class="' + gridClass + '">' + entries.map(controlCardHTML).join('') + '</div>' +
      AIM_NOTE_HTML +
    '</div>';

    dom.setupContent.innerHTML = html;
    if (dom.setupPanel) dom.setupPanel.scrollTop = 0;
  }

  function selectDifficulty(id) {
    if (!DIFFICULTIES[id] || game.selectedDifficulty === id) return;
    game.selectedDifficulty = id;
    const cards = dom.setupContent.querySelectorAll('.difficulty-card');
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const active = card.getAttribute('data-difficulty') === id;
      card.classList.toggle('is-selected', active);
      card.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    const aiRole = $('aiControlRole');
    if (aiRole) aiRole.textContent = DIFFICULTIES[id].name + ' seviye · Sağ taraf · MERCAN';
  }

  function renderHelp() {
    let controlsHtml = '';
    controlsHtml += '<div class="help-mode-row"><span class="mode-pill mode-pill--blue">1V1</span><span><strong>Oyuncu 1:</strong> W A S D + Boşluk &nbsp;·&nbsp; <strong>Oyuncu 2:</strong> Yön tuşları + Enter</span></div>';
    controlsHtml += '<div class="help-mode-row"><span class="mode-pill mode-pill--gold">2V2</span><span><strong>O1:</strong> W A S D + Boşluk &nbsp;·&nbsp; <strong>O2:</strong> T F G H + R<br><strong>O3:</strong> I J K L + U &nbsp;·&nbsp; <strong>O4:</strong> Yön tuşları + Enter</span></div>';
    controlsHtml += '<div class="help-mode-row"><span class="mode-pill mode-pill--coral">AI</span><span><strong>Sen:</strong> W A S D + Boşluk &nbsp;·&nbsp; <strong>Rakip:</strong> Yapay zekâ (Kolay / Orta / Zor)</span></div>';

    dom.helpContent.innerHTML =
      '<div class="help-block">' +
        '<h3>Maçın Kuralları</h3>' +
        '<ul class="help-list">' +
          '<li><strong>İlk 5 puana</strong> ulaşan oyuncu ya da takım maçı kazanır. Her ralli bir puandır; avantaj veya uzatma yoktur.</li>' +
          '<li>Topun <strong>ilk zıplaması</strong> rakibin kortuna düşmelidir. Tekli maçta iç çizgiler, çiftli maçta dış çizgiler geçerlidir.</li>' +
          '<li>Rakip topu havadan (vole) ya da bir zıplamadan sonra döndürebilir. <strong>İkinci zıplama</strong> sayı kaybettirir.</li>' +
          '<li>Dışarı giden veya ağa takılan top puana mal olur. Servisler otomatik ve hatasızdır; takımlar servisi dönüşümlü kullanır.</li>' +
          '<li>Topa <strong>raketin merkezine yakın</strong> vurduğunda daha hızlı ve isabetli oynarsın. Ralli uzadıkça tempo artar.</li>' +
        '</ul>' +
      '</div>' +
      '<div class="help-block">' +
        '<h3>Kontroller</h3>' +
        controlsHtml +
        '<div class="help-shortcuts">' +
          '<span class="help-shortcut"><span class="kbd">Esc</span> veya <span class="kbd">P</span> Maçı duraklat</span>' +
          '<span class="help-shortcut"><span class="kbd kbd--accent">Vuruş</span> Hareket tuşları hedefi belirler</span>' +
        '</div>' +
        '<div class="aim-note"><span class="aim-icon" aria-hidden="true">◎</span><span><strong>İpucu:</strong> Topa çok erken değil, sana yaklaştığı anda vur. Raketin merkezine isabet eden toplar köşelere daha hızlı gider. Çiftli maçta takım arkadaşınla aynı topa birlikte vurmayın; topa son vuran takım tekrar vuramaz.</span></div>' +
        '<div class="aim-note"><span class="aim-icon" aria-hidden="true">!</span><span><strong>Klavye notu:</strong> Dört oyuncu aynı anda oynarken bazı klavyelerde tuşlar birbirini engelleyebilir. Sorun yaşarsan daha fazla eşzamanlı tuş destekleyen bir klavye veya tekli modu dene.</span></div>' +
      '</div>';
  }

  /* ---------- Ekran geçişleri ---------- */

  function hideGameScreens() {
    setHidden(dom.screenMenu, true);
    setHidden(dom.screenSetup, true);
    setHidden(dom.screenHelp, true);
    setHidden(dom.screenCountdown, true);
    setHidden(dom.screenPause, true);
    setHidden(dom.screenResult, true);
    setHidden(dom.pointBanner, true);
  }

  function showMenuScreen() {
    hideGameScreens();
    setHidden(dom.screenMenu, false);
    setHidden(dom.hud, true);
    game.state = 'menu';
    game.prevState = null;
    fx.shake = 0;
    fx.particles.length = 0;
    Sound.play('click');
  }

  function openSetup(modeId) {
    const mode = MODES[modeId];
    if (!mode) return;
    Sound.unlock();
    game.selectedMode = modeId;
    game.state = 'setup';
    renderSetup();
    setHidden(dom.screenMenu, true);
    setHidden(dom.screenHelp, true);
    setHidden(dom.screenSetup, false);
    Sound.play('click');
    focusSafe(dom.btnSetupStart);
  }

  function closeSetup() {
    setHidden(dom.screenSetup, true);
    setHidden(dom.screenMenu, false);
    game.state = 'menu';
    Sound.play('click');
    const firstCard = dom.screenMenu.querySelector('.mode-card');
    focusSafe(firstCard);
  }

  function openHelp() {
    Sound.unlock();
    game.helpFrom = 'menu';
    renderHelp();
    setHidden(dom.screenMenu, true);
    setHidden(dom.screenSetup, true);
    setHidden(dom.screenHelp, false);
    game.state = 'help';
    Sound.play('click');
    focusSafe(dom.btnHelpClose);
  }

  function closeHelp() {
    setHidden(dom.screenHelp, true);
    setHidden(dom.screenMenu, false);
    game.state = 'menu';
    Sound.play('click');
    focusSafe(dom.btnHelp);
  }

  /* ============================================================
     7. MAÇ KURULUMU, FORMASYON, HUD VE AKIŞ KONTROLLERİ
     ============================================================ */

  function makePlayer(cfg) {
    const p = {
      id: cfg.id,
      team: cfg.team,
      slot: cfg.slot,
      number: cfg.number,
      name: cfg.name,
      skin: cfg.skin,
      keys: cfg.keys || null,
      isAI: !!cfg.isAI,
      x: 0,
      y: 0,
      homeX: 0,
      homeY: 0,
      vx: 0,
      vy: 0,
      speed: BASE_SPEED,
      accel: 3250,
      facing: cfg.team === 0 ? 1 : -1,
      runPhase: Math.random() * TAU,
      moving: 0,
      swingTimer: 0,
      cooldown: 0,
      hitBuffer: 0,
      hitFlash: 0,
      ai: null
    };
    if (p.isAI) {
      p.ai = {
        seenShotId: 0,
        reactTimer: 0,
        target: null,
        pred: null,
        letGo: false,
        posErrorX: 0,
        posErrorY: 0,
        moveX: 0,
        moveY: 0,
        homeX: 934,
        homeY: CENTER_Y
      };
    }
    return p;
  }

  function createBall() {
    return {
      x: 300,
      y: CENTER_Y,
      z: 42,
      vx: 0,
      vy: 0,
      vz: 0,
      active: false,
      holderId: null,
      lastHitTeam: -1,
      lastHitPlayer: -1,
      bounces: 0,
      shotId: 0,
      rotation: 0,
      crossedNet: false,
      trail: []
    };
  }

  function createPlayers(mode, difficulty) {
    const players = [];
    if (mode === 'doubles') {
      players.push(makePlayer({ id: 0, team: 0, slot: 0, number: 1, name: 'Oyuncu 1', skin: 0, keys: P1_KEYS }));
      players.push(makePlayer({ id: 1, team: 0, slot: 1, number: 2, name: 'Oyuncu 2', skin: 2, keys: P2_DOUBLE_KEYS }));
      players.push(makePlayer({ id: 2, team: 1, slot: 0, number: 1, name: 'Oyuncu 3', skin: 1, keys: P3_DOUBLE_KEYS }));
      players.push(makePlayer({ id: 3, team: 1, slot: 1, number: 2, name: 'Oyuncu 4', skin: 3, keys: P4_DOUBLE_KEYS }));
    } else {
      players.push(makePlayer({ id: 0, team: 0, slot: 0, number: 1, name: 'Oyuncu 1', skin: 0, keys: P1_KEYS }));
      players.push(makePlayer({
        id: 1, team: 1, slot: 0, number: 1, name: mode === 'ai' ? 'Yapay Zekâ' : 'Oyuncu 2', skin: 1,
        keys: mode === 'ai' ? null : P2_SINGLE_KEYS, isAI: mode === 'ai'
      }));
    }
    if (mode === 'ai' && players[1].ai) {
      players[1].ai.difficulty = difficulty || 'medium';
    }
    return players;
  }

  function createMatch(mode, difficulty) {
    const diff = mode === 'ai' ? (difficulty || 'medium') : null;
    const players = createPlayers(mode, diff);
    const m = {
      mode: mode,
      difficulty: diff,
      players: players,
      scores: [0, 0],
      serverTeam: 0,
      serveCounts: [0, 0],
      currentServerSlot: 0,
      currentServerId: 0,
      rally: 0,
      longestRally: 0,
      totalHits: 0,
      elapsed: 0,
      ball: createBall()
    };
    hitKeyMap = new Map();
    for (let i = 0; i < players.length; i++) {
      const p = players[i];
      if (!p.isAI && p.keys) hitKeyMap.set(p.keys.hit, p);
    }
    return m;
  }

  function getPlayerById(id) {
    if (!match) return null;
    for (let i = 0; i < match.players.length; i++) {
      if (match.players[i].id === id) return match.players[i];
    }
    return null;
  }

  function getServerPlayer() {
    return match ? getPlayerById(match.currentServerId) : null;
  }

  function getPlayerSpeed(p) {
    if (!p.isAI) return p.speed;
    const diff = DIFFICULTIES[match.difficulty] || DIFFICULTIES.medium;
    return BASE_SPEED * diff.speedFactor;
  }

  function clampPlayerToCourt(p) {
    const minX = p.team === 0 ? PLAY_BOUNDS.left : COURT.netX + 62;
    const maxX = p.team === 0 ? COURT.netX - 62 : PLAY_BOUNDS.right;
    if (p.x < minX) { p.x = minX; if (p.vx < 0) p.vx = 0; }
    if (p.x > maxX) { p.x = maxX; if (p.vx > 0) p.vx = 0; }
    if (p.y < PLAY_BOUNDS.top) { p.y = PLAY_BOUNDS.top; if (p.vy < 0) p.vy = 0; }
    if (p.y > PLAY_BOUNDS.bottom) { p.y = PLAY_BOUNDS.bottom; if (p.vy > 0) p.vy = 0; }
  }

  function formationFor(serverTeam, serverSlot) {
    const pos = {};
    if (match.mode === 'singles') {
      if (serverTeam === 0) {
        pos[0] = { x: 272, y: CENTER_Y };
        pos[1] = { x: 952, y: CENTER_Y };
      } else {
        pos[0] = { x: 328, y: CENTER_Y };
        pos[1] = { x: 1008, y: CENTER_Y };
      }
      return pos;
    }
    const laneY = [298, 514];
    if (serverTeam === 0) {
      pos[serverSlot] = { x: 258, y: laneY[serverSlot] };
      pos[1 - serverSlot] = { x: 486, y: laneY[1 - serverSlot] };
      pos[2] = { x: 950, y: laneY[0] };
      pos[3] = { x: 950, y: laneY[1] };
    } else {
      const partner = 1 - serverSlot;
      pos[2 + serverSlot] = { x: 1022, y: laneY[serverSlot] };
      pos[2 + partner] = { x: 794, y: laneY[partner] };
      pos[0] = { x: 330, y: laneY[0] };
      pos[1] = { x: 330, y: laneY[1] };
    }
    return pos;
  }

  function applyFormation(serverTeam, serverSlot) {
    const positions = formationFor(serverTeam, serverSlot);
    match.currentServerSlot = serverSlot;
    match.currentServerId = match.mode === 'doubles' ? serverTeam * 2 + serverSlot : serverTeam;
    for (let i = 0; i < match.players.length; i++) {
      const p = match.players[i];
      const target = positions[p.id];
      p.x = target.x;
      p.y = target.y;
      p.homeX = target.x;
      p.homeY = target.y;
      p.vx = 0;
      p.vy = 0;
      p.moving = 0;
      p.facing = p.team === 0 ? 1 : -1;
      p.swingTimer = 0;
      p.cooldown = 0;
      p.hitBuffer = 0;
      p.hitFlash = 0;
      p.runPhase = Math.random() * TAU;
      if (p.ai) {
        p.ai.homeX = 934;
        p.ai.homeY = CENTER_Y;
        p.ai.target = null;
        p.ai.pred = null;
        p.ai.reactTimer = 0;
        p.ai.letGo = false;
        p.ai.moveX = 0;
        p.ai.moveY = 0;
        p.ai.seenShotId = match.ball.shotId;
      }
    }
  }

  function resetBallAtServer(server) {
    const b = match.ball;
    b.active = false;
    b.holderId = server.id;
    b.lastHitTeam = server.team;
    b.lastHitPlayer = server.id;
    b.bounces = 0;
    b.crossedNet = false;
    b.vx = 0;
    b.vy = 0;
    b.vz = 0;
    b.rotation = 0;
    b.trail.length = 0;
    attachBallToServer(server);
  }

  function attachBallToServer(server) {
    const b = match.ball;
    b.x = server.x + server.facing * 37;
    b.y = server.y - 11;
    b.z = 44;
  }

  /* ---------- HUD ---------- */

  function updateHudMeta() {
    if (!match) return;
    const mode = MODES[match.mode];
    dom.nameLeft.textContent = mode.names[0];
    dom.nameRight.textContent = mode.names[1];
    dom.subLeft.textContent = match.mode === 'ai' ? 'SEN' : mode.subLeft;
    dom.subRight.textContent = match.mode === 'ai'
      ? (DIFFICULTIES[match.difficulty] ? DIFFICULTIES[match.difficulty].name + ' SEVİYE' : 'YAPAY ZEKÂ')
      : mode.subRight;
  }

  function bumpScore(el) {
    if (!el) return;
    el.classList.remove('is-bump');
    void el.offsetWidth;
    el.classList.add('is-bump');
  }

  function updateHudScores(animate) {
    if (!match) return;
    dom.scoreLeft.textContent = String(match.scores[0]);
    dom.scoreRight.textContent = String(match.scores[1]);
    if (animate) {
      if (animate === 0 || animate === 'both') bumpScore(dom.scoreLeft);
      if (animate === 1 || animate === 'both') bumpScore(dom.scoreRight);
    }
  }

  function updateServeDots() {
    if (!match) return;
    dom.serveLeft.classList.toggle('is-serving', match.serverTeam === 0 && game.state !== 'matchOver');
    dom.serveRight.classList.toggle('is-serving', match.serverTeam === 1 && game.state !== 'matchOver');
  }

  function updateHudRally() {
    if (!match) return;
    dom.rallyCount.textContent = 'RALLİ ' + match.rally;
  }

  function updateHudAll(animateScore) {
    updateHudMeta();
    updateHudScores(animateScore);
    updateServeDots();
    updateHudRally();
  }

  function hintKey(code) {
    const label = KEY_LABELS[code] || code;
    return '<span class="hint-key">' + svgEscape(label) + '</span>';
  }

  function hintChip(color, title, keysHtml) {
    const dot = color ? '<span class="hint-team" style="--dot:' + color + '"></span>' : '';
    return '<span class="hint-chip">' + dot + '<b>' + title + '</b>' + keysHtml + '</span>';
  }

  function keysForHint(keys, includeHit) {
    const list = includeHit === false ? [keys.up, keys.left, keys.down, keys.right] : [keys.up, keys.left, keys.down, keys.right, keys.hit];
    return list.map(function (code) {
      const label = KEY_LABELS[code] || code;
      return '<span class="hint-key">' + svgEscape(label) + '</span>';
    }).join('');
  }

  function setupHudHint() {
    if (!match) return;
    let html = '';
    if (match.mode === 'singles') {
      html += hintChip('#27d8ee', 'O1', keysForHint(P1_KEYS));
      html += hintChip('#ff606e', 'O2', keysForHint(P2_SINGLE_KEYS));
      html += hintChip('', 'Mola', '<span class="hint-key">Esc</span>');
    } else if (match.mode === 'ai') {
      html += hintChip('#27d8ee', 'Sen', keysForHint(P1_KEYS));
      html += hintChip('', 'Yön', '<span class="hint-key">Vuruş anında yön tuşları</span>');
      html += hintChip('', 'Mola', '<span class="hint-key">Esc</span>');
    } else {
      html += hintChip('#27d8ee', 'O1', keysForHint(P1_KEYS));
      html += hintChip('#27d8ee', 'O2', keysForHint(P2_DOUBLE_KEYS));
      html += hintChip('#ff606e', 'O3', keysForHint(P3_DOUBLE_KEYS));
      html += hintChip('#ff606e', 'O4', keysForHint(P4_DOUBLE_KEYS));
    }
    dom.hudHint.innerHTML = html;
    dom.hudHint.classList.remove('is-faded');
  }

  /* ---------- Sayı bildirimi ---------- */

  function hidePointBanner() {
    if (!dom.pointBanner) return;
    dom.pointBanner.classList.add('is-hidden');
    dom.pointBanner.classList.remove('is-fresh', 'team-blue', 'team-coral');
  }

  function showPointBanner(winnerTeam, reason) {
    if (!dom.pointBanner) return;
    let label = MODES[match.mode].names[winnerTeam];
    if (match.mode === 'ai') {
      label = winnerTeam === 0 ? 'SEN' : 'YAPAY ZEKÂ';
    }
    dom.pointBannerWinner.textContent = label;
    dom.pointBannerReason.textContent = reason;
    dom.pointBanner.classList.remove('is-hidden', 'team-blue', 'team-coral', 'is-fresh');
    dom.pointBanner.classList.add(winnerTeam === 0 ? 'team-blue' : 'team-coral');
    void dom.pointBanner.offsetWidth;
    dom.pointBanner.classList.add('is-fresh');
  }

  /* ---------- Geri sayım ---------- */

  function updateCountdownUI(elapsed) {
    const step = Math.min(3, Math.floor(Math.max(0, elapsed) / COUNTDOWN_STEP));
    if (step === game.countdownStep) return;
    game.countdownStep = step;
    const labels = ['3', '2', '1', 'BAŞLA!'];
    dom.countdownValue.textContent = labels[step];
    dom.countdownValue.classList.toggle('is-go', step === 3);
    dom.countdownSub.textContent = step === 3 ? 'SERVİS HAZIRLANIYOR' : 'İLK 5 PUAN MAÇI KAZANIR';
    dom.countdownValue.classList.remove('is-pop');
    void dom.countdownValue.offsetWidth;
    dom.countdownValue.classList.add('is-pop');
    Sound.play(step === 3 ? 'go' : 'count');
  }

  /* ---------- Maç başlatma / bitirme ---------- */

  function startMatch(mode, difficulty) {
    Sound.unlock();
    const diff = mode === 'ai' ? (difficulty || 'medium') : null;
    matchConfig = { mode: mode, difficulty: diff };
    match = createMatch(mode, diff);
    hideGameScreens();
    setHidden(dom.hud, false);
    setHidden(dom.screenCountdown, false);
    setupHudHint();
    updateHudAll(false);

    fx.particles.length = 0;
    fx.shake = 0;
    Input.clear();

    const firstSlot = 0;
    applyFormation(0, firstSlot);
    resetBallAtServer(getServerPlayer());

    game.state = 'countdown';
    game.prevState = null;
    game.countdown = COUNTDOWN_TIME;
    game.countdownStep = -1;
    game.serveDelay = 0;
    game.pointTimer = 0;
    game.pendingWinner = -1;
    game.hintTimer = 11;

    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }

    updateCountdownUI(0);
  }

  function finishCountdown() {
    setHidden(dom.screenCountdown, true);
    prepareServe();
  }

  function prepareServe() {
    if (!match) return;
    const serverTeam = match.serverTeam;
    const slot = match.mode === 'doubles' ? (match.serveCounts[serverTeam] % 2) : 0;
    applyFormation(serverTeam, slot);
    const server = getServerPlayer();
    resetBallAtServer(server);

    match.rally = 0;
    game.state = 'serveWait';
    game.serveDelay = SERVE_DELAY;
    game.pendingWinner = -1;

    hidePointBanner();
    updateHudAll(false);
  }

  function finishMatch() {
    if (!match) return;
    game.state = 'matchOver';
    const winner = game.pendingWinner >= 0 ? game.pendingWinner : (match.scores[0] >= WIN_SCORE ? 0 : 1);
    const loser = 1 - winner;
    const mode = MODES[match.mode];
    const heading = $('resultHeading');
    const eyebrow = $('resultEyebrow');

    let winnerName = mode.names[winner];
    if (match.mode === 'ai') {
      if (winner === 0) {
        winnerName = 'SEN';
        if (heading) heading.textContent = 'ŞAMPİYON';
        if (eyebrow) eyebrow.textContent = 'MAÇ TAMAMLANDI';
      } else {
        winnerName = 'YAPAY ZEKÂ · ' + DIFFICULTIES[match.difficulty].name;
        if (heading) heading.textContent = 'MAÇI KAYBETTİN';
        if (eyebrow) eyebrow.textContent = 'İYİ MÜCADELEYDİ';
      }
    } else {
      if (heading) heading.textContent = 'ŞAMPİYON';
      if (eyebrow) eyebrow.textContent = 'MAÇ TAMAMLANDI';
    }

    dom.resultWinner.textContent = winnerName;
    dom.resultWinner.classList.remove('is-blue', 'is-coral');
    dom.resultWinner.classList.add(winner === 0 ? 'is-blue' : 'is-coral');
    dom.resultScore.innerHTML = match.scores[0] + ' <span>—</span> ' + match.scores[1];
    dom.resultStats.innerHTML =
      '<div class="result-stat"><strong>' + formatTime(match.elapsed) + '</strong><span>Süre</span></div>' +
      '<div class="result-stat"><strong>' + match.longestRally + '</strong><span>En Uzun Ralli</span></div>' +
      '<div class="result-stat"><strong>' + match.totalHits + '</strong><span>Toplam Vuruş</span></div>';

    hidePointBanner();
    hidePauseScreen();
    setHidden(dom.screenResult, false);
    updateServeDots();

    spawnConfettiFx();
    Sound.play('win');
    focusSafe(dom.btnReplay);
  }

  function restartMatch() {
    if (!matchConfig) return;
    hidePauseScreen();
    setHidden(dom.screenResult, true);
    startMatch(matchConfig.mode, matchConfig.difficulty);
  }

  function goMenuFromGame() {
    Input.clear();
    hidePauseScreen();
    setHidden(dom.screenResult, true);
    hidePointBanner();
    hideGameScreens();
    match = null;
    game.state = 'menu';
    game.prevState = null;
    fx.particles.length = 0;
    fx.shake = 0;
    setHidden(dom.hud, true);
    setHidden(dom.screenMenu, false);
    updateServeDots();
    Sound.play('click');
    const firstCard = dom.screenMenu.querySelector('.mode-card');
    focusSafe(firstCard);
  }

  function hidePauseScreen() {
    setHidden(dom.screenPause, true);
  }

  /* ---------- Duraklatma ---------- */

  function isPausableState(state) {
    return state === 'countdown' || state === 'serveWait' || state === 'rally' || state === 'point';
  }

  function pauseGame(auto) {
    if (!isPausableState(game.state) || !match) return;
    game.prevState = game.state;
    game.state = 'paused';
    fx.shake = 0;
    Input.clear();
    for (let i = 0; i < match.players.length; i++) {
      match.players[i].hitBuffer = 0;
    }
    dom.pauseScore.innerHTML = match.scores[0] + ' <span>:</span> ' + match.scores[1];
    const mode = MODES[match.mode];
    dom.pauseNote.textContent = (match.mode === 'ai' ? 'Yapay Zekâ · ' + DIFFICULTIES[match.difficulty].name : mode.title) +
      ' · İlk 5 puan maçı kazanır.';
    setHidden(dom.screenPause, false);
    if (!auto) Sound.play('click');
    focusSafe(dom.btnResume);
  }

  function resumeGame() {
    if (game.state !== 'paused') return;
    hidePauseScreen();
    game.state = game.prevState || 'rally';
    game.prevState = null;
    Input.clear();
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    Sound.play('click');
  }

  function togglePause() {
    if (game.state === 'paused') resumeGame();
    else pauseGame(false);
  }

  /* ============================================================
     8. FİZİK, VURUŞLAR, YAPAY ZEKÂ VE SAYI KURALLARI
     ============================================================ */

  function courtLimits() {
    if (match && match.mode === 'doubles') {
      return { top: COURT.top, bottom: COURT.bottom };
    }
    return { top: COURT.singlesTop, bottom: COURT.singlesBottom };
  }

  function isValidLanding(x, y, lastHitTeam) {
    const lim = courtLimits();
    if (lastHitTeam === 0) {
      return x > COURT.netX && x <= COURT.right && y >= lim.top && y <= lim.bottom;
    }
    return x < COURT.netX && x >= COURT.left && y >= lim.top && y <= lim.bottom;
  }

  function outReason(x, y, lastHitTeam) {
    const lim = courtLimits();
    if (y < lim.top || y > lim.bottom) return 'Top yan çizgiyi geçti';
    if (lastHitTeam === 0 && x > COURT.right) return 'Top uzun düştü';
    if (lastHitTeam === 1 && x < COURT.left) return 'Top uzun düştü';
    return 'Top dışarı düştü';
  }

  function pressHit(p) {
    if (!p || p.cooldown > 0 || p.hitBuffer > 0) return;
    p.hitBuffer = HIT_BUFFER;
    p.swingTimer = SWING_TIME;
  }

  function findHitDistance(p) {
    const b = match.ball;
    if (!b.active || b.lastHitTeam === p.team || b.bounces > 1) return Infinity;
    if (b.z > MAX_HIT_Z) return Infinity;
    if (p.team === 0 && b.x > COURT.netX - 4) return Infinity;
    if (p.team === 1 && b.x < COURT.netX + 4) return Infinity;
    return Math.hypot(b.x - p.x, b.y - p.y);
  }

  function predictFirstBounce(b) {
    if (b.bounces > 0) return null;
    let x = b.x;
    let y = b.y;
    let z = b.z;
    let vx = b.vx;
    let vy = b.vy;
    let vz = b.vz;
    const dt = 1 / 120;
    for (let i = 0; i < 600; i++) {
      const px = x;
      const pz = z;
      x += vx * dt;
      y += vy * dt;
      z += vz * dt;
      vz -= GRAVITY * dt;
      if ((px - COURT.netX) * (x - COURT.netX) <= 0 && px !== x) {
        const tc = (COURT.netX - px) / (x - px);
        const zc = pz + (z - pz) * tc;
        if (zc < NET_HEIGHT + BALL_R * 0.6) {
          return { net: true, x: x, y: y, t: i * dt };
        }
      }
      if (z <= 0) {
        return { net: false, x: x, y: y, t: i * dt };
      }
    }
    return null;
  }

  function solveBallistics(x, y, z0, tx, ty, speed) {
    const dx = tx - x;
    const dy = ty - y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    let T = clamp(dist / Math.max(180, speed), 0.56, 1.22);
    let vx = 0;
    let vy = 0;
    let vz = 0;

    for (let iter = 0; iter < 18; iter++) {
      vx = dx / T;
      vy = dy / T;
      vz = (4 - z0 + 0.5 * GRAVITY * T * T) / T;
      let clears = true;
      if (vx !== 0) {
        const tn = (COURT.netX - x) / vx;
        if (tn > 0 && tn < T - 0.001) {
          const zn = z0 + vz * tn - 0.5 * GRAVITY * tn * tn;
          if (zn < NET_HEIGHT + BALL_R + 22) clears = false;
        }
      }
      if (clears || T > 1.5) break;
      T += 0.055;
    }
    return { vx: vx, vy: vy, vz: vz, T: T };
  }

  function chooseHumanTarget(p, quality) {
    const dir = p.team === 0 ? 1 : -1;
    const up = Input.isDown(p.keys.up) ? 1 : 0;
    const down = Input.isDown(p.keys.down) ? 1 : 0;
    const left = Input.isDown(p.keys.left) ? 1 : 0;
    const right = Input.isDown(p.keys.right) ? 1 : 0;

    const vertical = down - up;
    const toward = dir * (right - left);
    const doubles = match.mode === 'doubles';
    const halfH = doubles ? (COURT.bottom - COURT.top) / 2 : (COURT.singlesBottom - COURT.singlesTop) / 2;
    const margin = doubles ? 40 : 44;

    const baseY = CENTER_Y + vertical * (halfH - margin);
    const offset = 98 - toward * 44;
    const oppBase = p.team === 0 ? COURT.right : COURT.left;
    const baseX = oppBase - dir * offset;

    const err = 6 + (1 - quality) * 88;
    const tx = baseX + (Math.random() * 2 - 1) * err * 0.72;
    const ty = baseY + (Math.random() * 2 - 1) * err;
    const deepBonus = toward > 0 ? 22 : (toward < 0 ? -16 : 0);
    const speed = 598 + quality * 96 + Math.min(95, match.rally * 7) * 0.55 + deepBonus;
    return { x: tx, y: ty, speed: speed };
  }

  function chooseAITarget(p, quality) {
    const cfg = DIFFICULTIES[match.difficulty] || DIFFICULTIES.medium;
    const halfH = (COURT.singlesBottom - COURT.singlesTop) / 2;
    const human = match.players[0];

    let side;
    if (Math.random() > cfg.cornerChance) {
      side = rand(-0.42, 0.42) * halfH;
    } else {
      const away = human ? (human.y <= CENTER_Y ? 1 : -1) : randSign();
      side = away * rand(halfH - 58, halfH - 32);
    }

    let targetY = CENTER_Y + side;
    const depthFromBase = Math.random() < 0.62 ? rand(52, 84) : rand(92, 128);
    let targetX = COURT.left + depthFromBase;

    const curve = function () {
      return (Math.random() + Math.random() + Math.random()) / 1.5 - 1;
    };
    targetX += curve() * cfg.aimError * 0.65;
    targetY += curve() * cfg.aimError;

    if (Math.random() < cfg.errorChance) {
      if (Math.random() < 0.5) {
        const wideDir = targetY >= CENTER_Y ? 1 : -1;
        targetY = CENTER_Y + wideDir * (halfH + rand(10, 34));
      } else {
        targetX = COURT.left - rand(8, 28);
      }
    }

    const speed = (600 + quality * 88 + Math.min(95, match.rally * 7) * 0.55) * cfg.power;
    return { x: targetX, y: targetY, speed: speed };
  }

  function hitBall(p, dist) {
    const b = match.ball;
    const quality = clamp(1 - (dist / HIT_REACH) * 0.72, 0.18, 1);
    const target = p.isAI ? chooseAITarget(p, quality) : chooseHumanTarget(p, quality);

    const z0 = clamp(b.z, 0, MAX_HIT_Z);
    const sol = solveBallistics(b.x, b.y, z0, target.x, target.y, target.speed);

    b.vx = sol.vx;
    b.vy = sol.vy;
    b.vz = sol.vz;
    b.z = z0;
    b.bounces = 0;
    b.crossedNet = false;
    b.lastHitTeam = p.team;
    b.lastHitPlayer = p.id;
    b.shotId++;
    b.holderId = null;
    b.active = true;
    b.trail.length = 0;

    match.rally++;
    match.totalHits++;
    if (match.rally > match.longestRally) match.longestRally = match.rally;

    p.hitBuffer = 0;
    p.cooldown = HIT_COOLDOWN;
    p.swingTimer = SWING_TIME;
    p.hitFlash = 0.22;

    const fxX = b.x;
    const fxY = b.y - b.z * Z_SCALE - 7;
    spawnHitFx(fxX, fxY, p.team, 0.55 + quality * 0.45);
    fx.shake = Math.max(fx.shake, 1.2 + quality * 2.2);
    Sound.play('hit', { power: 0.55 + quality * 0.55 });
    updateHudRally();
  }

  function updatePlayerActions(p, dt) {
    if (p.cooldown > 0) p.cooldown = Math.max(0, p.cooldown - dt);
    if (p.swingTimer > 0) p.swingTimer = Math.max(0, p.swingTimer - dt);
    if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);

    if (p.hitBuffer > 0) {
      if (p.cooldown <= 0) {
        const d = findHitDistance(p);
        if (d <= HIT_REACH) {
          hitBall(p, d);
          return;
        }
      }
      p.hitBuffer -= dt;
      if (p.hitBuffer < 0) p.hitBuffer = 0;
    }
  }

  function updateIdlePlayers(dt) {
    if (!match) return;
    for (let i = 0; i < match.players.length; i++) {
      const p = match.players[i];
      if (p.cooldown > 0) p.cooldown = Math.max(0, p.cooldown - dt);
      if (p.swingTimer > 0) p.swingTimer = Math.max(0, p.swingTimer - dt);
      if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);
      p.hitBuffer = 0;
      p.vx = approach(p.vx, 0, p.accel * dt);
      p.vy = approach(p.vy, 0, p.accel * dt);
      p.moving = clamp(Math.hypot(p.vx, p.vy) / BASE_SPEED, 0, 1);
    }
  }

  function updateAI(p, dt) {
    const cfg = DIFFICULTIES[match.difficulty] || DIFFICULTIES.medium;
    const ai = p.ai;
    const b = match.ball;

    if (b.active && b.lastHitTeam !== p.team) {
      if (ai.seenShotId !== b.shotId) {
        ai.seenShotId = b.shotId;
        ai.reactTimer = cfg.reaction * (0.85 + Math.random() * 0.3);
        ai.target = null;
        ai.letGo = false;
        ai.posErrorX = (Math.random() * 2 - 1) * cfg.posError;
        ai.posErrorY = (Math.random() * 2 - 1) * cfg.posError;
        ai.pred = predictFirstBounce(b);
        if (!ai.pred || ai.pred.net) {
          ai.letGo = true;
        } else {
          const inCourt = isValidLanding(ai.pred.x, ai.pred.y, 0);
          ai.letGo = !inCourt && Math.random() < cfg.letOutChance;
        }
      }
    } else {
      ai.target = null;
      ai.letGo = false;
    }

    ai.reactTimer = Math.max(0, ai.reactTimer - dt);

    let targetX = ai.homeX;
    let targetY = ai.homeY;
    const incoming = b.active && b.lastHitTeam === 0;

    if (incoming) {
      if (ai.letGo) {
        const predictedY = ai.pred && !ai.pred.net ? ai.pred.y : CENTER_Y;
        targetX = ai.homeX;
        targetY = clamp(CENTER_Y + (predictedY - CENTER_Y) * 0.18, 330, 482);
        ai.target = null;
      } else if (ai.reactTimer <= 0) {
        if (!ai.target) {
          let tx = ai.homeX;
          let ty = ai.homeY;
          if (b.bounces >= 1) {
            tx = b.x + b.vx * 0.08 + ai.posErrorX * 0.35;
            ty = b.y + b.vy * 0.08 + ai.posErrorY * 0.35;
          } else if (ai.pred && !ai.pred.net) {
            tx = ai.pred.x + ai.posErrorX + 8;
            ty = ai.pred.y + ai.posErrorY;
          } else {
            tx = b.x + b.vx * 0.12 + ai.posErrorX;
            ty = b.y + b.vy * 0.12 + ai.posErrorY;
          }
          ai.target = {
            x: clamp(tx, COURT.netX + 70, PLAY_BOUNDS.right - 10),
            y: clamp(ty, PLAY_BOUNDS.top + 18, PLAY_BOUNDS.bottom - 10)
          };
        }
        targetX = ai.target.x;
        targetY = ai.target.y;
      } else {
        targetX = p.x;
        targetY = p.y;
      }
    }

    if (incoming && ai.reactTimer <= 0 && !ai.letGo && p.cooldown <= 0 && p.hitBuffer <= 0) {
      const d = findHitDistance(p);
      if (d <= HIT_REACH * cfg.hitDistFactor && b.z <= MAX_HIT_Z) {
        pressHit(p);
      }
    }

    const dx = targetX - p.x;
    const dy = targetY - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 5) {
      ai.moveX = 0;
      ai.moveY = 0;
    } else {
      const mag = Math.min(1, dist / 28);
      ai.moveX = (dx / dist) * mag;
      ai.moveY = (dy / dist) * mag;
    }
  }

  function updatePlayerMovement(p, dt) {
    let ix = 0;
    let iy = 0;

    if (p.isAI && p.ai) {
      ix = p.ai.moveX;
      iy = p.ai.moveY;
    } else if (p.keys) {
      ix = (Input.isDown(p.keys.right) ? 1 : 0) - (Input.isDown(p.keys.left) ? 1 : 0);
      iy = (Input.isDown(p.keys.down) ? 1 : 0) - (Input.isDown(p.keys.up) ? 1 : 0);
    }

    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }

    const maxSpeed = getPlayerSpeed(p) * (p.swingTimer > 0 ? 0.72 : 1);
    const targetVx = ix * maxSpeed;
    const targetVy = iy * maxSpeed;
    const accel = p.accel * (len > 0 ? 1 : 1.15);

    p.vx = approach(p.vx, targetVx, accel * dt);
    p.vy = approach(p.vy, targetVy, accel * dt);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    clampPlayerToCourt(p);

    const speedNow = Math.hypot(p.vx, p.vy);
    p.moving = clamp(speedNow / BASE_SPEED, 0, 1.25);
    p.runPhase += speedNow * dt * 0.042;
  }

  function separateTeammates() {
    const players = match.players;
    for (let i = 0; i < players.length; i++) {
      for (let j = i + 1; j < players.length; j++) {
        const a = players[i];
        const b = players[j];
        if (a.team !== b.team) continue;
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let d = Math.hypot(dx, dy);
        if (d < 42) {
          if (d < 0.001) {
            dx = 0;
            dy = 1;
            d = 1;
          }
          const push = (42 - d) * 0.5;
          a.x -= (dx / d) * push;
          a.y -= (dy / d) * push;
          b.x += (dx / d) * push;
          b.y += (dy / d) * push;
          clampPlayerToCourt(a);
          clampPlayerToCourt(b);
        }
      }
    }
  }

  function updatePlayers(dt) {
    const players = match.players;
    for (let i = 0; i < players.length; i++) {
      if (players[i].isAI) updateAI(players[i], dt);
    }
    for (let i = 0; i < players.length; i++) {
      updatePlayerMovement(players[i], dt);
    }
    separateTeammates();
    for (let i = 0; i < players.length; i++) {
      updatePlayerActions(players[i], dt);
    }
  }

  function launchServe() {
    const server = getServerPlayer();
    if (!server) return;
    const b = match.ball;
    const lim = courtLimits();
    const startX = b.x;
    const startY = b.y;
    const startZ = b.z;

    let targetY;
    if (match.mode === 'doubles') {
      targetY = clamp(CENTER_Y + (server.y - CENTER_Y) * 0.55 + rand(-34, 34), lim.top + 56, lim.bottom - 56);
    } else {
      targetY = CENTER_Y + rand(-32, 32);
    }
    const depth = rand(88, 112);
    const targetX = server.team === 0 ? COURT.right - depth : COURT.left + depth;
    const sol = solveBallistics(startX, startY, startZ, targetX, targetY, 636);

    b.vx = sol.vx;
    b.vy = sol.vy;
    b.vz = sol.vz;
    b.active = true;
    b.holderId = null;
    b.bounces = 0;
    b.crossedNet = false;
    b.lastHitTeam = server.team;
    b.lastHitPlayer = server.id;
    b.shotId++;
    b.trail.length = 0;

    server.swingTimer = SWING_TIME;
    server.hitFlash = 0.22;
    server.hitBuffer = 0;
    server.cooldown = 0.3;

    match.serveCounts[server.team]++;
    match.rally = 1;
    match.totalHits++;
    if (match.longestRally < 1) match.longestRally = 1;

    game.state = 'rally';
    spawnHitFx(startX, startY - startZ * Z_SCALE - 7, server.team, 0.65);
    fx.shake = Math.max(fx.shake, 1.3);
    Sound.play('hit', { power: 0.7 });
    updateHudRally();
    updateServeDots();
  }

  function updateBall(dt) {
    const b = match.ball;
    if (!b.active) return;

    const prevX = b.x;
    const prevY = b.y;
    const prevZ = b.z;

    const drag = Math.pow(0.996, dt * 60);
    b.vx *= drag;
    b.vy *= drag;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;
    b.vz -= GRAVITY * dt;
    b.rotation += (Math.abs(b.vx) + Math.abs(b.vy)) * dt * 0.009;

    // Ağ geçişi
    if (b.bounces === 0 && (prevX - COURT.netX) * (b.x - COURT.netX) <= 0 && prevX !== b.x) {
      const tc = (COURT.netX - prevX) / (b.x - prevX);
      const zAtNet = prevZ + (b.z - prevZ) * tc;
      if (zAtNet < NET_HEIGHT + BALL_R * 0.5) {
        b.x = COURT.netX;
        b.y = prevY + (b.y - prevY) * tc;
        b.z = Math.max(0, zAtNet);
        b.active = false;
        b.trail.length = 0;
        spawnNetFx(COURT.netX, b.y, b.lastHitTeam);
        fx.shake = Math.max(fx.shake, 4);
        Sound.play('net');
        awardPoint(1 - b.lastHitTeam, 'Ağa takıldı');
        return;
      }
      b.crossedNet = true;
    }

    // Zemin teması
    if (b.z <= 0) {
      b.z = 0;
      const lastTeam = b.lastHitTeam;
      if (b.bounces === 0) {
        if (isValidLanding(b.x, b.y, lastTeam)) {
          b.bounces = 1;
          const impact = Math.abs(b.vz);
          b.vz = Math.min(520, Math.max(120, impact * 0.56));
          b.vx *= 0.94;
          b.vy *= 0.94;
          spawnDustFx(b.x, b.y, lastTeam === 0 ? '184,240,247' : '255,202,207');
          Sound.play('bounce');
          fx.shake = Math.max(fx.shake, 1.0);
        } else {
          const reason = outReason(b.x, b.y, lastTeam);
          spawnDustFx(b.x, b.y, '255,232,166');
          b.active = false;
          b.trail.length = 0;
          Sound.play('bounce');
          awardPoint(1 - lastTeam, reason);
          return;
        }
      } else if (b.bounces === 1) {
        spawnDustFx(b.x, b.y);
        b.active = false;
        b.trail.length = 0;
        Sound.play('bounce');
        awardPoint(lastTeam, 'Çift zıplama');
        return;
      }
    }

    // Oyun alanı dışına çıkış
    const margin = 115;
    if (b.x < COURT.left - margin || b.x > COURT.right + margin ||
        b.y < COURT.top - margin || b.y > COURT.bottom + margin) {
      b.active = false;
      b.trail.length = 0;
      if (b.bounces === 0) {
        awardPoint(1 - b.lastHitTeam, outReason(b.x, b.y, b.lastHitTeam));
      } else {
        awardPoint(b.lastHitTeam, 'Rakip karşılayamadı');
      }
      return;
    }

    // İz
    b.trail.push({ x: b.x, y: b.y - b.z * Z_SCALE });
    if (b.trail.length > 15) b.trail.shift();
  }

  function awardPoint(winnerTeam, reason) {
    if (!match || game.state !== 'rally') return;
    const b = match.ball;
    b.active = false;
    b.holderId = null;
    b.trail.length = 0;

    match.scores[winnerTeam] = Math.min(WIN_SCORE, match.scores[winnerTeam] + 1);
    match.longestRally = Math.max(match.longestRally, match.rally);

    game.state = 'point';
    game.pendingWinner = match.scores[winnerTeam] >= WIN_SCORE ? winnerTeam : -1;
    game.pointTimer = game.pendingWinner >= 0 ? 2.05 : 1.65;

    updateHudAll(winnerTeam);
    showPointBanner(winnerTeam, reason);
    fx.shake = Math.max(fx.shake, 2.2);
    Sound.play('point');
  }

  function stepSimulation(dt) {
    if (!match) return;

    switch (game.state) {
      case 'countdown': {
        match.elapsed += dt;
        updateIdlePlayers(dt);
        game.countdown -= dt;
        updateCountdownUI(COUNTDOWN_TIME - game.countdown);
        if (game.countdown <= 0) finishCountdown();
        break;
      }
      case 'serveWait': {
        match.elapsed += dt;
        updateIdlePlayers(dt);
        const server = getServerPlayer();
        if (server && !match.ball.active) attachBallToServer(server);
        game.serveDelay -= dt;
        if (game.serveDelay <= 0) launchServe();
        break;
      }
      case 'rally': {
        match.elapsed += dt;
        if (game.hintTimer > 0) {
          game.hintTimer -= dt;
          if (game.hintTimer <= 0) dom.hudHint.classList.add('is-faded');
        }
        updatePlayers(dt);
        updateBall(dt);
        break;
      }
      case 'point': {
        match.elapsed += dt;
        updateIdlePlayers(dt);
        game.pointTimer -= dt;
        if (game.pointTimer <= 0) {
          if (game.pendingWinner >= 0) {
            finishMatch();
          } else {
            match.serverTeam = 1 - match.serverTeam;
            prepareServe();
          }
        }
        break;
      }
      default:
        break;
    }
  }

  /* ============================================================
     9. OLAYLAR, GİRDİ İŞLEME VE ANA DÖNGÜ
     ============================================================ */

  let lastTimestamp = 0;
  let accumulator = 0;

  function onKeyDown(e) {
    const code = e.code;
    if (!code) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    Sound.unlock();

    const state = game.state;

    if (state === 'paused') {
      if (code === 'Escape' || code === 'KeyP') {
        e.preventDefault();
        resumeGame();
      }
      return;
    }

    if (state === 'menu' || state === 'setup' || state === 'help' || state === 'matchOver') {
      if (code === 'Escape') {
        if (state === 'setup') {
          e.preventDefault();
          closeSetup();
        } else if (state === 'help') {
          e.preventDefault();
          closeHelp();
        }
      }
      return;
    }

    // Aktif oyun durumları: countdown, serveWait, rally, point
    if (GAME_CODES.has(code)) e.preventDefault();

    if (code === 'Escape' || code === 'KeyP') {
      if (!e.repeat) pauseGame(false);
      return;
    }

    if (code === 'Space' || code.indexOf('Arrow') === 0) {
      Input.keys.add(code);
    } else {
      Input.keys.add(code);
    }

    if (e.repeat) return;

    if (state === 'rally' && HIT_KEYS.has(code)) {
      const player = hitKeyMap.get(code);
      if (player) pressHit(player);
    }
  }

  function onKeyUp(e) {
    const code = e.code;
    if (code) Input.keys.delete(code);
  }

  function clearInputOnBlur() {
    Input.clear();
    if (match) {
      for (let i = 0; i < match.players.length; i++) match.players[i].hitBuffer = 0;
    }
    if (isPausableState(game.state)) pauseGame(true);
  }

  function bindEvents() {
    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearInputOnBlur);
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('pointerdown', function () { Sound.unlock(); }, { passive: true });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) clearInputOnBlur();
    });

    // Ana menü mod kartları
    const modeCards = document.querySelectorAll('.mode-card');
    for (let i = 0; i < modeCards.length; i++) {
      modeCards[i].addEventListener('click', function () {
        openSetup(this.getAttribute('data-mode'));
      });
    }

    // Kurulum ekranı
    dom.btnSetupBack.addEventListener('click', closeSetup);
    dom.btnSetupStart.addEventListener('click', function () {
      Sound.unlock();
      Sound.play('click');
      startMatch(game.selectedMode, game.selectedDifficulty);
    });
    dom.setupContent.addEventListener('click', function (e) {
      const target = e.target && e.target.closest ? e.target.closest('.difficulty-card') : null;
      if (!target) return;
      Sound.unlock();
      selectDifficulty(target.getAttribute('data-difficulty'));
      Sound.play('click');
    });

    // Yardım
    dom.btnHelp.addEventListener('click', openHelp);
    dom.btnHelpClose.addEventListener('click', closeHelp);
    dom.btnHelpOk.addEventListener('click', closeHelp);

    // Ses düğmeleri
    dom.btnSound.addEventListener('click', function () { toggleSound(); });
    dom.btnHudSound.addEventListener('click', function () {
      toggleSound();
      this.blur();
    });

    // HUD
    dom.btnHudPause.addEventListener('click', function () {
      pauseGame(false);
      this.blur();
    });

    // Duraklatma
    dom.btnResume.addEventListener('click', resumeGame);
    dom.btnRestartPause.addEventListener('click', function () {
      Sound.play('click');
      restartMatch();
    });
    dom.btnMenuPause.addEventListener('click', function () {
      Sound.play('click');
      goMenuFromGame();
    });

    // Sonuç
    dom.btnReplay.addEventListener('click', function () {
      Sound.play('click');
      restartMatch();
    });
    dom.btnMenuResult.addEventListener('click', function () {
      Sound.play('click');
      goMenuFromGame();
    });
  }

  function tick(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    let dt = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;
    if (!isFinite(dt) || dt < 0) dt = 0;
    dt = Math.min(dt, 0.05);

    const state = game.state;

    if (state === 'paused') {
      accumulator = 0;
    } else {
      game.time += dt;
      updateEffects(dt);

      if (state === 'menu' || state === 'setup' || state === 'help') {
        game.ambientTime += dt;
      } else if (state !== 'matchOver') {
        accumulator += dt;
        let steps = 0;
        while (accumulator >= FIXED_DT && steps < 10) {
          if (game.state === 'paused') {
            accumulator = 0;
            break;
          }
          stepSimulation(FIXED_DT);
          accumulator -= FIXED_DT;
          steps++;
        }
        if (steps >= 10) accumulator = 0;
      }
    }

    render();
    window.requestAnimationFrame(tick);
  }

  function init() {
    resizeCanvas();

    // Başlangıç ekran düzeni
    hideGameScreens();
    setHidden(dom.hud, true);
    setHidden(dom.screenMenu, false);
    setHidden(dom.screenPause, true);
    setHidden(dom.screenResult, true);
    dom.pointBanner.classList.add('is-hidden');

    game.state = 'menu';
    game.ambientTime = 0;
    game.time = 0;

    bindEvents();
    updateSoundUI();
    updateServeDots();

    window.requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
