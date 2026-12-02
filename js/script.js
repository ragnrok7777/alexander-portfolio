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

  // Smooth Anime UI Tone Helper (soft envelope, zero harsh square buzz)
  function playAnimeTone(freq, duration = 0.14, volume = 0.14, type = "sine", delay = 0) {
    if (!sfxEnabled) return;
    try {
      initAudioContext();
      if (!audioCtx || !masterGain || audioCtx.state !== "running") return;

      const t = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(volume, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + duration + 0.01);
    } catch (e) {}
  }

  // Soft Crystalline Anime UI Hover Tick
  function playAnimeHover() {
    playAnimeTone(1174.66, 0.055, 0.045, "sine"); // D6 whisper ping
  }

  // Crisp Koto / Glass Pluck on Anime Button & Chip Click
  function playAnimeClick() {
    playAnimeTone(587.33, 0.11, 0.14, "triangle"); // D5 body
    playAnimeTone(1174.66, 0.09, 0.07, "sine");    // D6 harmonic
  }

  // Japanese Pentatonic Anime Chime (Modals, Theme Switch, Skill Resonance)
  function playAnimeChime() {
    const scale = [587.33, 659.25, 880.0, 987.77, 1174.66]; // D5 E5 A5 B5 D6 (Yo scale)
    scale.forEach((f, idx) => {
      playAnimeTone(f, 0.24, 0.11, "sine", idx * 0.055);
      playAnimeTone(f * 0.5, 0.22, 0.05, "triangle", idx * 0.055);
    });
  }

  // Sparkling Anime Transmission / Success Chord
  function playAnimeSuccess() {
    const chord = [523.25, 659.25, 783.99, 987.77, 1174.66]; // Cmaj9 sparkle
    chord.forEach((f, idx) => {
      playAnimeTone(f, 0.34, 0.11, "sine", idx * 0.06);
    });
  }

  // Naruto Rasengan Chakra Charge + Wind Nature Impact SFX
  function playRasenganSFX() {
    if (!sfxEnabled) return;
    try {
      initAudioContext();
      if (!audioCtx || !masterGain) return;
      const now = audioCtx.currentTime;

      // 1. Rising spiraling chakra core hum
      const coreOsc = audioCtx.createOscillator();
      const coreGain = audioCtx.createGain();
      coreOsc.type = "sine";
      coreOsc.frequency.setValueAtTime(190, now);
      coreOsc.frequency.exponentialRampToValueAtTime(760, now + 0.92);
      coreOsc.frequency.exponentialRampToValueAtTime(140, now + 1.45);
      coreGain.gain.setValueAtTime(0.01, now);
      coreGain.gain.linearRampToValueAtTime(0.2, now + 0.55);
      coreGain.gain.exponentialRampToValueAtTime(0.001, now + 1.55);
      coreOsc.connect(coreGain);
      coreGain.connect(masterGain);
      coreOsc.start(now);
      coreOsc.stop(now + 1.6);

      // 2. High-speed swirling harmonic whistle
      const swirlOsc = audioCtx.createOscillator();
      const swirlGain = audioCtx.createGain();
      swirlOsc.type = "triangle";
      swirlOsc.frequency.setValueAtTime(380, now);
      swirlOsc.frequency.exponentialRampToValueAtTime(1320, now + 0.9);
      swirlGain.gain.setValueAtTime(0.005, now);
      swirlGain.gain.linearRampToValueAtTime(0.11, now + 0.72);
      swirlGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
      swirlOsc.connect(swirlGain);
      swirlGain.connect(masterGain);
      swirlOsc.start(now);
      swirlOsc.stop(now + 1.2);

      // 3. Swirling wind rush noise
      const bufferSize = Math.floor(audioCtx.sampleRate * 1.4);
      const noiseBuf = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noiseSrc = audioCtx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      const filter = audioCtx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 3.2;
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 0.92);
      filter.frequency.exponentialRampToValueAtTime(320, now + 1.38);

      const noiseGain = audioCtx.createGain();
      noiseGain.gain.setValueAtTime(0.01, now);
      noiseGain.gain.linearRampToValueAtTime(0.22, now + 0.85);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

      noiseSrc.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(masterGain);
      noiseSrc.start(now);
      noiseSrc.stop(now + 1.42);

      // 4. Impact shockwave burst at 0.92s
      const boomOsc = audioCtx.createOscillator();
      const boomGain = audioCtx.createGain();
      boomOsc.type = "sine";
      boomOsc.frequency.setValueAtTime(150, now + 0.92);
      boomOsc.frequency.exponentialRampToValueAtTime(42, now + 1.45);
      boomGain.gain.setValueAtTime(0.001, now + 0.92);
      boomGain.gain.linearRampToValueAtTime(0.32, now + 0.95);
      boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      boomOsc.connect(boomGain);
      boomGain.connect(masterGain);
      boomOsc.start(now + 0.92);
      boomOsc.stop(now + 1.52);
    } catch (e) {}
  }

  // Luffy Gear 5 "Drums of Liberation" Rhythm + Conqueror's Haki Lightning SFX
  function playLuffyLiberationSFX() {
    if (!sfxEnabled) return;
    try {
      initAudioContext();
      if (!audioCtx || !masterGain) return;
      const now = audioCtx.currentTime;

      // 1. Drums of Liberation heartbeat rhythm: DOOM... dut-da-DA! (0.00, 0.28, 0.44, 0.62) + heavy Bajrang beat (0.94)
      const beats = [
        { t: 0.00, fStart: 135, fEnd: 46, dur: 0.24, vol: 0.34 },
        { t: 0.28, fStart: 175, fEnd: 65, dur: 0.14, vol: 0.24 },
        { t: 0.44, fStart: 175, fEnd: 65, dur: 0.14, vol: 0.24 },
        { t: 0.62, fStart: 155, fEnd: 50, dur: 0.26, vol: 0.34 },
        { t: 0.94, fStart: 195, fEnd: 38, dur: 0.56, vol: 0.42 }
      ];

      beats.forEach((b) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(b.fStart, now + b.t);
        osc.frequency.exponentialRampToValueAtTime(b.fEnd, now + b.t + b.dur);
        gain.gain.setValueAtTime(b.vol, now + b.t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + b.t + b.dur);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now + b.t);
        osc.stop(now + b.t + b.dur + 0.02);
      });

      // 2. Conqueror's Haki red lightning snap & celestial joy bell chord at 0.94s
      const joyNotes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      joyNotes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + 0.94 + i * 0.03);
        gain.gain.setValueAtTime(0.11, now + 0.94 + i * 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.55);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now + 0.94 + i * 0.03);
        osc.stop(now + 1.58);
      });
    } catch (e) {}
  }

  // Tanjiro Nichirin Katana Draw + 3-Hit Water-to-Hinokami Katana Slash SFX
  function playTanjiroHinokamiSFX() {
    if (!sfxEnabled) return;
    try {
      initAudioContext();
      if (!audioCtx || !masterGain) return;
      const now = audioCtx.currentTime;

      // Helper: Filtered katana air-cut whoosh for a single slash
      function playSwordWhoosh(startOffset, peakGain, startHz, peakHz, duration) {
        const len = Math.floor(audioCtx.sampleRate * duration);
        const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          ch[i] = Math.random() * 2 - 1;
        }
        const src = audioCtx.createBufferSource();
        src.buffer = buf;

        const filter = audioCtx.createBiquadFilter();
        filter.type = "bandpass";
        filter.Q.value = 3.2;
        filter.frequency.setValueAtTime(startHz, now + startOffset);
        filter.frequency.exponentialRampToValueAtTime(peakHz, now + startOffset + duration * 0.42);
        filter.frequency.exponentialRampToValueAtTime(startHz * 0.65, now + startOffset + duration);

        const g = audioCtx.createGain();
        g.gain.setValueAtTime(0.001, now + startOffset);
        g.gain.linearRampToValueAtTime(peakGain, now + startOffset + 0.045);
        g.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);

        src.connect(filter);
        filter.connect(g);
        g.connect(masterGain);
        src.start(now + startOffset);
        src.stop(now + startOffset + duration + 0.02);
      }

      // 1. Metallic Nichirin blade draw (0.00s) + sheath finish ring (1.46s)
      playAnimeTone(1960, 0.22, 0.07, "triangle", 0.0);
      playAnimeTone(2640, 0.3, 0.06, "sine", 0.03);
      playAnimeTone(3135, 0.28, 0.07, "sine", 1.46);

      // 2. Three staggered Demon Slayer slash whooshes (Water -> Flame -> Finisher)
      playSwordWhoosh(0.06, 0.2, 520, 2300, 0.34);
      playSwordWhoosh(0.42, 0.24, 460, 2750, 0.38);
      playSwordWhoosh(0.84, 0.32, 320, 3200, 0.56);

      // 3. Finisher impact punch at 0.86s + Yo-scale Kagura chord
      const strikeOsc = audioCtx.createOscillator();
      const strikeGain = audioCtx.createGain();
      strikeOsc.type = "sine";
      strikeOsc.frequency.setValueAtTime(175, now + 0.86);
      strikeOsc.frequency.exponentialRampToValueAtTime(42, now + 1.42);
      strikeGain.gain.setValueAtTime(0.001, now + 0.86);
      strikeGain.gain.linearRampToValueAtTime(0.36, now + 0.88);
      strikeGain.gain.exponentialRampToValueAtTime(0.001, now + 1.46);
      strikeOsc.connect(strikeGain);
      strikeGain.connect(masterGain);
      strikeOsc.start(now + 0.86);
      strikeOsc.stop(now + 1.48);

      const kaguraChord = [587.33, 659.25, 880.0, 1174.66]; // D5 E5 A5 D6
      kaguraChord.forEach((f, idx) => {
        playAnimeTone(f, 0.38, 0.085, "sine", 0.86 + idx * 0.035);
      });
    } catch (e) {}
  }

  /* ------------------------------------------------------------------------
     Original Anime City-Pop / Lo-Fi Synth Soundtrack
     4 Layers: Rhodes Maj7 Chords + Bell/Flute Melody + Sub Bass + Soft Groove
     ------------------------------------------------------------------------ */
  const NOTE = {
    E2: 82.41, F2: 87.31, G2: 98.00, A2: 110.00, B2: 123.47,
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
    C6: 1046.50, D6: 1174.66, R: 0
  };

  // Expressive 64-step Anime Opening Melody (Fmaj7 -> G6 -> Em7 -> Am9)
  const LEAD_SEQ = [
    // Bar 1 (Fmaj7): warm uplifting phrase
    NOTE.E5, NOTE.R, NOTE.G5, NOTE.R, NOTE.A5, NOTE.R, NOTE.R, NOTE.G5,
    NOTE.E5, NOTE.R, NOTE.D5, NOTE.R, NOTE.C5, NOTE.R, NOTE.D5, NOTE.R,
    // Bar 2 (G6): soaring rise
    NOTE.D5, NOTE.R, NOTE.E5, NOTE.R, NOTE.G5, NOTE.R, NOTE.A5, NOTE.R,
    NOTE.B5, NOTE.R, NOTE.A5, NOTE.R, NOTE.G5, NOTE.R, NOTE.R, NOTE.R,
    // Bar 3 (Em7): emotional turn
    NOTE.B5, NOTE.R, NOTE.C6, NOTE.R, NOTE.B5, NOTE.R, NOTE.G5, NOTE.R,
    NOTE.E5, NOTE.R, NOTE.G5, NOTE.R, NOTE.A5, NOTE.R, NOTE.R, NOTE.R,
    // Bar 4 (Am9): gentle resolution
    NOTE.G5, NOTE.R, NOTE.E5, NOTE.R, NOTE.D5, NOTE.R, NOTE.C5, NOTE.R,
    NOTE.D5, NOTE.R, NOTE.E5, NOTE.R, NOTE.C5, NOTE.R, NOTE.R, NOTE.R
  ];

  const BASS_SEQ = [
    // Bar 1 (Fmaj7)
    NOTE.F2, NOTE.R, NOTE.R, NOTE.R, NOTE.R, NOTE.R, NOTE.F2, NOTE.R,
    NOTE.C3, NOTE.R, NOTE.R, NOTE.R, NOTE.F2, NOTE.R, NOTE.R, NOTE.R,
    // Bar 2 (G6)
    NOTE.G2, NOTE.R, NOTE.R, NOTE.R, NOTE.R, NOTE.R, NOTE.G2, NOTE.R,
    NOTE.D3, NOTE.R, NOTE.R, NOTE.R, NOTE.G2, NOTE.R, NOTE.R, NOTE.R,
    // Bar 3 (Em7)
    NOTE.E2, NOTE.R, NOTE.R, NOTE.R, NOTE.R, NOTE.R, NOTE.E2, NOTE.R,
    NOTE.B2, NOTE.R, NOTE.R, NOTE.R, NOTE.E2, NOTE.R, NOTE.R, NOTE.R,
    // Bar 4 (Am9)
    NOTE.A2, NOTE.R, NOTE.R, NOTE.R, NOTE.R, NOTE.R, NOTE.A2, NOTE.R,
    NOTE.E3, NOTE.R, NOTE.R, NOTE.R, NOTE.G2, NOTE.R, NOTE.R, NOTE.R
  ];

  // Lush Anime Maj7 / Add9 Electric Piano Chords (triggered on each bar)
  const ANIME_CHORDS = [
    [NOTE.F3, NOTE.A3, NOTE.C4, NOTE.E4], // Fmaj7
    [NOTE.G3, NOTE.B3, NOTE.D4, NOTE.E4], // G6
    [NOTE.E3, NOTE.G3, NOTE.B3, NOTE.D4], // Em7
    [NOTE.A3, NOTE.C4, NOTE.E4, NOTE.B4], // Am9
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

  function playWarmKick(now) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.12);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  function playSoftPerc(now, isShaker) {
    ensureNoiseBuffer();
    if (!noiseBuffer) return;
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = isShaker ? "highpass" : "bandpass";
    filter.frequency.setValueAtTime(isShaker ? 6500 : 1900, now);

    const gain = audioCtx.createGain();
    const dur = isShaker ? 0.032 : 0.095;
    gain.gain.setValueAtTime(isShaker ? 0.025 : 0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    src.start(now);
    src.stop(now + dur);
  }

  function playRhodesChord(chord, now, dur) {
    chord.forEach((freq) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    });
  }

  function startChiptuneBGM() {
    if (bgmPlaying) return;
    initAudioContext();
    bgmPlaying = true;
    updateBGMUI();

    const STEP_LEN = 0.144; // ~104 BPM relaxed anime lo-fi groove

    function step() {
      if (!bgmPlaying || !audioCtx || !masterGain || document.hidden || audioCtx.state !== "running") return;
      const idx = scoreIndex;
      scoreIndex = (scoreIndex + 1) % LEAD_SEQ.length;

      const now = audioCtx.currentTime;
      const leadNote = LEAD_SEQ[idx];
      const bassNote = BASS_SEQ[idx];
      const barIdx = Math.floor(idx / 16);

      try {
        // Layer 1: Warm Rhodes Maj7/Add9 Chord Pad (on beat 1 & gentle re-pluck on beat 3)
        if (idx % 16 === 0) {
          playRhodesChord(ANIME_CHORDS[barIdx], now, STEP_LEN * 14);
        } else if (idx % 16 === 8) {
          playRhodesChord(ANIME_CHORDS[barIdx], now, STEP_LEN * 7);
        }

        // Layer 2: Expressive Anime Flute/Bell Lead
        if (leadNote > 0) {
          const leadOsc = audioCtx.createOscillator();
          const overtone = audioCtx.createOscillator();
          const leadGain = audioCtx.createGain();

          leadOsc.type = "triangle";
          leadOsc.frequency.setValueAtTime(leadNote, now);
          overtone.type = "sine";
          overtone.frequency.setValueAtTime(leadNote * 2, now);

          const overGain = audioCtx.createGain();
          overGain.gain.setValueAtTime(0.22, now);

          leadGain.gain.setValueAtTime(0.0001, now);
          leadGain.gain.linearRampToValueAtTime(0.11, now + 0.018);
          leadGain.gain.exponentialRampToValueAtTime(0.0001, now + STEP_LEN * 3.1);

          leadOsc.connect(leadGain);
          overtone.connect(overGain);
          overGain.connect(leadGain);
          leadGain.connect(masterGain);

          leadOsc.start(now);
          overtone.start(now);
          leadOsc.stop(now + STEP_LEN * 3.2);
          overtone.stop(now + STEP_LEN * 3.2);
        }

        // Layer 3: Warm Round Sub-Bass
        if (bassNote > 0) {
          const bassOsc = audioCtx.createOscillator();
          const bassGain = audioCtx.createGain();
          bassOsc.type = "sine";
          bassOsc.frequency.setValueAtTime(bassNote, now);
          bassGain.gain.setValueAtTime(0.0001, now);
          bassGain.gain.linearRampToValueAtTime(0.22, now + 0.015);
          bassGain.gain.exponentialRampToValueAtTime(0.0001, now + STEP_LEN * 3.5);
          bassOsc.connect(bassGain);
          bassGain.connect(masterGain);
          bassOsc.start(now);
          bassOsc.stop(now + STEP_LEN * 3.6);
        }

        // Layer 4: Smooth Anime Lo-Fi Drums
        const beatPos = idx % 16;
        if (beatPos === 0 || beatPos === 10) {
          playWarmKick(now);
        }
        if (beatPos === 4 || beatPos === 12) {
          playSoftPerc(now, false);
        } else if (beatPos % 2 === 0) {
          playSoftPerc(now, true);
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
     3. Anime Sound Effects & Soundtrack Control
     ------------------------------------------------------------------------ */
  function initAudioControls() {
    const sfxBtn = document.getElementById("sfx-toggle");
    const sfxText = document.getElementById("sfx-toggle-text");
    const bgmBtn = document.getElementById("bgm-play-btn");
    const volSlider = document.getElementById("bgm-volume");

    try {
      bgmUserPaused = localStorage.getItem("rpg-bgm") === "off";
    } catch (e) {}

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
        if (sfxEnabled) playAnimeChime();
        showToast(sfxEnabled ? "Anime SFX: ON" : "Anime SFX: MUTED");
      });
    }

    if (bgmBtn) {
      bgmBtn.addEventListener("click", () => {
        playAnimeClick();
        if (justUnlockedAudio || (bgmPlaying && audioCtx && audioCtx.state === "suspended")) {
          justUnlockedAudio = false;
          bgmUserPaused = false;
          try { localStorage.setItem("rpg-bgm", "on"); } catch (e) {}
          initAudioContext();
          updateBGMUI();
          showToast("Anime Soundtrack Playing");
          return;
        }
        if (bgmPlaying) {
          bgmUserPaused = true;
          try { localStorage.setItem("rpg-bgm", "off"); } catch (e) {}
          stopChiptuneBGM();
          showToast("Soundtrack Paused");
        } else {
          bgmUserPaused = false;
          try { localStorage.setItem("rpg-bgm", "on"); } catch (e) {}
          startChiptuneBGM();
          showToast("Anime Soundtrack Playing");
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

    // Attach crisp anime UI hover & click chimes across all anime interactive elements
    document.querySelectorAll(".anime-btn, .anime-icon-btn, .nav-link, .channel-row").forEach((el) => {
      el.addEventListener("mouseenter", playAnimeHover);
      el.addEventListener("click", playAnimeClick);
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
        themeText.textContent = theme === "light" ? "🌸 DAY" : "🌙 NIGHT";
      }
    }

    updateLabel(current);

    themeBtn.addEventListener("click", () => {
      playAnimeChime();
      const active = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      const next = active === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      localStorage.setItem("rpg-theme", next);
      updateLabel(next);
      showToast(next === "light" ? "Kyoto Sakura Mode" : "Tokyo Midnight Mode");
      window.dispatchEvent(new CustomEvent("rpgthemechange", { detail: { theme: next } }));
    });
  }

  /* ------------------------------------------------------------------------
     6. Dialogue Typewriter Animation
     ------------------------------------------------------------------------ */
  let activeTypingTimer = null;

  function runTypewriter(customText) {
    const el = document.getElementById("typewriter-text");
    if (!el) return;

    if (activeTypingTimer) {
      clearTimeout(activeTypingTimer);
      activeTypingTimer = null;
    }

    const fullText = (customText || el.textContent).trim();
    el.textContent = "";
    let charIdx = 0;

    function typeChar() {
      if (charIdx < fullText.length) {
        el.textContent += fullText[charIdx];
        charIdx += 1;
        if (charIdx % 5 === 0) {
          playAnimeTone(880, 0.03, 0.025, "sine");
        }
        activeTypingTimer = setTimeout(typeChar, 18);
      } else {
        activeTypingTimer = null;
      }
    }

    typeChar();

    const box = el.closest(".dialogue-box");
    if (box && !box.dataset.skipBound) {
      box.dataset.skipBound = "1";
      box.addEventListener("click", () => {
        if (activeTypingTimer) {
          clearTimeout(activeTypingTimer);
          activeTypingTimer = null;
          el.textContent = el.dataset.targetQuote || fullText;
          playAnimeClick();
        }
      });
    }
    el.dataset.targetQuote = fullText;
  }

  function initTypewriter() {
    runTypewriter();
  }

  /* ------------------------------------------------------------------------
     7. Fullscreen Drifting Anime Sakura Petals Canvas
     ------------------------------------------------------------------------ */
  function initPixelCanvas() {
    const canvas = document.getElementById("rpg-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let petals = [];
    let animId = null;

    function createPetal(randomY = false) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -20,
        size: 5 + Math.random() * 6,
        vx: -0.35 - Math.random() * 0.55,
        vy: 0.55 + Math.random() * 0.75,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.025,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.015 + Math.random() * 0.02,
        alpha: 0.25 + Math.random() * 0.35
      };
    }

    function createPetals() {
      const count = Math.min(28, Math.max(12, Math.floor(width / 55)));
      petals = Array.from({ length: count }, () => createPetal(true));
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      createPetals();
    }

    function drawPetal(p, isLight, idx) {
      const charId = document.documentElement.getAttribute("data-character") || "studio";
      let darkRgb = {
        studio: "255, 117, 143",
        naruto: idx % 4 === 0 ? "56, 189, 248" : "255, 128, 36",
        phantom: idx % 4 === 0 ? "239, 68, 68" : "248, 250, 252",
        sage: idx % 3 === 0 ? "45, 212, 191" : idx % 2 === 0 ? "239, 68, 68" : "245, 158, 11"
      }[charId] || "255, 117, 143";
      let lightRgb = {
        studio: "225, 29, 72",
        naruto: idx % 4 === 0 ? "2, 132, 199" : "234, 88, 12",
        phantom: idx % 4 === 0 ? "220, 38, 38" : "147, 51, 234",
        sage: idx % 3 === 0 ? "5, 150, 105" : "220, 38, 38"
      }[charId] || "225, 29, 72";

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = isLight
        ? `rgba(${lightRgb}, ${(p.alpha * 0.55).toFixed(2)})`
        : `rgba(${darkRgb}, ${(p.alpha * 0.8).toFixed(2)})`;

      if (charId === "naruto") {
        // Rising Kurama fire ember / chakra spark
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.48, p.size * 0.9, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (charId === "phantom") {
        // Rising Gear 5 Hagoromo cloud puff & Conqueror spark
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
        ctx.arc(p.size * 0.45, 1, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (charId === "sage") {
        // Hinokami Kagura solar spark / Water Breathing droplet
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.52, 0);
        ctx.lineTo(0, p.size * 0.95);
        ctx.lineTo(-p.size * 0.52, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.5, p.size * 0.75, p.size * 0.65, 0, p.size);
        ctx.bezierCurveTo(-p.size * 0.75, p.size * 0.65, -p.size * 0.85, -p.size * 0.5, 0, -p.size);
        ctx.fill();
      }
      ctx.restore();
    }

    function render() {
      ctx.clearRect(0, 0, width, height);

      if (!document.hidden) {
        const isLight = document.documentElement.getAttribute("data-theme") === "light";
        const charId = document.documentElement.getAttribute("data-character") || "studio";
        const risesUp = charId === "naruto" || charId === "phantom" || charId === "sage";
        petals.forEach((p, idx) => {
          p.swayPhase += p.swaySpeed;
          p.x += (risesUp ? -p.vx * 0.6 : p.vx) + Math.sin(p.swayPhase) * 0.4;
          p.y += risesUp ? -p.vy * 1.15 : p.vy;
          p.rot += p.vRot;

          if (risesUp) {
            if (p.y < -24 || p.x > width + 30) {
              petals[idx] = createPetal(false);
              petals[idx].y = height + 20;
              petals[idx].x = Math.random() * width;
            }
          } else if (p.y > height + 24 || p.x < -30) {
            petals[idx] = createPetal(false);
            petals[idx].x = Math.random() * (width + 120);
          }
          drawPetal(p, isLight, idx);
        });
      }

      animId = requestAnimationFrame(render);
    }

    window.addEventListener("resize", resize);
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
      playAnimeClick();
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
      if (document.querySelector(".anime-modal-backdrop.is-open")) return;

      // Section shortcuts
      if (keyMap[e.key]) {
        e.preventDefault();
        const target = document.querySelector(keyMap[e.key]);
        if (target) {
          playAnimeClick();
          target.scrollIntoView({ behavior: "smooth" });
          showToast(`CHAPTER // ${keyMap[e.key].replace("#", "").toUpperCase()}`);
        }
      }

      // Konami code detection
      if (e.key.toLowerCase() === KONAMI[konamiIndex].toLowerCase()) {
        konamiIndex += 1;
        playAnimeTone(523.25 + konamiIndex * 65, 0.08, 0.09, "triangle");

        if (konamiIndex === KONAMI.length) {
          konamiIndex = 0;
          playAnimeSuccess();
          showToast("★ LIMIT BREAK UNLOCKED // OVERDRIVE MODE ★");

          // Highlight the hero anime showcase card
          const frameCard = document.querySelector(".anime-frame-card");
          const frameStatus = document.querySelector(".frame-status");
          if (frameCard) {
            frameCard.style.boxShadow = "0 0 36px rgba(255, 77, 109, 0.45)";
            frameCard.style.borderColor = "#ff4d6d";
          }
          if (frameStatus) {
            frameStatus.textContent = "★ OVERDRIVE // LIMIT BREAK ★";
          }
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
      playAnimeSuccess();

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
    const colors = ["#ff4d6d", "#fbbf24", "#38bdf8", "#fda4af"];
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
      playAnimeChime();
      document.body.style.overflow = "hidden";
    }

    function closeModal() {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      playAnimeClick();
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
          playAnimeSuccess();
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
     Anime Skill Chips Interactive Pentatonic Feedback
     ------------------------------------------------------------------------ */
  function initSkillChips() {
    const chips = document.querySelectorAll(".skill-chip");
    if (!chips.length) return;

    const pentatonic = [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66, 1318.51, 1567.98];

    chips.forEach((chip, index) => {
      chip.addEventListener("mouseenter", () => {
        playAnimeHover();
      });

      chip.addEventListener("click", (e) => {
        const note = pentatonic[index % pentatonic.length];
        playAnimeTone(note, 0.18, 0.12, "triangle");
        playAnimeTone(note * 1.5, 0.14, 0.05, "sine", 0.04);

        const rect = chip.getBoundingClientRect();
        const x = e.clientX || rect.left + rect.width / 2;
        const y = e.clientY || rect.top + rect.height / 2;
        createClickSparkles(x, y);

        const label = chip.textContent.trim();
        if (label) {
          showToast(`SKILL // ${label.toUpperCase()}`);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Anime Navigation Spring Slider, Scroll-Spy & Progress Motion
     ------------------------------------------------------------------------ */
  function initNavMotion() {
    const header = document.getElementById("hud-header");
    const progressBar = document.getElementById("scroll-progress");
    const navList = document.getElementById("nav-list");
    const slider = document.getElementById("nav-slider");
    const navLinks = Array.from(document.querySelectorAll(".nav-list .nav-link"));

    function moveSliderTo(el) {
      if (!navList || !slider) return;
      if (!el) {
        slider.style.opacity = "0";
        return;
      }
      const listRect = navList.getBoundingClientRect();
      const itemRect = el.getBoundingClientRect();
      const leftOffset = itemRect.left - listRect.left - navList.clientLeft;
      slider.style.width = `${itemRect.width}px`;
      slider.style.transform = `translateX(${leftOffset}px)`;
      slider.style.opacity = "1";
    }

    function setActiveLink(id) {
      let matched = null;
      navLinks.forEach((link) => {
        const isMatch = link.getAttribute("href") === `#${id}`;
        link.classList.toggle("is-active", isMatch);
        if (isMatch) matched = link;
      });
      moveSliderTo(matched);
    }

    if (navList && navLinks.length) {
      navLinks.forEach((link) => {
        link.addEventListener("mouseenter", () => moveSliderTo(link));
        link.addEventListener("focus", () => moveSliderTo(link));
        link.addEventListener("click", () => {
          const targetId = (link.getAttribute("href") || "").replace("#", "");
          if (targetId) setActiveLink(targetId);
        });
      });

      navList.addEventListener("mouseleave", () => {
        const active = navList.querySelector(".nav-link.is-active");
        moveSliderTo(active);
      });

      window.addEventListener("resize", () => {
        const active = navList.querySelector(".nav-link.is-active");
        moveSliderTo(active);
      });

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          const active = navList.querySelector(".nav-link.is-active");
          moveSliderTo(active);
        });
      }
    }

    // Track active section smoothly while scrolling
    const trackedSections = Array.from(
      document.querySelectorAll("#hero, #about, #skills, #projects, #journey, #contact")
    );

    if ("IntersectionObserver" in window && trackedSections.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.id;
            if (id === "hero") {
              navLinks.forEach((l) => l.classList.remove("is-active"));
              moveSliderTo(null);
            } else {
              setActiveLink(id);
            }
          });
        },
        {
          rootMargin: "-35% 0px -50% 0px",
          threshold: 0.05
        }
      );

      trackedSections.forEach((sec) => observer.observe(sec));
    }

    // Scroll progress bar + condensed floating header shadow
    let scrollTicking = false;
    function updateScrollUI() {
      scrollTicking = false;
      const scrollTop = window.scrollY || window.pageYOffset || 0;
      if (header) {
        header.classList.toggle("is-scrolled", scrollTop > 24);
      }
      if (progressBar) {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 0;
        progressBar.style.width = `${pct.toFixed(2)}%`;
      }
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!scrollTicking) {
          scrollTicking = true;
          requestAnimationFrame(updateScrollUI);
        }
      },
      { passive: true }
    );
    updateScrollUI();
  }

  /* ------------------------------------------------------------------------
     Hero 3D Card Pointer Parallax
     ------------------------------------------------------------------------ */
  function initHeroCardTilt() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wrapper = document.querySelector(".hero-visual-card");
    const card = wrapper?.querySelector(".anime-frame-card");
    if (!wrapper || !card) return;

    wrapper.addEventListener("mousemove", (e) => {
      const rect = wrapper.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.animation = "none";
      card.style.transform = `rotateY(${(x * 10).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg) translateY(-4px)`;
    });

    wrapper.addEventListener("mouseleave", () => {
      card.style.transform = "";
      card.style.animation = "";
    });
  }

  /* ------------------------------------------------------------------------
     Staggered Anime Scroll Reveals
     ------------------------------------------------------------------------ */
  function initScrollReveals() {
    const targets = document.querySelectorAll(
      ".section-head, .anime-panel:not(.anime-modal-card), .pillar-card, .work-showcase, .chapter-card"
    );
    if (!targets.length) return;

    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    targets.forEach((el, idx) => {
      el.classList.add("reveal-target");
      el.style.setProperty("--reveal-delay", `${Math.min(idx % 4, 3) * 70}ms`);
    });

    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -60px 0px", threshold: 0.08 }
    );

    targets.forEach((el) => revealObs.observe(el));
  }

  /* ------------------------------------------------------------------------
     Naruto Rasengan Animation Engine (60fps Chakra Canvas + SFX + Shake)
     ------------------------------------------------------------------------ */
  let triggerRasenganFn = null;

  function initRasenganJutsu() {
    const stage = document.getElementById("rasengan-stage");
    const canvas = document.getElementById("rasengan-canvas");
    const heroBtn = document.getElementById("hero-rasengan-btn");
    const hudBtn = document.getElementById("hud-rasengan-btn");
    const mainEl = document.getElementById("main-content");
    if (!stage || !canvas) return;

    const ctx = canvas.getContext("2d");
    let animId = null;
    let timeoutId = null;
    let isRunning = false;

    function launchRasengan() {
      if (isRunning) return;
      isRunning = true;

      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      // Restart CSS keyframe choreography cleanly
      stage.classList.remove("is-active");
      void stage.offsetWidth;
      stage.classList.add("is-active");

      playRasenganSFX();

      // Build swirling spiral chakra streams
      const particles = Array.from({ length: 76 }, (_, i) => ({
        angle: (Math.PI * 2 * i) / 76 + Math.random() * 0.4,
        radius: 170 + Math.random() * 240,
        speed: 0.08 + Math.random() * 0.1,
        size: 1.8 + Math.random() * 2.8,
        burstVx: (Math.random() - 0.5) * 18,
        burstVy: (Math.random() - 0.5) * 18,
        color: i % 5 === 0 ? "#fbbf24" : i % 2 === 0 ? "#e0f2fe" : "#38bdf8"
      }));

      const startTime = performance.now();
      let shook = false;

      function frame(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / 1850);
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Impact trigger around 0.92s
        if (elapsed >= 920 && !shook && mainEl) {
          shook = true;
          mainEl.classList.remove("rasengan-shake");
          void mainEl.offsetWidth;
          mainEl.classList.add("rasengan-shake");
        }

        particles.forEach((p) => {
          ctx.save();
          if (elapsed < 920) {
            // Phase 1: Spiral condensation into Rasengan core
            const t = elapsed / 920;
            p.angle += p.speed * (1 + t * 2.8);
            const r = p.radius * (1 - t * 0.86);
            const px = cx + Math.cos(p.angle) * r;
            const py = cy + Math.sin(p.angle) * r;

            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.size;
            ctx.globalAlpha = Math.min(0.95, 0.25 + t * 0.8);
            ctx.beginPath();
            ctx.moveTo(px, py);
            const tailAngle = p.angle - 0.35;
            ctx.lineTo(cx + Math.cos(tailAngle) * (r + 18), cy + Math.sin(tailAngle) * (r + 18));
            ctx.stroke();
          } else {
            // Phase 2: Radial wind shockwave burst
            const bt = (elapsed - 920) / 930;
            const px = cx + Math.cos(p.angle) * (24 + bt * 560) + p.burstVx * bt * 12;
            const py = cy + Math.sin(p.angle) * (24 + bt * 560) + p.burstVy * bt * 12;

            ctx.fillStyle = p.color;
            ctx.globalAlpha = Math.max(0, 1 - bt * 1.15);
            ctx.beginPath();
            ctx.arc(px, py, p.size * (1.4 - bt * 0.6), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        });

        if (progress < 1) {
          animId = requestAnimationFrame(frame);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }

      if (animId) cancelAnimationFrame(animId);
      animId = requestAnimationFrame(frame);

      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        stage.classList.remove("is-active");
        if (mainEl) mainEl.classList.remove("rasengan-shake");
        isRunning = false;
      }, 1860);
    }

    triggerRasenganFn = launchRasengan;

    [heroBtn, hudBtn].forEach((btn) => {
      if (btn) {
        btn.addEventListener("click", (e) => {
          const rect = btn.getBoundingClientRect();
          createClickSparkles(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2);
          launchRasengan();
        });
      }
    });

    window.addEventListener("keydown", (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector(".anime-modal-backdrop.is-open")) return;
      if ((e.key === "r" || e.key === "R") && document.documentElement.getAttribute("data-character") === "naruto") {
        e.preventDefault();
        launchRasengan();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Luffy Gear 5 Animation Engine (Drums of Liberation + Conqueror's Lightning)
     ------------------------------------------------------------------------ */
  let triggerLuffyFn = null;

  function initLuffyJutsu() {
    const stage = document.getElementById("luffy-stage");
    const canvas = document.getElementById("luffy-canvas");
    const heroBtn = document.getElementById("hero-luffy-btn");
    const hudBtn = document.getElementById("hud-luffy-btn");
    const mainEl = document.getElementById("main-content");
    if (!stage || !canvas) return;

    const ctx = canvas.getContext("2d");
    let animId = null;
    let timeoutId = null;
    let isRunning = false;

    function drawHakiBolt(x1, y1, x2, y2, color, width) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      const segments = 6;
      for (let s = 1; s < segments; s++) {
        const t = s / segments;
        const jx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * 42;
        const jy = y1 + (y2 - y1) * t + (Math.random() - 0.5) * 42;
        ctx.lineTo(jx, jy);
      }
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    }

    function launchGear5() {
      if (isRunning) return;
      isRunning = true;

      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      stage.classList.remove("is-active");
      void stage.offsetWidth;
      stage.classList.add("is-active");

      playLuffyLiberationSFX();

      const sparks = Array.from({ length: 64 }, (_, i) => ({
        angle: (Math.PI * 2 * i) / 64 + Math.random() * 0.35,
        dist: 180 + Math.random() * 240,
        size: 3 + Math.random() * 6,
        color: i % 4 === 0 ? "#fbbf24" : i % 2 === 0 ? "#ef4444" : "#ffffff"
      }));

      const startTime = performance.now();
      let shook = false;

      function frame(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / 1900);
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Crackling Conqueror's Haki lightning bolts converging or radiating
        if (elapsed % 60 < 35) {
          for (let b = 0; b < 5; b++) {
            const ang = Math.random() * Math.PI * 2;
            const rOuter = elapsed < 940 ? 320 : 520;
            const ex = cx + Math.cos(ang) * rOuter;
            const ey = cy + Math.sin(ang) * rOuter;
            drawHakiBolt(cx, cy, ex, ey, b % 2 === 0 ? "#ef4444" : "#090b14", b % 2 === 0 ? 3.5 : 5.5);
            drawHakiBolt(cx, cy, ex, ey, "#ffffff", 1.2);
          }
        }

        if (elapsed >= 940 && !shook && mainEl) {
          shook = true;
          mainEl.classList.remove("rasengan-shake");
          void mainEl.offsetWidth;
          mainEl.classList.add("rasengan-shake");
        }

        sparks.forEach((s) => {
          ctx.save();
          if (elapsed < 940) {
            const t = elapsed / 940;
            const curR = s.dist * (1 - t * 0.8);
            const px = cx + Math.cos(s.angle + t * 2.2) * curR;
            const py = cy + Math.sin(s.angle + t * 2.2) * curR;
            ctx.fillStyle = s.color;
            ctx.globalAlpha = 0.35 + t * 0.65;
            ctx.beginPath();
            ctx.arc(px, py, s.size * 0.65, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const bt = (elapsed - 940) / 960;
            const px = cx + Math.cos(s.angle) * (28 + bt * 620);
            const py = cy + Math.sin(s.angle) * (28 + bt * 620);
            ctx.fillStyle = s.color;
            ctx.globalAlpha = Math.max(0, 1 - bt * 1.15);
            ctx.beginPath();
            ctx.arc(px, py, s.size * (1.2 - bt * 0.5), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        });

        if (progress < 1) {
          animId = requestAnimationFrame(frame);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }

      if (animId) cancelAnimationFrame(animId);
      animId = requestAnimationFrame(frame);

      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        stage.classList.remove("is-active");
        if (mainEl) mainEl.classList.remove("rasengan-shake");
        isRunning = false;
      }, 1910);
    }

    triggerLuffyFn = launchGear5;

    [heroBtn, hudBtn].forEach((btn) => {
      if (btn) {
        btn.addEventListener("click", (e) => {
          const rect = btn.getBoundingClientRect();
          createClickSparkles(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2);
          launchGear5();
        });
      }
    });

    window.addEventListener("keydown", (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector(".anime-modal-backdrop.is-open")) return;
      if ((e.key === "r" || e.key === "R") && document.documentElement.getAttribute("data-character") === "phantom") {
        e.preventDefault();
        launchGear5();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Tanjiro Hinokami Kagura & Water Breathing Slash Animation Engine
     ------------------------------------------------------------------------ */
  let triggerTanjiroFn = null;

  function initTanjiroJutsu() {
    const stage = document.getElementById("tanjiro-stage");
    const canvas = document.getElementById("tanjiro-canvas");
    const heroBtn = document.getElementById("hero-tanjiro-btn");
    const hudBtn = document.getElementById("hud-tanjiro-btn");
    const mainEl = document.getElementById("main-content");
    if (!stage || !canvas) return;

    const ctx = canvas.getContext("2d");
    let animId = null;
    let timeoutId = null;
    let isRunning = false;

    function quadPoint(p0, p1, p2, t) {
      const mt = 1 - t;
      return {
        x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
        y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y
      };
    }

    function quadNormal(p0, p1, p2, t) {
      const dx = 2 * (1 - t) * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
      const dy = 2 * (1 - t) * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
      const len = Math.hypot(dx, dy) || 1;
      return { x: -dy / len, y: dx / len };
    }

    function drawCrescentSlash(p0, p1, p2, localTime, duration, maxWidth, outerColor, midColor, styleType) {
      if (localTime < 0 || localTime > duration) return;
      const p = localTime / duration;
      const headT = Math.min(1, p * 2.35);
      const tailT = Math.max(0, (p - 0.16) * 1.18);
      if (headT <= tailT) return;

      const fade = p < 0.55 ? 1 : Math.max(0, 1 - (p - 0.55) / 0.45);
      const steps = 28;
      const upper = [];
      const lower = [];

      for (let i = 0; i <= steps; i++) {
        const t = tailT + (headT - tailT) * (i / steps);
        const pt = quadPoint(p0, p1, p2, t);
        const n = quadNormal(p0, p1, p2, t);
        const env = Math.sin((i / steps) * Math.PI);
        const waveMod = styleType === "water"
          ? 1 + 0.18 * Math.sin(t * 22 - p * 8)
          : 1 + 0.24 * Math.sin(t * 28 - p * 12);
        const halfW = maxWidth * Math.pow(env, 0.72) * waveMod * (0.4 + 0.6 * fade);
        upper.push({ x: pt.x + n.x * halfW, y: pt.y + n.y * halfW });
        lower.push({ x: pt.x - n.x * halfW * 0.48, y: pt.y - n.y * halfW * 0.48 });
      }

      ctx.save();
      ctx.globalAlpha = fade;

      // Outer ink-ribbon blade arc (Water wave or Hinokami flame)
      ctx.beginPath();
      ctx.moveTo(upper[0].x, upper[0].y);
      for (let i = 1; i < upper.length; i++) ctx.lineTo(upper[i].x, upper[i].y);
      for (let i = lower.length - 1; i >= 0; i--) ctx.lineTo(lower[i].x, lower[i].y);
      ctx.closePath();
      ctx.fillStyle = outerColor;
      ctx.shadowColor = midColor;
      ctx.shadowBlur = 28;
      ctx.fill();

      // Inner razor white-hot blade spine
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = tailT + (headT - tailT) * (i / steps);
        const pt = quadPoint(p0, p1, p2, t);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(2, maxWidth * 0.18 * fade);
      ctx.lineCap = "round";
      ctx.shadowColor = midColor;
      ctx.shadowBlur = 16;
      ctx.stroke();

      // Ukiyo-e water curls or Hinokami flame licks along the slash trail
      for (let k = 1; k <= 5; k++) {
        const ct = tailT + (headT - tailT) * (k / 6);
        const pt = quadPoint(p0, p1, p2, ct);
        const n = quadNormal(p0, p1, p2, ct);
        const curlR = (10 + (k % 3) * 8) * fade;
        ctx.beginPath();
        if (styleType === "water") {
          ctx.arc(pt.x + n.x * maxWidth * 0.55, pt.y + n.y * maxWidth * 0.55, curlR, 0.2, Math.PI * 1.45);
          ctx.strokeStyle = "#99f6e4";
          ctx.lineWidth = 2.4;
          ctx.stroke();
        } else {
          ctx.moveTo(pt.x + n.x * maxWidth * 0.3, pt.y + n.y * maxWidth * 0.3);
          ctx.quadraticCurveTo(
            pt.x + n.x * (maxWidth * 0.95 + curlR),
            pt.y + n.y * (maxWidth * 0.95 + curlR) - curlR,
            pt.x + n.x * (maxWidth * 0.65),
            pt.y + n.y * (maxWidth * 0.65) - curlR * 1.6
          );
          ctx.strokeStyle = midColor;
          ctx.lineWidth = 3 * fade;
          ctx.stroke();
        }
      }

      ctx.restore();
    }

    function launchHinokami() {
      if (animId) cancelAnimationFrame(animId);
      if (timeoutId) clearTimeout(timeoutId);
      isRunning = true;

      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const w = canvas.width;
      const h = canvas.height;

      stage.classList.remove("is-active");
      void stage.offsetWidth;
      stage.classList.add("is-active");

      playTanjiroHinokamiSFX();

      // 3 Demon Slayer katana slash curves across the viewport
      const slashes = [
        {
          startMs: 40,
          durMs: 680,
          width: Math.min(54, w * 0.048),
          outer: "rgba(14, 165, 233, 0.88)",
          mid: "#2dd4bf",
          style: "water",
          p0: { x: -w * 0.08, y: h * 0.16 },
          p1: { x: w * 0.54, y: h * 0.22 },
          p2: { x: w * 1.08, y: h * 0.84 }
        },
        {
          startMs: 400,
          durMs: 720,
          width: Math.min(62, w * 0.055),
          outer: "rgba(220, 38, 38, 0.9)",
          mid: "#f97316",
          style: "fire",
          p0: { x: -w * 0.08, y: h * 0.86 },
          p1: { x: w * 0.46, y: h * 0.24 },
          p2: { x: w * 1.08, y: h * 0.18 }
        },
        {
          startMs: 830,
          durMs: 990,
          width: Math.min(82, w * 0.072),
          outer: "rgba(234, 88, 12, 0.94)",
          mid: "#fef08a",
          style: "fire",
          p0: { x: w * 1.08, y: h * 0.72 },
          p1: { x: w * 0.48, y: h * 0.76 },
          p2: { x: -w * 0.08, y: h * 0.28 }
        }
      ];

      // Embers & water droplets bound directly to each slash curve
      const sparks = Array.from({ length: 110 }, (_, i) => {
        const sIdx = i < 32 ? 0 : i < 66 ? 1 : 2;
        const slash = slashes[sIdx];
        const t = 0.08 + Math.random() * 0.84;
        const origin = quadPoint(slash.p0, slash.p1, slash.p2, t);
        const normal = quadNormal(slash.p0, slash.p1, slash.p2, t);
        const side = i % 2 === 0 ? 1 : -1;
        return {
          origin,
          vx: normal.x * side * (90 + Math.random() * 240) + (Math.random() - 0.5) * 140,
          vy: normal.y * side * (90 + Math.random() * 240) - Math.random() * 90,
          spawnMs: slash.startMs + t * (slash.durMs * 0.45),
          lifeMs: 420 + Math.random() * 480,
          size: 2.2 + Math.random() * 4.4,
          color: sIdx === 0
            ? (i % 2 === 0 ? "#2dd4bf" : "#e0f2fe")
            : (i % 3 === 0 ? "#fef08a" : i % 2 === 0 ? "#f97316" : "#ef4444")
        };
      });

      const startTime = performance.now();
      let shook = false;

      function frame(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / 1850);
        ctx.clearRect(0, 0, w, h);

        slashes.forEach((s) => {
          drawCrescentSlash(s.p0, s.p1, s.p2, elapsed - s.startMs, s.durMs, s.width, s.outer, s.mid, s.style);
        });

        if (elapsed >= 860 && !shook && mainEl) {
          shook = true;
          mainEl.classList.remove("rasengan-shake");
          void mainEl.offsetWidth;
          mainEl.classList.add("rasengan-shake");
        }

        sparks.forEach((sp) => {
          const age = elapsed - sp.spawnMs;
          if (age < 0 || age > sp.lifeMs) return;
          const k = age / sp.lifeMs;
          const px = sp.origin.x + sp.vx * k;
          const py = sp.origin.y + sp.vy * k + 40 * k * k;
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - k);
          ctx.strokeStyle = sp.color;
          ctx.shadowColor = sp.color;
          ctx.shadowBlur = 10;
          ctx.lineWidth = sp.size * (1 - k * 0.45);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - sp.vx * 0.04, py - sp.vy * 0.04);
          ctx.stroke();
          ctx.restore();
        });

        if (progress < 1) {
          animId = requestAnimationFrame(frame);
        } else {
          ctx.clearRect(0, 0, w, h);
        }
      }

      animId = requestAnimationFrame(frame);

      timeoutId = setTimeout(() => {
        stage.classList.remove("is-active");
        if (mainEl) mainEl.classList.remove("rasengan-shake");
        isRunning = false;
      }, 1860);
    }

    triggerTanjiroFn = launchHinokami;

    [heroBtn, hudBtn].forEach((btn) => {
      if (btn) {
        btn.addEventListener("click", (e) => {
          const rect = btn.getBoundingClientRect();
          createClickSparkles(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2);
          launchHinokami();
        });
      }
    });

    window.addEventListener("keydown", (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector(".anime-modal-backdrop.is-open")) return;
      if ((e.key === "r" || e.key === "R") && document.documentElement.getAttribute("data-character") === "sage") {
        e.preventDefault();
        launchHinokami();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Choose Your Character Persona Selector
     ------------------------------------------------------------------------ */
  function initCharacterSelector() {
    const modal = document.getElementById("character-modal");
    const closeBtn = document.getElementById("character-modal-close");
    const resetBtn = document.getElementById("character-reset-btn");
    const hudBtn = document.getElementById("hud-character-btn");
    const heroRasenganBtn = document.getElementById("hero-rasengan-btn");
    const hudRasenganBtn = document.getElementById("hud-rasengan-btn");
    const narutoStage = document.getElementById("naruto-hero-stage");
    const heroLuffyBtn = document.getElementById("hero-luffy-btn");
    const hudLuffyBtn = document.getElementById("hud-luffy-btn");
    const luffyStage = document.getElementById("luffy-hero-stage");
    const heroTanjiroBtn = document.getElementById("hero-tanjiro-btn");
    const hudTanjiroBtn = document.getElementById("hud-tanjiro-btn");
    const tanjiroStage = document.getElementById("tanjiro-hero-stage");
    const triggers = document.querySelectorAll(".character-select-trigger");
    const cards = document.querySelectorAll(".character-card[data-character-choice]");

    const CHARACTERS = {
      studio: {
        name: "Default",
        seal: "印",
        brandSub: "FULL-STACK // 開発者",
        railJp: "アレクサンダー・ジョージ",
        epPill: "EPISODE 01",
        epJp: "オープニング — FULL-STACK ARCHITECT",
        code: "ID // AG-021",
        status: "● OPEN TO COLLAB",
        role: "IMCA & Full-Stack",
        speaker: "ALEXANDER GEORGE",
        quote: '"I\'m an IMCA student building clean full-stack web apps, intelligent bots, and expressive digital interfaces with Python, Flask, and modern JavaScript."',
        ambientImg: "",
        sectionTags: [
          "01 // 人物紹介 — CHARACTER FILE",
          "02 // 技術一覧 — ARSENAL",
          "03 // 作品集 — FEATURED EPISODES",
          "04 // 物語 — STORY ARCS",
          "05 // お問い合わせ — TRANSMISSION"
        ],
        footerJp: "つづく — TO BE CONTINUED"
      },
      naruto: {
        name: "Naruto",
        seal: "火",
        brandSub: "HOKAGE EDITION // 火影",
        railJp: "うずまきナルト // KONOHA",
        epPill: "SEVENTH HOKAGE",
        epJp: "木ノ葉隠れの里 — HIDDEN LEAF CHAKRA MODE",
        code: "KONOHA // 7TH HOKAGE",
        status: "● WILL OF FIRE ACTIVE",
        role: "Kurama Full-Stack",
        speaker: "NARUTO UZUMAKI // 七代目火影",
        quote: '"I never go back on my word—that\'s my nindo! Crafting resilient full-stack web apps, blazing APIs, and Rasengan-powered motion UI with relentless energy."',
        ambientImg: "assets/images/naruto.avif",
        sectionTags: [
          "01 // 忍道 — SHINOBI DEVELOPER FILE",
          "02 // 忍術 — CHAKRA TECH ARSENAL",
          "03 // 任務 — S-RANK MISSIONS",
          "04 // 火影の道 — HOKAGE JOURNEY",
          "05 // 暗号通信 — KONOHA DISPATCH"
        ],
        footerJp: "火の意志 — THE WILL OF FIRE BURNS ON"
      },
      phantom: {
        name: "Luffy",
        seal: "麦",
        brandSub: "SUN GOD NIKA // 太陽の神",
        railJp: "モンキー・D・ルフィ // GEAR 5",
        epPill: "GEAR FIFTH // NIKA",
        epJp: "解放のドラム — DRUMS OF LIBERATION",
        code: "BOUNTY // 3,000,000,000",
        status: "● DRUMS OF LIBERATION",
        role: "Sun God Full-Stack",
        speaker: "MONKEY D. LUFFY // JOY BOY",
        quote: '"Shishishi! As long as I\'m alive, there are infinite possibilities! Crafting liberating web apps, fearless AI bots, and elastic 60fps motion that feels free!"',
        ambientImg: "assets/images/lufy.avif",
        sectionTags: [
          "01 // 麦わらの一味 — CAPTAIN FILE",
          "02 // 悪魔の実 — NIKA TECH POWERS",
          "03 // 新世界 — GRAND LINE VOYAGES",
          "04 // 航海日誌 — CAPTAIN'S LOGBOOK",
          "05 // 電伝虫 — DEN DEN MUSHI CALL"
        ],
        footerJp: "自由の海へ — TOWARD THE SEA OF FREEDOM"
      },
      sage: {
        name: "Tanjiro",
        seal: "滅",
        brandSub: "HINOKAMI KAGURA // 日の呼吸",
        railJp: "竈門炭治郎 // 鬼殺隊",
        epPill: "HINOKAMI KAGURA",
        epJp: "日の呼吸・水の呼吸 — SUN & WATER BREATHING",
        code: "RANK // SUN SLAYER",
        status: "● TOTAL CONCENTRATION",
        role: "Sun & Water Full-Stack",
        speaker: "TANJIRO KAMADO // 竈門炭治郎",
        quote: '"No matter the challenge, focus every breath! Crafting sharp full-stack systems with the fluidity of Water Breathing and the solar intensity of Hinokami Kagura."',
        ambientImg: "assets/images/tanjiro.jpg",
        sectionTags: [
          "01 // 隊士記録 — SLAYER PROFILE",
          "02 // 全集中 — BREATHING ARSENAL",
          "03 // 鬼殺任務 — FORGED BLADES",
          "04 // 修行記録 — FINAL SELECTION ARCS",
          "05 // 鎹鴉 — KASUGAI CROW DISPATCH"
        ],
        footerJp: "心を燃やせ — SET YOUR HEART ABLAZE"
      }
    };

    function applyCharacter(charId, options = {}) {
      const { animate = false, silent = false } = options;
      const key = CHARACTERS[charId] ? charId : "studio";
      const cfg = CHARACTERS[key];
      const isNaruto = key === "naruto";
      const isLuffy = key === "phantom";
      const isTanjiro = key === "sage";

      if (key === "studio") {
        document.documentElement.removeAttribute("data-character");
        try {
          localStorage.removeItem("anime-character");
        } catch (e) {}
      } else {
        document.documentElement.setAttribute("data-character", key);
        try {
          localStorage.setItem("anime-character", key);
        } catch (e) {}
      }

      const sealEl = document.getElementById("brand-seal");
      const brandSubEl = document.getElementById("brand-sub");
      const railJpEl = document.getElementById("side-rail-jp");
      const ambientImgEl = document.getElementById("char-ambient-img");
      const epPillEl = document.getElementById("ep-pill");
      const epJpEl = document.getElementById("ep-jp");
      const codeEl = document.getElementById("hero-frame-code");
      const statusEl = document.getElementById("hero-frame-status");
      const roleEl = document.getElementById("hero-role-spec");
      const speakerEl = document.getElementById("vn-speaker");
      const typeEl = document.getElementById("typewriter-text");
      const hudText = hudBtn?.querySelector(".btn-text");
      const sectionTagEls = document.querySelectorAll(".section-tag");
      const footerJpEl = document.querySelector(".footer-jp");

      if (sealEl) sealEl.textContent = cfg.seal;
      if (brandSubEl) brandSubEl.textContent = cfg.brandSub;
      if (railJpEl) railJpEl.textContent = cfg.railJp;
      if (ambientImgEl) {
        if (cfg.ambientImg) {
          ambientImgEl.src = cfg.ambientImg;
        } else {
          ambientImgEl.removeAttribute("src");
        }
      }
      if (epPillEl) epPillEl.textContent = cfg.epPill;
      if (epJpEl) epJpEl.textContent = cfg.epJp;
      if (codeEl) codeEl.textContent = cfg.code;
      if (statusEl) statusEl.textContent = cfg.status;
      if (roleEl) roleEl.textContent = cfg.role;
      if (speakerEl) speakerEl.textContent = cfg.speaker;
      if (hudText) hudText.textContent = `${cfg.seal} Character`;
      if (footerJpEl) footerJpEl.textContent = cfg.footerJp;

      sectionTagEls.forEach((tagEl, idx) => {
        if (cfg.sectionTags[idx]) {
          tagEl.textContent = cfg.sectionTags[idx];
        }
      });

      // Toggle Naruto-exclusive UI
      if (heroRasenganBtn) heroRasenganBtn.hidden = !isNaruto;
      if (hudRasenganBtn) hudRasenganBtn.hidden = !isNaruto;
      if (narutoStage) narutoStage.hidden = !isNaruto;

      // Toggle Luffy-exclusive UI
      if (heroLuffyBtn) heroLuffyBtn.hidden = !isLuffy;
      if (hudLuffyBtn) hudLuffyBtn.hidden = !isLuffy;
      if (luffyStage) luffyStage.hidden = !isLuffy;

      // Toggle Tanjiro-exclusive UI
      if (heroTanjiroBtn) heroTanjiroBtn.hidden = !isTanjiro;
      if (hudTanjiroBtn) hudTanjiroBtn.hidden = !isTanjiro;
      if (tanjiroStage) tanjiroStage.hidden = !isTanjiro;

      if (typeEl) {
        if (animate) {
          runTypewriter(cfg.quote);
        } else {
          typeEl.textContent = cfg.quote;
        }
      }

      cards.forEach((card) => {
        const isMatch = card.getAttribute("data-character-choice") === key;
        card.classList.toggle("is-selected", isMatch);
        const pill = card.querySelector(".character-state-pill");
        if (pill) pill.textContent = isMatch ? "ACTIVE FORM" : "SELECT";
      });

      if (!silent) {
        if (isNaruto && triggerRasenganFn) {
          triggerRasenganFn();
          showToast("NARUTO THEME ACTIVATED // PRESS [R] OR RASENGAN!");
        } else if (isLuffy && triggerLuffyFn) {
          triggerLuffyFn();
          showToast("GEAR 5 NIKA ACTIVATED // PRESS [R] OR GEAR 5!");
        } else if (isTanjiro && triggerTanjiroFn) {
          triggerTanjiroFn();
          showToast("HINOKAMI KAGURA ACTIVATED // PRESS [R] OR HINOKAMI!");
        } else {
          playAnimeSuccess();
          showToast(key === "studio" ? "THEME // DEFAULT ANIME STUDIO" : `CHARACTER // ${cfg.name.toUpperCase()}`);
        }
      }
    }

    function openCharacterModal() {
      if (!modal) return;
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      playAnimeChime();
      document.body.style.overflow = "hidden";
    }

    function closeCharacterModal() {
      if (!modal) return;
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      playAnimeClick();
      document.body.style.overflow = "";
    }

    triggers.forEach((btn) => {
      btn.addEventListener("click", openCharacterModal);
    });

    if (closeBtn) closeBtn.addEventListener("click", closeCharacterModal);

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        applyCharacter("studio", { animate: true, silent: false });
        setTimeout(closeCharacterModal, 220);
      });
    }

    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeCharacterModal();
      });

      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("is-open")) {
          closeCharacterModal();
        }
      });
    }

    cards.forEach((card) => {
      card.addEventListener("mouseenter", playAnimeHover);
      card.addEventListener("click", (e) => {
        const choice = card.getAttribute("data-character-choice");
        if (!choice) return;
        const rect = card.getBoundingClientRect();
        createClickSparkles(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2);
        applyCharacter(choice, { animate: true, silent: false });
        setTimeout(closeCharacterModal, 220);
      });
    });

    // Apply persisted persona quietly before initTypewriter runs
    let savedChar = "studio";
    try {
      const stored = localStorage.getItem("anime-character");
      if (stored && CHARACTERS[stored]) savedChar = stored;
    } catch (e) {}
    applyCharacter(savedChar, { animate: false, silent: true });
  }

  /* ------------------------------------------------------------------------
     Initialization
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initRasenganJutsu();
    initLuffyJutsu();
    initTanjiroJutsu();
    initCharacterSelector();
    initNavMotion();
    initHeroCardTilt();
    initScrollReveals();
    initClickSparkles();
    initSkillChips();
    initResumeModal();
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
