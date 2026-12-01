/**
 * ============================================================================
 * ALEXANDER // RETRO PIXEL RPG & ARCADE JAVASCRIPT ENGINE
 * Full-Stack Interactive Retro System: Web Audio Chiptune, Pixel Canvas,
 * Typewriter Dialogue, CRT Shaders, Keyboard Shortcuts & Konami Easter Egg
 * ============================================================================
 */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Web Audio API — 8-Bit Chiptune Synthesizer & Sound Effects Engine
     ------------------------------------------------------------------------ */
  let audioCtx = null;
  let masterGain = null;
  let sfxEnabled = true;
  let bgmPlaying = false;
  let bgmIntervalId = null;
  let currentVol = 0.75; // Louder, punchier arcade volume

  function initAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(currentVol, audioCtx.currentTime);
        masterGain.connect(audioCtx.destination);
        audioCtx.addEventListener("statechange", updateBGMUI);
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  // Play short 8-bit retro sound blip
  function playBeep(freq = 600, duration = 0.06, type = "square") {
    if (!sfxEnabled) return;
    try {
      initAudioContext();
      if (!audioCtx || !masterGain) return;

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

      gain.gain.setValueAtTime(0.28, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {}
  }

  // Play 8-bit Quest Loot / Level-Up Jingle
  function playFanfare() {
    if (!sfxEnabled) return;
    try {
      initAudioContext();
      if (!audioCtx || !masterGain) return;

      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, index) => {
        const startTime = audioCtx.currentTime + index * 0.11;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = "square";
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.32, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.18);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(startTime);
        osc.stop(startTime + 0.19);
      });
    } catch (e) {}
  }

  // Play classic Mario 2-tone coin chime (B5 -> E6)
  function playCoinChime() {
    if (!sfxEnabled) return;
    try {
      initAudioContext();
      if (!audioCtx || !masterGain) return;
      const t = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(987.77, t);
      osc.frequency.setValueAtTime(1318.51, t + 0.08);
      gain.gain.setValueAtTime(0.35, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.36);
    } catch (e) {}
  }

  /* ------------------------------------------------------------------------
     Arcade Mini-Game State (Coin & Score Tracking)
     ------------------------------------------------------------------------ */
  let coinsCount = 0;
  let totalScore = 0;

  function initArcadeGameCounters() {
    try {
      coinsCount = parseInt(localStorage.getItem("rpg-coins") || "0", 10);
      totalScore = parseInt(localStorage.getItem("rpg-score") || "0", 10);
    } catch (e) {}
    updateHudCounters();
  }

  function updateHudCounters() {
    const coinEl = document.getElementById("hud-coin-count");
    const scoreEl = document.getElementById("hud-score-val");
    if (coinEl) {
      coinEl.textContent = `x ${coinsCount < 10 ? "0" + coinsCount : coinsCount}`;
    }
    if (scoreEl) {
      scoreEl.textContent = String(totalScore).padStart(6, "0");
    }
  }

  function addScore(points = 100) {
    totalScore += points;
    try {
      localStorage.setItem("rpg-score", totalScore);
    } catch (e) {}
    updateHudCounters();
  }

  function addCoin(points = 100) {
    coinsCount += 1;
    totalScore += points;
    try {
      localStorage.setItem("rpg-coins", coinsCount);
      localStorage.setItem("rpg-score", totalScore);
    } catch (e) {}

    playCoinChime();
    updateHudCounters();

    const coinPill = document.querySelector(".hud-coin-pill");
    if (coinPill) {
      coinPill.classList.remove("coin-bump");
      void coinPill.offsetWidth;
      coinPill.classList.add("coin-bump");
    }
  }

  /* ------------------------------------------------------------------------
     Classic Upbeat 8-Bit Arcade / RPG Adventure Theme
     4-Channel Synth: Lead (Square) + Octave Bass (Triangle) + Arp + Drums
     ------------------------------------------------------------------------ */
  const NOTE = {
    G2: 98.00, A2: 110.00, B2: 123.47,
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
    C6: 1046.50, R: 0
  };

  // 64-step (4 bars x 16 sixteenth notes) energetic arcade loop
  const LEAD_SEQ = [
    // Bar 1 (C Major)
    NOTE.E5, NOTE.R, NOTE.E5, NOTE.R, NOTE.G5, NOTE.R, NOTE.E5, NOTE.D5,
    NOTE.C5, NOTE.R, NOTE.D5, NOTE.E5, NOTE.G5, NOTE.R, NOTE.E5, NOTE.R,
    // Bar 2 (F Major -> G Major)
    NOTE.A5, NOTE.R, NOTE.G5, NOTE.F5, NOTE.E5, NOTE.R, NOTE.C5, NOTE.R,
    NOTE.D5, NOTE.R, NOTE.E5, NOTE.D5, NOTE.B4, NOTE.R, NOTE.G4, NOTE.R,
    // Bar 3 (A Minor -> F Major)
    NOTE.E5, NOTE.R, NOTE.G5, NOTE.R, NOTE.A5, NOTE.R, NOTE.C6, NOTE.R,
    NOTE.A5, NOTE.G5, NOTE.F5, NOTE.E5, NOTE.D5, NOTE.R, NOTE.F5, NOTE.R,
    // Bar 4 (G Major Turnaround -> C)
    NOTE.G5, NOTE.R, NOTE.E5, NOTE.D5, NOTE.C5, NOTE.R, NOTE.D5, NOTE.E5,
    NOTE.G5, NOTE.R, NOTE.B4, NOTE.D5, NOTE.C5, NOTE.R, NOTE.R, NOTE.R
  ];

  const BASS_SEQ = [
    // Bar 1 (C octave bounce)
    NOTE.C3, NOTE.R, NOTE.C4, NOTE.R, NOTE.G2, NOTE.R, NOTE.G3, NOTE.R,
    NOTE.C3, NOTE.R, NOTE.C4, NOTE.R, NOTE.G2, NOTE.C3, NOTE.E3, NOTE.G3,
    // Bar 2 (F -> G)
    NOTE.F3, NOTE.R, NOTE.F4, NOTE.R, NOTE.C3, NOTE.R, NOTE.F3, NOTE.R,
    NOTE.G3, NOTE.R, NOTE.D4, NOTE.R, NOTE.G2, NOTE.R, NOTE.B2, NOTE.D3,
    // Bar 3 (Am -> F)
    NOTE.A2, NOTE.R, NOTE.A3, NOTE.R, NOTE.E3, NOTE.R, NOTE.A3, NOTE.R,
    NOTE.F3, NOTE.R, NOTE.C4, NOTE.R, NOTE.D3, NOTE.R, NOTE.F3, NOTE.A3,
    // Bar 4 (G -> C)
    NOTE.G3, NOTE.R, NOTE.D4, NOTE.R, NOTE.G2, NOTE.R, NOTE.G3, NOTE.R,
    NOTE.C3, NOTE.R, NOTE.G2, NOTE.R, NOTE.C3, NOTE.R, NOTE.G2, NOTE.R
  ];

  const ARP_CHORDS = [
    [NOTE.C4, NOTE.E4, NOTE.G4], // Bar 1
    [NOTE.F4, NOTE.A4, NOTE.C5], // Bar 2a
    [NOTE.G4, NOTE.B4, NOTE.D5], // Bar 2b
    [NOTE.A4, NOTE.C5, NOTE.E5], // Bar 3a
    [NOTE.F4, NOTE.A4, NOTE.C5], // Bar 3b
    [NOTE.G4, NOTE.B4, NOTE.D5], // Bar 4a
    [NOTE.C4, NOTE.E4, NOTE.G4], // Bar 4b
  ];

  let scoreIndex = 0;
  let noiseBuffer = null;
  let bgmUserPaused = false;

  function ensureNoiseBuffer() {
    if (noiseBuffer || !audioCtx) return;
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.15);
    noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  function playKick(now) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.08);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  function playSnare(now, isHat) {
    ensureNoiseBuffer();
    if (!noiseBuffer) return;
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(isHat ? 5500 : 1600, now);

    const gain = audioCtx.createGain();
    const dur = isHat ? 0.028 : 0.085;
    gain.gain.setValueAtTime(isHat ? 0.05 : 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    src.start(now);
    src.stop(now + dur);
  }

  function getChordForStep(step) {
    if (step < 16) return ARP_CHORDS[0];
    if (step < 24) return ARP_CHORDS[1];
    if (step < 32) return ARP_CHORDS[2];
    if (step < 40) return ARP_CHORDS[3];
    if (step < 48) return ARP_CHORDS[4];
    if (step < 56) return ARP_CHORDS[5];
    return ARP_CHORDS[6];
  }

  function startChiptuneBGM() {
    if (bgmPlaying) return;
    initAudioContext();
    bgmPlaying = true;
    updateBGMUI();

    const STEP_LEN = 0.108; // ~138 BPM 16th-note arcade groove

    function step() {
      if (!bgmPlaying || !audioCtx || !masterGain || document.hidden || audioCtx.state !== "running") return;
      const idx = scoreIndex;
      scoreIndex = (scoreIndex + 1) % LEAD_SEQ.length;

      const now = audioCtx.currentTime;
      const leadNote = LEAD_SEQ[idx];
      const bassNote = BASS_SEQ[idx];
      const chord = getChordForStep(idx);
      const arpNote = chord[idx % chord.length];

      try {
        // Channel 1: Lead Melody (Square Wave)
        if (leadNote > 0) {
          const leadOsc = audioCtx.createOscillator();
          const leadGain = audioCtx.createGain();
          leadOsc.type = "square";
          leadOsc.frequency.setValueAtTime(leadNote, now);
          leadGain.gain.setValueAtTime(0.11, now);
          leadGain.gain.exponentialRampToValueAtTime(0.001, now + STEP_LEN * 1.45);
          leadOsc.connect(leadGain);
          leadGain.connect(masterGain);
          leadOsc.start(now);
          leadOsc.stop(now + STEP_LEN * 1.5);
        }

        // Channel 2: Warm NES Triangle Bass
        if (bassNote > 0) {
          const bassOsc = audioCtx.createOscillator();
          const bassGain = audioCtx.createGain();
          bassOsc.type = "triangle";
          bassOsc.frequency.setValueAtTime(bassNote, now);
          bassGain.gain.setValueAtTime(0.24, now);
          bassGain.gain.exponentialRampToValueAtTime(0.001, now + STEP_LEN * 1.3);
          bassOsc.connect(bassGain);
          bassGain.connect(masterGain);
          bassOsc.start(now);
          bassOsc.stop(now + STEP_LEN * 1.35);
        }

        // Channel 3: Shimmering 8-Bit Arpeggio Backing
        if (idx % 2 === 0 && arpNote > 0) {
          const arpOsc = audioCtx.createOscillator();
          const arpGain = audioCtx.createGain();
          arpOsc.type = "square";
          arpOsc.frequency.setValueAtTime(arpNote, now);
          arpGain.gain.setValueAtTime(0.035, now);
          arpGain.gain.exponentialRampToValueAtTime(0.001, now + STEP_LEN * 0.9);
          arpOsc.connect(arpGain);
          arpGain.connect(masterGain);
          arpOsc.start(now);
          arpOsc.stop(now + STEP_LEN * 0.95);
        }

        // Channel 4: 8-Bit Drum Groove (Kick on 1/3, Snare on 2/4, Hats on offbeats)
        const beatPos = idx % 16;
        if (beatPos === 0 || beatPos === 8 || beatPos === 10) {
          playKick(now);
        }
        if (beatPos === 4 || beatPos === 12) {
          playSnare(now, false);
        } else if (beatPos % 2 === 0) {
          playSnare(now, true);
        }
      } catch (e) {}
    }

    step();
    bgmIntervalId = window.setInterval(step, STEP_LEN * 1000);
  }

  function stopChiptuneBGM() {
    bgmPlaying = false;
    if (bgmIntervalId) {
      clearInterval(bgmIntervalId);
      bgmIntervalId = null;
    }
    updateBGMUI();
  }

  function updateBGMUI() {
    const icon = document.getElementById("bgm-btn-icon");
    const label = document.getElementById("bgm-btn-label");
    const isAudible = bgmPlaying && audioCtx && audioCtx.state === "running";
    if (icon) icon.textContent = isAudible ? "⏹" : "▶";
    if (label) {
      if (isAudible) {
        label.textContent = "BGM: ON";
      } else if (bgmPlaying) {
        label.textContent = "BGM: TAP TO PLAY";
      } else {
        label.textContent = "BGM: OFF";
      }
    }
  }

  /* ------------------------------------------------------------------------
     2. Toast Notification System
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(text) {
    const toast = document.getElementById("rpg-toast");
    const msg = document.getElementById("toast-message");
    if (!toast || !msg) return;

    msg.textContent = text;
    toast.classList.add("is-visible");

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     3. Sound Effects & BGM Control
     ------------------------------------------------------------------------ */
  function initAudioControls() {
    const sfxBtn = document.getElementById("sfx-toggle");
    const sfxText = document.getElementById("sfx-toggle-text");
    const bgmBtn = document.getElementById("bgm-play-btn");
    const volSlider = document.getElementById("bgm-volume");

    try {
      bgmUserPaused = localStorage.getItem("rpg-bgm") === "off";
    } catch (e) {}

    // Attempt immediate autoplay on visit; if browser suspends audio, unlock on first gesture
    if (!bgmUserPaused) {
      startChiptuneBGM();
    }

    let justUnlockedAudio = false;

    function unlockAudioOnGesture(e) {
      const wasSuspended = !audioCtx || audioCtx.state === "suspended";
      initAudioContext();
      if (!bgmUserPaused && !bgmPlaying) {
        startChiptuneBGM();
      }
      if (wasSuspended && e?.target?.closest?.("#bgm-play-btn")) {
        justUnlockedAudio = true;
        window.setTimeout(() => { justUnlockedAudio = false; }, 200);
      }
      if (audioCtx && audioCtx.state === "running") {
        window.removeEventListener("pointerdown", unlockAudioOnGesture);
        window.removeEventListener("keydown", unlockAudioOnGesture);
        window.removeEventListener("touchstart", unlockAudioOnGesture);
        window.removeEventListener("click", unlockAudioOnGesture);
      }
    }

    window.addEventListener("pointerdown", unlockAudioOnGesture, { passive: true });
    window.addEventListener("keydown", unlockAudioOnGesture, { passive: true });
    window.addEventListener("touchstart", unlockAudioOnGesture, { passive: true });
    window.addEventListener("click", unlockAudioOnGesture, { passive: true });

    if (sfxBtn && sfxText) {
      sfxBtn.addEventListener("click", () => {
        sfxEnabled = !sfxEnabled;
        sfxText.textContent = sfxEnabled ? "SFX: ON" : "SFX: OFF";
        if (sfxEnabled) playBeep(750, 0.06);
        showToast(sfxEnabled ? "Sound FX: ON" : "Sound FX: MUTED");
      });
    }

    if (bgmBtn) {
      bgmBtn.addEventListener("click", () => {
        playBeep(650, 0.04);
        if (justUnlockedAudio || (bgmPlaying && audioCtx && audioCtx.state === "suspended")) {
          justUnlockedAudio = false;
          bgmUserPaused = false;
          try { localStorage.setItem("rpg-bgm", "on"); } catch (e) {}
          initAudioContext();
          updateBGMUI();
          showToast("8-Bit BGM Playing");
          return;
        }
        if (bgmPlaying) {
          bgmUserPaused = true;
          try { localStorage.setItem("rpg-bgm", "off"); } catch (e) {}
          stopChiptuneBGM();
          showToast("8-Bit BGM Paused");
        } else {
          bgmUserPaused = false;
          try { localStorage.setItem("rpg-bgm", "on"); } catch (e) {}
          startChiptuneBGM();
          showToast("8-Bit BGM Playing");
        }
      });
    }

    if (volSlider) {
      volSlider.addEventListener("input", (e) => {
        currentVol = Number(e.target.value) / 100;
        if (masterGain && audioCtx) {
          masterGain.gain.setValueAtTime(currentVol, audioCtx.currentTime);
        }
      });
    }

    // Attach click sound to all buttons & links with .pixel-btn
    document.querySelectorAll(".pixel-btn, .hud-link").forEach((el) => {
      el.addEventListener("click", () => {
        playBeep(880, 0.04, "square");
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Day / Night Theme Toggle
     ------------------------------------------------------------------------ */
  function initThemeToggle() {
    const themeBtn = document.getElementById("theme-toggle");
    const themeText = document.getElementById("theme-toggle-text");
    if (!themeBtn) return;

    const root = document.documentElement;
    const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";

    function updateLabel(theme) {
      if (themeText) {
        themeText.textContent = theme === "light" ? "☀️ DAY" : "🌙 NIGHT";
      }
    }

    updateLabel(current);

    themeBtn.addEventListener("click", () => {
      playBeep(1100, 0.07, "triangle");
      const active = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      const next = active === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      localStorage.setItem("rpg-theme", next);
      updateLabel(next);
      showToast(next === "light" ? "Handheld Arcade Mode" : "Dungeon Night Mode");
      window.dispatchEvent(new CustomEvent("rpgthemechange", { detail: { theme: next } }));
    });
  }

  /* ------------------------------------------------------------------------
     6. Dialogue Typewriter Animation
     ------------------------------------------------------------------------ */
  function initTypewriter() {
    const el = document.getElementById("typewriter-text");
    if (!el) return;

    const fullText = el.textContent.trim();
    el.textContent = "";
    let charIdx = 0;
    let typingTimer = null;

    function typeChar() {
      if (charIdx < fullText.length) {
        el.textContent += fullText[charIdx];
        charIdx += 1;
        // Subtle blip on letters occasionally
        if (charIdx % 4 === 0) {
          playBeep(320, 0.02, "triangle");
        }
        typingTimer = setTimeout(typeChar, 24);
      }
    }

    typeChar();

    // Click on dialogue box skips to full text
    el.closest(".dialogue-box")?.addEventListener("click", () => {
      if (charIdx < fullText.length) {
        clearTimeout(typingTimer);
        el.textContent = fullText;
        charIdx = fullText.length;
        playBeep(600, 0.04);
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. Fullscreen 8-Bit Pixel Starfield & Shooting Comets Canvas
     ------------------------------------------------------------------------ */
  function initPixelCanvas() {
    const canvas = document.getElementById("rpg-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let stars = [];
    let shootingPixels = [];
    let clouds = [];
    let animId = null;

    const PIXEL_SCALE = 3;

    function createStars() {
      const count = Math.min(110, Math.floor((width * height) / 15000));
      stars = Array.from({ length: count }, () => ({
        x: Math.floor((Math.random() * width) / PIXEL_SCALE) * PIXEL_SCALE,
        y: Math.floor((Math.random() * height) / PIXEL_SCALE) * PIXEL_SCALE,
        size: Math.random() > 0.82 ? PIXEL_SCALE * 2 : PIXEL_SCALE,
        twinkleRate: Math.random() * 0.04 + 0.015,
        twinklePhase: Math.random() * Math.PI * 2,
        isGold: Math.random() > 0.65,
      }));
    }

    function createClouds() {
      clouds = [
        { x: width * 0.15, y: 70, speed: 0.35, size: 4 },
        { x: width * 0.55, y: 110, speed: 0.25, size: 5 },
        { x: width * 0.88, y: 55, speed: 0.4, size: 3.5 },
      ];
    }

    function spawnShootingPixel() {
      const startX = Math.random() * width * 0.7;
      const startY = Math.random() * (height * 0.45);
      const speed = 4.8 + Math.random() * 3.5;
      shootingPixels.push({
        x: startX,
        y: startY,
        vx: speed,
        vy: speed * 0.65,
        len: 8,
        life: 1.0,
        decay: 0.024,
      });
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;

      createStars();
      createClouds();
    }

    // Draw an authentic 8-bit cloud with subtle minimal tint
    function drawPixelCloud(cx, cy, s) {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      ctx.fillStyle = isLight ? "rgba(24, 24, 27, 0.05)" : "rgba(212, 175, 122, 0.06)";
      const p = s;
      ctx.fillRect(cx, cy, p * 8, p * 4);
      ctx.fillRect(cx - p * 3, cy + p * 2, p * 14, p * 3);
      ctx.fillRect(cx + p * 2, cy - p * 2, p * 5, p * 3);
    }

    let time = 0;
    function render() {
      ctx.clearRect(0, 0, width, height);
      time += 1;

      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      if (isLight) {
        animId = requestAnimationFrame(render);
        return;
      }

      // 1. Draw Clouds
      clouds.forEach((cl) => {
        drawPixelCloud(cl.x, cl.y, cl.size);
        cl.x += cl.speed;
        if (cl.x > width + 80) cl.x = -80;
      });

      // 2. Spawn shooting stars
      if (Math.random() < 0.005) {
        spawnShootingPixel();
      }

      // 3. Draw Stars (Subtle Champagne Gold & Crisp Slate / Warm Amber & Cobalt in Day Mode)
      stars.forEach((s) => {
        const alpha = 0.16 + Math.abs(Math.sin(time * s.twinkleRate + s.twinklePhase)) * 0.48;
        if (isLight) {
          ctx.fillStyle = s.isGold
            ? `rgba(180, 83, 9, ${(alpha * 0.45).toFixed(2)})`
            : `rgba(29, 78, 216, ${(alpha * 0.35).toFixed(2)})`;
        } else {
          ctx.fillStyle = s.isGold
            ? `rgba(212, 175, 122, ${alpha.toFixed(2)})`
            : `rgba(244, 244, 245, ${(alpha * 0.55).toFixed(2)})`;
        }
        ctx.fillRect(s.x, s.y, s.size, s.size);
      });

      // 4. Draw Shooting Pixel Comets (Subtle Gold Trail)
      shootingPixels = shootingPixels.filter((sh) => sh.life > 0);
      shootingPixels.forEach((sh) => {
        for (let i = 0; i < sh.len; i += 1) {
          const trailAlpha = (sh.life * 0.65 * (1 - i / sh.len)).toFixed(2);
          const px = sh.x - sh.vx * (i * 0.4);
          const py = sh.y - sh.vy * (i * 0.4);

          ctx.fillStyle = isLight
            ? `rgba(180, 83, 9, ${trailAlpha})`
            : `rgba(212, 175, 122, ${trailAlpha})`;

          ctx.fillRect(
            Math.floor(px / PIXEL_SCALE) * PIXEL_SCALE,
            Math.floor(py / PIXEL_SCALE) * PIXEL_SCALE,
            PIXEL_SCALE,
            PIXEL_SCALE
          );
        }

        sh.x += sh.vx;
        sh.y += sh.vy;
        sh.life -= sh.decay;
      });

      animId = requestAnimationFrame(render);
    }

    window.addEventListener("resize", resize);
    window.addEventListener("rpgthemechange", () => render());

    resize();
    render();
  }

  /* ------------------------------------------------------------------------
     8. Mobile HUD Menu Drawer
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const menuBtn = document.getElementById("mobile-menu-btn");
    const drawer = document.getElementById("mobile-hud");
    if (!menuBtn || !drawer) return;

    menuBtn.addEventListener("click", () => {
      playBeep(700, 0.05);
      const isOpen = drawer.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      drawer.setAttribute("aria-hidden", String(!isOpen));
      menuBtn.querySelector("span").textContent = isOpen ? "✕" : "☰";
    });

    drawer.querySelectorAll(".mobile-hud-link").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
        drawer.setAttribute("aria-hidden", "true");
        menuBtn.querySelector("span").textContent = "☰";
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. Keyboard Shortcuts & Konami Code Easter Egg
     ------------------------------------------------------------------------ */
  function initKeyboardControls() {
    // Keys [1]-[5] quick navigate to sections
    const keyMap = {
      "1": "#about",
      "2": "#skills",
      "3": "#projects",
      "4": "#journey",
      "5": "#contact",
    };

    // Konami code sequence
    const KONAMI = [
      "ArrowUp",
      "ArrowUp",
      "ArrowDown",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "ArrowLeft",
      "ArrowRight",
      "b",
      "a",
    ];
    let konamiIndex = 0;

    window.addEventListener("keydown", (e) => {
      // Ignore if typing inside input/textarea, using modifier keys, or modal is open
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector(".rpg-modal-backdrop.is-open, .arcade-cabinet-backdrop.is-open")) return;

      // Section shortcuts
      if (keyMap[e.key]) {
        e.preventDefault();
        const target = document.querySelector(keyMap[e.key]);
        if (target) {
          playBeep(920, 0.07);
          target.scrollIntoView({ behavior: "smooth" });
          showToast(`NAVIGATING TO [${keyMap[e.key].replace("#", "").toUpperCase()}]`);
        }
      }

      // Konami code detection
      if (e.key.toLowerCase() === KONAMI[konamiIndex].toLowerCase()) {
        konamiIndex += 1;
        playBeep(450 + konamiIndex * 80, 0.05);

        if (konamiIndex === KONAMI.length) {
          konamiIndex = 0;
          playFanfare();
          showToast("★ CHEAT CODE UNLOCKED: 9999 HP & INFINITE MANA! ★");

          // Boost HP & MP meter values visually
          const hpBar = document.querySelector(".hp-bar");
          const mpBar = document.querySelector(".mp-bar");
          const hpVal = document.querySelector(".meter-val.hp-text");
          const mpVal = document.querySelector(".meter-val.mp-text");

          if (hpBar) hpBar.style.boxShadow = "0 0 15px #ff5252";
          if (mpBar) mpBar.style.boxShadow = "0 0 15px #448aff";
          if (hpVal) hpVal.textContent = "9999 / 9999 (GOD MODE)";
          if (mpVal) mpVal.textContent = "9999 / 9999 (INFINITE)";
        }
      } else {
        konamiIndex = e.key === "ArrowUp" ? 1 : 0;
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. Contact Form Dispatch
     ------------------------------------------------------------------------ */
  function initContactForm() {
    const form = document.getElementById("contact-form");
    const status = document.getElementById("form-status");
    if (!form || !status) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      playFanfare();

      const name = (document.getElementById("name")?.value || "").trim();
      const email = (document.getElementById("email")?.value || "").trim();
      const message = (document.getElementById("message")?.value || "").trim();

      status.className = "form-status is-success";
      status.textContent = "OPENING YOUR EMAIL CLIENT TO SEND DISPATCH...";

      // Open mailto fallback client
      const subject = encodeURIComponent(`[Quest Proposal] From ${name}`);
      const body = encodeURIComponent(
        `Adventurer: ${name}\nEmail: ${email}\n\nObjective:\n${message}`
      );
      window.setTimeout(() => {
        window.location.href = `mailto:ag8634557@gmail.com?subject=${subject}&body=${body}`;
        showToast("Opening Email Client for Alexander...");
      }, 700);
    });
  }

  /* ------------------------------------------------------------------------
     11. Live Spotify Tavern Jukebox Sync
     ------------------------------------------------------------------------ */
  function initSpotifySync() {
    if (window.location.protocol === "file:") return;

    const SPOTIFY_API_URL = "/api/spotify";
    const statusEl = document.getElementById("spotify-status");
    const iframeEl = document.getElementById("spotify-embed");
    if (!statusEl || !iframeEl) return;

    let currentTrackId = "4COy5i3OryqUNAJMvE6Lfv";

    async function sync() {
      if (document.hidden) return;
      try {
        const res = await fetch(SPOTIFY_API_URL, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!data || !data.trackId) return;

        statusEl.textContent = data.isPlaying
          ? "Now Playing · Spotify"
          : "Recently Played · Spotify";

        if (data.trackId !== currentTrackId) {
          currentTrackId = data.trackId;
          iframeEl.src = `https://open.spotify.com/embed/track/${encodeURIComponent(
            data.trackId
          )}?utm_source=generator&theme=0`;
        }
      } catch (e) {}
    }

    sync();
    setInterval(sync, 30000);
  }

  /* ------------------------------------------------------------------------
     12. Dynamic Copyright Year
     ------------------------------------------------------------------------ */
  function initFooterYear() {
    const yr = document.getElementById("current-year");
    if (yr) yr.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     13. Neon Pixel Particle Click Sparkles
     ------------------------------------------------------------------------ */
  function createClickSparkles(x, y) {
    if (!x && !y) return;
    const colors = ["#d4af7a", "#ebd2aa", "#f4f4f5", "#7dd3fc"];
    for (let i = 0; i < 6; i++) {
      const p = document.createElement("div");
      p.className = "pixel-click-sparkle";
      const angle = (Math.PI * 2 * i) / 6 + (Math.random() * 0.4 - 0.2);
      const dist = 18 + Math.random() * 24;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      p.style.setProperty("--dx", `${dx}px`);
      p.style.setProperty("--dy", `${dy}px`);
      p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 450);
    }
  }

  function initClickSparkles() {
    window.addEventListener("click", (e) => {
      createClickSparkles(e.clientX, e.clientY);
    });
  }

  /* ------------------------------------------------------------------------
     14. Retro RPG Resume / Inventory Scroll Modal
     ------------------------------------------------------------------------ */
  function initResumeModal() {
    const modal = document.getElementById("resume-modal");
    const openBtn = document.getElementById("resume-open-btn");
    const closeBtn = document.getElementById("resume-modal-close");
    const copyBtn = document.getElementById("copy-email-btn");
    const emailEl = document.getElementById("copyable-email");
    if (!modal) return;

    function openModal() {
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      playBeep(780, 0.08, "square");
      document.body.style.overflow = "hidden";
    }

    function closeModal() {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      playBeep(420, 0.08, "square");
      document.body.style.overflow = "";
    }

    if (openBtn) openBtn.addEventListener("click", openModal);
    if (closeBtn) closeBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("is-open")) {
        closeModal();
      }
    });

    if (copyBtn && emailEl) {
      copyBtn.addEventListener("click", () => {
        const email = emailEl.textContent || "ag8634557@gmail.com";
        navigator.clipboard.writeText(email).then(() => {
          playFanfare();
          const origText = copyBtn.innerHTML;
          copyBtn.innerHTML = "<span>✔ COPIED TO CLIPBOARD!</span>";
          setTimeout(() => {
            copyBtn.innerHTML = origText;
          }, 2000);
        }).catch(() => {
          window.location.href = `mailto:${email}`;
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     16. Full Playable Retro Arcade Mario Game Engine
     ------------------------------------------------------------------------ */
  function initPlayableArcadeGame() {
    const modal = document.getElementById("arcade-cabinet-modal");
    const canvas = document.getElementById("arcade-game-canvas");
    const exitBtn = document.getElementById("arcade-exit-btn");
    const overlayExitBtn = document.getElementById("arcade-overlay-exit-btn");
    const restartBtn = document.getElementById("arcade-restart-btn");
    const overlay = document.getElementById("arcade-game-overlay");
    const overlayTitle = document.getElementById("arcade-overlay-title");
    const overlayScore = document.getElementById("arcade-overlay-score");
    if (!modal || !canvas) return;

    const ctx = canvas.getContext("2d");
    const GAME_W = 640;
    const GAME_H = 360;
    let isRunning = false;
    let gameLoopId = null;

    // Classic 16x12 Authentic 8-Bit Mario Sprite Matrices
    const MARIO_F1 = [
      "....RRRRR...",
      "...RRRRRRRRR",
      "...DDDSSDS..",
      "..DSDSSSDSSS",
      "..DSDDSSDS..",
      "..DDSSSSD...",
      "....SSSSSS..",
      "...RRBRR....",
      "..RRRBRRR...",
      ".RRRRBRRRR..",
      ".SSBBYBBSS..",
      ".SSBBBBBBSS.",
      "...BBBBBB...",
      "..DDD..DDD..",
      ".DDD....DDD.",
      "............"
    ];
    const MARIO_F2 = [
      "....RRRRR...",
      "...RRRRRRRRR",
      "...DDDSSDS..",
      "..DSDSSSDSSS",
      "..DSDDSSDS..",
      "..DDSSSSD...",
      "....SSSSSS..",
      "...RRBRR....",
      "..RRRBRRR...",
      ".RRRRBRRRR..",
      ".SSBBYBBSS..",
      ".SSBBBBBBSS.",
      "...BBBBBB...",
      "...DDD..DDD.",
      "....DDD..DD.",
      "............"
    ];
    const MARIO_F3 = [
      "....RRRRR...",
      "...RRRRRRRRR",
      "...DDDSSDS..",
      "..DSDSSSDSSS",
      "..DSDDSSDS..",
      "..DDSSSSD...",
      "....SSSSSS..",
      "...RRBRR....",
      "..RRRBRRR...",
      ".RRRRBRRRR..",
      ".SSBBYBBSS..",
      ".SSBBBBBBSS.",
      "...BBBBBB...",
      "..DDD....DDD",
      ".DDD......DDD",
      "............"
    ];
    const MARIO_JUMP = [
      "....RRRRR...",
      "...RRRRRRRRR",
      "...DDDSSDS..",
      "..DSDSSSDSSS",
      "..DSDDSSDS..",
      "..DDSSSSD...",
      "....SSSSSS..",
      "..SSRRBRRSS.",
      ".SSRRRBRRRSS",
      ".SSRRRBRRRSS",
      "...BBBYBBB..",
      "...BBBBBBB..",
      "..BBBB.BBBB.",
      ".DDD.....DDD",
      ".DD.......DD",
      "............"
    ];

    // Goomba 12x12 Sprite Matrix
    const GOOMBA_F1 = [
      "....DDDD....",
      "...DDDDDD...",
      "..DDDDDDDD..",
      "..DDSSSSDD..",
      ".DDSSDDSSDD.",
      ".DDSSDDSSDD.",
      ".DDDDDDDDDD.",
      "..DDDDDDDD..",
      "...DDDDDD...",
      "...DD..DD...",
      "..DDD..DDD..",
      ".DDDD..DDDD."
    ];
    const GOOMBA_F2 = [
      "....DDDD....",
      "...DDDDDD...",
      "..DDDDDDDD..",
      "..DDSSSSDD..",
      ".DDSSDDSSDD.",
      ".DDSSDDSSDD.",
      ".DDDDDDDDDD.",
      "..DDDDDDDD..",
      "...DDDDDD...",
      "..DD....DD..",
      ".DDD....DDD.",
      ".DDD....DDD."
    ];

    // Game state
    let player = null;
    let blocks = [];
    let pipes = [];
    let pickupCoins = [];
    let enemies = [];
    let coins = [];
    let popups = [];
    let goalFlag = null;
    let cameraX = 0;
    let gameTime = 300;
    let timeTick = 0;
    let isGameOver = false;
    let isStageClear = false;
    let stageBonus = 0;

    // Controls
    const keys = {
      left: false,
      right: false,
      jump: false
    };

    function resetGame() {
      player = {
        x: 50,
        y: 264,
        w: 28,
        h: 36,
        vx: 0,
        vy: 0,
        speed: 3.9,
        jumpPower: -11.4,
        gravity: 0.58,
        grounded: false,
        facing: "right",
        lives: 3,
        invulnerable: 0,
        frameTick: 0,
        currentFrame: 0
      };

      cameraX = 0;
      gameTime = 300;
      timeTick = 0;
      isGameOver = false;
      isStageClear = false;
      stageBonus = 0;
      coins = [];
      popups = [];
      keys.left = false;
      keys.right = false;
      keys.jump = false;

      if (overlay) overlay.style.display = "none";

      // Build Level World 1-1
      blocks = [
        // Mystery [?] blocks & brick platforms
        { x: 200, y: 220, w: 32, h: 32, isHit: false, bounceY: 0, type: "mystery" },
        { x: 232, y: 220, w: 32, h: 32, isHit: false, bounceY: 0, type: "brick" },
        { x: 264, y: 220, w: 32, h: 32, isHit: false, bounceY: 0, type: "mystery" },
        { x: 296, y: 220, w: 32, h: 32, isHit: false, bounceY: 0, type: "brick" },
        { x: 328, y: 220, w: 32, h: 32, isHit: false, bounceY: 0, type: "mystery" },

        // Higher floating platform
        { x: 500, y: 152, w: 32, h: 32, isHit: false, bounceY: 0, type: "mystery" },
        { x: 532, y: 152, w: 32, h: 32, isHit: false, bounceY: 0, type: "brick" },
        { x: 564, y: 152, w: 32, h: 32, isHit: false, bounceY: 0, type: "mystery" },

        // Mid section platforms
        { x: 700, y: 216, w: 32, h: 32, isHit: false, bounceY: 0, type: "brick" },
        { x: 732, y: 216, w: 32, h: 32, isHit: false, bounceY: 0, type: "mystery" },
        { x: 764, y: 216, w: 32, h: 32, isHit: false, bounceY: 0, type: "brick" },
        { x: 796, y: 216, w: 32, h: 32, isHit: false, bounceY: 0, type: "mystery" },

        // Staircase to Flagpole (flush with ground y=300)
        { x: 1110, y: 260, w: 32, h: 40, isHit: false, bounceY: 0, type: "brick" },
        { x: 1142, y: 228, w: 32, h: 72, isHit: false, bounceY: 0, type: "brick" },
        { x: 1174, y: 196, w: 32, h: 104, isHit: false, bounceY: 0, type: "brick" },
        { x: 1206, y: 164, w: 32, h: 136, isHit: false, bounceY: 0, type: "brick" }
      ];

      // Warp Pipes
      pipes = [
        { x: 420, y: 252, w: 40, h: 48 },
        { x: 890, y: 236, w: 40, h: 64 }
      ];

      // Floating Collectible Coins
      pickupCoins = [
        { x: 248, y: 184, collected: false },
        { x: 280, y: 184, collected: false },
        { x: 440, y: 212, collected: false },
        { x: 548, y: 116, collected: false },
        { x: 748, y: 180, collected: false },
        { x: 780, y: 180, collected: false },
        { x: 910, y: 196, collected: false },
        { x: 1222, y: 128, collected: false }
      ];

      // Enemies (Goombas)
      enemies = [
        { x: 350, y: 276, w: 24, h: 24, vx: -1.1, minX: 180, maxX: 394, squished: false, squishTimer: 0 },
        { x: 560, y: 276, w: 24, h: 24, vx: 1.2, minX: 468, maxX: 680, squished: false, squishTimer: 0 },
        { x: 760, y: 276, w: 24, h: 24, vx: -1.3, minX: 660, maxX: 864, squished: false, squishTimer: 0 },
        { x: 1020, y: 276, w: 24, h: 24, vx: -1.4, minX: 936, maxX: 1084, squished: false, squishTimer: 0 }
      ];

      // Castle & Flagpole
      goalFlag = {
        x: 1380,
        poleY: 80,
        poleH: 220,
        flagY: 90,
        castleX: 1480,
        cleared: false
      };
    }

    // Launch Arcade Game
    function openArcade() {
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      isRunning = true;
      resetGame();
      playBeep(620, 0.12, "square");
      if (gameLoopId) cancelAnimationFrame(gameLoopId);
      gameLoop();
    }

    // Close Arcade Game
    function closeArcade() {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      isRunning = false;
      keys.left = false;
      keys.right = false;
      keys.jump = false;
      if (gameLoopId) cancelAnimationFrame(gameLoopId);
      playBeep(420, 0.08, "square");
    }

    // Bind Launch Triggers
    document.querySelectorAll(".arcade-launch-trigger").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        openArcade();
      });
    });

    if (exitBtn) exitBtn.addEventListener("click", closeArcade);
    if (overlayExitBtn) overlayExitBtn.addEventListener("click", closeArcade);
    if (restartBtn) restartBtn.addEventListener("click", () => {
      resetGame();
      playBeep(520, 0.1, "square");
    });

    // Keyboard controls for game
    window.addEventListener("keydown", (e) => {
      // Global shortcut [G] opens game if not in input, no modifier, and no modal open
      if (
        (e.key === "g" || e.key === "G") &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !document.querySelector(".rpg-modal-backdrop.is-open, .arcade-cabinet-backdrop.is-open") &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)
      ) {
        openArcade();
        return;
      }

      if (!isRunning) return;

      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keys.left = true;
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keys.right = true;
      }
      if (e.key === "Enter" && (isGameOver || isStageClear) && overlay && overlay.style.display === "flex") {
        e.preventDefault();
        resetGame();
        playBeep(520, 0.1, "square");
        return;
      }
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.code === "Space") {
        e.preventDefault();
        if (e.repeat) return;
        if ((isGameOver || isStageClear) && overlay && overlay.style.display === "flex") {
          resetGame();
          playBeep(520, 0.1, "square");
          return;
        }
        if (player && player.grounded && !isGameOver && !isStageClear) {
          player.vy = player.jumpPower;
          player.grounded = false;
          playBeep(480, 0.08, "square");
        }
      }
      if (e.key === "Escape") {
        closeArcade();
      }
    });

    window.addEventListener("keyup", (e) => {
      if (!isRunning) return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
    });

    window.addEventListener("blur", () => {
      keys.left = false;
      keys.right = false;
      keys.jump = false;
    });

    // Mobile touch controls for arcade modal
    const dpadL = document.getElementById("dpad-left");
    const dpadR = document.getElementById("dpad-right");
    const dpadJump = document.getElementById("touch-jump");

    function bindTouch(btn, onDown, onUp) {
      if (!btn) return;
      btn.addEventListener("touchstart", (e) => { e.preventDefault(); onDown(); }, { passive: false });
      btn.addEventListener("touchend", (e) => { e.preventDefault(); onUp(); }, { passive: false });
      btn.addEventListener("mousedown", onDown);
      btn.addEventListener("mouseup", onUp);
      btn.addEventListener("mouseleave", onUp);
    }

    bindTouch(dpadL, () => { keys.left = true; }, () => { keys.left = false; });
    bindTouch(dpadR, () => { keys.right = true; }, () => { keys.right = false; });
    bindTouch(dpadJump, () => {
      if (player && player.grounded && !isGameOver && !isStageClear) {
        player.vy = player.jumpPower;
        player.grounded = false;
        playBeep(480, 0.08, "square");
      }
    }, () => {});

    // Draw Mario Sprite inside Game
    function drawGameMario(p) {
      ctx.save();
      ctx.translate(p.x - cameraX, p.y);
      if (p.facing === "left") {
        ctx.scale(-1, 1);
        ctx.translate(-p.w, 0);
      }

      // Invulnerable flicker
      if (p.invulnerable > 0 && Math.floor(p.invulnerable * 10) % 2 === 0) {
        ctx.globalAlpha = 0.4;
      }

      let matrix = MARIO_F1;
      if (!p.grounded) {
        matrix = MARIO_JUMP;
      } else if (Math.abs(p.vx) > 0.5) {
        const run = [MARIO_F1, MARIO_F2, MARIO_F3, MARIO_F2];
        matrix = run[Math.floor(p.currentFrame) % run.length];
      }

      const scale = 2.4;
      const colorMap = {
        R: "#e52521", // Classic Mario Red cap & shirt
        B: "#2563eb", // Classic Blue overalls
        S: "#fcc082", // Peach skin tone
        D: "#5c2c0e", // Boots / hair
        Y: "#fbbf24"  // Gold button
      };

      for (let r = 0; r < matrix.length; r++) {
        const row = matrix[r];
        for (let c = 0; c < row.length; c++) {
          const char = row[c];
          if (char !== "." && colorMap[char]) {
            ctx.fillStyle = colorMap[char];
            ctx.fillRect(c * scale, r * scale, scale, scale);
          }
        }
      }
      ctx.restore();
    }

    // Draw Goomba
    function drawGoomba(g) {
      if (g.squished) {
        ctx.fillStyle = "#78350f";
        ctx.fillRect(g.x - cameraX, g.y + 16, g.w, 8);
        return;
      }

      const frame = Math.floor(timeTick / 10) % 2 === 0 ? GOOMBA_F1 : GOOMBA_F2;
      const scale = 2;
      ctx.save();
      ctx.translate(g.x - cameraX, g.y);
      for (let r = 0; r < frame.length; r++) {
        const row = frame[r];
        for (let c = 0; c < row.length; c++) {
          const char = row[c];
          if (char === "D") {
            ctx.fillStyle = "#b45309"; // Classic warm brown Goomba
            ctx.fillRect(c * scale, r * scale, scale, scale);
          } else if (char === "S") {
            ctx.fillStyle = "#fef3c7";
            ctx.fillRect(c * scale, r * scale, scale, scale);
          }
        }
      }
      ctx.restore();
    }

    // Main 60FPS Game Loop
    function gameLoop() {
      if (!isRunning) return;

      timeTick++;
      if (timeTick % 60 === 0 && gameTime > 0 && !isGameOver && !isStageClear) {
        gameTime--;
        if (gameTime <= 0) triggerGameOver();
      }

      // Slide flag down on stage clear
      if (isStageClear && goalFlag && goalFlag.flagY < goalFlag.poleY + goalFlag.poleH - 40) {
        goalFlag.flagY = Math.min(goalFlag.poleY + goalFlag.poleH - 40, goalFlag.flagY + 4);
      }

      // Physics & Movement
      if (!isGameOver && !isStageClear) {
        if (keys.left) {
          player.vx -= 0.6;
          player.facing = "left";
        }
        if (keys.right) {
          player.vx += 0.6;
          player.facing = "right";
        }
        player.vx = Math.max(-player.speed, Math.min(player.speed, player.vx));
        player.vx *= 0.85;

        // Horizontal movement & world bounds
        player.x += player.vx;
        const maxWorldX = goalFlag.castleX + 100 - player.w;
        if (player.x < 0) {
          player.x = 0;
          player.vx = 0;
        } else if (player.x > maxWorldX) {
          player.x = maxWorldX;
          player.vx = 0;
        }

        const solids = [...blocks, ...pipes];

        // Horizontal collision with blocks & pipes
        solids.forEach((s) => {
          const sy = s.y + (s.bounceY || 0);
          if (
            player.y + player.h > sy + 4 &&
            player.y < sy + s.h - 4 &&
            player.x + player.w > s.x &&
            player.x < s.x + s.w
          ) {
            if (player.vx > 0) {
              player.x = s.x - player.w;
              player.vx = 0;
            } else if (player.vx < 0) {
              player.x = s.x + s.w;
              player.vx = 0;
            }
          }
        });

        // Vertical movement & gravity
        player.y += player.vy;
        player.vy += player.gravity;

        player.frameTick += 1;
        if (player.frameTick % 6 === 0) player.currentFrame++;

        if (player.invulnerable > 0) player.invulnerable -= 0.016;

        // Ground Floor (y: 300)
        const groundY = 300;
        if (player.y + player.h >= groundY) {
          player.y = groundY - player.h;
          player.vy = 0;
          player.grounded = true;
        } else {
          player.grounded = false;
        }

        // Vertical Block & Pipe Collisions
        blocks.forEach((b) => {
          if (b.bounceY < 0) b.bounceY += 1;

          // Mario hits block from underside
          if (
            player.vy < 0 &&
            player.x + player.w > b.x + 2 &&
            player.x < b.x + b.w - 2 &&
            player.y <= b.y + b.h &&
            player.y >= b.y + b.h - 14
          ) {
            player.y = b.y + b.h;
            player.vy = 2; // Bounce Mario head down
            b.bounceY = -8;
            if (!b.isHit && b.type === "mystery") {
              b.isHit = true;
              addCoin(100);
              coins.push({
                x: b.x + b.w / 2,
                y: b.y - 12,
                vy: -6,
                life: 1.0,
                rot: 0
              });
            } else {
              playBeep(240, 0.06, "square");
            }
          }
        });

        solids.forEach((s) => {
          const sy = s.y + (s.bounceY || 0);
          if (
            player.vy >= 0 &&
            player.x + player.w > s.x + 2 &&
            player.x < s.x + s.w - 2 &&
            player.y + player.h >= sy &&
            player.y + player.h <= sy + 14
          ) {
            player.y = sy - player.h;
            player.vy = 0;
            player.grounded = true;
          }
        });

        // Floating Collectible Coins
        pickupCoins.forEach((pc) => {
          if (pc.collected) return;
          if (
            player.x + player.w > pc.x - 10 &&
            player.x < pc.x + 10 &&
            player.y + player.h > pc.y - 12 &&
            player.y < pc.y + 12
          ) {
            pc.collected = true;
            addCoin(100);
            popups.push({ x: pc.x, y: pc.y - 10, text: "+100", life: 1.0 });
          }
        });

        // Goombas AI & Collision
        enemies.forEach((g) => {
          if (g.squished) {
            g.squishTimer += 0.016;
            return;
          }

          g.x += g.vx;
          if (g.x <= g.minX || g.x >= g.maxX) g.vx *= -1;

          // Check collision with Mario
          if (
            player.x + player.w > g.x + 2 &&
            player.x < g.x + g.w - 2 &&
            player.y + player.h > g.y + 2 &&
            player.y < g.y + g.h
          ) {
            // Stomp on Goomba from above!
            if (player.vy > 0 && player.y + player.h - player.vy <= g.y + 16) {
              g.squished = true;
              player.vy = -7.8;
              addScore(200);
              popups.push({ x: g.x + g.w / 2, y: g.y - 8, text: "+200", life: 1.0 });
              playBeep(400, 0.1, "sawtooth");
            } else if (player.invulnerable <= 0) {
              // Mario takes damage
              player.lives -= 1;
              player.invulnerable = 1.5;
              player.vy = -6;
              player.vx = player.facing === "right" ? -4 : 4;
              playBeep(180, 0.25, "sawtooth");

              if (player.lives <= 0) {
                triggerGameOver();
              }
            }
          }
        });

        // Flagpole Clear Check
        if (player.x + player.w >= goalFlag.x && !goalFlag.cleared) {
          goalFlag.cleared = true;
          isStageClear = true;
          stageBonus = 1000 + gameTime * 2;
          addScore(stageBonus);
          popups.push({ x: goalFlag.x, y: player.y - 12, text: `+${stageBonus}`, life: 1.4 });
          playFanfare();
          setTimeout(() => {
            if (overlay) {
              overlay.style.display = "flex";
              if (overlayTitle) overlayTitle.textContent = "★ STAGE CLEAR! ★";
              if (overlayScore) overlayScore.textContent = `BONUS +${stageBonus} PTS! FINAL SCORE: ${String(totalScore).padStart(6, "0")}`;
            }
          }, 1200);
        }

        // Camera follow
        cameraX = Math.max(0, player.x - 220);
      }

      // Update Flying Coins & Score Popups
      coins = coins.filter((c) => c.life > 0);
      coins.forEach((c) => {
        c.y += c.vy;
        c.vy += 0.35;
        c.rot += 0.25;
        c.life -= 0.024;
      });

      popups = popups.filter((p) => p.life > 0);
      popups.forEach((p) => {
        p.y -= 0.7;
        p.life -= 0.024;
      });

      // RENDER
      ctx.clearRect(0, 0, GAME_W, GAME_H);

      // 1. Sky Gradient (Midnight Obsidian)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, GAME_H);
      skyGrad.addColorStop(0, "#09090b");
      skyGrad.addColorStop(0.6, "#14141c");
      skyGrad.addColorStop(1, "#1e1e2a");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, GAME_W, GAME_H);

      // 2. Distant Pixel Hills
      ctx.fillStyle = "#101017";
      ctx.beginPath();
      ctx.moveTo(0, 300);
      for (let mx = 0; mx <= GAME_W; mx += 80) {
        ctx.lineTo(mx + 40, 220 + ((mx / 80) % 2) * 30);
        ctx.lineTo(mx + 80, 300);
      }
      ctx.fill();

      // 3. Ground Bricks (y: 300 to 360)
      ctx.fillStyle = "#1c1c24";
      ctx.fillRect(0, 300, GAME_W, 60);
      ctx.fillStyle = "#d4af7a"; // Warm gold trim line
      ctx.fillRect(0, 300, GAME_W, 3);

      // Ground brick grid lines
      ctx.fillStyle = "#111116";
      for (let bx = -Math.floor(cameraX % 32); bx < GAME_W; bx += 32) {
        ctx.fillRect(bx, 303, 3, 57);
      }

      // 4. Blocks
      blocks.forEach((b) => {
        const bx = b.x - cameraX;
        const by = b.y + b.bounceY;
        if (bx + b.w < 0 || bx > GAME_W) return;

        if (b.type === "mystery") {
          ctx.fillStyle = b.isHit ? "#44403c" : "#d97706";
          ctx.fillRect(bx, by, b.w, b.h);
          ctx.strokeStyle = "#1c1917";
          ctx.lineWidth = 2;
          ctx.strokeRect(bx, by, b.w, b.h);

          // '?' or metal studs
          ctx.fillStyle = b.isHit ? "#78716c" : "#fef3c7";
          if (!b.isHit) {
            ctx.font = "bold 16px 'Press Start 2P', monospace";
            ctx.textAlign = "center";
            ctx.fillText("?", bx + b.w / 2, by + 23);
          } else {
            ctx.fillRect(bx + 4, by + 4, 3, 3);
            ctx.fillRect(bx + b.w - 7, by + 4, 3, 3);
          }
        } else {
          // Brick block
          ctx.fillStyle = "#7c2d12";
          ctx.fillRect(bx, by, b.w, b.h);
          ctx.strokeStyle = "#292524";
          ctx.lineWidth = 2;
          ctx.strokeRect(bx, by, b.w, b.h);
        }
      });

      // 4b. Warp Pipes
      pipes.forEach((p) => {
        const px = p.x - cameraX;
        if (px + p.w < 0 || px > GAME_W) return;

        // Pipe body
        ctx.fillStyle = "#15803d";
        ctx.fillRect(px + 3, p.y + 12, p.w - 6, p.h - 12);
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(px + 7, p.y + 12, 5, p.h - 12);
        ctx.strokeStyle = "#052e16";
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 3, p.y + 12, p.w - 6, p.h - 12);

        // Pipe rim
        ctx.fillStyle = "#16a34a";
        ctx.fillRect(px, p.y, p.w, 12);
        ctx.fillStyle = "#4ade80";
        ctx.fillRect(px + 4, p.y + 2, 6, 8);
        ctx.strokeRect(px, p.y, p.w, 12);
      });

      // 5. Collectible Floating Coins & Block Coins
      pickupCoins.forEach((pc) => {
        if (pc.collected) return;
        const px = pc.x - cameraX;
        if (px < -20 || px > GAME_W + 20) return;

        const bob = Math.sin(timeTick * 0.1 + pc.x) * 3;
        const cw = Math.max(3, Math.abs(Math.cos(timeTick * 0.08)) * 12);
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(px - cw / 2, pc.y - 9 + bob, cw, 18);
        ctx.fillStyle = "#fef3c7";
        ctx.fillRect(px - cw / 4, pc.y - 6 + bob, Math.max(1, cw / 2), 12);
      });

      coins.forEach((c) => {
        ctx.save();
        ctx.translate(c.x - cameraX, c.y);
        ctx.fillStyle = "#fbbf24";
        const cw = Math.max(2, Math.abs(Math.cos(c.rot)) * 12);
        ctx.fillRect(-cw / 2, -10, cw, 20);
        ctx.fillStyle = "#ebd2aa";
        ctx.font = "bold 9px 'Press Start 2P', monospace";
        ctx.textAlign = "center";
        ctx.fillText("+100", 0, -14);
        ctx.restore();
      });

      popups.forEach((p) => {
        ctx.fillStyle = "#ebd2aa";
        ctx.font = "bold 9px 'Press Start 2P', monospace";
        ctx.textAlign = "center";
        ctx.fillText(p.text, p.x - cameraX, p.y);
      });

      // 6. Flagpole & Castle
      const fX = goalFlag.x - cameraX;
      if (fX > -100 && fX < GAME_W + 100) {
        // Flagpole pole
        ctx.fillStyle = "#e4e4e7";
        ctx.fillRect(fX, goalFlag.poleY, 6, goalFlag.poleH);
        ctx.fillStyle = "#d4af7a";
        ctx.fillRect(fX - 4, goalFlag.poleY - 8, 14, 8); // Golden ball

        // Flag
        ctx.fillStyle = "#d4af7a";
        ctx.beginPath();
        ctx.moveTo(fX + 6, goalFlag.flagY);
        ctx.lineTo(fX + 38, goalFlag.flagY + 14);
        ctx.lineTo(fX + 6, goalFlag.flagY + 28);
        ctx.fill();

        // 8-Bit Castle
        const cX = goalFlag.castleX - cameraX;
        ctx.fillStyle = "#27272a";
        ctx.fillRect(cX, 200, 100, 100);
        // Battlements
        for (let b = 0; b < 5; b++) {
          ctx.fillRect(cX + b * 22, 186, 12, 14);
        }
        ctx.fillStyle = "#d4af7a"; // Gold castle door
        ctx.fillRect(cX + 36, 250, 28, 50);
      }

      // 7. Enemies
      enemies.forEach((g) => {
        if (!g.squished || g.squishTimer < 0.4) {
          drawGoomba(g);
        }
      });

      // 8. Player (Mario)
      drawGameMario(player);

      // 9. In-Game HUD Header
      ctx.fillStyle = "#f4f4f5";
      ctx.font = "9px 'Press Start 2P', monospace";
      ctx.textAlign = "left";
      ctx.fillText("MARIO", 20, 22);
      ctx.fillStyle = "#ebd2aa";
      ctx.fillText(String(totalScore).padStart(6, "0"), 20, 36);

      ctx.fillStyle = "#d4af7a";
      ctx.fillText(`COINS x${coinsCount < 10 ? "0" + coinsCount : coinsCount}`, 160, 36);

      ctx.fillStyle = "#f4f4f5";
      ctx.fillText("WORLD", 330, 22);
      ctx.fillStyle = "#a1a1aa";
      ctx.fillText("1-1", 345, 36);

      ctx.fillStyle = "#f4f4f5";
      ctx.fillText("TIME", 450, 22);
      ctx.fillStyle = "#ebd2aa";
      ctx.fillText(String(gameTime).padStart(3, "0"), 455, 36);

      // Lives Hearts
      ctx.fillStyle = "#ef4444";
      let hearts = "";
      for (let h = 0; h < player.lives; h++) hearts += "♥ ";
      ctx.fillText(hearts, 550, 36);

      gameLoopId = requestAnimationFrame(gameLoop);
    }

    function triggerGameOver() {
      isGameOver = true;
      playBeep(180, 0.4, "sawtooth");
      setTimeout(() => {
        if (overlay) {
          overlay.style.display = "flex";
          if (overlayTitle) overlayTitle.textContent = "GAME OVER";
          if (overlayScore) overlayScore.textContent = `FINAL SCORE: ${String(totalScore).padStart(6, '0')}`;
        }
      }, 600);
    }
  }

  /* ------------------------------------------------------------------------
     Initialization
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initArcadeGameCounters();
    initClickSparkles();
    initResumeModal();
    initPlayableArcadeGame();
    initAudioControls();
    initThemeToggle();
    initTypewriter();
    initPixelCanvas();
    initMobileMenu();
    initKeyboardControls();
    initContactForm();
    initSpotifySync();
    initFooterYear();
  });
})();
