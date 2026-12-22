(() => {
  "use strict";

  const STORAGE_KEY = "petpigfarm_pet_state_v1";
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  /* -------------------------------------------
     Inject Persistent Bottom PetPig Dock
  ------------------------------------------- */
  function mountDock() {
    if (document.getElementById("petpigDock")) return document.getElementById("petpigDock");

    const dock = document.createElement("aside");
    dock.id = "petpigDock";
    dock.className = "pig-dock";
    dock.setAttribute("aria-label", "Interactive PetPig companion footer");

    dock.innerHTML = `
      <div class="pig-dock-bar">
        <div class="pig-dock-brand">
          <span class="pig-dock-dot" aria-hidden="true"></span>
          <strong>PetPig</strong>
          <span class="footprint-pill" id="pigMoodChip">Vibing</span>
          <span class="footprint-pill" id="pigPetsChip">0 pets</span>
          <span class="footprint-pill" id="pigTreatsChip">0 treats</span>
        </div>

        <div class="pig-dock-controls">
          <button type="button" class="dock-btn dock-btn-primary" id="pigBtnPet" title="Pet PetPig">
            <i data-lucide="heart" class="icon-xs" aria-hidden="true"></i><span>Pet</span>
          </button>
          <button type="button" class="dock-btn" id="pigBtnTreat" title="Toss a cloud berry">
            <i data-lucide="sparkles" class="icon-xs" aria-hidden="true"></i><span>Treat</span>
          </button>
          <button type="button" class="dock-btn" id="pigBtnHop" title="Wobble hop">
            <i data-lucide="arrow-up" class="icon-xs" aria-hidden="true"></i><span>Hop</span>
          </button>
          <button type="button" class="dock-btn" id="pigBtnZoomies" title="All-fours zoomies">
            <i data-lucide="zap" class="icon-xs" aria-hidden="true"></i><span>Zoomies</span>
          </button>
          <button type="button" class="dock-btn" id="pigBtnNap" title="Nap or wake up">
            <i data-lucide="moon" class="icon-xs" aria-hidden="true"></i><span>Nap</span>
          </button>
          <button type="button" class="dock-btn dock-tuck-btn" id="pigBtnTuck" aria-expanded="true" title="Tuck or expand PetPig dock">
            <svg class="dock-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
            <span id="pigTuckLabel">Tuck</span>
          </button>
        </div>
      </div>

      <div class="pig-dock-stage" id="petPigPasture" role="region" aria-label="Click anywhere to walk PetPig across the footer">
        <div class="pasture-sky-decor" aria-hidden="true">
          <svg class="pasture-mini-cloud pmc-1" viewBox="0 0 110 46" fill="none">
            <path d="M22 42h66c10 0 18-7.4 18-16.5S98 9 88 9c-1.5 0-3 .2-4.4.5C79.4 3.8 72.5 0 64.5 0 53.5 0 44.3 7.2 41.8 16.9 39.8 16 37.5 15.5 35 15.5c-8.2 0-15 6-16 13.7C11.4 30.2 6 35.4 6 41.5 6 41.8 13.2 42 22 42z" fill="currentColor"/>
          </svg>
          <svg class="pasture-mini-cloud pmc-2" viewBox="0 0 110 46" fill="none">
            <path d="M22 42h66c10 0 18-7.4 18-16.5S98 9 88 9c-1.5 0-3 .2-4.4.5C79.4 3.8 72.5 0 64.5 0 53.5 0 44.3 7.2 41.8 16.9 39.8 16 37.5 15.5 35 15.5c-8.2 0-15 6-16 13.7C11.4 30.2 6 35.4 6 41.5 6 41.8 13.2 42 22 42z" fill="currentColor"/>
          </svg>
          <svg class="pasture-mini-cloud pmc-3" viewBox="0 0 110 46" fill="none">
            <path d="M22 42h66c10 0 18-7.4 18-16.5S98 9 88 9c-1.5 0-3 .2-4.4.5C79.4 3.8 72.5 0 64.5 0 53.5 0 44.3 7.2 41.8 16.9 39.8 16 37.5 15.5 35 15.5c-8.2 0-15 6-16 13.7C11.4 30.2 6 35.4 6 41.5 6 41.8 13.2 42 22 42z" fill="currentColor"/>
          </svg>
        </div>

        <div class="pig-fx-layer" id="pigFxLayer" aria-hidden="true"></div>
        <div class="pasture-ground" aria-hidden="true"></div>
        <div class="pig-shadow" id="petPigShadow" aria-hidden="true"></div>

        <div class="pig-actor" id="petPigActor" role="button" tabindex="0" aria-label="Pet or boop PetPig">
          <div class="pig-speech" id="pigSpeech" aria-live="polite"></div>
          <svg id="petPigSvg" viewBox="0 0 240 190" width="144" height="114" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <radialGradient id="pigBodyGrad" cx="56%" cy="28%" r="72%" fx="54%" fy="24%">
                <stop offset="0%" stop-color="#FFF2F8"/>
                <stop offset="46%" stop-color="#FFD0E6"/>
                <stop offset="82%" stop-color="#FBA6D0"/>
                <stop offset="100%" stop-color="#F188BE"/>
              </radialGradient>
              <linearGradient id="pigBellyShade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
                <stop offset="68%" stop-color="#E76CAA" stop-opacity="0"/>
                <stop offset="100%" stop-color="#D45799" stop-opacity="0.22"/>
              </linearGradient>
              <linearGradient id="pigLegFrontGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#FBB4D7"/>
                <stop offset="100%" stop-color="#F18EBF"/>
              </linearGradient>
              <linearGradient id="pigLegBackGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#EE97C4"/>
                <stop offset="100%" stop-color="#DF77AE"/>
              </linearGradient>
              <linearGradient id="pigHoofGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#DF70AA"/>
                <stop offset="100%" stop-color="#BF4E8C"/>
              </linearGradient>
              <radialGradient id="pigSnoutGrad" cx="44%" cy="30%" r="68%">
                <stop offset="0%" stop-color="#FFD4E9"/>
                <stop offset="60%" stop-color="#FA9ACA"/>
                <stop offset="100%" stop-color="#EA77B3"/>
              </radialGradient>
              <linearGradient id="pigEarGrad" x1="0" y1="0" x2="0.4" y2="1">
                <stop offset="0%" stop-color="#FFDAEC"/>
                <stop offset="100%" stop-color="#F596C7"/>
              </linearGradient>
              <radialGradient id="pigBlushGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#FF5F9E" stop-opacity="0.72"/>
                <stop offset="65%" stop-color="#FF78B0" stop-opacity="0.26"/>
                <stop offset="100%" stop-color="#FF78B0" stop-opacity="0"/>
              </radialGradient>
              <filter id="pigSoftShadow" x="-14%" y="-14%" width="128%" height="132%">
                <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#5865F2" flood-opacity="0.18"/>
              </filter>
            </defs>

            <!-- Far-side stubby legs -->
            <g id="pigLegBR">
              <path d="M90 138h17l-1.5 23c-.4 5-4 8-7.5 8s-7-3-7.4-8L90 138z" fill="url(#pigLegBackGrad)"/>
              <path d="M90.8 159c0-2.2 3.2-3.5 7.2-3.5s7.2 1.3 7.2 3.5v3.2c0 3.2-3.2 5.3-7.2 5.3s-7.2-2.1-7.2-5.3V159z" fill="url(#pigHoofGrad)"/>
            </g>
            <g id="pigLegFR">
              <path d="M150 138h17l-1.5 23c-.4 5-4 8-7.5 8s-7-3-7.4-8L150 138z" fill="url(#pigLegBackGrad)"/>
              <path d="M150.8 159c0-2.2 3.2-3.5 7.2-3.5s7.2 1.3 7.2 3.5v3.2c0 3.2-3.2 5.3-7.2 5.3s-7.2-2.1-7.2-5.3V159z" fill="url(#pigHoofGrad)"/>
            </g>

            <!-- Curly piglet tail -->
            <g id="pigTail">
              <path d="M56 106c-11 2-18-4-17-11 1-6 9-6 10-1 1 5-6 8-11 4" stroke="#F48EC3" stroke-width="5" stroke-linecap="round" fill="none"/>
              <path d="M56 105c-9 1.5-15-3-14.5-8.5" stroke="#FFD6EB" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.65"/>
            </g>

            <!-- Far floppy ear -->
            <g id="pigEarR">
              <path d="M180 65c11-11 26-7 28 7 1.2 8.5-4.5 14-12 12-5-1.3-11-5-16-8z" fill="#F296C6"/>
              <path d="M185 69c7-5 15-3 16 4.5.5 3.6-2.2 6.5-6 5.8" fill="#E36FA9" opacity="0.45"/>
            </g>

            <!-- Unified seamless cloud-pig body -->
            <g id="pigBodyGroup" filter="url(#pigSoftShadow)">
              <path d="M66 139 C51 135 45 121 49 107 C53 94 64 87 76 87 C82 74 96 67 111 69 C121 70 128 73 134 75 C144 63 161 57 177 62 C195 67 207 84 205 104 C204 119 195 133 181 139 C174 146 161 149 148 146 C138 151 122 152 110 147 C96 151 77 148 66 139 Z" fill="url(#pigBodyGrad)"/>
              <path d="M66 139 C51 135 45 121 49 107 C53 94 64 87 76 87 C82 74 96 67 111 69 C121 70 128 73 134 75 C144 63 161 57 177 62 C195 67 207 84 205 104 C204 119 195 133 181 139 C174 146 161 149 148 146 C138 151 122 152 110 147 C96 151 77 148 66 139 Z" fill="url(#pigBellyShade)"/>
              <ellipse cx="164" cy="72" rx="18" ry="6.5" fill="#FFFFFF" opacity="0.46" transform="rotate(-10 164 72)"/>
              <ellipse cx="105" cy="79" rx="17" ry="6" fill="#FFFFFF" opacity="0.34" transform="rotate(-4 105 79)"/>
            </g>

            <!-- Near-side stubby legs -->
            <g id="pigLegBL">
              <path d="M68 139h19l-1.8 25c-.5 5.2-4.2 8.5-8 8.5s-7.5-3.3-7.8-8.5L68 139z" fill="url(#pigLegFrontGrad)"/>
              <path d="M69 162c0-2.4 3.5-3.8 8.2-3.8s8.2 1.4 8.2 3.8v3.6c0 3.4-3.6 5.6-8.2 5.6s-8.2-2.2-8.2-5.6V162z" fill="url(#pigHoofGrad)"/>
              <path d="M77.2 171v-5.2" stroke="#FFE3F1" stroke-width="1.5" stroke-linecap="round" opacity="0.55"/>
            </g>
            <g id="pigLegFL">
              <path d="M134 140h19l-1.8 25c-.5 5.2-4.2 8.5-8 8.5s-7.5-3.3-7.8-8.5L134 140z" fill="url(#pigLegFrontGrad)"/>
              <path d="M135 163c0-2.4 3.5-3.8 8.2-3.8s8.2 1.4 8.2 3.8v3.6c0 3.4-3.6 5.6-8.2 5.6s-8.2-2.2-8.2-5.6V163z" fill="url(#pigHoofGrad)"/>
              <path d="M143.2 172v-5.2" stroke="#FFE3F1" stroke-width="1.5" stroke-linecap="round" opacity="0.55"/>
            </g>

            <!-- Integrated face & near floppy ear -->
            <g id="pigHeadGroup">
              <g id="pigEarL">
                <path d="M145 73c-8-14-24-13-29-1-4 10 3 21 15 19 8-1.4 13-8 14-18z" fill="url(#pigEarGrad)"/>
                <path d="M139 76c-6-8-15-7-18 1-2 6 2 11 9 10" fill="#EC7CB6" opacity="0.4"/>
                <ellipse cx="131" cy="71" rx="7" ry="3" fill="#FFFFFF" opacity="0.34" transform="rotate(-18 131 71)"/>
              </g>
              <g id="pigCheeks" opacity="0.72">
                <ellipse cx="149" cy="112" rx="13" ry="8.5" fill="url(#pigBlushGrad)"/>
                <ellipse cx="198" cy="110" rx="11" ry="8" fill="url(#pigBlushGrad)"/>
              </g>
              <g id="pigEyesOpen">
                <g id="pigEyeL">
                  <circle cx="157" cy="96" r="5.6" fill="#2E194D"/>
                  <circle cx="155" cy="93.8" r="2.2" fill="#FFFFFF"/>
                  <circle cx="159.2" cy="98" r="1" fill="#FFFFFF" opacity="0.85"/>
                </g>
                <g id="pigEyeR">
                  <circle cx="190" cy="95" r="5.4" fill="#2E194D"/>
                  <circle cx="188.2" cy="92.9" r="2.1" fill="#FFFFFF"/>
                  <circle cx="192" cy="97" r="0.95" fill="#FFFFFF" opacity="0.85"/>
                </g>
              </g>
              <g id="pigEyesHappy" style="display:none;">
                <path d="M150 98.5c2.6-6.2 11.4-6.2 14 0" stroke="#2E194D" stroke-width="3.6" stroke-linecap="round" fill="none"/>
                <path d="M183.5 97.5c2.5-6 11-6 13.5 0" stroke="#2E194D" stroke-width="3.6" stroke-linecap="round" fill="none"/>
              </g>
              <g id="pigEyesSleep" style="display:none;">
                <path d="M151 97.5c2.5 4.4 10 4.4 12.5 0" stroke="#2E194D" stroke-width="3.2" stroke-linecap="round" fill="none"/>
                <path d="M184 96.5c2.5 4.4 10 4.4 12.5 0" stroke="#2E194D" stroke-width="3.2" stroke-linecap="round" fill="none"/>
              </g>
              <path d="M169 119.5c3.2 3.2 9.2 3.2 12.4 0" stroke="#B24883" stroke-width="2.4" stroke-linecap="round" fill="none"/>
              <g id="pigSnout">
                <ellipse cx="177" cy="107" rx="14.5" ry="10.5" fill="url(#pigSnoutGrad)"/>
                <ellipse cx="174.5" cy="102" rx="6" ry="2.4" fill="#FFFFFF" opacity="0.48"/>
                <ellipse cx="172" cy="107.5" rx="2.2" ry="3.1" fill="#8A3466"/>
                <ellipse cx="182" cy="107.5" rx="2.2" ry="3.1" fill="#8A3466"/>
              </g>
            </g>
          </svg>
        </div>
      </div>
    `;

    document.body.appendChild(dock);
    document.body.classList.add("has-pig-dock");
    if (window.lucide?.createIcons) {
      window.lucide.createIcons({ root: dock });
    }
    return dock;
  }

  const dock = mountDock();
  const stage = document.getElementById("petPigPasture");
  const pigWrap = document.getElementById("petPigActor");
  const pigShadow = document.getElementById("petPigShadow");
  const pigHeadGroup = document.getElementById("pigHeadGroup");
  const pigEarL = document.getElementById("pigEarL");
  const pigEarR = document.getElementById("pigEarR");
  const pigTail = document.getElementById("pigTail");
  const pigSnout = document.getElementById("pigSnout");
  const pigEyeL = document.getElementById("pigEyeL");
  const pigEyeR = document.getElementById("pigEyeR");
  const pigEyesOpen = document.getElementById("pigEyesOpen");
  const pigEyesHappy = document.getElementById("pigEyesHappy");
  const pigEyesSleep = document.getElementById("pigEyesSleep");
  const pigCheeks = document.getElementById("pigCheeks");
  const pigSpeech = document.getElementById("pigSpeech");
  const fxLayer = document.getElementById("pigFxLayer");

  const legFL = document.getElementById("pigLegFL");
  const legFR = document.getElementById("pigLegFR");
  const legBL = document.getElementById("pigLegBL");
  const legBR = document.getElementById("pigLegBR");

  const moodChip = document.getElementById("pigMoodChip");
  const petsChip = document.getElementById("pigPetsChip");
  const treatsChip = document.getElementById("pigTreatsChip");
  const tuckBtn = document.getElementById("pigBtnTuck");
  const tuckLabel = document.getElementById("pigTuckLabel");

  /* -------------------------------------------
     Web Audio Cute Synthesized Oink / Boing / Nom
  ------------------------------------------- */
  let audioCtx = null;
  function getAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playOink(pitch = 1) {
    try {
      const ctx = getAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(210 * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(340 * pitch, now + 0.06);
      osc.frequency.exponentialRampToValueAtTime(250 * pitch, now + 0.14);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } catch (_) {}
  }

  function playBoing() {
    try {
      const ctx = getAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.24);
      gain.gain.setValueAtTime(0.075, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.27);
    } catch (_) {}
  }

  function playNom() {
    try {
      const ctx = getAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      [0, 0.09].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(320 + i * 90, now + offset);
        osc.frequency.exponentialRampToValueAtTime(520 + i * 110, now + offset + 0.06);
        gain.gain.setValueAtTime(0.07, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.09);
      });
    } catch (_) {}
  }

  /* -------------------------------------------
     Persistent State Across Page Switches
  ------------------------------------------- */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  const saved = loadState();
  const pig = {
    x: typeof saved.x === "number" ? Math.max(0.08, Math.min(0.92, saved.x)) : 0.28,
    targetX: typeof saved.targetX === "number" ? Math.max(0.08, Math.min(0.92, saved.targetX)) : (typeof saved.x === "number" ? saved.x : 0.28),
    vx: 0,
    facing: saved.facing === -1 ? -1 : 1,
    y: 0,
    vy: 0,

    squash: 0,
    vSquash: 0,
    tilt: 0,
    vTilt: 0,
    headBob: 0,
    vHeadBob: 0,

    walkPhase: 0,
    idleTime: 0,
    blinkTimer: 2.6,
    isBlinking: false,
    happyTimer: 0,
    zoomiesTimer: 0,
    sleeping: Boolean(saved.sleeping),
    tucked: Boolean(saved.tucked),
    sleepZTimer: 0,
    wanderingTimer: 4.5,

    pointerX: 0.5,
    pointerY: 0.5,
    petStrokeAccum: 0,
    lastPetX: null,

    treat: null,
    pets: Number.isFinite(saved.pets) ? saved.pets : 0,
    treats: Number.isFinite(saved.treats) ? saved.treats : 0,
    mood: typeof saved.mood === "string" && saved.mood ? saved.mood : (saved.sleeping ? "Napping" : "Vibing")
  };

  let lastSavedAt = 0;
  function saveState(force = false) {
    const now = performance.now();
    if (!force && now - lastSavedAt < 450) return;
    lastSavedAt = now;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        x: Number(pig.x.toFixed(4)),
        targetX: Number(pig.targetX.toFixed(4)),
        facing: pig.facing,
        sleeping: pig.sleeping,
        tucked: pig.tucked,
        pets: pig.pets,
        treats: pig.treats,
        mood: pig.sleeping ? "Napping" : pig.mood
      }));
    } catch (_) {}
  }

  window.addEventListener("pagehide", () => saveState(true));
  window.addEventListener("beforeunload", () => saveState(true));

  function applyTucked(tucked) {
    pig.tucked = Boolean(tucked);
    dock.classList.toggle("is-tucked", pig.tucked);
    document.body.classList.toggle("pig-dock-tucked", pig.tucked);
    if (tuckBtn) tuckBtn.setAttribute("aria-expanded", String(!pig.tucked));
    if (tuckLabel) tuckLabel.textContent = pig.tucked ? "Show" : "Tuck";
    window.setTimeout(() => {
      if (typeof syncDockMetrics === "function") syncDockMetrics();
    }, 40);
    window.setTimeout(() => {
      if (typeof syncDockMetrics === "function") syncDockMetrics();
    }, 320);
    saveState(true);
  }

  let speechTimeout = null;
  function say(text, duration = 2300) {
    if (!pigSpeech) return;
    pigSpeech.textContent = text;
    pigSpeech.classList.add("visible");
    window.clearTimeout(speechTimeout);
    speechTimeout = window.setTimeout(() => {
      pigSpeech.classList.remove("visible");
    }, duration);
  }

  function updateChips() {
    if (moodChip) moodChip.textContent = pig.mood;
    if (petsChip) petsChip.textContent = `${pig.pets} pets`;
    if (treatsChip) treatsChip.textContent = `${pig.treats} treats`;
  }

  function addWobble(squashImpulse, tiltImpulse = 0, headImpulse = 0) {
    pig.vSquash += squashImpulse;
    pig.vTilt += tiltImpulse;
    pig.vHeadBob += headImpulse;
  }

  function setMood(label, happySecs = 2.2) {
    pig.mood = label;
    if (happySecs > 0) pig.happyTimer = Math.max(pig.happyTimer, happySecs);
    updateChips();
    saveState(true);
  }

  function wakeUp() {
    if (!pig.sleeping) return;
    pig.sleeping = false;
    pig.mood = "Awake!";
    addWobble(-3.4, 16, -10);
    updateChips();
    saveState(true);
  }

  function ensureExpanded() {
    if (pig.tucked) applyTucked(false);
  }

  /* -------------------------------------------
     Floating FX Helpers
  ------------------------------------------- */
  function spawnFx(type, clientNormX, bottomPx, count = 1) {
    if (!fxLayer) return;
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = `pig-fx pig-fx-${type}`;
      const spreadX = (Math.random() - 0.5) * 38;
      const spreadY = (Math.random() - 0.5) * 14;
      el.style.left = `calc(${(clientNormX * 100).toFixed(2)}% + ${spreadX.toFixed(0)}px)`;
      el.style.bottom = `${(bottomPx + spreadY).toFixed(0)}px`;
      if (type === "heart") {
        el.innerHTML = `<i data-lucide="heart"></i>`;
      } else if (type === "sparkle") {
        el.innerHTML = `<i data-lucide="sparkles"></i>`;
      } else if (type === "zzz") {
        el.textContent = "z";
      }
      fxLayer.appendChild(el);
      if (window.lucide?.createIcons && (type === "heart" || type === "sparkle")) {
        window.lucide.createIcons({ root: el });
      }
      window.setTimeout(() => el.remove(), type === "zzz" ? 1200 : 820);
    }
  }

  function tossTreat(targetNormX) {
    ensureExpanded();
    wakeUp();
    if (pig.treat?.el) pig.treat.el.remove();

    const nx = typeof targetNormX === "number"
      ? Math.max(0.08, Math.min(0.92, targetNormX))
      : Math.max(0.1, Math.min(0.9, pig.x > 0.5 ? 0.14 + Math.random() * 0.28 : 0.58 + Math.random() * 0.28));

    const berry = document.createElement("div");
    berry.className = "pig-treat-berry";
    berry.style.left = `${(nx * 100).toFixed(2)}%`;
    berry.innerHTML = `<span class="berry-shine"></span>`;
    fxLayer.appendChild(berry);

    pig.treat = { x: nx, el: berry };
    pig.targetX = nx;
    pig.zoomiesTimer = 0;
    setMood("Snack radar!", 2.5);
    say("Ooh, a cloud berry!");
    playOink(1.18);
  }

  function doHop(big = true) {
    ensureExpanded();
    wakeUp();
    if (pig.y < -4) return;
    pig.vy = big ? -320 : -220;
    addWobble(-5.0, (Math.random() - 0.5) * 40, -14);
    spawnFx("puff", pig.x, 12, 3);
    playBoing();
    if (big) {
      setMood("Boingy!", 2.0);
      say("Boing! Wobbly cloud hop!");
    }
  }

  function doPet(playSound = true) {
    ensureExpanded();
    wakeUp();
    pig.pets += 1;
    addWobble(4.0, (Math.random() - 0.5) * 34, 14);
    spawnFx("heart", pig.x, 78, 2);
    setMood("Spoiled", 2.8);
    if (playSound) playOink(0.95 + Math.random() * 0.22);
    const lines = [
      "Oink! That's the spot!",
      "Wobbly happy cloud noises~",
      "Soft satin belly rubs!",
      "Coming with you to every page!"
    ];
    say(lines[pig.pets % lines.length]);
    updateChips();
    saveState(true);
  }

  function doZoomies() {
    ensureExpanded();
    wakeUp();
    pig.zoomiesTimer = 4.2;
    pig.targetX = pig.x > 0.5 ? 0.1 : 0.9;
    addWobble(-4.2, 28, -12);
    setMood("Zoomies!", 4.2);
    say("Wobbly zoomies engaged!");
    playOink(1.28);
  }

  function toggleNap() {
    ensureExpanded();
    if (pig.sleeping) {
      wakeUp();
      say("Good morning, cloud farm!");
      playOink(1.05);
      return;
    }
    pig.sleeping = true;
    pig.zoomiesTimer = 0;
    pig.targetX = pig.x;
    pig.mood = "Napping";
    addWobble(2.8, 0, 8);
    say("Cozy cloud nap... zzz", 2000);
    updateChips();
    saveState(true);
  }

  /* -------------------------------------------
     Dynamic Dock Height Sync & Mobile Keyboard Hide
  ------------------------------------------- */
  let stageWidth = stage.clientWidth || window.innerWidth || 390;
  let actorWidth = pigWrap.offsetWidth || 106;
  let shadowWidth = pigShadow ? (pigShadow.offsetWidth || 68) : 68;

  function syncDockMetrics() {
    const h = Math.round(dock.getBoundingClientRect().height);
    if (h > 0) {
      document.documentElement.style.setProperty("--pig-dock-h", `${h}px`);
    }
    stageWidth = stage.clientWidth || window.innerWidth || 390;
    actorWidth = pigWrap.offsetWidth || 106;
    shadowWidth = pigShadow ? (pigShadow.offsetWidth || 68) : 68;
  }

  if (window.ResizeObserver) {
    const ro = new ResizeObserver(() => syncDockMetrics());
    ro.observe(dock);
    ro.observe(stage);
  }
  window.addEventListener("resize", syncDockMetrics, { passive: true });
  syncDockMetrics();

  // Temporarily slide dock out of the way when typing on phones so keyboard never covers inputs!
  const FIELD_SEL = "input, textarea, select";
  const TYPING_TYPES = new Set(["", "text", "email", "number", "search", "tel", "url", "password", "date", "datetime-local", "month", "time", "week"]);
  function isTypingField(el) {
    if (!el?.matches?.(FIELD_SEL)) return false;
    if (el.tagName !== "INPUT") return true;
    return TYPING_TYPES.has((el.getAttribute("type") || "").toLowerCase());
  }
  document.addEventListener("focusin", (e) => {
    if (window.innerWidth <= 820 && isTypingField(e.target) && !dock.contains(e.target)) {
      dock.classList.add("is-keyboard-hidden");
    }
  });
  document.addEventListener("focusout", () => {
    window.setTimeout(() => {
      if (!isTypingField(document.activeElement)) {
        dock.classList.remove("is-keyboard-hidden");
        syncDockMetrics();
      }
    }, 120);
  });

  /* -------------------------------------------
     Pointer & Button Events
  ------------------------------------------- */
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    pig.pointerX = Math.max(0, Math.min(1, e.clientX / w));
    pig.pointerY = Math.max(0, Math.min(1, e.clientY / h));
  }, { passive: true });

  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("#petPigActor") || e.target.closest("button")) return;
    const rect = stage.getBoundingClientRect();
    const nx = Math.max(0.08, Math.min(0.92, (e.clientX - rect.left) / rect.width));
    wakeUp();
    pig.zoomiesTimer = 0;
    pig.targetX = nx;
    pig.wanderingTimer = 6.5;
    addWobble(2.2, (nx > pig.x ? 14 : -14), 6);

    const tap = document.createElement("span");
    tap.className = "pasture-tap-ring";
    tap.style.left = `${(nx * 100).toFixed(2)}%`;
    fxLayer.appendChild(tap);
    window.setTimeout(() => tap.remove(), 520);

    setMood("Trotting", 1.2);
  });

  pigWrap.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    doHop(false);
    doPet(true);
    spawnFx("sparkle", pig.x, 76, 2);
  });

  pigWrap.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    e.stopPropagation();
    doHop(false);
    doPet(true);
    spawnFx("sparkle", pig.x, 76, 2);
  });

  pigWrap.addEventListener("pointermove", (e) => {
    if (pig.lastPetX !== null) {
      pig.petStrokeAccum += Math.abs(e.clientX - pig.lastPetX);
      if (pig.petStrokeAccum > 70) {
        pig.petStrokeAccum = 0;
        wakeUp();
        pig.pets += 1;
        addWobble(2.6, (e.clientX > pig.lastPetX ? 12 : -12), 8);
        spawnFx("heart", pig.x, 76, 1);
        setMood("Purring", 2.0);
        updateChips();
        saveState(true);
      }
    }
    pig.lastPetX = e.clientX;
  });

  pigWrap.addEventListener("pointerleave", () => {
    pig.lastPetX = null;
    pig.petStrokeAccum = 0;
  });

  document.getElementById("pigBtnPet")?.addEventListener("click", () => doPet(true));
  document.getElementById("pigBtnTreat")?.addEventListener("click", () => tossTreat());
  document.getElementById("pigBtnHop")?.addEventListener("click", () => doHop(true));
  document.getElementById("pigBtnZoomies")?.addEventListener("click", () => doZoomies());
  document.getElementById("pigBtnNap")?.addEventListener("click", () => toggleNap());
  tuckBtn?.addEventListener("click", () => applyTucked(!pig.tucked));

  /* -------------------------------------------
     60fps Spring-Physics & All-Fours Gait Loop
  ------------------------------------------- */
  let lastTs = performance.now();
  let stepPuffCooldown = 0;

  function tick(now) {
    if (document.hidden || (pig.tucked && !pig.treat)) {
      lastTs = now;
      requestAnimationFrame(tick);
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    pig.idleTime += dt;

    if (!pig.sleeping && !pig.tucked) {
      if (pig.zoomiesTimer > 0) {
        pig.zoomiesTimer -= dt;
        if (Math.abs(pig.targetX - pig.x) < 0.035) {
          pig.targetX = pig.x > 0.5 ? 0.09 + Math.random() * 0.1 : 0.8 + Math.random() * 0.1;
          addWobble(3.4, pig.targetX > pig.x ? 22 : -22, 10);
          if (Math.random() > 0.5 && pig.y >= 0) pig.vy = -170;
        }
        if (pig.zoomiesTimer <= 0) {
          pig.mood = "Catching breath";
          updateChips();
        }
      } else if (!pig.treat) {
        pig.wanderingTimer -= dt;
        if (pig.wanderingTimer <= 0) {
          pig.wanderingTimer = 4.6 + Math.random() * 4.8;
          pig.targetX = 0.12 + Math.random() * 0.76;
        }
      }
    }

    const dx = pig.targetX - pig.x;
    const isMoving = !pig.sleeping && !pig.tucked && Math.abs(dx) > 0.01;
    const maxSpeed = pig.zoomiesTimer > 0 ? 0.48 : (pig.treat ? 0.28 : 0.15);

    if (isMoving) {
      const dir = Math.sign(dx);
      if (dir !== pig.facing) {
        pig.facing = dir;
        addWobble(1.8, dir * 12, 5);
      }
      const desiredVx = Math.max(-maxSpeed, Math.min(maxSpeed, dx * (pig.zoomiesTimer > 0 ? 3.2 : 1.75)));
      pig.vx += (desiredVx - pig.vx) * Math.min(1, dt * 8);
      pig.x = Math.max(0.07, Math.min(0.93, pig.x + pig.vx * dt));
      pig.walkPhase += dt * (pig.zoomiesTimer > 0 ? 18 : 11.5);

      stepPuffCooldown -= dt;
      if (stepPuffCooldown <= 0 && pig.y >= -2) {
        stepPuffCooldown = pig.zoomiesTimer > 0 ? 0.13 : 0.3;
        spawnFx("puff", pig.x - pig.facing * 0.025, 10, 1);
      }
    } else {
      pig.vx *= Math.pow(0.05, dt);
      if (Math.abs(pig.vx) < 0.002) pig.vx = 0;
    }

    if (pig.treat && Math.abs(pig.treat.x - pig.x) < 0.04) {
      if (pig.treat.el) pig.treat.el.remove();
      pig.treat = null;
      pig.treats += 1;
      addWobble(4.8, 20, 14);
      spawnFx("heart", pig.x, 76, 2);
      spawnFx("sparkle", pig.x, 72, 2);
      playNom();
      setMood("Yummy!", 3.0);
      say("Nom nom! Best cloud berry!");
      updateChips();
      saveState(true);
    }

    if (pig.y < 0 || pig.vy !== 0) {
      pig.vy += 1200 * dt;
      pig.y += pig.vy * dt;
      if (pig.y >= 0) {
        pig.y = 0;
        const impact = Math.min(6, Math.abs(pig.vy) / 60);
        pig.vy = 0;
        addWobble(impact, (Math.random() - 0.5) * 18, impact * 2.2);
        spawnFx("puff", pig.x, 10, 2);
      }
    }

    // Spring-damper jelly wobble physics
    pig.vSquash += (-135 * pig.squash - 9.5 * pig.vSquash) * dt;
    pig.squash += pig.vSquash * dt;

    pig.vTilt += (-110 * pig.tilt - 8.5 * pig.vTilt) * dt;
    pig.tilt += pig.vTilt * dt;

    pig.vHeadBob += (-120 * pig.headBob - 9.2 * pig.vHeadBob) * dt;
    pig.headBob += pig.vHeadBob * dt;

    if (pig.happyTimer > 0) {
      pig.happyTimer -= dt;
      if (pig.happyTimer <= 0 && !pig.sleeping && pig.zoomiesTimer <= 0) {
        pig.mood = "Vibing";
        updateChips();
        saveState(true);
      }
    }

    if (pig.sleeping && !pig.tucked) {
      pig.sleepZTimer -= dt;
      if (pig.sleepZTimer <= 0) {
        pig.sleepZTimer = 1.25;
        spawnFx("zzz", pig.x + pig.facing * 0.025, 86, 1);
      }
    } else if (!pig.sleeping) {
      pig.blinkTimer -= dt;
      if (pig.blinkTimer <= 0) {
        if (pig.isBlinking) {
          pig.isBlinking = false;
          pig.blinkTimer = 2.4 + Math.random() * 3.4;
        } else {
          pig.isBlinking = true;
          pig.blinkTimer = 0.13;
        }
      }
    }

    const breath = reducedMotion ? 0 : Math.sin(pig.idleTime * (pig.sleeping ? 1.8 : 3.1)) * (pig.sleeping ? 0.032 : 0.02);
    const gaitBounce = isMoving ? Math.abs(Math.sin(pig.walkPhase)) * -4.2 : 0;
    const gaitWobble = isMoving ? Math.sin(pig.walkPhase) * 3.8 : Math.sin(pig.idleTime * 2.3) * 1.2;

    const sx = (1 + pig.squash * 0.062 + breath) * pig.facing;
    const sy = 1 - pig.squash * 0.058 - breath * 0.7;
    const totalRot = (pig.tilt * 0.3 + gaitWobble) * pig.facing;
    const sleepSink = pig.sleeping ? 5 : 0;

    const xPx = pig.x * stageWidth;

    pigWrap.style.transform = `translate3d(${(xPx - actorWidth * 0.5).toFixed(1)}px, ${(pig.y + gaitBounce + sleepSink).toFixed(1)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)}) rotate(${totalRot.toFixed(2)}deg)`;

    if (pigSpeech) {
      // Shift speech bubble inward when PetPig nears left/right edges so text never clips on phones
      let bubbleShift = -50;
      if (pig.x > 0.72) bubbleShift = -50 - (pig.x - 0.72) * 140 * pig.facing;
      else if (pig.x < 0.28) bubbleShift = -50 + (0.28 - pig.x) * 140 * pig.facing;
      pigSpeech.style.transform = `translateX(${bubbleShift.toFixed(1)}%) scaleX(${pig.facing})`;
    }

    if (pigShadow) {
      const hopRatio = Math.max(0.55, 1 + pig.y / 180);
      pigShadow.style.transform = `translate3d(${(xPx - shadowWidth * 0.5).toFixed(1)}px, 0, 0) scale(${(hopRatio * (1 + pig.squash * 0.04)).toFixed(3)}, ${hopRatio.toFixed(3)})`;
      pigShadow.style.opacity = String(Math.max(0.22, 0.52 * hopRatio));
    }

    const swing = isMoving ? (pig.zoomiesTimer > 0 ? 20 : 14) : 0;
    const flAng = pig.sleeping ? 16 : Math.sin(pig.walkPhase) * swing;
    const brAng = pig.sleeping ? -16 : Math.sin(pig.walkPhase) * swing;
    const frAng = pig.sleeping ? 12 : Math.sin(pig.walkPhase + Math.PI) * swing;
    const blAng = pig.sleeping ? -12 : Math.sin(pig.walkPhase + Math.PI) * swing;

    if (legFL) legFL.setAttribute("transform", `rotate(${flAng.toFixed(1)} 143 142)`);
    if (legFR) legFR.setAttribute("transform", `rotate(${frAng.toFixed(1)} 158 140)`);
    if (legBL) legBL.setAttribute("transform", `rotate(${blAng.toFixed(1)} 77 141)`);
    if (legBR) legBR.setAttribute("transform", `rotate(${brAng.toFixed(1)} 98 140)`);

    const headRot = pig.headBob * 0.14 + (isMoving ? Math.cos(pig.walkPhase) * 1.6 : Math.sin(pig.idleTime * 2.6) * 0.9);
    if (pigHeadGroup) pigHeadGroup.setAttribute("transform", `rotate(${headRot.toFixed(2)} 168 104)`);

    const earWiggle = Math.sin(pig.idleTime * 4.2) * 3.8 + pig.vSquash * 2.0 + (isMoving ? Math.sin(pig.walkPhase - 0.6) * 8 : 0);
    if (pigEarL) pigEarL.setAttribute("transform", `rotate(${(-earWiggle).toFixed(1)} 142 74)`);
    if (pigEarR) pigEarR.setAttribute("transform", `rotate(${(earWiggle * 0.85).toFixed(1)} 184 70)`);

    const tailSpeed = pig.happyTimer > 0 || pig.zoomiesTimer > 0 ? 15 : 5.2;
    const tailAmp = pig.sleeping ? 2 : (pig.happyTimer > 0 ? 16 : 7);
    const tailAng = Math.sin(pig.idleTime * tailSpeed) * tailAmp;
    if (pigTail) pigTail.setAttribute("transform", `rotate(${tailAng.toFixed(1)} 55 106)`);

    const sniff = pig.sleeping ? 0 : Math.sin(pig.idleTime * 6.5) * 1.0;
    if (pigSnout) pigSnout.setAttribute("transform", `translate(0 ${sniff.toFixed(2)})`);

    const showHappy = !pig.sleeping && (pig.happyTimer > 0 || pig.zoomiesTimer > 0);
    if (pigEyesOpen) pigEyesOpen.style.display = !pig.sleeping && !showHappy && !pig.isBlinking ? "inline" : "none";
    if (pigEyesHappy) pigEyesHappy.style.display = showHappy ? "inline" : "none";
    if (pigEyesSleep) pigEyesSleep.style.display = pig.sleeping || pig.isBlinking ? "inline" : "none";
    if (pigCheeks) pigCheeks.style.opacity = showHappy ? "0.95" : "0.68";

    if (!pig.sleeping && !showHappy && pigEyeL && pigEyeR) {
      const lookX = ((pig.pointerX - pig.x) * pig.facing) * 3.2;
      const lookY = (pig.pointerY - 0.85) * 2.4;
      const cx = Math.max(-2.6, Math.min(2.6, lookX));
      const cy = Math.max(-2.2, Math.min(1.6, lookY));
      pigEyeL.setAttribute("transform", `translate(${cx.toFixed(2)} ${cy.toFixed(2)})`);
      pigEyeR.setAttribute("transform", `translate(${cx.toFixed(2)} ${cy.toFixed(2)})`);
    }

    requestAnimationFrame(tick);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) saveState(true);
  });

  // Persist position once a walk finishes
  let wasMoving = false;
  setInterval(() => {
    const movingNow = Math.abs(pig.vx) > 0.005;
    if (wasMoving && !movingNow) saveState(true);
    wasMoving = movingNow;
  }, 500);

  applyTucked(pig.tucked);
  updateChips();
  requestAnimationFrame(tick);
})();
