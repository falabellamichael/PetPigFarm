(() => {
  "use strict";

  const STORAGE_PET_KEY = "petpigfarm_pet_state_v2";
  const STORAGE_SAVED_KEY = "petpigfarm_saved_sketches_v1";
  const MAX_RENDERED_PIGS = 24;
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const PALETTES = [
    { key: "pink",         body: "pigBodyPink",        label: "Cotton Pink" },
    { key: "berry",        body: "pigBodyBerry",       label: "Berry Cream" },
    { key: "lavender",     body: "pigBodyLavender",    label: "Blurple Blush" },
    { key: "peach",        body: "pigBodyPeach",       label: "Cloud Peach" },
    { key: "orchid",       body: "pigBodyOrchid",      label: "Orchid Puff" },
    { key: "periwinkle",   body: "pigBodyPeriwinkle",  label: "Sky Periwinkle" },
    { key: "mint",         body: "pigBodyMint",        label: "Mint Mist" },
    { key: "butter",       body: "pigBodyButter",      label: "Buttercream" },
    { key: "sky",          body: "pigBodySky",         label: "Baby Sky" },
    { key: "sherbet",      body: "pigBodySherbet",     label: "Sunset Sherbet" },
    { key: "matcha",       body: "pigBodyMatcha",      label: "Matcha Puff" },
    { key: "cotton-candy", body: "pigBodyCottonCandy", label: "Cotton Candy" }
  ];

  const ACCESSORIES = [
    { key: "none",        label: "Natural" },
    { key: "bow",         label: "Ribbon Bow" },
    { key: "bowtie",      label: "Bow Tie" },
    { key: "shades",      label: "Cool Shades" },
    { key: "star-shades", label: "Star Shades" },
    { key: "beanie",      label: "Pom Beanie" },
    { key: "wizard-hat",  label: "Wizard Hat" },
    { key: "headphones",  label: "Headphones" },
    { key: "halo",        label: "Cloud Halo" },
    { key: "sprout",      label: "Leaf Sprout" },
    { key: "flower",      label: "Blossom" },
    { key: "scarf",       label: "Cozy Scarf" }
  ];

  /* -------------------------------------------
     Shared SVG Gradients + Persistent Bottom Dock
  ------------------------------------------- */
  function mountDock() {
    const existing = document.getElementById("petpigDock");
    if (existing) return existing;

    const dock = document.createElement("aside");
    dock.id = "petpigDock";
    dock.className = "pig-dock";
    dock.setAttribute("aria-label", "Interactive PetPig herd footer");

    dock.innerHTML = `
      <!-- Shared SVG definitions for ultra-lightweight multi-pig herd rendering -->
      <svg class="pig-shared-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="pigBodyPink" cx="56%" cy="28%" r="72%" fx="54%" fy="24%">
            <stop offset="0%" stop-color="#FFF2F8"/>
            <stop offset="48%" stop-color="#FFD0E6"/>
            <stop offset="84%" stop-color="#FBA6D0"/>
            <stop offset="100%" stop-color="#F188BE"/>
          </radialGradient>
          <radialGradient id="pigBodyBerry" cx="56%" cy="28%" r="72%" fx="54%" fy="24%">
            <stop offset="0%" stop-color="#FFF0FA"/>
            <stop offset="48%" stop-color="#FFBCE2"/>
            <stop offset="84%" stop-color="#F586C4"/>
            <stop offset="100%" stop-color="#E165AD"/>
          </radialGradient>
          <radialGradient id="pigBodyLavender" cx="56%" cy="28%" r="72%" fx="54%" fy="24%">
            <stop offset="0%" stop-color="#FAF4FF"/>
            <stop offset="48%" stop-color="#E7D4FF"/>
            <stop offset="84%" stop-color="#CFAEFB"/>
            <stop offset="100%" stop-color="#B088F2"/>
          </radialGradient>
          <radialGradient id="pigBodyPeach" cx="56%" cy="28%" r="72%" fx="54%" fy="24%">
            <stop offset="0%" stop-color="#FFF6F2"/>
            <stop offset="48%" stop-color="#FFD8CE"/>
            <stop offset="84%" stop-color="#FBB4AC"/>
            <stop offset="100%" stop-color="#F08F96"/>
          </radialGradient>
          <radialGradient id="pigBodyOrchid" cx="56%" cy="28%" r="72%" fx="54%" fy="24%">
            <stop offset="0%" stop-color="#FFF3FD"/>
            <stop offset="48%" stop-color="#F8C8F2"/>
            <stop offset="84%" stop-color="#E49BE3"/>
            <stop offset="100%" stop-color="#CE78D2"/>
          </radialGradient>
          <radialGradient id="pigBodyPeriwinkle" cx="56%" cy="28%" r="72%" fx="54%" fy="24%">
            <stop offset="0%" stop-color="#F5F7FF"/>
            <stop offset="48%" stop-color="#CDD8FF"/>
            <stop offset="84%" stop-color="#9CAEFF"/>
            <stop offset="100%" stop-color="#7689F5"/>
          </radialGradient>
          <radialGradient id="pigBodyMint" cx="56%" cy="28%" r="72%" fx="54%" fy="24%">
            <stop offset="0%" stop-color="#F2FFF9"/>
            <stop offset="48%" stop-color="#C3F5E4"/>
            <stop offset="84%" stop-color="#89E2C7"/>
            <stop offset="100%" stop-color="#5DCAA9"/>
          </radialGradient>
          <radialGradient id="pigBodyButter" cx="56%" cy="28%" r="72%" fx="54%" fy="24%">
            <stop offset="0%" stop-color="#FFFDF0"/>
            <stop offset="48%" stop-color="#FFEDA8"/>
            <stop offset="84%" stop-color="#FAD475"/>
            <stop offset="100%" stop-color="#EBB44D"/>
          </radialGradient>
          <radialGradient id="pigBodySky" cx="56%" cy="28%" r="72%" fx="54%" fy="24%">
            <stop offset="0%" stop-color="#F2FBFF"/>
            <stop offset="48%" stop-color="#C4EAFF"/>
            <stop offset="84%" stop-color="#8DD1FB"/>
            <stop offset="100%" stop-color="#5EB3EE"/>
          </radialGradient>
          <linearGradient id="pigBodySherbet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFE6C8"/>
            <stop offset="50%" stop-color="#FFC2DD"/>
            <stop offset="100%" stop-color="#C59BFF"/>
          </linearGradient>
          <radialGradient id="pigBodyMatcha" cx="56%" cy="28%" r="72%" fx="54%" fy="24%">
            <stop offset="0%" stop-color="#F7FFF2"/>
            <stop offset="48%" stop-color="#D7F4C2"/>
            <stop offset="84%" stop-color="#A8DF8C"/>
            <stop offset="100%" stop-color="#7EC464"/>
          </radialGradient>
          <linearGradient id="pigBodyCottonCandy" x1="0" y1="0.1" x2="1" y2="0.9">
            <stop offset="0%" stop-color="#FFD1EC"/>
            <stop offset="52%" stop-color="#E5D1FF"/>
            <stop offset="100%" stop-color="#A5B4FF"/>
          </linearGradient>

          <linearGradient id="pigBellyShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
            <stop offset="68%" stop-color="#E76CAA" stop-opacity="0"/>
            <stop offset="100%" stop-color="#8B3A7E" stop-opacity="0.22"/>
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
        </defs>
      </svg>

      <div class="pig-dock-bar">
        <div class="pig-dock-brand">
          <span class="pig-dock-dot" aria-hidden="true"></span>
          <strong id="pigCountChip">0 PetPigs</strong>
          <span class="footprint-pill" id="pigMoodChip">Empty pasture</span>
          <span class="footprint-pill" id="pigPetsChip">0 pets</span>
          <span class="footprint-pill" id="pigTreatsChip">0 treats</span>
        </div>

        <div class="pig-dock-controls">
          <button type="button" class="dock-btn dock-btn-primary" id="pigBtnPet" title="Pet a PetPig">
            <i data-lucide="heart" class="icon-xs" aria-hidden="true"></i><span>Pet</span>
          </button>
          <button type="button" class="dock-btn" id="pigBtnTreat" title="Toss a cloud berry — PetPigs race for it!">
            <i data-lucide="sparkles" class="icon-xs" aria-hidden="true"></i><span>Treat Race</span>
          </button>
          <button type="button" class="dock-btn" id="pigBtnHop" title="Herd wobble hop wave">
            <i data-lucide="arrow-up" class="icon-xs" aria-hidden="true"></i><span>Hop</span>
          </button>
          <button type="button" class="dock-btn" id="pigBtnZoomies" title="Herd zoomies!">
            <i data-lucide="zap" class="icon-xs" aria-hidden="true"></i><span>Zoomies</span>
          </button>
          <button type="button" class="dock-btn" id="pigBtnNap" title="Nap or wake the herd">
            <i data-lucide="moon" class="icon-xs" aria-hidden="true"></i><span>Nap</span>
          </button>
          <button type="button" class="dock-btn dock-tuck-btn" id="pigBtnTuck" aria-expanded="true" aria-label="Tuck or expand PetPig dock" title="Tuck or expand PetPig dock">
            <svg class="dock-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
            <span id="pigTuckLabel">Tuck</span>
          </button>
        </div>
      </div>

      <div class="pig-dock-stage" id="petPigPasture" role="region" aria-label="PetPig Cloud Pasture — each added negotiation adds a PetPig">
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

        <div class="pasture-empty-prompt" id="pastureEmptyPrompt">
          <span>0 PetPigs on the farm yet &mdash;</span>
          <a href="#negotiate" id="pastureAdoptLink" class="pasture-adopt-link">add a negotiation to adopt one</a>
        </div>

        <div class="pig-fx-layer" id="pigFxLayer" aria-hidden="true"></div>
        <div class="pasture-ground" aria-hidden="true"></div>
        <div class="pig-herd-layer" id="pigHerdLayer"></div>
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
  const herdLayer = document.getElementById("pigHerdLayer");
  const fxLayer = document.getElementById("pigFxLayer");
  const emptyPrompt = document.getElementById("pastureEmptyPrompt");
  const adoptLink = document.getElementById("pastureAdoptLink");

  const countChip = document.getElementById("pigCountChip");
  const moodChip = document.getElementById("pigMoodChip");
  const petsChip = document.getElementById("pigPetsChip");
  const treatsChip = document.getElementById("pigTreatsChip");
  const tuckBtn = document.getElementById("pigBtnTuck");
  const tuckLabel = document.getElementById("pigTuckLabel");

  // Point the empty-pasture CTA cleanly on negotiations.html too
  if (adoptLink && window.location.pathname.includes("negotiations")) {
    adoptLink.setAttribute("href", "#top");
    adoptLink.addEventListener("click", (e) => {
      e.preventDefault();
      document.getElementById("quickAddBtn")?.click();
    });
  }

  /* -------------------------------------------
     Synthesized Cute Web Audio (Oink / Boing / Nom)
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
      gain.gain.linearRampToValueAtTime(0.075, now + 0.02);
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
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.24);
      gain.gain.setValueAtTime(0.065, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    } catch (_) {}
  }

  function playNom() {
    try {
      const ctx = getAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      [0, 0.085].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(330 + i * 95, now + offset);
        osc.frequency.exponentialRampToValueAtTime(560 + i * 110, now + offset + 0.06);
        gain.gain.setValueAtTime(0.065, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.09);
      });
    } catch (_) {}
  }

  /* -------------------------------------------
     Herd State & Persistence Across Pages
  ------------------------------------------- */
  function loadMeta() {
    try {
      const raw = localStorage.getItem(STORAGE_PET_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  const savedMeta = loadMeta();
  const herdState = {
    totalNegotiations: 0,
    pigs: [],          // array of pig actor objects
    pets: Number.isFinite(savedMeta.pets) ? savedMeta.pets : 0,
    treats: Number.isFinite(savedMeta.treats) ? savedMeta.treats : 0,
    tucked: Boolean(savedMeta.tucked),
    sleeping: Boolean(savedMeta.sleeping),
    mood: "Empty pasture",
    treat: null,       // { x, el, raceStartedAt }
    positions: (savedMeta.positions && typeof savedMeta.positions === "object") ? savedMeta.positions : {},
    genomes: (savedMeta.genomes && typeof savedMeta.genomes === "object") ? savedMeta.genomes : {},
    pointerX: 0.5,
    pointerY: 0.5
  };

  function saveMeta() {
    const posMap = {};
    for (const p of herdState.pigs) {
      posMap[p.id] = { x: Number(p.x.toFixed(4)), facing: p.facing };
    }
    herdState.positions = posMap;
    try {
      localStorage.setItem(STORAGE_PET_KEY, JSON.stringify({
        pets: herdState.pets,
        treats: herdState.treats,
        tucked: herdState.tucked,
        sleeping: herdState.sleeping,
        positions: posMap,
        genomes: herdState.genomes
      }));
    } catch (_) {}
  }

  window.addEventListener("pagehide", saveMeta);
  window.addEventListener("beforeunload", saveMeta);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) saveMeta();
  });

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function updateHud() {
    const n = herdState.totalNegotiations;
    if (countChip) {
      countChip.textContent = `${n} ${n === 1 ? "PetPig" : "PetPigs"}`;
    }
    if (petsChip) petsChip.textContent = `${herdState.pets} pets`;
    if (treatsChip) treatsChip.textContent = `${herdState.treats} treats`;
    if (moodChip) {
      if (n === 0) moodChip.textContent = "Empty pasture";
      else if (herdState.treat) moodChip.textContent = n > 1 ? "Treat Race!" : "Snack radar!";
      else if (herdState.sleeping) moodChip.textContent = "All napping";
      else if (n >= 10) moodChip.textContent = `Stuffed! (${n})`;
      else moodChip.textContent = herdState.mood;
    }
    if (emptyPrompt) emptyPrompt.hidden = n > 0;
  }

  /* -------------------------------------------
     Dynamic Dock Metrics & Mobile Keyboard Auto-Hide
  ------------------------------------------- */
  let stageWidth = stage.clientWidth || window.innerWidth || 390;

  function syncDockMetrics() {
    const h = Math.round(dock.getBoundingClientRect().height);
    if (h > 0) {
      document.documentElement.style.setProperty("--pig-dock-h", `${h}px`);
    }
    stageWidth = stage.clientWidth || window.innerWidth || 390;
    for (const p of herdState.pigs) {
      p.actorWidth = p.wrap.offsetWidth || 108;
      p.shadowWidth = p.shadow.offsetWidth || 68;
    }
  }

  if (window.ResizeObserver) {
    const ro = new ResizeObserver(syncDockMetrics);
    ro.observe(dock);
    ro.observe(stage);
  }
  window.addEventListener("resize", syncDockMetrics, { passive: true });

  const FIELD_SEL = "input, textarea, select";
  document.addEventListener("focusin", (e) => {
    if (window.innerWidth <= 820 && e.target?.matches?.(FIELD_SEL) && !dock.contains(e.target)) {
      dock.classList.add("is-keyboard-hidden");
    }
  });
  document.addEventListener("focusout", () => {
    window.setTimeout(() => {
      const active = document.activeElement;
      if (!active || !active.matches?.(FIELD_SEL)) {
        dock.classList.remove("is-keyboard-hidden");
        syncDockMetrics();
      }
    }, 120);
  });

  function applyTucked(tucked) {
    herdState.tucked = Boolean(tucked);
    dock.classList.toggle("is-tucked", herdState.tucked);
    document.body.classList.toggle("pig-dock-tucked", herdState.tucked);
    if (tuckBtn) tuckBtn.setAttribute("aria-expanded", String(!herdState.tucked));
    if (tuckLabel) tuckLabel.textContent = herdState.tucked ? "Show" : "Tuck";
    window.setTimeout(syncDockMetrics, 40);
    window.setTimeout(syncDockMetrics, 320);
    saveMeta();
  }

  /* -------------------------------------------
     FX Spawner (Hearts, Sparkles, Puffs, Zzz)
  ------------------------------------------- */
  function spawnFx(type, clientNormX, bottomPx, count = 1) {
    if (!fxLayer) return;
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = `pig-fx pig-fx-${type}`;
      const spreadX = (Math.random() - 0.5) * 34;
      const spreadY = (Math.random() - 0.5) * 12;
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
      window.setTimeout(() => el.remove(), type === "zzz" ? 1150 : 800);
    }
  }

  /* -------------------------------------------
     Create / Destroy Individual PetPig Actors
  ------------------------------------------- */
  function createAccessoryMarkup(accKey, layer) {
    // layer: "neck" (on body/neck) or "head" (moves with face/head group)
    if (!accKey || accKey === "none") return "";

    if (layer === "neck") {
      if (accKey === "bowtie") {
        return `<g class="pig-acc pig-acc-bowtie">
          <path d="M150 135l-13-7v14l13-7zm0 0l13-7v14l-13-7z" fill="#5865F2" stroke="#3B42B8" stroke-width="1.6" stroke-linejoin="round"/>
          <circle cx="150" cy="135" r="4.2" fill="#FF6FB5" stroke="#3B42B8" stroke-width="1.4"/>
        </g>`;
      }
      if (accKey === "scarf") {
        return `<g class="pig-acc pig-acc-scarf">
          <path d="M126 127c16 8 36 8 54 1l-3 12c-18 6-38 6-54-2l3-11z" fill="#5865F2"/>
          <path d="M137 131l-2 10M152 133l-1 10M167 131l-1 10" stroke="#FF85C0" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M133 136c-7 8-12 15-10 22l12-3c-1-6 3-11 8-16z" fill="#6C76F7"/>
          <path d="M125 149l9-2" stroke="#FF85C0" stroke-width="3" stroke-linecap="round"/>
        </g>`;
      }
      return "";
    }

    // layer === "head"
    switch (accKey) {
      case "bow":
        return `<g class="pig-acc pig-acc-bow" transform="rotate(-14 146 66)">
          <path d="M146 66c-9-9-19-5-16 4 2 6 10 5 16-4zm0 0c9-9 19-5 16 4-2 6-10 5-16-4z" fill="#FF5FA2" stroke="#D13B7B" stroke-width="1.5"/>
          <circle cx="146" cy="66" r="4.2" fill="#FFC8E5" stroke="#D13B7B" stroke-width="1.4"/>
        </g>`;
      case "shades":
        return `<g class="pig-acc pig-acc-shades">
          <rect x="145" y="88" width="23" height="15" rx="6" fill="#2A1B59" stroke="#7E88FF" stroke-width="2.2"/>
          <rect x="179" y="87" width="23" height="15" rx="6" fill="#2A1B59" stroke="#7E88FF" stroke-width="2.2"/>
          <path d="M168 94h11" stroke="#7E88FF" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M149 92l8 4M183 91l8 4" stroke="#FF9AD2" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
        </g>`;
      case "star-shades":
        return `<g class="pig-acc pig-acc-star-shades">
          <path d="M157 83l3 7 7.5.7-5.7 5 1.7 7.3-6.5-3.8-6.5 3.8 1.7-7.3-5.7-5 7.5-.7z" fill="#FF5FA2" stroke="#FFF2F8" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M190 82l3 7 7.5.7-5.7 5 1.7 7.3-6.5-3.8-6.5 3.8 1.7-7.3-5.7-5 7.5-.7z" fill="#FF5FA2" stroke="#FFF2F8" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M167 93h13" stroke="#FFD166" stroke-width="2.4" stroke-linecap="round"/>
        </g>`;
      case "beanie":
        return `<g class="pig-acc pig-acc-beanie">
          <path d="M142 68c4-19 20-26 36-21 11 3.5 18 11 19 21-18-5-37-5-55 0z" fill="#5865F2"/>
          <path d="M140 66c19-6 40-6 58 0l-2 9c-18-5-37-5-54 0l-2-9z" fill="#FF73B9"/>
          <circle cx="171" cy="40" r="8.5" fill="#FFE6F4" stroke="#FF73B9" stroke-width="1.6"/>
        </g>`;
      case "wizard-hat":
        return `<g class="pig-acc pig-acc-wizard" transform="rotate(6 168 58)">
          <ellipse cx="168" cy="61" rx="34" ry="8.5" fill="#4C52E2"/>
          <path d="M146 60l19-42c2-4 6-4 8 0l17 42z" fill="#5E68F5"/>
          <path d="M149 54c12-3 26-3 38 0" stroke="#FF7BC2" stroke-width="4" stroke-linecap="round"/>
          <path d="M169 32l2 4.5 4.8.5-3.6 3.2 1 4.7-4.2-2.4-4.2 2.4 1-4.7-3.6-3.2 4.8-.5z" fill="#FFD166"/>
        </g>`;
      case "headphones":
        return `<g class="pig-acc pig-acc-headphones">
          <path d="M137 86c2-27 20-40 40-36 16 3 26 16 27 33" stroke="#5865F2" stroke-width="5.5" stroke-linecap="round" fill="none"/>
          <rect x="129" y="82" width="14" height="22" rx="7" fill="#FF6FB5" stroke="#4338CA" stroke-width="2"/>
          <rect x="197" y="80" width="12" height="20" rx="6" fill="#FF6FB5" stroke="#4338CA" stroke-width="2"/>
        </g>`;
      case "halo":
        return `<g class="pig-acc pig-acc-halo">
          <ellipse cx="169" cy="44" rx="22" ry="6.2" stroke="#FFD66B" stroke-width="4.2" fill="none"/>
          <ellipse cx="169" cy="44" rx="22" ry="6.2" stroke="#FFF7D6" stroke-width="1.6" fill="none" opacity="0.85"/>
        </g>`;
      case "sprout":
        return `<g class="pig-acc pig-acc-sprout">
          <path d="M168 61c0-11 2-17 7-21" stroke="#45B884" stroke-width="3.2" stroke-linecap="round" fill="none"/>
          <path d="M168 50c-11-3-16-12-10-18 7-3 14 4 10 18z" fill="#6BE0A8" stroke="#369E70" stroke-width="1.4"/>
          <path d="M172 44c9-8 19-6 18 3-4 6-13 5-18-3z" fill="#8BF0BE" stroke="#369E70" stroke-width="1.4"/>
        </g>`;
      case "flower":
        return `<g class="pig-acc pig-acc-flower" transform="translate(143 66)">
          <circle cx="0" cy="-7" r="5.5" fill="#FFF2FA"/>
          <circle cx="7" cy="-2" r="5.5" fill="#FFD3EC"/>
          <circle cx="4.5" cy="6" r="5.5" fill="#FFF2FA"/>
          <circle cx="-4.5" cy="6" r="5.5" fill="#FFD3EC"/>
          <circle cx="-7" cy="-2" r="5.5" fill="#FFF2FA"/>
          <circle cx="0" cy="0" r="4.8" fill="#FFD166"/>
        </g>`;
      default:
        return "";
    }
  }

  function createPigMarkup(paletteBodyId, isFinished, accessoryKey = "none") {
    return `
      <div class="pig-speech" aria-live="polite"></div>
      <svg class="pig-svg" viewBox="0 0 240 190" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g class="pig-leg-br">
          <path d="M90 138h17l-1.5 23c-.4 5-4 8-7.5 8s-7-3-7.4-8L90 138z" fill="url(#pigLegBackGrad)"/>
          <path d="M90.8 159c0-2.2 3.2-3.5 7.2-3.5s7.2 1.3 7.2 3.5v3.2c0 3.2-3.2 5.3-7.2 5.3s-7.2-2.1-7.2-5.3V159z" fill="url(#pigHoofGrad)"/>
        </g>
        <g class="pig-leg-fr">
          <path d="M150 138h17l-1.5 23c-.4 5-4 8-7.5 8s-7-3-7.4-8L150 138z" fill="url(#pigLegBackGrad)"/>
          <path d="M150.8 159c0-2.2 3.2-3.5 7.2-3.5s7.2 1.3 7.2 3.5v3.2c0 3.2-3.2 5.3-7.2 5.3s-7.2-2.1-7.2-5.3V159z" fill="url(#pigHoofGrad)"/>
        </g>
        <g class="pig-tail">
          <path d="M56 106c-11 2-18-4-17-11 1-6 9-6 10-1 1 5-6 8-11 4" stroke="#F48EC3" stroke-width="5" stroke-linecap="round" fill="none"/>
          <path d="M56 105c-9 1.5-15-3-14.5-8.5" stroke="#FFD6EB" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.65"/>
        </g>
        <g class="pig-ear-r">
          <path d="M180 65c11-11 26-7 28 7 1.2 8.5-4.5 14-12 12-5-1.3-11-5-16-8z" fill="#F296C6"/>
          <path d="M185 69c7-5 15-3 16 4.5.5 3.6-2.2 6.5-6 5.8" fill="#E36FA9" opacity="0.45"/>
        </g>
        <g class="pig-body">
          <path d="M66 139 C51 135 45 121 49 107 C53 94 64 87 76 87 C82 74 96 67 111 69 C121 70 128 73 134 75 C144 63 161 57 177 62 C195 67 207 84 205 104 C204 119 195 133 181 139 C174 146 161 149 148 146 C138 151 122 152 110 147 C96 151 77 148 66 139 Z" fill="url(#${paletteBodyId})"/>
          <path d="M66 139 C51 135 45 121 49 107 C53 94 64 87 76 87 C82 74 96 67 111 69 C121 70 128 73 134 75 C144 63 161 57 177 62 C195 67 207 84 205 104 C204 119 195 133 181 139 C174 146 161 149 148 146 C138 151 122 152 110 147 C96 151 77 148 66 139 Z" fill="url(#pigBellyShade)"/>
          <ellipse cx="164" cy="72" rx="18" ry="6.5" fill="#FFFFFF" opacity="0.46" transform="rotate(-10 164 72)"/>
          <ellipse cx="105" cy="79" rx="17" ry="6" fill="#FFFFFF" opacity="0.34" transform="rotate(-4 105 79)"/>
        </g>
        <g class="pig-leg-bl">
          <path d="M68 139h19l-1.8 25c-.5 5.2-4.2 8.5-8 8.5s-7.5-3.3-7.8-8.5L68 139z" fill="url(#pigLegFrontGrad)"/>
          <path d="M69 162c0-2.4 3.5-3.8 8.2-3.8s8.2 1.4 8.2 3.8v3.6c0 3.4-3.6 5.6-8.2 5.6s-8.2-2.2-8.2-5.6V162z" fill="url(#pigHoofGrad)"/>
          <path d="M77.2 171v-5.2" stroke="#FFE3F1" stroke-width="1.5" stroke-linecap="round" opacity="0.55"/>
        </g>
        <g class="pig-leg-fl">
          <path d="M134 140h19l-1.8 25c-.5 5.2-4.2 8.5-8 8.5s-7.5-3.3-7.8-8.5L134 140z" fill="url(#pigLegFrontGrad)"/>
          <path d="M135 163c0-2.4 3.5-3.8 8.2-3.8s8.2 1.4 8.2 3.8v3.6c0 3.4-3.6 5.6-8.2 5.6s-8.2-2.2-8.2-5.6V163z" fill="url(#pigHoofGrad)"/>
          <path d="M143.2 172v-5.2" stroke="#FFE3F1" stroke-width="1.5" stroke-linecap="round" opacity="0.55"/>
        </g>
        ${createAccessoryMarkup(accessoryKey, "neck")}
        <g class="pig-head">
          ${isFinished ? `<path d="M158 55l5-12 7 7 7-9 5 14z" fill="#FFD166" stroke="#F49D37" stroke-width="2" stroke-linejoin="round"/>` : ""}
          <g class="pig-ear-l">
            <path d="M145 73c-8-14-24-13-29-1-4 10 3 21 15 19 8-1.4 13-8 14-18z" fill="url(#pigEarGrad)"/>
            <path d="M139 76c-6-8-15-7-18 1-2 6 2 11 9 10" fill="#EC7CB6" opacity="0.4"/>
            <ellipse cx="131" cy="71" rx="7" ry="3" fill="#FFFFFF" opacity="0.34" transform="rotate(-18 131 71)"/>
          </g>
          <g class="pig-cheeks" opacity="0.72">
            <ellipse cx="149" cy="112" rx="13" ry="8.5" fill="url(#pigBlushGrad)"/>
            <ellipse cx="198" cy="110" rx="11" ry="8" fill="url(#pigBlushGrad)"/>
          </g>
          <g class="pig-eyes-open">
            <g class="pig-eye-l">
              <circle cx="157" cy="96" r="5.6" fill="#2E194D"/>
              <circle cx="155" cy="93.8" r="2.2" fill="#FFFFFF"/>
              <circle cx="159.2" cy="98" r="1" fill="#FFFFFF" opacity="0.85"/>
            </g>
            <g class="pig-eye-r">
              <circle cx="190" cy="95" r="5.4" fill="#2E194D"/>
              <circle cx="188.2" cy="92.9" r="2.1" fill="#FFFFFF"/>
              <circle cx="192" cy="97" r="0.95" fill="#FFFFFF" opacity="0.85"/>
            </g>
          </g>
          <g class="pig-eyes-happy" style="display:none;">
            <path d="M150 98.5c2.6-6.2 11.4-6.2 14 0" stroke="#2E194D" stroke-width="3.6" stroke-linecap="round" fill="none"/>
            <path d="M183.5 97.5c2.5-6 11-6 13.5 0" stroke="#2E194D" stroke-width="3.6" stroke-linecap="round" fill="none"/>
          </g>
          <g class="pig-eyes-sleep" style="display:none;">
            <path d="M151 97.5c2.5 4.4 10 4.4 12.5 0" stroke="#2E194D" stroke-width="3.2" stroke-linecap="round" fill="none"/>
            <path d="M184 96.5c2.5 4.4 10 4.4 12.5 0" stroke="#2E194D" stroke-width="3.2" stroke-linecap="round" fill="none"/>
          </g>
          <path d="M169 119.5c3.2 3.2 9.2 3.2 12.4 0" stroke="#B24883" stroke-width="2.4" stroke-linecap="round" fill="none"/>
          <g class="pig-snout">
            <ellipse cx="177" cy="107" rx="14.5" ry="10.5" fill="url(#pigSnoutGrad)"/>
            <ellipse cx="174.5" cy="102" rx="6" ry="2.4" fill="#FFFFFF" opacity="0.48"/>
            <ellipse cx="172" cy="107.5" rx="2.2" ry="3.1" fill="#8A3466"/>
            <ellipse cx="182" cy="107.5" rx="2.2" ry="3.1" fill="#8A3466"/>
          </g>
          ${createAccessoryMarkup(accessoryKey, "head")}
        </g>
      </svg>
    `;
  }

  function sayOnPig(p, text, duration = 2200) {
    if (!p?.speech) return;
    p.speech.textContent = text;
    p.speech.classList.add("visible");
    window.clearTimeout(p.speechTimer);
    p.speechTimer = window.setTimeout(() => {
      p.speech.classList.remove("visible");
    }, duration);
  }

  function addWobble(p, squashImp, tiltImp = 0, headImp = 0) {
    p.vSquash += squashImp;
    p.vTilt += tiltImp;
    p.vHeadBob += headImp;
  }

  function petSinglePig(p, playSound = true) {
    if (herdState.tucked) applyTucked(false);
    herdState.sleeping = false;
    herdState.pets += 1;
    herdState.mood = "Spoiled";
    p.happyTimer = Math.max(p.happyTimer, 2.8);
    addWobble(p, 4.2, (Math.random() - 0.5) * 36, 14);
    spawnFx("heart", p.x, 70, 2);
    if (playSound) playOink(p.oinkPitch || 1);
    const lines = [
      `${p.shortName}: Oink!`,
      "Wobbly happy cloud noises~",
      "Soft satin belly rubs!",
      "Ready for a treat race!"
    ];
    sayOnPig(p, lines[herdState.pets % lines.length]);
    updateHud();
    saveMeta();
  }

  function hopSinglePig(p, big = true, playSound = true) {
    if (p.y < -4) return;
    p.vy = big ? -(p.hopPower || 280) : -210;
    addWobble(p, -5.0, (Math.random() - 0.5) * 38, -14);
    spawnFx("puff", p.x, 10, 2);
    if (playSound) playBoing();
  }

  const RNG_TRAITS = [
    { trait: "turbo-sprinter", speedMul: 1.26, raceMul: 1.28, hopBonus: 18, wobbleMul: 1.05 },
    { trait: "snack-hound",    speedMul: 1.12, raceMul: 1.34, hopBonus: 24, wobbleMul: 1.1 },
    { trait: "jelly-hopper",   speedMul: 1.04, raceMul: 1.1,  hopBonus: 68, wobbleMul: 1.35 },
    { trait: "wobble-king",    speedMul: 0.98, raceMul: 1.05, hopBonus: 20, wobbleMul: 1.48 },
    { trait: "tiny-rocket",    speedMul: 1.22, raceMul: 1.24, hopBonus: 42, wobbleMul: 0.95 },
    { trait: "cozy-napper",    speedMul: 0.9,  raceMul: 0.98, hopBonus: 8,  wobbleMul: 1.15 },
    { trait: "cloud-loaf",     speedMul: 0.95, raceMul: 1.02, hopBonus: 14, wobbleMul: 1.28 },
    { trait: "lucky-oinker",   speedMul: 1.1,  raceMul: 1.22, hopBonus: 35, wobbleMul: 1.18 }
  ];

  function rollAccessoryKey() {
    // 84% chance of a fun RNG accessory, 16% classic natural look
    if (Math.random() < 0.16) return "none";
    const pool = ACCESSORIES.slice(1);
    return pool[Math.floor(Math.random() * pool.length)].key;
  }

  function rollPigRng(id) {
    const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const accessoryKey = rollAccessoryKey();
    const traitObj = RNG_TRAITS[Math.floor(Math.random() * RNG_TRAITS.length)];
    const shinyRoll = Math.random();
    const rarity = shinyRoll < 0.1 ? "shiny" : (shinyRoll < 0.3 ? "rare" : (shinyRoll < 0.65 ? "uncommon" : "common"));
    const dna = Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, "0");

    const scaleBase = Number((0.8 + Math.random() * 0.27).toFixed(3));
    const baseSpeed = Number(((0.11 + Math.random() * 0.09) * traitObj.speedMul).toFixed(3));
    const raceBurst = Number(((0.9 + Math.random() * 0.36) * traitObj.raceMul).toFixed(3));
    const hopPower = Math.round(240 + Math.random() * 80 + traitObj.hopBonus);
    const wobbleFactor = Number(((0.88 + Math.random() * 0.38) * traitObj.wobbleMul).toFixed(3));
    const oinkPitch = Number((0.84 + Math.random() * 0.46).toFixed(3));
    const startX = Number((0.1 + Math.random() * 0.8).toFixed(4));
    const startFacing = Math.random() < 0.5 ? -1 : 1;

    const genome = {
      dna,
      paletteKey: palette.key,
      accessoryKey,
      trait: traitObj.trait,
      rarity,
      shiny: rarity === "shiny",
      scaleBase,
      baseSpeed,
      raceBurst,
      hopPower,
      wobbleFactor,
      oinkPitch,
      startX,
      startFacing
    };
    herdState.genomes[id] = genome;
    return genome;
  }

  function getOrRollPigGenes(neg, id) {
    let g = herdState.genomes[id];
    if (!g || typeof g.dna !== "string") {
      g = rollPigRng(id);
    } else if (!g.accessoryKey) {
      // Upgrade previously saved pigs with a fresh RNG accessory & expanded palette variety!
      g.accessoryKey = rollAccessoryKey();
      if (Math.random() < 0.65) {
        g.paletteKey = PALETTES[Math.floor(Math.random() * PALETTES.length)].key;
      }
      herdState.genomes[id] = g;
    }
    const palette = PALETTES.find((p) => p.key === g.paletteKey) || PALETTES[0];
    const accessory = ACCESSORIES.find((a) => a.key === g.accessoryKey) || ACCESSORIES[0];
    const services = Array.isArray(neg.services) ? neg.services : [];
    return {
      ...g,
      palette,
      accessory,
      services,
      collab: String(neg.collab || "sprint"),
      vm: String(neg.vm || "byo"),
      budget: Number(neg.budget) || 2,
      status: String(neg.status || "new"),
      speedMul: g.raceBurst || 1
    };
  }

  function applyHiddenNegotiationAttributes(el, shadow, neg, genes, id) {
    const attrs = {
      "data-negotiation-id": id,
      "data-negotiation-title": String(neg.title || ""),
      "data-negotiation-status": genes.status,
      "data-negotiation-vm": genes.vm,
      "data-negotiation-collab": genes.collab,
      "data-negotiation-budget": String(genes.budget),
      "data-negotiation-services": genes.services.join(","),
      "data-pig-dna": genes.dna,
      "data-pig-palette": genes.palette.key,
      "data-pig-accessory": genes.accessory.key,
      "data-pig-rarity": genes.rarity,
      "data-pig-shiny": String(Boolean(genes.shiny)),
      "data-pig-trait": genes.trait,
      "data-pig-speed": String(genes.baseSpeed),
      "data-pig-race-burst": String(genes.raceBurst),
      "data-pig-bounce": String(genes.hopPower),
      "data-pig-wobble": String(genes.wobbleFactor),
      "data-pig-oink-pitch": String(genes.oinkPitch),
      "data-pig-scale": String(genes.scaleBase)
    };
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    el.classList.toggle("is-shiny", Boolean(genes.shiny));
    if (shadow) {
      shadow.setAttribute("data-negotiation-id", id);
    }
  }

  function createPigActor(neg, index, dropIn = false) {
    const id = String(neg.serverId || neg.id || `pig_${index}`);
    const seed = hashString(id);
    const genes = getOrRollPigGenes(neg, id);
    const palette = genes.palette;
    const isFinished = genes.status === "finished";
    const scaleBase = genes.scaleBase;
    const depthLane = (index % 3) * 3;
    const savedPos = herdState.positions[id];
    const startX = savedPos ? Math.max(0.08, Math.min(0.92, savedPos.x)) : genes.startX;

    const shadow = document.createElement("div");
    shadow.className = "pig-shadow";
    shadow.style.bottom = `${7 + depthLane}px`;
    shadow.setAttribute("aria-hidden", "true");

    const wrap = document.createElement("div");
    wrap.className = "pig-actor";
    wrap.style.bottom = `${2 + depthLane}px`;
    wrap.style.zIndex = String(10 - (index % 3));
    wrap.setAttribute("role", "button");
    wrap.setAttribute("tabindex", "0");
    const shortName = (neg.title && String(neg.title).trim())
      ? String(neg.title).trim().slice(0, 24)
      : `PetPig #${index + 1}`;
    wrap.setAttribute("title", `${shortName} (${palette.label} • ${genes.accessory.label} • ${genes.trait}${genes.shiny ? " • Shiny!" : ""})`);
    wrap.setAttribute("aria-label", `Pet or boop ${shortName}`);
    applyHiddenNegotiationAttributes(wrap, shadow, neg, genes, id);
    wrap.innerHTML = createPigMarkup(palette.body, isFinished, genes.accessory.key);

    herdLayer.appendChild(shadow);
    herdLayer.appendChild(wrap);

    const p = {
      id,
      seed,
      shortName,
      isFinished,
      genes,
      scaleBase,
      hopPower: genes.hopPower,
      speedMul: genes.raceBurst,
      wobbleFactor: genes.wobbleFactor,
      oinkPitch: genes.oinkPitch,
      wrap,
      shadow,
      speech: wrap.querySelector(".pig-speech"),
      headGroup: wrap.querySelector(".pig-head"),
      earL: wrap.querySelector(".pig-ear-l"),
      earR: wrap.querySelector(".pig-ear-r"),
      tail: wrap.querySelector(".pig-tail"),
      snout: wrap.querySelector(".pig-snout"),
      eyeL: wrap.querySelector(".pig-eye-l"),
      eyeR: wrap.querySelector(".pig-eye-r"),
      eyesOpen: wrap.querySelector(".pig-eyes-open"),
      eyesHappy: wrap.querySelector(".pig-eyes-happy"),
      eyesSleep: wrap.querySelector(".pig-eyes-sleep"),
      cheeks: wrap.querySelector(".pig-cheeks"),
      legFL: wrap.querySelector(".pig-leg-fl"),
      legFR: wrap.querySelector(".pig-leg-fr"),
      legBL: wrap.querySelector(".pig-leg-bl"),
      legBR: wrap.querySelector(".pig-leg-br"),

      actorWidth: wrap.offsetWidth || 108,
      shadowWidth: shadow.offsetWidth || 68,

      x: startX,
      targetX: startX,
      vx: 0,
      facing: savedPos?.facing === -1 ? -1 : (savedPos?.facing === 1 ? 1 : genes.startFacing),
      y: dropIn ? -75 : 0,
      vy: dropIn ? 40 : 0,

      squash: dropIn ? -2.8 : 0,
      vSquash: 0,
      tilt: 0,
      vTilt: 0,
      headBob: 0,
      vHeadBob: 0,

      walkPhase: Math.random() * Math.PI * 2,
      idleTime: Math.random() * 10,
      blinkTimer: 1.5 + Math.random() * 3.5,
      isBlinking: false,
      happyTimer: dropIn ? 2.4 : 0,
      zoomiesTimer: 0,
      sleepZTimer: 0.6 + Math.random() * 1.2,
      wanderingTimer: 1.8 + Math.random() * 5,
      stepPuffCooldown: 0,

      raceSpeed: 0.32 * genes.raceBurst,
      baseSpeed: genes.baseSpeed,
      speechTimer: null,
      lastPetX: null,
      petStrokeAccum: 0
    };

    wrap.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      hopSinglePig(p, false, false);
      petSinglePig(p, true);
      spawnFx("sparkle", p.x, 70, 2);
      // Let negotiations.html focus the exact negotiation tied to this PetPig!
      window.dispatchEvent(new CustomEvent("petpigfarm:select-negotiation", { detail: { id: p.id } }));
    });

    wrap.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      e.stopPropagation();
      hopSinglePig(p, false, false);
      petSinglePig(p, true);
      spawnFx("sparkle", p.x, 70, 2);
      window.dispatchEvent(new CustomEvent("petpigfarm:select-negotiation", { detail: { id: p.id } }));
    });

    wrap.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      if (p.lastPetX !== null) {
        p.petStrokeAccum += Math.abs(e.clientX - p.lastPetX);
        if (p.petStrokeAccum > 70) {
          p.petStrokeAccum = 0;
          herdState.sleeping = false;
          herdState.pets += 1;
          p.happyTimer = Math.max(p.happyTimer, 2.0);
          addWobble(p, 2.6, e.clientX > p.lastPetX ? 12 : -12, 8);
          spawnFx("heart", p.x, 70, 1);
          updateHud();
        }
      }
      p.lastPetX = e.clientX;
    });

    wrap.addEventListener("pointerleave", () => {
      p.lastPetX = null;
      p.petStrokeAccum = 0;
    });

    if (dropIn) {
      spawnFx("sparkle", p.x, 60, 2);
      sayOnPig(p, `Hi! I'm ${p.shortName}!`, 2400);
    }
    return p;
  }

  function removePigActor(p) {
    window.clearTimeout(p.speechTimer);
    p.wrap.remove();
    p.shadow.remove();
  }

  /* -------------------------------------------
     Read Negotiations (Local + Server Inbox) & Sync Herd
  ------------------------------------------- */
  function readLocalNegotiations() {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  async function fetchNegotiationsList() {
    const local = readLocalNegotiations();
    const backendMeta = document.querySelector('meta[name="petpigfarm-backend"]');
    if (!/^https?:$/.test(window.location.protocol) || backendMeta?.content !== "enabled") {
      return local;
    }
    try {
      const res = await fetch("/api/proposals", { cache: "no-store" });
      if (!res.ok) return local;
      const data = await res.json();
      const serverItems = Array.isArray(data.proposals) ? data.proposals : [];
      const serverIds = new Set(serverItems.map((i) => String(i.id)));
      const localOnly = local.filter((i) => !serverIds.has(String(i.serverId || i.id)));
      return [...serverItems, ...localOnly];
    } catch (_) {
      return local;
    }
  }

  let initialSyncDone = false;

  async function syncHerdFromNegotiations({ announceNew = true } = {}) {
    const list = await fetchNegotiationsList();
    herdState.totalNegotiations = list.length;

    const targetList = list.slice(0, MAX_RENDERED_PIGS);
    const targetIds = new Set(targetList.map((n, idx) => String(n.serverId || n.id || `pig_${idx}`)));

    // Remove ONLY the exact PetPig(s) whose negotiation ID was removed (and prune their RNG genome!)
    herdState.pigs = herdState.pigs.filter((p) => {
      if (!targetIds.has(p.id)) {
        spawnFx("puff", p.x, 38, 3);
        delete herdState.genomes[p.id];
        delete herdState.positions[p.id];
        removePigActor(p);
        return false;
      }
      return true;
    });

    const existingMap = new Map(herdState.pigs.map((p) => [p.id, p]));
    let addedCount = 0;

    targetList.forEach((neg, idx) => {
      const id = String(neg.serverId || neg.id || `pig_${idx}`);
      const existing = existingMap.get(id);
      if (existing) {
        // Keep its rolled RNG genome intact while syncing updated negotiation metadata!
        const nextGenes = getOrRollPigGenes(neg, id);
        existing.genes = nextGenes;
        existing.shortName = (neg.title && String(neg.title).trim())
          ? String(neg.title).trim().slice(0, 24)
          : existing.shortName;
        existing.wrap.setAttribute("title", `${existing.shortName} (${nextGenes.palette.label} • ${nextGenes.accessory.label} • ${nextGenes.trait}${nextGenes.shiny ? " • Shiny!" : ""})`);
        existing.wrap.setAttribute("aria-label", `Pet or boop ${existing.shortName}`);
        applyHiddenNegotiationAttributes(existing.wrap, existing.shadow, neg, nextGenes, id);

        const finishedNow = nextGenes.status === "finished";
        if (finishedNow !== existing.isFinished) {
          existing.isFinished = finishedNow;
          existing.wrap.innerHTML = createPigMarkup(nextGenes.palette.body, finishedNow, nextGenes.accessory.key);
          existing.speech = existing.wrap.querySelector(".pig-speech");
          existing.headGroup = existing.wrap.querySelector(".pig-head");
          existing.earL = existing.wrap.querySelector(".pig-ear-l");
          existing.earR = existing.wrap.querySelector(".pig-ear-r");
          existing.tail = existing.wrap.querySelector(".pig-tail");
          existing.snout = existing.wrap.querySelector(".pig-snout");
          existing.eyeL = existing.wrap.querySelector(".pig-eye-l");
          existing.eyeR = existing.wrap.querySelector(".pig-eye-r");
          existing.eyesOpen = existing.wrap.querySelector(".pig-eyes-open");
          existing.eyesHappy = existing.wrap.querySelector(".pig-eyes-happy");
          existing.eyesSleep = existing.wrap.querySelector(".pig-eyes-sleep");
          existing.cheeks = existing.wrap.querySelector(".pig-cheeks");
          existing.legFL = existing.wrap.querySelector(".pig-leg-fl");
          existing.legFR = existing.wrap.querySelector(".pig-leg-fr");
          existing.legBL = existing.wrap.querySelector(".pig-leg-bl");
          existing.legBR = existing.wrap.querySelector(".pig-leg-br");
        }
        return;
      }

      const dropIn = initialSyncDone && announceNew;
      const actor = createPigActor(neg, idx, dropIn);
      herdState.pigs.push(actor);
      addedCount += 1;
    });

    if (addedCount > 0 && initialSyncDone && announceNew) {
      if (herdState.tucked) applyTucked(false);
      herdState.mood = herdState.totalNegotiations >= 6 ? "Getting stuffed!" : "New PetPig!";
      playOink(1.12);
    } else if (herdState.totalNegotiations > 0 && herdState.mood === "Empty pasture") {
      herdState.mood = "Vibing";
    }

    initialSyncDone = true;
    syncDockMetrics();
    updateHud();
    saveMeta();
  }

  // Listen for live negotiation add/delete/update events from script.js & negotiations.js!
  window.addEventListener("petpigfarm:negotiations-changed", () => {
    syncHerdFromNegotiations({ announceNew: true });
  });
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_SAVED_KEY) {
      syncHerdFromNegotiations({ announceNew: true });
    }
  });

  /* -------------------------------------------
     Herd Actions & THE TREAT RACE!
  ------------------------------------------- */
  function ensureHasPigs() {
    if (herdState.pigs.length > 0) return true;
    if (herdState.tucked) applyTucked(false);
    if (emptyPrompt) {
      emptyPrompt.classList.remove("nudge");
      void emptyPrompt.offsetWidth;
      emptyPrompt.classList.add("nudge");
    }
    return false;
  }

  function startTreatRace(targetNormX) {
    if (!ensureHasPigs()) return;
    if (herdState.tucked) applyTucked(false);
    herdState.sleeping = false;

    if (herdState.treat?.el) herdState.treat.el.remove();

    // Pick a spot away from the average pig X so it's a proper fun race!
    const avgX = herdState.pigs.reduce((s, p) => s + p.x, 0) / herdState.pigs.length;
    const nx = typeof targetNormX === "number"
      ? Math.max(0.08, Math.min(0.92, targetNormX))
      : (avgX > 0.5 ? 0.1 + Math.random() * 0.22 : 0.68 + Math.random() * 0.22);

    const berry = document.createElement("div");
    berry.className = "pig-treat-berry";
    berry.style.left = `${(nx * 100).toFixed(2)}%`;
    berry.innerHTML = `<span class="berry-shine"></span>`;
    fxLayer.appendChild(berry);

    herdState.treat = { x: nx, el: berry, raceStartedAt: performance.now() };
    herdState.mood = herdState.pigs.length > 1 ? "Treat Race!" : "Snack radar!";

    // Every PetPig races using its hidden negotiation speed trait + fresh race excitement!
    herdState.pigs.forEach((p, i) => {
      p.targetX = nx;
      p.zoomiesTimer = 0;
      p.happyTimer = 2.6;
      p.raceSpeed = (0.27 + Math.random() * 0.22) * (p.speedMul || 1);
      addWobble(p, -3.2, (nx > p.x ? 20 : -20), -10);
      if (i === 0) {
        sayOnPig(p, herdState.pigs.length > 1 ? "Treat race!! Go!!" : "Ooh, a cloud berry!", 1600);
      }
    });

    playOink(1.22);
    updateHud();
  }

  function finishTreatRace(winner) {
    if (!herdState.treat) return;
    if (herdState.treat.el) herdState.treat.el.remove();
    herdState.treat = null;
    herdState.treats += 1;
    herdState.mood = herdState.pigs.length > 1 ? "Winner!" : "Yummy!";

    // Winner celebrates with mega wobble hop + hearts + sparkles!
    hopSinglePig(winner, true, false);
    addWobble(winner, 5.5, 24, 16);
    winner.happyTimer = 3.4;
    spawnFx("heart", winner.x, 76, 3);
    spawnFx("sparkle", winner.x, 74, 3);
    playNom();
    sayOnPig(
      winner,
      herdState.pigs.length > 1 ? `${winner.shortName} wins! Nom!` : "Nom nom! Best berry!",
      2600
    );

    // Runners-up skid to a cute wobbly stop & cheer!
    const runnerLines = ["So close!", "Next time!", "Share pls!", "Oink!"];
    let runnerIdx = 0;
    for (const p of herdState.pigs) {
      if (p === winner) continue;
      p.targetX = Math.max(0.08, Math.min(0.92, p.x + Math.sign(p.vx || 1) * 0.03));
      addWobble(p, 3.0, (Math.random() - 0.5) * 26, 8);
      if (runnerIdx < 2) {
        sayOnPig(p, runnerLines[(runnerIdx + herdState.treats) % runnerLines.length], 1700);
      }
      runnerIdx += 1;
    }

    updateHud();
    saveMeta();
  }

  function herdPet() {
    if (!ensureHasPigs()) return;
    const pick = herdState.pigs[herdState.pets % herdState.pigs.length];
    petSinglePig(pick, true);
  }

  function herdHopWave() {
    if (!ensureHasPigs()) return;
    if (herdState.tucked) applyTucked(false);
    herdState.sleeping = false;
    herdState.mood = "Boingy!";
    const sorted = [...herdState.pigs].sort((a, b) => a.x - b.x);
    sorted.forEach((p, idx) => {
      window.setTimeout(() => {
        hopSinglePig(p, true, idx === 0);
        p.happyTimer = 2.0;
        if (idx === 0) sayOnPig(p, "Wobbly herd hop!", 1800);
      }, idx * 85);
    });
    updateHud();
  }

  function herdZoomies() {
    if (!ensureHasPigs()) return;
    if (herdState.tucked) applyTucked(false);
    herdState.sleeping = false;
    herdState.mood = "Zoomies!";
    herdState.pigs.forEach((p, idx) => {
      p.zoomiesTimer = 4.0 + Math.random() * 1.2;
      p.targetX = p.x > 0.5 ? 0.08 + Math.random() * 0.14 : 0.78 + Math.random() * 0.14;
      addWobble(p, -4.0, 26, -10);
      if (idx === 0) sayOnPig(p, herdState.pigs.length > 1 ? "Herd zoomies!!" : "Zoomies engaged!", 2000);
    });
    playOink(1.28);
    updateHud();
  }

  function herdToggleNap() {
    if (!ensureHasPigs()) return;
    if (herdState.tucked) applyTucked(false);
    herdState.sleeping = !herdState.sleeping;
    if (herdState.sleeping) {
      herdState.mood = "All napping";
      if (herdState.treat?.el) herdState.treat.el.remove();
      herdState.treat = null;
      herdState.pigs.forEach((p, idx) => {
        p.zoomiesTimer = 0;
        p.targetX = p.x;
        addWobble(p, 2.6, 0, 8);
        if (idx === 0) sayOnPig(p, "Cozy cloud nap... zzz", 1800);
      });
    } else {
      herdState.mood = "Awake!";
      herdState.pigs.forEach((p, idx) => {
        addWobble(p, -3.2, 16, -10);
        if (idx === 0) sayOnPig(p, "Good morning, farm!", 1800);
      });
      playOink(1.06);
    }
    updateHud();
    saveMeta();
  }

  /* -------------------------------------------
     Pointer & Button Bindings
  ------------------------------------------- */
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    herdState.pointerX = Math.max(0, Math.min(1, e.clientX / w));
    herdState.pointerY = Math.max(0, Math.min(1, e.clientY / h));
  }, { passive: true });

  // Clicking empty pasture ground calls the whole herd over on all fours!
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".pig-actor") || e.target.closest("button") || e.target.closest("a")) return;
    if (!herdState.pigs.length) return;
    const rect = stage.getBoundingClientRect();
    const nx = Math.max(0.08, Math.min(0.92, (e.clientX - rect.left) / rect.width));
    herdState.sleeping = false;
    herdState.mood = "Trotting";

    const spread = Math.min(0.18, herdState.pigs.length * 0.025);
    herdState.pigs.forEach((p, i) => {
      const offset = herdState.pigs.length > 1
        ? ((i / (herdState.pigs.length - 1)) - 0.5) * spread * 2
        : 0;
      p.zoomiesTimer = 0;
      p.targetX = Math.max(0.07, Math.min(0.93, nx + offset));
      p.wanderingTimer = 5.5 + Math.random() * 2.5;
      addWobble(p, 2.0, p.targetX > p.x ? 12 : -12, 6);
    });

    const tap = document.createElement("span");
    tap.className = "pasture-tap-ring";
    tap.style.left = `${(nx * 100).toFixed(2)}%`;
    fxLayer.appendChild(tap);
    window.setTimeout(() => tap.remove(), 520);
    updateHud();
  });

  document.getElementById("pigBtnPet")?.addEventListener("click", herdPet);
  document.getElementById("pigBtnTreat")?.addEventListener("click", () => startTreatRace());
  document.getElementById("pigBtnHop")?.addEventListener("click", herdHopWave);
  document.getElementById("pigBtnZoomies")?.addEventListener("click", herdZoomies);
  document.getElementById("pigBtnNap")?.addEventListener("click", herdToggleNap);
  tuckBtn?.addEventListener("click", () => applyTucked(!herdState.tucked));

  /* -------------------------------------------
     Main 60fps Herd Spring-Physics & Race Loop
  ------------------------------------------- */
  let lastTs = performance.now();

  function tick(now) {
    if (document.hidden || (herdState.tucked && !herdState.treat) || herdState.pigs.length === 0) {
      lastTs = now;
      requestAnimationFrame(tick);
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;

    let winner = null;
    const isRacing = Boolean(herdState.treat);

    for (const p of herdState.pigs) {
      p.idleTime += dt;

      if (!herdState.sleeping) {
        if (isRacing) {
          p.targetX = herdState.treat.x;
        } else if (p.zoomiesTimer > 0) {
          p.zoomiesTimer -= dt;
          if (Math.abs(p.targetX - p.x) < 0.04) {
            p.targetX = p.x > 0.5 ? 0.08 + Math.random() * 0.14 : 0.78 + Math.random() * 0.14;
            addWobble(p, 3.2, p.targetX > p.x ? 20 : -20, 10);
            if (Math.random() > 0.55 && p.y >= 0) p.vy = -165;
          }
        } else {
          p.wanderingTimer -= dt;
          if (p.wanderingTimer <= 0) {
            p.wanderingTimer = 3.6 + Math.random() * 5.2;
            p.targetX = 0.08 + Math.random() * 0.84;
          }
        }
      }

      const dx = p.targetX - p.x;
      const isMoving = !herdState.sleeping && Math.abs(dx) > 0.01;
      const maxSpeed = isRacing
        ? p.raceSpeed
        : (p.zoomiesTimer > 0 ? 0.46 : p.baseSpeed);

      if (isMoving) {
        const dir = Math.sign(dx);
        if (dir !== p.facing) {
          p.facing = dir;
          addWobble(p, 1.8, dir * 12, 5);
        }
        const accel = isRacing ? 10 : 7.5;
        const desiredVx = Math.max(-maxSpeed, Math.min(maxSpeed, dx * (isRacing ? 5.5 : (p.zoomiesTimer > 0 ? 3.2 : 1.75))));
        p.vx += (desiredVx - p.vx) * Math.min(1, dt * accel);
        p.x = Math.max(0.06, Math.min(0.94, p.x + p.vx * dt));
        p.walkPhase += dt * (isRacing ? 20 : (p.zoomiesTimer > 0 ? 18 : 11));

        // Little racing hop bursts during treat races!
        if (isRacing && p.y >= 0 && Math.random() < dt * 1.4) {
          p.vy = -140 - Math.random() * 60;
        }

        p.stepPuffCooldown -= dt;
        if (p.stepPuffCooldown <= 0 && p.y >= -2) {
          p.stepPuffCooldown = isRacing ? 0.15 : (p.zoomiesTimer > 0 ? 0.18 : 0.42);
          if (herdState.pigs.length <= 10 || Math.random() < 0.45) {
            spawnFx("puff", p.x - p.facing * 0.02, 10, 1);
          }
        }
      } else {
        p.vx *= Math.pow(0.05, dt);
        if (Math.abs(p.vx) < 0.002) p.vx = 0;
      }

      // Check Treat Race finish line!
      if (isRacing && !winner && Math.abs(herdState.treat.x - p.x) < 0.036) {
        winner = p;
      }

      // Vertical hop physics
      if (p.y < 0 || p.vy !== 0) {
        p.vy += 1200 * dt;
        p.y += p.vy * dt;
        if (p.y >= 0) {
          p.y = 0;
          const impact = Math.min(6, Math.abs(p.vy) / 60);
          p.vy = 0;
          addWobble(p, impact, (Math.random() - 0.5) * 18, impact * 2.1);
        }
      }

      // Spring-damper jelly wobble
      p.vSquash += (-135 * p.squash - 9.5 * p.vSquash) * dt;
      p.squash += p.vSquash * dt;

      p.vTilt += (-110 * p.tilt - 8.5 * p.vTilt) * dt;
      p.tilt += p.vTilt * dt;

      p.vHeadBob += (-120 * p.headBob - 9.2 * p.vHeadBob) * dt;
      p.headBob += p.vHeadBob * dt;

      if (p.happyTimer > 0) p.happyTimer -= dt;

      if (herdState.sleeping) {
        p.sleepZTimer -= dt;
        if (p.sleepZTimer <= 0) {
          p.sleepZTimer = 1.4 + Math.random() * 0.9;
          if (herdState.pigs.length <= 6 || Math.random() < 0.35) {
            spawnFx("zzz", p.x + p.facing * 0.02, 78, 1);
          }
        }
      } else {
        p.blinkTimer -= dt;
        if (p.blinkTimer <= 0) {
          if (p.isBlinking) {
            p.isBlinking = false;
            p.blinkTimer = 2.2 + Math.random() * 3.6;
          } else {
            p.isBlinking = true;
            p.blinkTimer = 0.13;
          }
        }
      }

      // Render GPU transform
      const breath = reducedMotion ? 0 : Math.sin(p.idleTime * (herdState.sleeping ? 1.8 : 3.1)) * (herdState.sleeping ? 0.032 : 0.02);
      const gaitBounce = isMoving ? Math.abs(Math.sin(p.walkPhase)) * (isRacing ? -5.2 : -3.8) : 0;
      const gaitWobble = isMoving ? Math.sin(p.walkPhase) * (isRacing ? 5.2 : 3.6) : Math.sin(p.idleTime * 2.3) * 1.1;

      const wf = p.wobbleFactor || 1;
      const sx = (1 + p.squash * 0.06 * wf + breath) * p.scaleBase * p.facing;
      const sy = (1 - p.squash * 0.055 * wf - breath * 0.7) * p.scaleBase;
      const totalRot = (p.tilt * 0.28 * wf + gaitWobble * wf) * p.facing;
      const sleepSink = herdState.sleeping ? 5 : 0;
      const xPx = p.x * stageWidth;

      p.wrap.style.transform = `translate3d(${(xPx - p.actorWidth * 0.5).toFixed(1)}px, ${(p.y + gaitBounce + sleepSink).toFixed(1)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)}) rotate(${totalRot.toFixed(2)}deg)`;

      if (p.speech) {
        let bubbleShift = -50;
        if (p.x > 0.72) bubbleShift = -50 - (p.x - 0.72) * 145 * p.facing;
        else if (p.x < 0.28) bubbleShift = -50 + (0.28 - p.x) * 145 * p.facing;
        p.speech.style.transform = `translateX(${bubbleShift.toFixed(1)}%) scaleX(${p.facing})`;
      }

      const hopRatio = Math.max(0.55, 1 + p.y / 170);
      p.shadow.style.transform = `translate3d(${(xPx - p.shadowWidth * 0.5).toFixed(1)}px, 0, 0) scale(${(hopRatio * p.scaleBase * (1 + p.squash * 0.04)).toFixed(3)}, ${(hopRatio * p.scaleBase).toFixed(3)})`;
      p.shadow.style.opacity = String(Math.max(0.2, 0.46 * hopRatio));

      // All-fours leg gait
      const swing = isMoving ? (isRacing ? 24 : (p.zoomiesTimer > 0 ? 20 : 14)) : 0;
      const flAng = herdState.sleeping ? 16 : Math.sin(p.walkPhase) * swing;
      const brAng = herdState.sleeping ? -16 : Math.sin(p.walkPhase) * swing;
      const frAng = herdState.sleeping ? 12 : Math.sin(p.walkPhase + Math.PI) * swing;
      const blAng = herdState.sleeping ? -12 : Math.sin(p.walkPhase + Math.PI) * swing;

      if (p.legFL) p.legFL.setAttribute("transform", `rotate(${flAng.toFixed(1)} 143 142)`);
      if (p.legFR) p.legFR.setAttribute("transform", `rotate(${frAng.toFixed(1)} 158 140)`);
      if (p.legBL) p.legBL.setAttribute("transform", `rotate(${blAng.toFixed(1)} 77 141)`);
      if (p.legBR) p.legBR.setAttribute("transform", `rotate(${brAng.toFixed(1)} 98 140)`);

      const headRot = p.headBob * 0.14 + (isMoving ? Math.cos(p.walkPhase) * 1.6 : Math.sin(p.idleTime * 2.6) * 0.8);
      if (p.headGroup) p.headGroup.setAttribute("transform", `rotate(${headRot.toFixed(2)} 168 104)`);

      const earWiggle = Math.sin(p.idleTime * 4.2) * 3.5 + p.vSquash * 1.8 + (isMoving ? Math.sin(p.walkPhase - 0.6) * 8 : 0);
      if (p.earL) p.earL.setAttribute("transform", `rotate(${(-earWiggle).toFixed(1)} 142 74)`);
      if (p.earR) p.earR.setAttribute("transform", `rotate(${(earWiggle * 0.85).toFixed(1)} 184 70)`);

      const tailSpeed = p.happyTimer > 0 || p.zoomiesTimer > 0 || isRacing ? 16 : 5.2;
      const tailAmp = herdState.sleeping ? 2 : (p.happyTimer > 0 || isRacing ? 16 : 7);
      if (p.tail) p.tail.setAttribute("transform", `rotate(${(Math.sin(p.idleTime * tailSpeed) * tailAmp).toFixed(1)} 55 106)`);

      if (p.snout) {
        const sniff = herdState.sleeping ? 0 : Math.sin(p.idleTime * 6.5) * 1.0;
        p.snout.setAttribute("transform", `translate(0 ${sniff.toFixed(2)})`);
      }

      const showHappy = !herdState.sleeping && (p.happyTimer > 0 || p.zoomiesTimer > 0 || isRacing);
      if (p.eyesOpen) p.eyesOpen.style.display = !herdState.sleeping && !showHappy && !p.isBlinking ? "inline" : "none";
      if (p.eyesHappy) p.eyesHappy.style.display = showHappy ? "inline" : "none";
      if (p.eyesSleep) p.eyesSleep.style.display = herdState.sleeping || p.isBlinking ? "inline" : "none";
      if (p.cheeks) p.cheeks.style.opacity = showHappy ? "0.95" : "0.68";

      if (!herdState.sleeping && !showHappy && p.eyeL && p.eyeR) {
        const lookX = ((herdState.pointerX - p.x) * p.facing) * 3.2;
        const lookY = (herdState.pointerY - 0.85) * 2.4;
        const cx = Math.max(-2.6, Math.min(2.6, lookX));
        const cy = Math.max(-2.2, Math.min(1.6, lookY));
        p.eyeL.setAttribute("transform", `translate(${cx.toFixed(2)} ${cy.toFixed(2)})`);
        p.eyeR.setAttribute("transform", `translate(${cx.toFixed(2)} ${cy.toFixed(2)})`);
      }
    }

    if (winner) {
      finishTreatRace(winner);
    }

    requestAnimationFrame(tick);
  }

  // Highlight/hop a specific PetPig when its negotiation is selected on negotiations.html
  window.addEventListener("petpigfarm:highlight-pig", (e) => {
    const id = e.detail?.id;
    herdState.pigs.forEach((p) => {
      const match = p.id === id;
      p.wrap.classList.toggle("is-linked", match);
      if (match) {
        hopSinglePig(p, false, false);
        sayOnPig(p, `${p.shortName}!`, 1400);
      }
    });
  });

  applyTucked(herdState.tucked);
  syncHerdFromNegotiations({ announceNew: false });
  requestAnimationFrame(tick);
})();
