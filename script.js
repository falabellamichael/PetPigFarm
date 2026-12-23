(() => {
  "use strict";

  /* -------------------------------------------
     Data Catalogs (Single Source of Truth)
  ------------------------------------------- */
  const SERVICE_META = {
    workflows: { label: "Custom Scenarios & Workflows", short: "Workflows" },
    harness: { label: "AI Harness / App Engine", short: "AI Harness" },
    config: { label: "AI Model Config & Presets", short: "Model Config" },
    finetune: { label: "Custom Model Fine-Tuning", short: "Fine-Tuning" },
    saas: { label: "Bespoke Mini-SaaS / Dashboard", short: "Mini-SaaS" },
    advisory: { label: "Architecture / Setup Rescue", short: "Advisory" },
    reach: { label: "REACH Plus AI Setup (SignalREACH CAD $25/mo Unlimited)", short: "REACH Plus AI" }
  };

  const VM_META = {
    byo: { label: "None / My Infra", rhythmBonus: 0, note: "Runs on your own cloud or local hardware" },
    sandbox: { label: "Tiny Sandbox VM", rhythmBonus: 0, note: "Side-hosted testbed & cron runner" },
    modest: { label: "Modest App VM", rhythmBonus: 0, note: "Right-sized host for small app or harness" },
    "ai-sidecar": { label: "AI Sidecar Slot", rhythmBonus: 1, note: "Small-batch endpoint for tuned model" },
    combo: { label: "VM + AI Sidecar", rhythmBonus: 1, note: "Cozy starter box paired with model slot" },
    resolvo: { label: "Resolvo Cloud Partner", rhythmBonus: 1, note: "Big VPS, LXC containers, dedicated bare-metal, colocation & web hosting via resolvocloud.com (99.9% SLA, UK & Norway)" }
  };

  const COLLAB_META = {
    sprint: { label: "One-Off Sprint", rhythm: "1–2 weeks", levers: "Scope & feature trim" },
    retainer: { label: "Cozy Retainer", rhythm: "Ongoing monthly", levers: "Hours & priority queue" },
    pair: { label: "Pair-Build & Handoff", rhythm: "1–3 weeks", levers: "Docs & live pairing" },
    experiment: { label: "Weird Experiment", rhythm: "Few days–1 wk", levers: "Prototype simplicity" }
  };

  const BUDGET_META = {
    1: {
      badge: "Scrappy Deal",
      label: "Scrappy & Trade-Off Friendly — trim scope to fit tight budgets",
      levers: "Tighter scope, flexible pace"
    },
    2: {
      badge: "Negotiable",
      label: "Flexible Middle — balanced scope, pacing & honest pricing",
      levers: "Scope & handoff mix"
    },
    3: {
      badge: "Full Cozy",
      label: "Standard Studio — polished build, eval checks & clean docs",
      levers: "Polish & side hosting"
    },
    4: {
      badge: "Custom Haggle",
      label: "Let's Talk — unusual trades, bundles, or phased milestones",
      levers: "Custom milestone plan"
    }
  };

  const SCENARIOS = [
    {
      id: "triage-harness",
      icon: "workflow",
      title: "Multi-Tool Triage Harness",
      categories: ["harness", "workflows"],
      stripe: "s-blurple",
      footprint: "Modest App VM or BYO",
      summary: "An AI harness engine that routes messy incoming tickets, calls safe lookup tools, retries flaky responses, and hands edge cases to a human.",
      tags: ["Harness Engine", "Tool Loops", "Guardrails"],
      flow: ["Incoming Event", "Context Packer", "Tool-Call Engine", "Schema Check", "Human Queue"],
      deliverables: [
        "Custom harness runtime with structured output validation",
        "Retry, timeout, and fallback routing rules",
        "Small eval suite with real sample cases"
      ],
      negotiable: "Can deploy to your existing box or pair with a modest PetPigFarm app VM.",
      preset: { services: ["harness", "workflows"], vm: "modest", collab: "sprint" }
    },
    {
      id: "tuned-support-model",
      icon: "flask-conical",
      title: "Niche Fine-Tuned Tone Model",
      categories: ["finetune", "side-vm"],
      stripe: "s-pink",
      footprint: "AI Sidecar Slot",
      summary: "Take a compact open model, tune its decoding config, then run a focused LoRA fine-tune so it speaks your exact domain style without bloating prompts.",
      tags: ["LoRA / SFT", "Dataset Prep", "Eval Scorecard"],
      flow: ["Raw Examples", "Clean Dataset", "LoRA Fine-Tune", "Side-by-Side Eval", "Sidecar Endpoint"],
      deliverables: [
        "Curated training dataset format & cleanup script",
        "Reproducible adapter weights & config preset",
        "Before/after accuracy & tone comparison notes"
      ],
      negotiable: "You keep the adapter weights and configs—run them locally or on a small sidecar slot.",
      preset: { services: ["finetune", "config"], vm: "ai-sidecar", collab: "sprint" }
    },
    {
      id: "nightly-glue-flow",
      icon: "droplets",
      title: "Nightly Data-to-Webhook Workflow",
      categories: ["workflows", "side-vm"],
      stripe: "s-mix",
      footprint: "Tiny Sandbox VM",
      summary: "A tidy automated scenario that pulls updates across three mismatched APIs, summarizes what changed, and fires clean Slack/Discord/webhook cards.",
      tags: ["Automation", "Webhooks", "API Glue"],
      flow: ["Cron Trigger", "API Fetchers", "Diff & Summarize", "Retry Queue", "Digest Webhook"],
      deliverables: [
        "Idempotent workflow engine with clear logs",
        "Configurable schedule & failure alerts",
        "One-command restart & backup notes"
      ],
      negotiable: "Great starter project for a tiny sandbox VM or a quick one-week sprint.",
      preset: { services: ["workflows", "saas"], vm: "sandbox", collab: "experiment" }
    },
    {
      id: "config-pack-rescue",
      icon: "sliders-horizontal",
      title: "Local AI Config & Prompt Rescue",
      categories: ["finetune", "harness"],
      stripe: "s-blurple",
      footprint: "Zero VM Needed",
      summary: "Before paying for fine-tuning, we untangle your model selection, quantization level, sampling knobs, and system prompts so responses stop wandering.",
      tags: ["Model Config", "Quant Tuning", "BYO Hardware"],
      flow: ["Audit Current Setup", "Benchmark Quant/Base", "Dial Sampling Knobs", "Lock Presets"],
      deliverables: [
        "Side-by-side preset matrix for speed vs. quality",
        "Drop-in config files for your local or API harness",
        "Short handoff call showing how to tweak safely"
      ],
      negotiable: "Ideal as a scrappy advisory sprint on your own hardware or cloud.",
      preset: { services: ["config", "advisory"], vm: "byo", collab: "pair" }
    },
    {
      id: "mini-saas-console",
      icon: "layout-dashboard",
      title: "Internal Mini-SaaS Control Panel",
      categories: ["workflows", "side-vm"],
      stripe: "s-pink",
      footprint: "Modest App VM",
      summary: "Replace five chaotic spreadsheets and CLI scripts with one bubbly, permission-safe web dashboard wired straight to your custom scenarios.",
      tags: ["Bespoke SaaS", "Web Console", "Simple Hosting"],
      flow: ["Auth Gate", "Action Console", "Job Runner", "Live Status Logs"],
      deliverables: [
        "Lightweight responsive dashboard UI",
        "API endpoints wired to your existing scripts/workflows",
        "Deployment bundle ready for modest VMs"
      ],
      negotiable: "Start with 2–3 core views first and expand later on a cozy retainer.",
      preset: { services: ["saas", "workflows"], vm: "modest", collab: "retainer" }
    },
    {
      id: "eval-sandbox-rig",
      icon: "puzzle",
      title: "AI Harness Eval & Replay Rig",
      categories: ["harness", "finetune"],
      stripe: "s-mix",
      footprint: "VM + AI Sidecar",
      summary: "A repeatable replay harness that runs your app scenarios across candidate models and configs so upgrades never silently break your workflow.",
      tags: ["Eval Harness", "Replay Logs", "Regression Check"],
      flow: ["Golden Cases", "Model/Config Matrix", "Harness Replay", "Diff Report"],
      deliverables: [
        "Automated replay runner for prompts & tool traces",
        "Simple readable pass/fail & latency scorecard",
        "CI-friendly CLI hook & optional web view"
      ],
      negotiable: "Run it locally whenever you tweak prompts, or bundle with our starter VM + sidecar.",
      preset: { services: ["harness", "config"], vm: "combo", collab: "pair" }
    }
  ];

  const FARM_STALLS = {
    models: [
      {
        icon: "zap",
        name: "Fast Router Models",
        tag: "Routing & Triage",
        desc: "Compact, low-latency models tuned to classify, route, tag, and gate work before calling heavier models.",
        service: "config",
        note: "fast router/classifier model"
      },
      {
        icon: "home",
        name: "Local & Quantized Builds",
        tag: "GGUF / EXL2 / MLX",
        desc: "Right-sized quantized picks with dialed context windows and sampling presets for modest or BYO boxes.",
        service: "config",
        note: "quantized local model configs"
      },
      {
        icon: "flask-conical",
        name: "LoRA & SFT Adapters",
        tag: "Fine-Tuned",
        desc: "Focused domain adapters trained on curated examples so your model speaks your exact tone and schema.",
        service: "finetune",
        note: "custom LoRA/SFT fine-tuned adapter"
      },
      {
        icon: "package",
        name: "Structured Output Specialists",
        tag: "JSON & Tools",
        desc: "Models tuned and prompted specifically for reliable tool calls, extraction, and strict schema validation.",
        service: "config",
        note: "structured-output/tool-calling model setup"
      },
      {
        icon: "repeat",
        name: "Multi-Model Fallback Pairs",
        tag: "Hybrid Mix",
        desc: "Combine cheap/local primaries with stronger backup models so workflows stay resilient and affordable.",
        service: "harness",
        note: "multi-model router with fallback chain"
      },
      {
        icon: "eye",
        name: "Multimodal & Niche Models",
        tag: "Vision / Audio / Embed",
        desc: "Embedding models, document readers, and specialty helpers wired right into your broader workflow farm.",
        service: "config",
        note: "embedding/multimodal specialty model"
      }
    ],
    engines: [
      {
        icon: "workflow",
        name: "Agentic Harness Engines",
        tag: "Tool Loops",
        desc: "Predictable runtime loops handling tool dispatch, retries, state snapshots, timeouts, and guardrails.",
        service: "harness",
        note: "agentic harness engine"
      },
      {
        icon: "git-branch",
        name: "Workflow & Scenario Runners",
        tag: "Orchestration",
        desc: "Branching step engines, cron schedules, webhook relays, and human-in-the-loop checkpoints.",
        service: "workflows",
        note: "custom workflow orchestration engine"
      },
      {
        icon: "bar-chart-3",
        name: "Eval & Replay Engines",
        tag: "Testing",
        desc: "Replay real scenarios across multiple models and configs side-by-side before shipping changes.",
        service: "harness",
        note: "eval & replay harness engine"
      },
      {
        icon: "brain",
        name: "Context & Memory Packers",
        tag: "RAG / Prompting",
        desc: "Lean retrieval, chunking, and prompt-assembly engines that keep token budgets calm and accurate.",
        service: "harness",
        note: "context-packing & retrieval engine"
      },
      {
        icon: "inbox",
        name: "Queue & Event Workers",
        tag: "Async Glue",
        desc: "Background job engines for rate-limited APIs, batch runs, dead-letter retries, and clean observability.",
        service: "workflows",
        note: "queue/worker event engine"
      },
      {
        icon: "monitor",
        name: "Lightweight App Runtimes",
        tag: "Mini-SaaS",
        desc: "Small web/API engines powering internal control panels, trigger forms, and live job status boards.",
        service: "saas",
        note: "lightweight mini-SaaS app runtime"
      }
    ],
    services: [
      {
        icon: "map",
        name: "Scenario Design & Mapping",
        tag: "Discovery",
        desc: "Turn messy manual routines or wild product ideas into clean, step-by-step automations and specs.",
        service: "workflows",
        note: "custom scenario design"
      },
      {
        icon: "sliders-horizontal",
        name: "Model Config & Benchmarking",
        tag: "Optimization",
        desc: "Compare multiple base models, decoding settings, prompts, and quant levels to find your sweet spot.",
        service: "config",
        note: "multi-model config benchmarking"
      },
      {
        icon: "sparkles",
        name: "Dataset Prep & Fine-Tuning",
        tag: "Training",
        desc: "Clean up examples, run focused LoRA/SFT runs, and ship clear before-and-after eval notes.",
        service: "finetune",
        note: "dataset cleanup & LoRA fine-tuning"
      },
      {
        icon: "plug",
        name: "Cross-App Glue & Webhooks",
        tag: "Integration",
        desc: "Stitch together mismatched APIs, bots, spreadsheets, CRMs, and internal scripts cleanly.",
        service: "workflows",
        note: "cross-app API & webhook integration"
      },
      {
        icon: "layout-dashboard",
        name: "Bespoke Mini-SaaS Builds",
        tag: "Interfaces",
        desc: "Friendly dashboards and operator consoles so non-terminal teammates can steer your engines.",
        service: "saas",
        note: "custom operator dashboard / mini-SaaS"
      },
      {
        icon: "stethoscope",
        name: "Rescue, Audits & Retainers",
        tag: "Ongoing",
        desc: "Untangle brittle AI setups, swap models/engines as tech shifts, or pair-build alongside your team.",
        service: "advisory",
        note: "architecture audit & ongoing tuning"
      }
    ]
  };

  const PIG_QUIPS = [
    { text: "Oink! Tending many models, engines & services", icon: "cloud" },
    { text: "Boop accepted. +10% blurple sparkle", icon: "sparkles" },
    { text: "A farm of choices, a cozy cloud of comfort", icon: "heart" },
    { text: "Mix three engines & two models? We can haggle!", icon: "smile" },
    { text: "Pink cloud vibes & multi-model harness plumbing", icon: "droplets" }
  ];

  const STORAGE_DRAFT_KEY = "petpigfarm_deal_draft_v1";
  const STORAGE_SAVED_KEY = "petpigfarm_saved_sketches_v1";
  const STORAGE_THEME_KEY = "petpigfarm_theme_v1";

  /* -------------------------------------------
     State
  ------------------------------------------- */
  const state = {
    services: ["workflows"],
    vm: "byo",
    collab: "sprint",
    budget: 2,
    name: "",
    contact: "",
    idea: "",
    activeFilter: "all",
    activeFarmTab: "models"
  };

  /* -------------------------------------------
     DOM Helpers
  ------------------------------------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function renderIcons(root) {
    if (!window.lucide?.createIcons) return;
    if (root) {
      window.lucide.createIcons({ root });
    } else {
      window.lucide.createIcons();
    }
  }

  function showToast(message, iconName = "sparkles") {
    const stack = $("#toastStack");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<i data-lucide="${escapeHtml(iconName)}" aria-hidden="true"></i><span>${escapeHtml(message)}</span>`;
    stack.appendChild(toast);
    renderIcons(toast);
    window.setTimeout(() => {
      toast.remove();
    }, 3250);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* -------------------------------------------
     Theme Toggle (Day Cloud / Twilight Cloud)
  ------------------------------------------- */
  function applyTheme(theme) {
    const next = theme === "twilight" ? "twilight" : "day";
    document.documentElement.setAttribute("data-theme", next);
    const icon = $("#themeIcon");
    const label = $(".theme-label");
    const toggleBtn = $("#themeToggle");
    if (icon) {
      icon.innerHTML = `<i data-lucide="${next === "twilight" ? "sun" : "moon"}"></i>`;
      renderIcons(icon);
    }
    if (label) label.textContent = next === "twilight" ? "Day Cloud" : "Twilight";
    if (toggleBtn) toggleBtn.setAttribute("aria-pressed", String(next === "twilight"));
    try {
      localStorage.setItem(STORAGE_THEME_KEY, next);
    } catch (_) {
      /* ignore storage errors */
    }
  }

  function initTheme() {
    let saved = "day";
    try {
      saved = localStorage.getItem(STORAGE_THEME_KEY) || "day";
    } catch (_) {
      saved = "day";
    }
    applyTheme(saved);
    $("#themeToggle").addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "twilight" ? "day" : "twilight";
      applyTheme(next);
      showToast(next === "twilight" ? "Twilight cloud mode enabled" : "Cotton-candy day mode enabled", next === "twilight" ? "moon" : "cloud");
    });
  }

  /* -------------------------------------------
     Mobile Navigation Drawer
  ------------------------------------------- */
  function initMobileNav() {
    const toggle = $("#mobileToggle");
    const drawer = $("#mobileDrawer");
    const closeDrawer = () => {
      drawer.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    };
    toggle.addEventListener("click", () => {
      const isOpen = !drawer.hidden;
      drawer.hidden = isOpen;
      toggle.setAttribute("aria-expanded", String(!isOpen));
    });
    $$("a", drawer).forEach((link) => link.addEventListener("click", closeDrawer));
    window.addEventListener("resize", () => {
      if (window.innerWidth > 980) closeDrawer();
    });

    // Desktop attached Negotiate dropdown (click + hover)
    $$("[data-nav-dropdown]").forEach((dd) => {
      const trigger = $(".nav-dropdown-trigger", dd);
      const menu = $(".nav-dropdown-menu", dd);
      if (!trigger || !menu) return;

      let hoverOpenedAt = 0;
      const setOpen = (open) => {
        dd.classList.toggle("open", open);
        menu.hidden = !open;
        trigger.setAttribute("aria-expanded", String(open));
      };

      trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!menu.hidden && Date.now() - hoverOpenedAt < 350) {
          hoverOpenedAt = 0;
          return;
        }
        setOpen(menu.hidden);
      });
      dd.addEventListener("mouseenter", () => {
        if (menu.hidden) hoverOpenedAt = Date.now();
        setOpen(true);
      });
      dd.addEventListener("mouseleave", () => {
        hoverOpenedAt = 0;
        setOpen(false);
      });
      $$("a", menu).forEach((item) => item.addEventListener("click", () => setOpen(false)));
      document.addEventListener("click", (e) => {
        if (!dd.contains(e.target)) setOpen(false);
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") setOpen(false);
      });
    });

    // Mobile drawer collapsible Negotiate submenu
    $$("[data-drawer-toggle]").forEach((btn) => {
      const submenu = btn.nextElementSibling;
      if (!submenu) return;
      btn.addEventListener("click", () => {
        const open = submenu.hidden;
        submenu.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
      });
    });
  }

  /* -------------------------------------------
     Interactive Mascot Boop Easter Egg
  ------------------------------------------- */
  function initMascot() {
    const btn = $("#mascotBtn");
    const burstLayer = $("#burstLayer");
    let quipIndex = 0;
    const burstIcons = ["cloud", "heart", "sparkles", "star", "zap", "smile"];

    btn.addEventListener("click", () => {
      btn.classList.remove("boop");
      void btn.offsetWidth; // trigger reflow to replay animation
      btn.classList.add("boop");

      // Spawn playful floating cloud/heart burst
      for (let i = 0; i < 8; i++) {
        const p = document.createElement("span");
        p.className = "burst-particle";
        const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.45;
        const dist = 105 + Math.random() * 85;
        p.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
        p.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
        p.style.setProperty("--rot", `${(Math.random() - 0.5) * 44}deg`);
        p.innerHTML = `<i data-lucide="${burstIcons[i % burstIcons.length]}"></i>`;
        burstLayer.appendChild(p);
        renderIcons(p);
        window.setTimeout(() => p.remove(), 980);
      }

      const quip = PIG_QUIPS[quipIndex % PIG_QUIPS.length];
      showToast(quip.text, quip.icon);
      quipIndex += 1;
    });
  }

  /* -------------------------------------------
     Farm Roster Explorer (Many Models / Engines / Services)
  ------------------------------------------- */
  function renderFarmStalls() {
    const grid = $("#farmStallGrid");
    if (!grid) return;
    const stalls = FARM_STALLS[state.activeFarmTab] || FARM_STALLS.models;

    grid.innerHTML = stalls.map((stall, idx) => `
      <div class="farm-stall">
        <div class="farm-stall-top">
          <span class="stall-icon-badge" aria-hidden="true"><i data-lucide="${escapeHtml(stall.icon)}"></i></span>
          <span class="footprint-pill">${escapeHtml(stall.tag)}</span>
        </div>
        <h4>${escapeHtml(stall.name)}</h4>
        <p>${escapeHtml(stall.desc)}</p>
        <button type="button" class="stall-add-btn" data-stall-tab="${state.activeFarmTab}" data-stall-idx="${idx}">
          Queue in deal <span>+</span>
        </button>
      </div>
    `).join("");
    renderIcons(grid);

    $$(".stall-add-btn", grid).forEach((btn) => {
      btn.addEventListener("click", () => {
        const list = FARM_STALLS[btn.dataset.stallTab] || [];
        const stall = list[Number(btn.dataset.stallIdx)];
        if (!stall) return;

        if (!state.services.includes(stall.service)) {
          state.services.push(stall.service);
        }
        const bullet = `- ${stall.name} (${stall.note})`;
        if (!state.idea.includes(stall.name)) {
          state.idea = state.idea.trim()
            ? `${state.idea.trim()}\n${bullet}`
            : `Farm mix I'd like to explore:\n${bullet}`;
        }
        syncBuilderUI();
        saveDraft();
        scrollToSection("#negotiate");
        showToast(`Queued "${stall.name}" into your farm deal`, "sparkles");
      });
    });
  }

  function initFarmTabs() {
    const tabs = $$(".farm-tab");
    if (!tabs.length) return;
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        state.activeFarmTab = tab.dataset.farmTab;
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", String(active));
        });
        renderFarmStalls();
      });
    });
    renderFarmStalls();
  }

  /* -------------------------------------------
     Scenarios Grid & Blueprint Modal
  ------------------------------------------- */
  function renderScenarios() {
    const grid = $("#scenariosGrid");
    const list = state.activeFilter === "all"
      ? SCENARIOS
      : SCENARIOS.filter((item) => item.categories.includes(state.activeFilter));

    grid.innerHTML = list.map((s) => `
      <article class="bubble-card scenario-card">
        <div class="scenario-stripe ${s.stripe}"></div>
        <div class="scenario-body">
          <div class="scenario-top">
            <span class="scenario-icon-badge" aria-hidden="true"><i data-lucide="${escapeHtml(s.icon)}"></i></span>
            <span class="footprint-pill">${escapeHtml(s.footprint)}</span>
          </div>
          <h3>${escapeHtml(s.title)}</h3>
          <p>${escapeHtml(s.summary)}</p>
          <div class="tag-row">
            ${s.tags.map((t) => `<span class="tiny-tag">${escapeHtml(t)}</span>`).join("")}
          </div>
          <button type="button" class="card-action-btn" data-open-scenario="${s.id}">
            Inspect blueprint <span>→</span>
          </button>
        </div>
      </article>
    `).join("");
    renderIcons(grid);

    $$("[data-open-scenario]", grid).forEach((btn) => {
      btn.addEventListener("click", () => openScenarioModal(btn.dataset.openScenario));
    });
  }

  function openScenarioModal(id) {
    const s = SCENARIOS.find((item) => item.id === id);
    if (!s) return;

    const modal = $("#scenarioModal");
    const body = $("#scenarioModalBody");

    body.innerHTML = `
      <div class="blueprint-stack">
        <div>
          <span class="section-tag">${escapeHtml(s.footprint)}</span>
          <h3 id="scenarioModalTitle" style="font-size:1.75rem;margin-top:0.6rem;display:flex;align-items:center;gap:0.55rem;"><span class="scenario-icon-badge" aria-hidden="true"><i data-lucide="${escapeHtml(s.icon)}"></i></span><span>${escapeHtml(s.title)}</span></h3>
          <p style="color:var(--text-muted);margin-top:0.45rem;">${escapeHtml(s.summary)}</p>
        </div>

        <div>
          <span class="summary-label">Typical Flow Sketch</span>
          <div class="blueprint-flow">
            ${s.flow.map((node, idx) => `
              <span class="flow-node">${escapeHtml(node)}</span>
              ${idx < s.flow.length - 1 ? `<span class="flow-arrow" aria-hidden="true">→</span>` : ""}
            `).join("")}
          </div>
        </div>

        <div>
          <span class="summary-label">What&rsquo;s Typically Included</span>
          <ul class="check-list">
            ${s.deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
          </ul>
        </div>

        <div class="side-meta">
          <span><strong>Negotiable angle:</strong> ${escapeHtml(s.negotiable)}</span>
        </div>

        <div class="modal-footer-row" style="justify-content:flex-start;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" id="loadScenarioPresetBtn">
            Start Negotiation From This →
          </button>
          <button type="button" class="btn btn-secondary" id="closeScenarioInlineBtn">Close</button>
        </div>
      </div>
    `;

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    renderIcons(body);

    $("#loadScenarioPresetBtn").addEventListener("click", () => {
      state.services = [...s.preset.services];
      state.vm = s.preset.vm;
      state.collab = s.preset.collab;
      if (!state.idea.trim()) {
        state.idea = `Interested in a custom version of "${s.title}" — let's chat about scope and side hosting options.`;
        $("#userIdea").value = state.idea;
      }
      syncBuilderUI();
      saveDraft();
      closeModal(modal);
      scrollToSection("#negotiate");
      showToast(`Loaded "${s.title}" into your deal card`, "sparkles");
    });

    $("#closeScenarioInlineBtn").addEventListener("click", () => closeModal(modal));
  }

  function closeModal(modal) {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  function initModals() {
    const scenarioModal = $("#scenarioModal");
    const savedModal = $("#savedModal");

    $("#closeScenarioModal").addEventListener("click", () => closeModal(scenarioModal));
    $("#closeSavedModal").addEventListener("click", () => closeModal(savedModal));
    $("#doneSavedBtn").addEventListener("click", () => closeModal(savedModal));

    [scenarioModal, savedModal].forEach((m) => {
      m.addEventListener("click", (e) => {
        if (e.target === m) closeModal(m);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!scenarioModal.hidden) closeModal(scenarioModal);
        if (!savedModal.hidden) closeModal(savedModal);
      }
    });
  }

  function initFilters() {
    $$(".filter-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        state.activeFilter = pill.dataset.filter;
        $$(".filter-pill").forEach((p) => {
          const active = p === pill;
          p.classList.toggle("active", active);
          p.setAttribute("aria-selected", String(active));
        });
        renderScenarios();
      });
    });
  }

  /* -------------------------------------------
     Interactive Negotiate Builder
  ------------------------------------------- */
  function buildBriefText() {
    const svcLabels = state.services.length
      ? state.services.map((k) => SERVICE_META[k]?.label || k).join(", ")
      : "Undecided / Let's brainstorm";
    const vmInfo = VM_META[state.vm];
    const collabInfo = COLLAB_META[state.collab];
    const budgetInfo = BUDGET_META[state.budget];

    const lines = [
      "PetPigFarm — Negotiable Build Sketch",
      "------------------------------------",
      `From: ${state.name.trim() || "(name optional)"} | Contact: ${state.contact.trim() || "(contact optional)"}`,
      `Services: ${svcLabels}`,
      `Side Compute: ${vmInfo.label} (${vmInfo.note})`,
      `Style: ${collabInfo.label} (~${collabInfo.rhythm})`,
      `Negotiation Vibe: ${budgetInfo.badge} — ${budgetInfo.levers}`
    ];

    if (state.idea.trim()) {
      lines.push("", "Scenario notes:", state.idea.trim());
    } else {
      lines.push("", "Scenario notes: (Add your weird workflow or AI idea here!)");
    }

    return lines.join("\n");
  }

  function computeRhythm() {
    const base = COLLAB_META[state.collab].rhythm;
    if (state.collab === "retainer") return base;
    const count = state.services.length + VM_META[state.vm].rhythmBonus;
    if (state.collab === "experiment") {
      return count >= 3 ? "1–2 weeks" : "Few days–1 wk";
    }
    if (count >= 4) return "2–4 weeks";
    return base;
  }

  function syncBuilderUI() {
    // Sync service toggles
    $$("#serviceChipGroup .toggle-chip").forEach((chip) => {
      const isSelected = state.services.includes(chip.dataset.value);
      chip.classList.toggle("selected", isSelected);
      chip.setAttribute("aria-pressed", String(isSelected));
    });

    // Sync VM choice pills
    $$("#vmChipGroup .choice-pill").forEach((pill) => {
      const isSelected = pill.dataset.value === state.vm;
      pill.classList.toggle("selected", isSelected);
      pill.setAttribute("aria-pressed", String(isSelected));
    });

    // Sync collab chips
    $$("#collabChipGroup .toggle-chip").forEach((chip) => {
      const isSelected = chip.dataset.value === state.collab;
      chip.classList.toggle("selected", isSelected);
      chip.setAttribute("aria-pressed", String(isSelected));
    });

    // Sync slider & inputs
    $("#budgetSlider").value = String(state.budget);
    $("#budgetLabelText").textContent = BUDGET_META[state.budget].label;

    if ($("#userName").value !== state.name) $("#userName").value = state.name;
    if ($("#userContact").value !== state.contact) $("#userContact").value = state.contact;
    if ($("#userIdea").value !== state.idea) $("#userIdea").value = state.idea;

    // Sync summary card
    const summaryServices = $("#summaryServices");
    const serviceCount = $("#summaryServiceCount");
    if (serviceCount) serviceCount.textContent = String(state.services.length);
    summaryServices.innerHTML = state.services.length
      ? state.services.map((k) => `<span class="summary-chip">${escapeHtml(SERVICE_META[k]?.short || k)}</span>`).join("")
      : `<span class="summary-chip">Open to suggestions</span>`;

    $("#summaryVm").textContent = VM_META[state.vm].label;
    $("#summaryCollab").textContent = COLLAB_META[state.collab].label;
    $("#summaryRhythm").textContent = computeRhythm();
    $("#summaryLevers").textContent = BUDGET_META[state.budget].levers;
    $("#dealMoodBadge").textContent = BUDGET_META[state.budget].badge;
    $("#briefPreview").textContent = buildBriefText();
  }

  function saveDraft() {
    try {
      localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify({
        services: state.services,
        vm: state.vm,
        collab: state.collab,
        budget: state.budget,
        name: state.name,
        contact: state.contact,
        idea: state.idea
      }));
    } catch (_) {
      /* ignore storage errors */
    }
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_DRAFT_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.services)) state.services = parsed.services.filter((k) => SERVICE_META[k]);
      if (VM_META[parsed.vm]) state.vm = parsed.vm;
      if (COLLAB_META[parsed.collab]) state.collab = parsed.collab;
      if (BUDGET_META[parsed.budget]) state.budget = Number(parsed.budget);
      if (typeof parsed.name === "string") state.name = parsed.name;
      if (typeof parsed.contact === "string") state.contact = parsed.contact;
      if (typeof parsed.idea === "string") state.idea = parsed.idea;
    } catch (_) {
      /* ignore malformed drafts */
    }
  }

  function getSavedSketches() {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function setSavedSketches(arr) {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(arr));
    } catch (_) {
      /* ignore */
    }
    $("#savedCount").textContent = String(arr.length);
    window.dispatchEvent(new CustomEvent("petpigfarm:negotiations-changed"));
  }

  function renderSavedModal() {
    const modal = $("#savedModal");
    const listEl = $("#savedList");
    const saved = getSavedSketches();

    if (!saved.length) {
      listEl.innerHTML = `<div class="saved-empty"><i data-lucide="cloud" class="icon-sm" aria-hidden="true"></i><span>No saved proposal sketches yet. Shape one in the Deal Builder!</span></div>`;
      renderIcons(listEl);
    } else {
      listEl.innerHTML = saved.map((item, idx) => `
        <div class="saved-item">
          <div class="saved-item-top">
            <div>
              <strong>${escapeHtml(item.title)}</strong>
              <span style="display:block;font-size:0.78rem;color:var(--text-soft);">${escapeHtml(item.createdAt)}</span>
              <span class="delivery-badge ${item.delivery === "server" ? "delivery-server" : ""}">${item.delivery === "server" ? "Sent to backend" : "Browser only"}</span>
            </div>
            <div class="saved-actions">
              <button type="button" class="mini-copy-btn" data-copy-saved="${idx}">Copy</button>
              <button type="button" class="mini-copy-btn" data-del-saved="${idx}">Remove</button>
            </div>
          </div>
          <pre>${escapeHtml(item.brief)}</pre>
        </div>
      `).join("");

      $$("[data-copy-saved]", listEl).forEach((btn) => {
        btn.addEventListener("click", () => {
          const entry = saved[Number(btn.dataset.copySaved)];
          if (entry) copyText(entry.brief, "Saved brief copied!");
        });
      });

      $$("[data-del-saved]", listEl).forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = saved.filter((_, i) => i !== Number(btn.dataset.delSaved));
          setSavedSketches(next);
          renderSavedModal();
          showToast("Removed saved sketch");
        });
      });
    }

    renderIcons(listEl);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch (_) {
      // Fallback for restricted clipboard contexts
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(successMsg);
      } catch (err) {
        showToast("Select and copy the brief manually from the preview box.");
      }
      ta.remove();
    }
  }

  function buildSubmissionPayload(brief, title) {
    return {
      title,
      name: state.name.trim(),
      contact: state.contact.trim(),
      idea: state.idea.trim(),
      services: [...state.services],
      vm: state.vm,
      collab: state.collab,
      budget: state.budget,
      brief,
      clientCreatedAt: new Date().toISOString()
    };
  }

  async function submitProposalToBackend(payload) {
    const backendMeta = document.querySelector('meta[name="petpigfarm-backend"]');
    if (!/^https?:$/.test(window.location.protocol) || backendMeta?.content !== "enabled") {
      return { delivered: false, reason: "static-file" };
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 3500);
    try {
      const response = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        return { delivered: false, status: response.status, error: data.error || null };
      }
      return { delivered: true, id: typeof data.id === "string" ? data.id : null };
    } catch (error) {
      return { delivered: false, reason: error?.name === "AbortError" ? "timeout" : "offline" };
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function scrollToSection(selector) {
    const el = $(selector);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function initBuilder() {
    loadDraft();
    setSavedSketches(getSavedSketches());

    // Service multi-select chips
    $$("#serviceChipGroup .toggle-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const val = chip.dataset.value;
        if (state.services.includes(val)) {
          if (state.services.length > 1) {
            state.services = state.services.filter((k) => k !== val);
          } else {
            state.services = [];
          }
        } else {
          state.services.push(val);
        }
        syncBuilderUI();
        saveDraft();
      });
    });

    // VM single-select pills
    $$("#vmChipGroup .choice-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        state.vm = pill.dataset.value;
        syncBuilderUI();
        saveDraft();
      });
    });

    // Collab single-select chips
    $$("#collabChipGroup .toggle-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.collab = chip.dataset.value;
        syncBuilderUI();
        saveDraft();
      });
    });

    // Budget slider
    $("#budgetSlider").addEventListener("input", (e) => {
      state.budget = Number(e.target.value);
      syncBuilderUI();
      saveDraft();
    });

    // Text inputs
    $("#userName").addEventListener("input", (e) => {
      state.name = e.target.value;
      syncBuilderUI();
      saveDraft();
    });
    $("#userContact").addEventListener("input", (e) => {
      state.contact = e.target.value;
      syncBuilderUI();
      saveDraft();
    });
    $("#userIdea").addEventListener("input", (e) => {
      state.idea = e.target.value;
      syncBuilderUI();
      saveDraft();
    });

    // Quick-add buttons from service cards & spotlight
    $$("[data-add-service], [data-quick-select]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.addService || btn.dataset.quickSelect;
        if (!state.services.includes(key)) {
          state.services.push(key);
        }
        syncBuilderUI();
        saveDraft();
        scrollToSection("#negotiate");
        showToast(`Added "${SERVICE_META[key].short}" to your deal card`, "heart");
      });
    });

    // Quick-select buttons from side VM & partner cards
    $$("[data-add-vm]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.vm = btn.dataset.addVm;
        syncBuilderUI();
        saveDraft();
        scrollToSection("#negotiate");
        const isPartner = state.vm === "resolvo";
        showToast(
          isPartner
            ? `Paired with "${VM_META[state.vm].label}" for big partner scale`
            : `Selected "${VM_META[state.vm].label}" on the side`,
          isPartner ? "handshake" : "cloud"
        );
      });
    });

    // Copy brief
    $("#copyBriefBtn").addEventListener("click", () => {
      copyText(buildBriefText(), "Negotiation brief copied to clipboard!");
    });

    // Save sketch
    $("#submitSketchBtn").addEventListener("click", async (event) => {
      const button = event.currentTarget;
      if (button.disabled) return;
      button.disabled = true;

      try {
        const brief = buildBriefText();
        const saved = getSavedSketches();
        const title = state.services.length
          ? state.services.map((k) => SERVICE_META[k].short).slice(0, 2).join(" + ") + (state.services.length > 2 ? ` +${state.services.length - 2}` : "")
          : "Open Brainstorm Deal";
        const delivery = await submitProposalToBackend(buildSubmissionPayload(brief, title));

        saved.unshift({
          id: delivery.id || `local_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          title,
          name: state.name.trim(),
          contact: state.contact.trim(),
          idea: state.idea.trim(),
          services: [...state.services],
          vm: state.vm,
          collab: state.collab,
          budget: state.budget,
          status: "new",
          terms: {},
          history: [{ at: new Date().toISOString(), type: "created", text: "Created from the PetPigFarm Deal Builder." }],
          createdAt: new Date().toLocaleString([], { dateStyle: "medium", timeStyle: "short" }),
          updatedAt: new Date().toISOString(),
          brief,
          delivery: delivery.delivered ? "server" : "local",
          serverId: delivery.id || null
        });
        setSavedSketches(saved.slice(0, 10));
        renderSavedModal();
        showToast(delivery.delivered
          ? "Proposal sketch sent to the local backend & saved"
          : "Proposal sketch saved locally! Copy & share when ready", "sparkles");
      } finally {
        button.disabled = false;
      }
    });

    $("#viewSavedBtn").addEventListener("click", () => {
      renderSavedModal();
      const modal = $("#savedModal");
      modal.hidden = false;
      document.body.style.overflow = "hidden";
    });

    $("#clearSavedBtn").addEventListener("click", () => {
      setSavedSketches([]);
      renderSavedModal();
      showToast("Cleared saved proposal sketches");
    });

    $("#resetBuilderBtn").addEventListener("click", () => {
      state.services = ["workflows"];
      state.vm = "byo";
      state.collab = "sprint";
      state.budget = 2;
      state.name = "";
      state.contact = "";
      state.idea = "";
      syncBuilderUI();
      saveDraft();
      showToast("Deal builder reset to a fresh cloud", "droplets");
    });

    syncBuilderUI();
  }

  /* -------------------------------------------
     FAQ Accordion
  ------------------------------------------- */
  function initFaq() {
    $$(".faq-item").forEach((item) => {
      const trigger = $(".faq-q", item);
      trigger.addEventListener("click", () => {
        const isOpen = item.classList.contains("open");
        $$(".faq-item").forEach((other) => {
          other.classList.remove("open");
          $(".faq-q", other).setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          item.classList.add("open");
          trigger.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  /* -------------------------------------------
     Poppable Background Bubbles & Poofable Clouds
  ------------------------------------------- */
  function initPoppableBubbles() {
    const layer = $("#bubbleLayer");
    const counterBtn = $("#popCounter");
    const counterText = $("#popCounterText");
    if (!layer) return;

    let poppedCount = 0;
    let poofedCount = 0;
    let audioCtx = null;

    const INTERACTIVE_SEL = "a, button, input, textarea, select, label, summary, [role='tab'], [role='button'], .modal-card, .mascot-card, .faq-q, .pig-dock, #petpigDock, .pig-dock-stage";

    function ensureAudio() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return audioCtx;
    }

    function playPopSound(sizePx) {
      try {
        const ctx = ensureAudio();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const startFreq = Math.max(260, Math.min(720, 760 - sizePx * 6));
        osc.type = "sine";
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(startFreq * 2.1, now + 0.085);

        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
      } catch (_) {
        /* ignore audio failures silently */
      }
    }

    function playPoofSound() {
      try {
        const ctx = ensureAudio();
        if (!ctx) return;
        const duration = 0.24;
        const sampleCount = Math.floor(ctx.sampleRate * duration);
        const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < sampleCount; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        const now = ctx.currentTime;
        filter.frequency.setValueAtTime(1150, now);
        filter.frequency.exponentialRampToValueAtTime(280, now + duration);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
      } catch (_) {
        /* ignore audio failures silently */
      }
    }

    function updateCounter() {
      if (!counterBtn || !counterText) return;
      const parts = [];
      if (poppedCount > 0) parts.push(`<i data-lucide="droplets" class="icon-xs" aria-hidden="true"></i> ${poppedCount} popped`);
      if (poofedCount > 0) parts.push(`<i data-lucide="cloud" class="icon-xs" aria-hidden="true"></i> ${poofedCount} poofed`);
      if (!parts.length) return;
      counterText.innerHTML = parts.join(" &bull; ");
      renderIcons(counterText);
      counterBtn.hidden = false;
      counterBtn.classList.remove("bump");
      void counterBtn.offsetWidth;
      counterBtn.classList.add("bump");
    }

    function findBubbleAt(x, y) {
      const bubbles = $$(".bg-bubble", layer);
      const pad = 10;
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        if (b.classList.contains("popping") || b.classList.contains("respawning")) continue;
        const rect = b.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (parseFloat(getComputedStyle(b).opacity) < 0.08) continue;

        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const r = Math.max(rect.width, rect.height) / 2 + pad;
        if (Math.hypot(x - cx, y - cy) <= r) {
          return { bubble: b, cx, cy, size: rect.width };
        }
      }
      return null;
    }

    function findCloudAt(x, y) {
      const clouds = $$(".cloud-drift", layer);
      for (let i = clouds.length - 1; i >= 0; i--) {
        const c = clouds[i];
        if (c.classList.contains("poofing") || c.classList.contains("respawning")) continue;
        const rect = c.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (parseFloat(getComputedStyle(c).opacity) < 0.08) continue;

        // Clean SVG silhouette bounding-box hit test with gentle touch padding
        const top = rect.top + rect.height * 0.08;
        const bottom = rect.bottom + 4;
        const left = rect.left - 4;
        const right = rect.right + 4;
        if (x >= left && x <= right && y >= top && y <= bottom) {
          return {
            cloud: c,
            cx: rect.left + rect.width / 2,
            cy: rect.top + rect.height * 0.54,
            width: rect.width,
            height: rect.height
          };
        }
      }
      return null;
    }

    function popBubble(hit) {
      const { bubble, cx, cy, size } = hit;
      const currentTransform = getComputedStyle(bubble).transform;
      bubble.style.setProperty("--pop-transform", currentTransform === "none" ? "scale(1)" : currentTransform);
      bubble.classList.add("popping");

      const ring = document.createElement("span");
      ring.className = "pop-ring";
      ring.style.left = `${cx}px`;
      ring.style.top = `${cy}px`;
      ring.style.setProperty("--size", `${size}px`);
      document.body.appendChild(ring);
      window.setTimeout(() => ring.remove(), 450);

      const drops = 7;
      for (let i = 0; i < drops; i++) {
        const drop = document.createElement("span");
        drop.className = "pop-drop";
        drop.style.left = `${cx}px`;
        drop.style.top = `${cy}px`;
        const angle = (Math.PI * 2 * i) / drops + (Math.random() - 0.5) * 0.4;
        const dist = size * 0.65 + 24 + Math.random() * 28;
        drop.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
        drop.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
        document.body.appendChild(drop);
        window.setTimeout(() => drop.remove(), 580);
      }

      playPopSound(size);

      poppedCount += 1;
      updateCounter();

      if (poppedCount === 1 && poofedCount === 0) {
        showToast("Pop! Keep clicking floating bubbles & clouds", "droplets");
      } else if (poppedCount === 10) {
        showToast("10 bubbles popped! Certified cloud flipper", "sparkles");
      }

      window.setTimeout(() => {
        bubble.classList.remove("popping");
        bubble.classList.add("respawning");
        const nextLeft = 4 + Math.random() * 90;
        const nextDur = 14 + Math.random() * 11;
        bubble.style.left = `${nextLeft.toFixed(1)}%`;
        bubble.style.setProperty("--dur", `${nextDur.toFixed(1)}s`);
        bubble.style.setProperty("--delay", "0s");
        void bubble.offsetWidth;
        window.setTimeout(() => {
          bubble.classList.remove("respawning");
        }, 250 + Math.random() * 900);
      }, 280);
    }

    function poofCloud(hit) {
      const { cloud, cx, cy, width, height = 72 } = hit;
      const currentTransform = getComputedStyle(cloud).transform;
      cloud.style.setProperty("--poof-transform", currentTransform === "none" ? "scale(1)" : currentTransform);
      cloud.classList.add("poofing");

      // Billow layered satin cotton-candy mist puffs outward & upward
      const puffs = 9;
      for (let i = 0; i < puffs; i++) {
        const puff = document.createElement("span");
        puff.className = i % 2 === 0 ? "poof-puff" : "poof-puff puff-pink";
        const sz = 30 + Math.random() * 38;
        puff.style.setProperty("--sz", `${sz.toFixed(0)}px`);
        puff.style.left = `${cx + (Math.random() - 0.5) * width * 0.56}px`;
        puff.style.top = `${cy + (Math.random() - 0.5) * height * 0.42}px`;
        const angle = (Math.PI * 2 * i) / puffs + (Math.random() - 0.5) * 0.45;
        const dist = 42 + Math.random() * 72;
        puff.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
        puff.style.setProperty("--dy", `${Math.sin(angle) * dist - 22}px`);
        document.body.appendChild(puff);
        window.setTimeout(() => puff.remove(), 840);
      }

      // 4 crisp 4-point mini star sparkles popping out of the cloud mist
      for (let i = 0; i < 4; i++) {
        const spark = document.createElement("span");
        spark.className = i % 2 === 0 ? "poof-spark" : "poof-spark spark-blurple";
        spark.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z"/></svg>`;
        spark.style.left = `${cx + (Math.random() - 0.5) * width * 0.35}px`;
        spark.style.top = `${cy + (Math.random() - 0.5) * height * 0.25}px`;
        const ang = (Math.PI * 2 * i) / 4 + 0.5 + (Math.random() - 0.5) * 0.4;
        const dist = 54 + Math.random() * 52;
        spark.style.setProperty("--dx", `${Math.cos(ang) * dist}px`);
        spark.style.setProperty("--dy", `${Math.sin(ang) * dist - 14}px`);
        document.body.appendChild(spark);
        window.setTimeout(() => spark.remove(), 740);
      }

      playPoofSound();

      poofedCount += 1;
      updateCounter();

      if (poofedCount === 1) {
        showToast("Poof! That cloud went full cotton-candy mist", "cloud");
      }

      window.setTimeout(() => {
        cloud.classList.remove("poofing");
        cloud.classList.add("respawning");
        const nextTop = 10 + Math.random() * 72;
        cloud.style.top = `${nextTop.toFixed(1)}%`;
        void cloud.offsetWidth;
        window.setTimeout(() => {
          cloud.classList.remove("respawning");
        }, 700 + Math.random() * 1100);
      }, 420);
    }

    // Desktop hover-cursor only (never thrash layout during mobile touch-scrolling!)
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      if (e.target.closest?.(INTERACTIVE_SEL)) {
        document.body.classList.remove("bubble-hover");
        return;
      }
      const overToy = Boolean(findBubbleAt(e.clientX, e.clientY) || findCloudAt(e.clientX, e.clientY));
      document.body.classList.toggle("bubble-hover", overToy);
    }, { passive: true });

    // Use 'click' instead of 'pointerdown' so thumb-scrolling never misfires or stalls on phones!
    document.addEventListener("click", (e) => {
      if (e.target.closest?.(INTERACTIVE_SEL)) return;
      const bubbleHit = findBubbleAt(e.clientX, e.clientY);
      if (bubbleHit) {
        popBubble(bubbleHit);
        return;
      }
      const cloudHit = findCloudAt(e.clientX, e.clientY);
      if (cloudHit) {
        poofCloud(cloudHit);
      }
    });

    if (counterBtn) {
      counterBtn.addEventListener("click", () => {
        for (let i = 0; i < 4; i++) {
          const extra = document.createElement("span");
          extra.className = "bg-bubble";
          const sz = 30 + Math.random() * 34;
          extra.style.width = `${sz.toFixed(0)}px`;
          extra.style.height = `${sz.toFixed(0)}px`;
          extra.style.left = `${8 + Math.random() * 82}%`;
          extra.style.setProperty("--dur", `${(13 + Math.random() * 8).toFixed(1)}s`);
          extra.style.setProperty("--delay", `${(-Math.random() * 2).toFixed(1)}s`);
          extra.style.setProperty("--sway", `${(Math.random() - 0.5) * 60}px`);
          layer.appendChild(extra);
        }
        const all = $$(".bg-bubble", layer);
        while (all.length > 20) {
          all.shift().remove();
        }
        // Also bring back any respawning clouds right away
        $$(".cloud-drift.respawning", layer).forEach((c) => c.classList.remove("respawning"));
        showToast("Fresh wave of bubbles & clouds released!", "cloud");
      });
    }
  }

  /* -------------------------------------------
     Boot
  ------------------------------------------- */
  initTheme();
  initMobileNav();
  initMascot();
  initPoppableBubbles();
  initFarmTabs();
  initFilters();
  renderScenarios();
  initModals();
  initBuilder();
  initFaq();
  renderIcons();
  window.addEventListener("load", () => renderIcons());
})();
