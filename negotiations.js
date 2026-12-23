(() => {
  "use strict";

  /* -------------------------------------------
     Shared Domain Catalogs
  ------------------------------------------- */
  const SERVICE_META = {
    workflows: {
      label: "Custom Scenarios & Workflows",
      short: "Workflows",
      effort: "2–6 days",
      deliverables: "Trigger/step workflow code, retries, webhook glue & logs",
      lever: "Number of branches & external APIs"
    },
    harness: {
      label: "AI Harness / App Engine",
      short: "AI Harness",
      effort: "4–10 days",
      deliverables: "Tool-calling loop engine, guardrails, structured outputs & eval hooks",
      lever: "Tool count, retry depth & eval cases"
    },
    config: {
      label: "AI Model Config & Presets",
      short: "Model Config",
      effort: "1–4 days",
      deliverables: "Base model matrix, quant picks, decoding & system prompt presets",
      lever: "How many candidate models are benchmarked"
    },
    finetune: {
      label: "Custom Model Fine-Tuning",
      short: "Fine-Tuning",
      effort: "4–12 days",
      deliverables: "Cleaned dataset script, LoRA/SFT adapter weights & before/after scorecard",
      lever: "Dataset curation size & number of runs"
    },
    saas: {
      label: "Bespoke Mini-SaaS / Dashboard",
      short: "Mini-SaaS",
      effort: "4–10 days",
      deliverables: "Lightweight web console, auth gate & action controls over engines",
      lever: "Number of screens & polish depth"
    },
    advisory: {
      label: "Architecture / Setup Rescue",
      short: "Advisory",
      effort: "1–3 days",
      deliverables: "Audit memo, prioritized fix checklist & live handoff session",
      lever: "Depth of hands-on fixes vs. guidance"
    },
    reach: {
      label: "REACH Plus AI Setup (SignalREACH)",
      short: "REACH Plus AI",
      effort: "0.5–2 days",
      deliverables: "SignalREACH workspace & endpoint wiring (Qwen4 35B A3B, Nemotron Cascade 3 30B A3B, BGE-M3, Reranker v2 M3 & D3.1 Nano) + MCP add-ons (CAD $25/mo tax-in unlimited)",
      lever: "Number of apps, RAG indexes & MCP tools wired"
    }
  };

  const VM_META = {
    byo: {
      label: "None / My Infra",
      fit: "Portable & zero hosting lock-in. Ideal when you already own local GPUs, VPS boxes, or cloud accounts.",
      limit: "Requires access/setup docs so your environment matches our tested configs."
    },
    sandbox: {
      label: "Tiny Sandbox VM",
      fit: "Great for staging scenarios, webhook relays, cron jobs, and quick experiments alongside our service work.",
      limit: "Not sized for heavy sustained traffic or large local LLM inference."
    },
    modest: {
      label: "Modest App VM",
      fit: "Balanced everyday host for lightweight mini-SaaS dashboards, workflow runners, and AI harness engines.",
      limit: "Intentionally modest resources; we'll plan clean migration steps if traffic grows."
    },
    "ai-sidecar": {
      label: "AI Sidecar Slot",
      fit: "Small-batch inference slot for configured open models or compact fine-tuned LoRA adapters.",
      limit: "Shared/slot-based modest capacity; best for low-to-medium volume or internal apps."
    },
    combo: {
      label: "VM + AI Sidecar",
      fit: "Cozy starter pairing: app/harness engine runs beside a modest tuned-model endpoint under one roof.",
      limit: "Limited slot availability; scale-out path stays BYO-cloud or Resolvo Cloud partner ready."
    },
    resolvo: {
      label: "Resolvo Cloud Partner",
      fit: "Big enterprise-grade partner infrastructure via resolvocloud.com — AMD EPYC/NVMe Private Cloud VPS, instant LXC Containers, Dedicated Bare-Metal, Colocation, cPanel Web Hosting, Domains & Tailored Websites (99.9% uptime SLA, UK & Norway datacenters, 24/7 direct-to-engineer support).",
      limit: "Hosted on our partner Resolvo Cloud; PetPigFarm builds, configures, and integrates your custom AI models, engines & workflows on top with zero lock-in."
    }
  };

  const COLLAB_META = {
    sprint: { label: "One-Off Sprint", rhythm: "1–2 weeks", levers: "Scope & feature trim" },
    retainer: { label: "Cozy Retainer", rhythm: "Ongoing monthly", levers: "Monthly hours & priority queue" },
    pair: { label: "Pair-Build & Handoff", rhythm: "1–3 weeks", levers: "Live pairing & docs" },
    experiment: { label: "Weird Experiment", rhythm: "Few days–1 wk", levers: "Prototype simplicity" }
  };

  const BUDGET_META = {
    1: { badge: "Scrappy Deal", label: "Scrappy & Trade-Off Friendly — trim scope to fit tight budgets", levers: "Tighter scope, flexible pace" },
    2: { badge: "Negotiable", label: "Flexible Middle — balanced scope, pacing & honest pricing", levers: "Scope & handoff mix" },
    3: { badge: "Full Cozy", label: "Standard Studio — polished build, eval checks & clean docs", levers: "Polish & side hosting" },
    4: { badge: "Custom Haggle", label: "Let's Talk — unusual trades, bundles, or phased milestones", levers: "Custom milestone plan" }
  };

  const STATUS_META = {
    new: { label: "New", cls: "st-new" },
    negotiating: { label: "Negotiating", cls: "st-negotiating" },
    ready: { label: "Ready", cls: "st-ready" },
    finished: { label: "Finished", cls: "st-finished" },
    archived: { label: "Archived", cls: "st-archived" }
  };

  const STORAGE_SAVED_KEY = "petpigfarm_saved_sketches_v1";
  const STORAGE_THEME_KEY = "petpigfarm_theme_v1";

  const state = {
    items: [],
    activeId: null,
    activeWbTab: "terms",
    filterStatus: "all",
    search: "",
    backendAvailable: false,
    backendSupportsCrud: false
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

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
    window.setTimeout(() => toast.remove(), 3250);
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function formatDate(isoOrText) {
    if (!isoOrText) return "Unknown date";
    const d = new Date(isoOrText);
    if (Number.isNaN(d.getTime())) return String(isoOrText);
    return d.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
  }

  function makeId() {
    return `local_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function computeRhythm(rec) {
    const base = COLLAB_META[rec.collab]?.rhythm || "1–2 weeks";
    if (rec.collab === "retainer") return base;
    const count = (rec.services?.length || 0) + (["ai-sidecar", "combo", "resolvo"].includes(rec.vm) ? 1 : 0);
    if (rec.collab === "experiment") return count >= 3 ? "1–2 weeks" : "Few days–1 wk";
    if (count >= 4) return "2–4 weeks";
    return base;
  }

  function normalizeRecord(raw, sourceHint = "local") {
    const services = Array.isArray(raw.services)
      ? raw.services.filter((s) => SERVICE_META[s])
      : [];
    const vm = VM_META[raw.vm] ? raw.vm : "byo";
    const collab = COLLAB_META[raw.collab] ? raw.collab : "sprint";
    const budget = BUDGET_META[raw.budget] ? Number(raw.budget) : 2;
    const status = STATUS_META[raw.status] ? raw.status : "new";
    const id = String(raw.serverId || raw.id || makeId());

    const title = raw.title && String(raw.title).trim()
      ? String(raw.title).trim()
      : (services.length
        ? services.map((k) => SERVICE_META[k].short).slice(0, 2).join(" + ")
        : "Open Brainstorm Deal");

    const history = Array.isArray(raw.history) && raw.history.length
      ? raw.history
      : [{ at: raw.submittedAt || raw.clientCreatedAt || nowIso(), type: "created", text: "Added to negotiation desk." }];

    return {
      id,
      serverId: sourceHint === "server" ? id : (raw.serverId || null),
      delivery: sourceHint === "server" || raw.delivery === "server" ? "server" : "local",
      title,
      name: String(raw.name || ""),
      contact: String(raw.contact || ""),
      idea: String(raw.idea || ""),
      services,
      vm,
      collab,
      budget,
      status,
      terms: {
        askingPrice: String(raw.terms?.askingPrice || ""),
        targetTimeline: String(raw.terms?.targetTimeline || ""),
        hostingPlan: String(raw.terms?.hostingPlan || ""),
        scopeChanges: String(raw.terms?.scopeChanges || ""),
        stackNotes: String(raw.terms?.stackNotes || ""),
        riskNotes: String(raw.terms?.riskNotes || ""),
        finalSummary: String(raw.terms?.finalSummary || "")
      },
      history,
      brief: String(raw.brief || ""),
      createdAt: raw.submittedAt || raw.clientCreatedAt || raw.createdAt || nowIso(),
      updatedAt: raw.updatedAt || raw.submittedAt || raw.createdAt || nowIso(),
      finishedAt: raw.finishedAt || ""
    };
  }

  function buildBrief(rec) {
    const svcLabels = rec.services.length
      ? rec.services.map((k) => SERVICE_META[k].label).join(", ")
      : "Undecided / Let's brainstorm";
    const lines = [
      "PetPigFarm — Negotiable Build Sketch",
      "------------------------------------",
      `From: ${rec.name || "(name optional)"} | Contact: ${rec.contact || "(contact optional)"}`,
      `Services: ${svcLabels}`,
      `Side Compute: ${VM_META[rec.vm].label}`,
      `Style: ${COLLAB_META[rec.collab].label} (~${computeRhythm(rec)})`,
      `Negotiation Vibe: ${BUDGET_META[rec.budget].badge} — ${BUDGET_META[rec.budget].levers}`
    ];
    if (rec.idea.trim()) lines.push("", "Scenario notes:", rec.idea.trim());
    return lines.join("\n");
  }

  function extractFarmItems(rec) {
    const items = [];
    const lines = `${rec.idea || ""}\n${rec.terms?.stackNotes || ""}`.split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*[-*•]\s+(.+)$/);
      if (m && m[1].trim() && !items.includes(m[1].trim())) {
        items.push(m[1].trim());
      }
    }
    return items;
  }

  function deriveRisksAndQuestions(rec) {
    const notes = [];
    if (!rec.contact.trim()) {
      notes.push("Missing requester contact info (email / Discord handle) — confirm before sending final terms.");
    }
    if (rec.services.includes("finetune")) {
      notes.push("Fine-tuning selected: verify training dataset size, formatting, licensing, and target evaluation examples before starting adapter runs.");
    }
    if (rec.services.includes("config")) {
      notes.push("Model config selected: confirm target hardware/runtime (local vs. API) so quantization and context presets match real constraints.");
    }
    if (rec.services.includes("harness")) {
      notes.push("AI harness engine selected: document allowed tools, timeout/retry limits, and human fallback thresholds up front.");
    }
    if (rec.services.includes("reach")) {
      notes.push("REACH Plus AI selected (signalreach.ca — CAD $25/mo tax-in, unlimited included models): confirm REACH account/trial status, preferred models (qwen4-35b-petpig, nemotron-cascade-3-30b-a3b, bge-m3, bge-reranker-v2-m3, d3-nano), and MCP servers to enable.");
    }
    if (["ai-sidecar", "combo"].includes(rec.vm)) {
      notes.push("Sidecar AI hosting is intentionally modest/slot-based — confirm expected peak traffic and keep BYO-cloud export path ready.");
    }
    if (["sandbox", "modest"].includes(rec.vm)) {
      notes.push("Confirm backup cadence and clean migration path (BYO cloud or partner Resolvo Cloud) if the app outgrows a modest PetPigFarm VM.");
    }
    if (rec.vm === "resolvo") {
      notes.push("Resolvo Cloud Partner selected: confirm target tier (Private Cloud VPS, LXC Containers, Dedicated Bare-Metal, Colocation, or cPanel/Domains), preferred region (UK or Norway), and direct partner account handoff.");
    }
    if (rec.services.length >= 4) {
      notes.push("High track count (4+ tracks combined): consider phasing delivery into Milestone 1 (core engine) + Milestone 2 (polish/extras).");
    }
    if (rec.terms?.riskNotes.trim()) {
      notes.push(`Custom caveat: ${rec.terms.riskNotes.trim()}`);
    }
    if (!notes.length) {
      notes.push("Scope looks nicely balanced — confirm final milestones and ownership handoff wording before kickoff.");
    }
    return notes;
  }

  /* -------------------------------------------
     Theme & Mobile Nav
  ------------------------------------------- */
  function initTheme() {
    let saved = "day";
    try { saved = localStorage.getItem(STORAGE_THEME_KEY) || "day"; } catch (_) {}
    const apply = (t) => {
      const next = t === "twilight" ? "twilight" : "day";
      document.documentElement.setAttribute("data-theme", next);
      const iconEl = $("#themeIcon");
      if (iconEl) {
        iconEl.innerHTML = `<i data-lucide="${next === "twilight" ? "sun" : "moon"}"></i>`;
        renderIcons(iconEl);
      }
      const lbl = $(".theme-label");
      if (lbl) lbl.textContent = next === "twilight" ? "Day Cloud" : "Twilight";
      $("#themeToggle").setAttribute("aria-pressed", String(next === "twilight"));
      try { localStorage.setItem(STORAGE_THEME_KEY, next); } catch (_) {}
    };
    apply(saved);
    $("#themeToggle").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "twilight" ? "day" : "twilight";
      apply(next);
    });
  }

  function initMobileNav() {
    const toggle = $("#mobileToggle");
    const drawer = $("#mobileDrawer");
    toggle.addEventListener("click", () => {
      const open = drawer.hidden;
      drawer.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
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
      window.addEventListener("petpigfarm:select-negotiation", (e) => {
      const targetId = e.detail?.id;
      if (!targetId) return;
      if (state.items.some((item) => item.id === targetId)) {
        state.activeId = targetId;
        renderQueue();
        renderWorkbench();
      }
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
     Storage & Backend Sync
  ------------------------------------------- */
  function readLocalRecords() {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function writeLocalRecords(records) {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(records));
    } catch (_) {}
  }

  function persistLocalMirror() {
    const serialized = state.items.map((rec) => ({
      ...rec,
      brief: rec.brief || buildBrief(rec)
    }));
    writeLocalRecords(serialized);
    window.dispatchEvent(new CustomEvent("petpigfarm:negotiations-changed"));
  }

  function hasBackendMeta() {
    const meta = document.querySelector('meta[name="petpigfarm-backend"]');
    return /^https?:$/.test(window.location.protocol) && meta?.content === "enabled";
  }

  async function loadNegotiations() {
    const localItems = readLocalRecords().map((r) => normalizeRecord(r, r.delivery === "server" ? "server" : "local"));
    const statusText = $("#syncStatusText");

    if (!hasBackendMeta()) {
      state.backendAvailable = false;
      state.backendSupportsCrud = false;
      state.items = localItems;
      statusText.textContent = "Browser-only drafts mode • All edits saved locally";
      afterLoad();
      return;
    }

    state.backendAvailable = true;
    try {
      const res = await fetch("/api/proposals", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const serverItems = Array.isArray(data.proposals)
          ? data.proposals.map((r) => normalizeRecord(r, "server"))
          : [];
        state.backendSupportsCrud = true;

        // Merge server items with any browser-only items not yet on server
        const serverIds = new Set(serverItems.map((i) => i.id));
        const localOnly = localItems.filter((i) => !serverIds.has(i.id));
        state.items = [...serverItems, ...localOnly];
        statusText.textContent = `Synced with local server inbox • ${serverItems.length} server + ${localOnly.length} local`;
      } else if (res.status === 404) {
        state.backendSupportsCrud = false;
        state.items = localItems;
        statusText.textContent = "Browser drafts loaded • Restart server.py to enable live GET/PATCH/DELETE inbox";
      } else {
        throw new Error(`HTTP ${res.status}`);
      }
    } catch (_) {
      state.backendSupportsCrud = false;
      state.items = localItems;
      statusText.textContent = "Server unreachable • Showing browser drafts";
    }
    afterLoad();
  }

  function afterLoad() {
    if (!state.activeId || !state.items.some((i) => i.id === state.activeId)) {
      state.activeId = state.items[0]?.id || null;
    }
    renderAll();
  }

  function getActive() {
    return state.items.find((i) => i.id === state.activeId) || null;
  }

  async function saveActiveToBackend(rec) {
    if (!state.backendSupportsCrud || rec.delivery !== "server" || !/^ppf_/.test(rec.id)) {
      return false;
    }
    try {
      const res = await fetch(`/api/proposals/${encodeURIComponent(rec.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: rec.title,
          name: rec.name,
          contact: rec.contact,
          idea: rec.idea,
          brief: rec.brief,
          services: rec.services,
          vm: rec.vm,
          collab: rec.collab,
          budget: rec.budget,
          status: rec.status,
          terms: rec.terms,
          history: rec.history.slice(-100)
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.proposal) {
          const merged = normalizeRecord(data.proposal, "server");
          const idx = state.items.findIndex((x) => x.id === rec.id);
          if (idx >= 0) state.items[idx] = merged;
        }
        return true;
      }
    } catch (_) {}
    return false;
  }

  /* -------------------------------------------
     Rendering: KPIs, Queue, Workbench, Report
  ------------------------------------------- */
  function renderKpis() {
    const total = state.items.length;
    const open = state.items.filter((i) => ["new", "negotiating", "ready"].includes(i.status)).length;
    const finished = state.items.filter((i) => i.status === "finished").length;
    const tracks = state.items.reduce((sum, i) => sum + i.services.length, 0);

    $("#kpiTotal").textContent = String(total);
    $("#kpiOpen").textContent = String(open);
    $("#kpiFinished").textContent = String(finished);
    $("#kpiTracks").textContent = String(tracks);
  }

  function filteredItems() {
    const q = state.search.trim().toLowerCase();
    return state.items.filter((rec) => {
      if (state.filterStatus !== "all" && rec.status !== state.filterStatus) return false;
      if (!q) return true;
      const hay = [
        rec.id, rec.title, rec.name, rec.contact, rec.idea,
        rec.services.map((k) => SERVICE_META[k]?.label || k).join(" "),
        VM_META[rec.vm]?.label || "",
        rec.terms?.askingPrice || "",
        rec.terms?.stackNotes || ""
      ].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }

  function renderQueue() {
    const listEl = $("#negList");
    const items = filteredItems();
    $("#queueCountPill").textContent = `${items.length} shown`;

    if (!items.length) {
      listEl.innerHTML = `<div class="queue-empty">No matching negotiations yet. Add one above or build a sketch on the main page!</div>`;
      return;
    }

    listEl.innerHTML = items.map((rec) => {
      const st = STATUS_META[rec.status] || STATUS_META.new;
      const active = rec.id === state.activeId;
      return `
        <button type="button" class="neg-card ${active ? "active" : ""}" data-select-neg="${escapeHtml(rec.id)}">
          <div class="neg-card-top">
            <span class="status-badge ${st.cls}">${escapeHtml(st.label)}</span>
            <span class="footprint-pill">${rec.delivery === "server" ? "Server" : "Local"}</span>
          </div>
          <h4>${escapeHtml(rec.title)}</h4>
          <p class="neg-card-meta">${escapeHtml(rec.name || "Unnamed")} &bull; ${escapeHtml(formatDate(rec.updatedAt || rec.createdAt))}</p>
          <div class="tag-row">
            ${rec.services.slice(0, 3).map((k) => `<span class="tiny-tag">${escapeHtml(SERVICE_META[k]?.short || k)}</span>`).join("")}
            ${rec.services.length > 3 ? `<span class="tiny-tag">+${rec.services.length - 3}</span>` : ""}
            <span class="tiny-tag tag-vm">${escapeHtml(VM_META[rec.vm]?.label || rec.vm)}</span>
          </div>
        </button>
      `;
    }).join("");

    $$("[data-select-neg]", listEl).forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeId = btn.dataset.selectNeg;
        renderQueue();
        renderWorkbench();
        window.dispatchEvent(new CustomEvent("petpigfarm:highlight-pig", { detail: { id: state.activeId } }));
      });
    });
  }

  function renderServiceChipPicker(rec) {
    const container = $("#wbServiceChips");
    container.innerHTML = Object.entries(SERVICE_META).map(([key, meta]) => {
      const selected = rec.services.includes(key);
      return `<button type="button" class="toggle-chip ${selected ? "selected" : ""}" data-wb-svc="${key}" aria-pressed="${selected}">${escapeHtml(meta.short)}</button>`;
    }).join("");

    $$("[data-wb-svc]", container).forEach((chip) => {
      chip.addEventListener("click", () => {
        const key = chip.dataset.wbSvc;
        if (rec.services.includes(key)) {
          rec.services = rec.services.filter((k) => k !== key);
        } else {
          rec.services.push(key);
        }
        renderServiceChipPicker(rec);
        renderReport(rec);
      });
    });
  }

  function buildMarkdownReport(rec) {
    const st = STATUS_META[rec.status] || STATUS_META.new;
    const isFinished = rec.status === "finished";
    const farmItems = extractFarmItems(rec);
    const risks = deriveRisksAndQuestions(rec);
    const vmInfo = VM_META[rec.vm];
    const collabInfo = COLLAB_META[rec.collab];
    const budgetInfo = BUDGET_META[rec.budget];
    const finalSum = rec.terms.finalSummary.trim() || (
      `${rec.name || "The requester"} is asking PetPigFarm for ${rec.services.length || "open-ended"} custom track(s)` +
      ` (${rec.services.length ? rec.services.map((k) => SERVICE_META[k].short).join(", ") : "TBD / brainstorm"}),` +
      ` paired with ${vmInfo.label} under a ${collabInfo.label} style (~${computeRhythm(rec)}).` +
      ` Status is currently **${st.label}**${rec.terms.askingPrice ? ` with target terms of **${rec.terms.askingPrice}**` : ""}.`
    );

    const lines = [
      `# PetPigFarm — ${isFinished ? "Finished Asking Negotiation Report" : "Negotiation Report (Draft)"}`,
      "",
      `- **Report ID:** \`${rec.id}\``,
      `- **Status:** ${st.label}${isFinished && rec.finishedAt ? ` (Finalized ${formatDate(rec.finishedAt)})` : ""}`,
      `- **Title:** ${rec.title}`,
      `- **Requester:** ${rec.name || "(not provided)"}`,
      `- **Contact:** ${rec.contact || "(not provided)"}`,
      `- **Source:** ${rec.delivery === "server" ? "Local Server Inbox (server.py)" : "Browser Draft Storage"}`,
      `- **Created:** ${formatDate(rec.createdAt)}`,
      `- **Updated:** ${formatDate(rec.updatedAt)}`,
      "",
      "## Executive Summary",
      finalSum,
      "",
      "## Scope & Farm Stack Matrix",
      "| Track | Est. Effort | Typical Deliverables | Negotiation Lever |",
      "| --- | --- | --- | --- |"
    ];

    if (rec.services.length) {
      for (const k of rec.services) {
        const m = SERVICE_META[k];
        lines.push(`| ${m.label} | ${m.effort} | ${m.deliverables} | ${m.lever} |`);
      }
    } else {
      lines.push("| Open Brainstorm | TBD | Discovery & scoping plan | Full flexibility |");
    }

    lines.push("", "## Queued Models, Engines & Farm Items");
    if (farmItems.length) {
      for (const item of farmItems) lines.push(`- ${item}`);
    } else {
      lines.push("- No individual stall items parsed yet (see original scenario notes below).");
    }

    lines.push(
      "",
      "## Side Compute & Hosting Fit",
      `- **Selected Option:** ${vmInfo.label}`,
      `- **Fit Assessment:** ${vmInfo.fit}`,
      `- **Honest Limit:** ${vmInfo.limit}`,
      `- **Ownership / Hosting Plan:** ${rec.terms.hostingPlan || "Client owns custom configs, workflow code & adapters; portable to BYO cloud."}`,
      "",
      "## Asking vs. Negotiated Terms",
      "| Field | Value |",
      "| --- | --- |",
      `| Original Budget Vibe | ${budgetInfo.badge} (${budgetInfo.levers}) |`,
      `| Collaboration Style | ${collabInfo.label} (~${computeRhythm(rec)}) |`,
      `| Asking / Agreed Price or Trade | ${rec.terms.askingPrice || "(not finalized yet)"} |`,
      `| Target Timeline | ${rec.terms.targetTimeline || `~${computeRhythm(rec)} (starting estimate)`} |`,
      `| Scope Trade-Offs | ${rec.terms.scopeChanges || "No adjustments recorded yet."} |`,
      "",
      "## Original Asking Scenario Notes",
      rec.idea.trim() || "(No scenario notes entered yet.)",
      "",
      "## Risks, Assumptions & Open Questions",
      ...risks.map((r) => `- ${r}`),
      "",
      "## Recommended Next Steps",
      "1. Confirm requester contact, success criteria, and milestone order.",
      "2. Lock model/engine mix, data readiness, and hosting choice (BYO, modest PetPigFarm side VM, or Resolvo Cloud partner).",
      "3. Approve asking price / trade-offs and schedule kickoff check-in.",
      "4. Keep portable configs, repos, and adapter weights documented from day one.",
      "",
      "## Negotiation Activity Timeline",
      ...rec.history.map((h) => `- **${formatDate(h.at)}** [${h.type}]: ${h.text}`)
    );

    return lines.join("\n");
  }

  function renderReport(rec) {
    const sheet = $("#reportSheet");
    const st = STATUS_META[rec.status] || STATUS_META.new;
    const isFinished = rec.status === "finished";
    const vmInfo = VM_META[rec.vm];
    const collabInfo = COLLAB_META[rec.collab];
    const budgetInfo = BUDGET_META[rec.budget];
    const farmItems = extractFarmItems(rec);
    const risks = deriveRisksAndQuestions(rec);
    const summaryText = rec.terms.finalSummary.trim() || (
      `${rec.name || "The requester"} is asking PetPigFarm for ${rec.services.length || "open-ended"} custom track(s)` +
      `${rec.services.length ? ` (${rec.services.map((k) => SERVICE_META[k].label).join(", ")})` : ""}, ` +
      `paired with ${vmInfo.label} under a ${collabInfo.label} collaboration (~${computeRhythm(rec)}).` +
      `${rec.terms.askingPrice ? ` Current negotiated terms: ${rec.terms.askingPrice}.` : " Pricing & trade-offs are ready to finalize."}`
    );

    sheet.innerHTML = `
      <header class="report-head ${isFinished ? "report-finished" : ""}">
        <div>
          <span class="report-stamp">${isFinished ? `<i data-lucide="check-circle-2" class="icon-xs" aria-hidden="true"></i> FINALIZED ASKING REPORT` : `<i data-lucide="file-text" class="icon-xs" aria-hidden="true"></i> DRAFT NEGOTIATION REPORT`}</span>
          <h2>${escapeHtml(rec.title)}</h2>
          <p class="report-meta">
            ID: <code>${escapeHtml(rec.id)}</code> &bull;
            Requester: <strong>${escapeHtml(rec.name || "Unnamed")}</strong>
            ${rec.contact ? ` (${escapeHtml(rec.contact)})` : ""} &bull;
            Generated ${escapeHtml(formatDate(nowIso()))}
          </p>
        </div>
        <div class="report-status-box">
          <span class="status-badge ${st.cls}">${escapeHtml(st.label)}</span>
          <small>${rec.delivery === "server" ? "Server Inbox" : "Browser Draft"}</small>
        </div>
      </header>

      <section class="report-sec">
        <h3>1. Executive Summary</h3>
        <p>${escapeHtml(summaryText)}</p>
      </section>

      <section class="report-sec">
        <h3>2. Scope &amp; Farm Stack Matrix</h3>
        <div class="report-table-wrap">
          <table class="report-table">
            <thead>
              <tr>
                <th>Track</th>
                <th>Est. Effort</th>
                <th>Typical Deliverables</th>
                <th>Negotiation Lever</th>
              </tr>
            </thead>
            <tbody>
              ${rec.services.length
                ? rec.services.map((k) => {
                  const m = SERVICE_META[k];
                  return `<tr><td><strong>${escapeHtml(m.label)}</strong></td><td>${escapeHtml(m.effort)}</td><td>${escapeHtml(m.deliverables)}</td><td>${escapeHtml(m.lever)}</td></tr>`;
                }).join("")
                : `<tr><td><strong>Open Brainstorm</strong></td><td>TBD</td><td>Discovery &amp; scoping sketch</td><td>Full flexibility</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </section>

      <section class="report-sec report-two-col">
        <div>
          <h3>3. Queued Models, Engines &amp; Farm Items</h3>
          ${farmItems.length
            ? `<ul class="report-list">${farmItems.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`
            : `<p class="muted-note">No individual stall bullets detected yet. Add bulleted items in Scenario Notes or Specific Models &amp; Engines.</p>`
          }
        </div>
        <div>
          <h3>4. Side Compute &amp; Hosting Fit</h3>
          <p><strong>${escapeHtml(vmInfo.label)}</strong> — ${escapeHtml(vmInfo.fit)}</p>
          <p class="muted-note" style="margin-top:0.4rem;"><strong>Honest limit:</strong> ${escapeHtml(vmInfo.limit)}</p>
          <p class="muted-note" style="margin-top:0.4rem;"><strong>Ownership:</strong> ${escapeHtml(rec.terms.hostingPlan || "Client owns all custom configs, workflow code & fine-tuned adapters; BYO-cloud portable.")}</p>
        </div>
      </section>

      <section class="report-sec">
        <h3>5. Asking vs. Negotiated Terms</h3>
        <div class="report-table-wrap">
          <table class="report-table">
            <tbody>
              <tr><th>Original Budget Vibe</th><td>${escapeHtml(budgetInfo.badge)} — ${escapeHtml(budgetInfo.levers)}</td></tr>
              <tr><th>Collaboration Style</th><td>${escapeHtml(collabInfo.label)} (~${escapeHtml(computeRhythm(rec))})</td></tr>
              <tr><th>Asking / Agreed Price or Trade</th><td><strong>${escapeHtml(rec.terms.askingPrice || "Pending final haggle")}</strong></td></tr>
              <tr><th>Target Timeline</th><td>${escapeHtml(rec.terms.targetTimeline || `~${computeRhythm(rec)} (initial estimate)`)}</td></tr>
              <tr><th>Scope Adjustments</th><td>${escapeHtml(rec.terms.scopeChanges || "No adjustments recorded yet.")}</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="report-sec">
        <h3>6. Original Asking Scenario Notes</h3>
        <pre class="report-pre">${escapeHtml(rec.idea.trim() || "(No scenario notes entered yet.)")}</pre>
      </section>

      <section class="report-sec report-two-col">
        <div>
          <h3>7. Risks, Caveats &amp; Open Questions</h3>
          <ul class="report-list">
            ${risks.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}
          </ul>
        </div>
        <div>
          <h3>8. Recommended Next Steps</h3>
          <ol class="report-list">
            <li>Confirm contact details, success criteria &amp; milestone order.</li>
            <li>Lock the model/engine mix and data readiness checklist.</li>
            <li>Confirm BYO-cloud, modest side-VM, or Resolvo Cloud partner hosting arrangement.</li>
            <li>Approve final price/trade-offs and start Milestone 1.</li>
          </ol>
        </div>
      </section>

      <section class="report-sec">
        <h3>9. Activity &amp; Revision Log</h3>
        <ul class="report-list">
          ${rec.history.map((h) => `<li><strong>${escapeHtml(formatDate(h.at))}</strong> <span class="tiny-tag">${escapeHtml(h.type)}</span> — ${escapeHtml(h.text)}</li>`).join("")}
        </ul>
      </section>
    `;
    renderIcons(sheet);
  }

  function renderActivity(rec) {
    const list = $("#activityList");
    const entries = [...rec.history].reverse();
    if (!entries.length) {
      list.innerHTML = `<div class="queue-empty">No activity logged yet.</div>`;
      return;
    }
    list.innerHTML = entries.map((h) => `
      <div class="activity-item">
        <div class="activity-top">
          <span class="tiny-tag">${escapeHtml(h.type)}</span>
          <span>${escapeHtml(formatDate(h.at))}</span>
        </div>
        <p>${escapeHtml(h.text)}</p>
      </div>
    `).join("");
  }

  function switchWbTab(tab) {
    state.activeWbTab = tab;
    $$("[data-wb-tab]").forEach((btn) => {
      const active = btn.dataset.wbTab === tab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    $("#panelTerms").hidden = tab !== "terms";
    $("#panelReport").hidden = tab !== "report";
    $("#panelLog").hidden = tab !== "log";
  }

  function renderWorkbench() {
    const rec = getActive();
    const empty = $("#negEmptyDetail");
    const wb = $("#negWorkbench");

    if (!rec) {
      empty.hidden = false;
      wb.hidden = true;
      return;
    }

    empty.hidden = true;
    wb.hidden = false;

    const st = STATUS_META[rec.status] || STATUS_META.new;
    const statusBadge = $("#wbStatusBadge");
    statusBadge.textContent = st.label;
    statusBadge.className = `status-badge ${st.cls}`;
    $("#wbSourceBadge").textContent = rec.delivery === "server" ? "Server Inbox" : "Browser Draft";
    $("#wbIdBadge").textContent = rec.id;
    $("#wbTitle").textContent = rec.title;
    $("#wbMeta").textContent = `${rec.name || "Unnamed"} ${rec.contact ? "• " + rec.contact : ""} • Updated ${formatDate(rec.updatedAt)}`;

    $("#wbTitleInput").value = rec.title;
    $("#wbStatusSelect").value = rec.status;
    $("#wbNameInput").value = rec.name;
    $("#wbContactInput").value = rec.contact;
    $("#wbVmSelect").value = rec.vm;
    $("#wbCollabSelect").value = rec.collab;
    $("#wbBudgetRange").value = String(rec.budget);
    $("#wbBudgetReadout").textContent = BUDGET_META[rec.budget].label;
    $("#wbIdeaInput").value = rec.idea;

    $("#termPrice").value = rec.terms.askingPrice;
    $("#termTimeline").value = rec.terms.targetTimeline;
    $("#termHosting").value = rec.terms.hostingPlan;
    $("#termStack").value = rec.terms.stackNotes;
    $("#termScopeChanges").value = rec.terms.scopeChanges;
    $("#termRisks").value = rec.terms.riskNotes;
    $("#termFinalSummary").value = rec.terms.finalSummary;

    renderServiceChipPicker(rec);
    renderReport(rec);
    renderActivity(rec);
    switchWbTab(state.activeWbTab);
  }

  function renderAll() {
    renderKpis();
    renderQueue();
    renderWorkbench();
  }

  /* -------------------------------------------
     Actions & Event Wiring
  ------------------------------------------- */
  async function persistCurrentForm(rec, { logText = null, forceStatus = null } = {}) {
    const prevStatus = rec.status;
    rec.title = $("#wbTitleInput").value.trim() || "Untitled Negotiation";
    rec.status = forceStatus || $("#wbStatusSelect").value;
    rec.name = $("#wbNameInput").value.trim();
    rec.contact = $("#wbContactInput").value.trim();
    rec.vm = $("#wbVmSelect").value;
    rec.collab = $("#wbCollabSelect").value;
    rec.budget = Number($("#wbBudgetRange").value);
    rec.idea = $("#wbIdeaInput").value;
    rec.terms = {
      askingPrice: $("#termPrice").value.trim(),
      targetTimeline: $("#termTimeline").value.trim(),
      hostingPlan: $("#termHosting").value.trim(),
      stackNotes: $("#termStack").value.trim(),
      scopeChanges: $("#termScopeChanges").value.trim(),
      riskNotes: $("#termRisks").value.trim(),
      finalSummary: $("#termFinalSummary").value.trim()
    };
    rec.updatedAt = nowIso();
    rec.brief = buildBrief(rec);

    if (rec.status === "finished" && !rec.finishedAt) {
      rec.finishedAt = nowIso();
    } else if (rec.status !== "finished") {
      rec.finishedAt = "";
    }

    if (prevStatus !== rec.status) {
      rec.history.push({
        at: nowIso(),
        type: "status",
        text: `Status changed from ${STATUS_META[prevStatus]?.label || prevStatus} to ${STATUS_META[rec.status]?.label || rec.status}.`
      });
    }
    if (logText) {
      rec.history.push({ at: nowIso(), type: "update", text: logText });
    }

    const synced = await saveActiveToBackend(rec);
    persistLocalMirror();
    renderAll();
    return synced;
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copyText(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(msg);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(msg);
      } catch (err) {
        showToast("Copy blocked — use Download .md instead.");
      }
      ta.remove();
    }
  }

  function initQuickAdd() {
    const modal = $("#quickAddModal");
    const open = () => {
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      $("#qaTitle").focus();
    };
    const close = () => {
      modal.hidden = true;
      document.body.style.overflow = "";
    };

    $("#quickAddBtn").addEventListener("click", open);
    $("#emptyQuickAddBtn").addEventListener("click", open);
    $("#closeQuickAddModal").addEventListener("click", close);
    $("#cancelQuickAddBtn").addEventListener("click", close);
    modal.addEventListener("click", (e) => { if (e.target === modal) close(); });

    $("#quickAddForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const title = $("#qaTitle").value.trim() || "New Farm Negotiation";
      const draft = normalizeRecord({
        id: makeId(),
        title,
        name: $("#qaName").value.trim(),
        contact: $("#qaContact").value.trim(),
        vm: $("#qaVm").value,
        collab: $("#qaCollab").value,
        idea: $("#qaIdea").value.trim(),
        services: ["workflows"],
        budget: 2,
        status: "new",
        history: [{ at: nowIso(), type: "created", text: "Added via Negotiations Desk quick add." }]
      }, "local");
      draft.brief = buildBrief(draft);

      // Try posting to backend if enabled
      if (state.backendAvailable) {
        try {
          const res = await fetch("/api/proposals", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: draft.title,
              name: draft.name,
              contact: draft.contact,
              idea: draft.idea,
              services: draft.services,
              vm: draft.vm,
              collab: draft.collab,
              budget: draft.budget,
              brief: draft.brief,
              clientCreatedAt: draft.createdAt
            })
          });
          if (res.ok) {
            const data = await res.json();
            if (data.id) {
              draft.id = data.id;
              draft.serverId = data.id;
              draft.delivery = "server";
            }
          }
        } catch (_) {}
      }

      state.items.unshift(draft);
      state.activeId = draft.id;
      persistLocalMirror();
      e.target.reset();
      close();
      switchWbTab("terms");
      renderAll();
      showToast(`Added "${draft.title}" to negotiations`, "sparkles");
    });
  }

  function initEvents() {
    $("#refreshInboxBtn").addEventListener("click", () => {
      loadNegotiations();
      showToast("Refreshed negotiations inbox ↻");
    });

    $("#negSearch").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderQueue();
    });

    $$("#negStatusFilters .filter-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        state.filterStatus = pill.dataset.status;
        $$("#negStatusFilters .filter-pill").forEach((p) => {
          const active = p === pill;
          p.classList.toggle("active", active);
          p.setAttribute("aria-selected", String(active));
        });
        renderQueue();
      });
    });

    $$("[data-wb-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        switchWbTab(tab.dataset.wbTab);
        const rec = getActive();
        if (rec && tab.dataset.wbTab === "report") renderReport(rec);
      });
    });

    $("#wbBudgetRange").addEventListener("input", (e) => {
      $("#wbBudgetReadout").textContent = BUDGET_META[Number(e.target.value)].label;
    });

    $("#wbForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const rec = getActive();
      if (!rec) return;
      const synced = await persistCurrentForm(rec, { logText: "Updated negotiation terms & scope details." });
      showToast(synced ? "Saved changes & synced to backend" : "Saved changes in browser drafts", "sparkles");
    });

    $("#finishBuildReportBtn").addEventListener("click", async () => {
      const rec = getActive();
      if (!rec) return;
      const synced = await persistCurrentForm(rec, {
        forceStatus: "finished",
        logText: "Marked Finished & generated final asking negotiation report."
      });
      switchWbTab("report");
      renderReport(rec);
      showToast(synced ? "Finalized & report built (synced to backend)!" : "Finalized & thorough report built!", "file-text");
    });

    $("#wbJumpReportBtn").addEventListener("click", () => {
      const rec = getActive();
      if (!rec) return;
      renderReport(rec);
      switchWbTab("report");
    });

    $("#wbDeleteBtn").addEventListener("click", async () => {
      const rec = getActive();
      if (!rec) return;
      if (state.backendSupportsCrud && rec.delivery === "server" && /^ppf_/.test(rec.id)) {
        try {
          await fetch(`/api/proposals/${encodeURIComponent(rec.id)}`, { method: "DELETE" });
        } catch (_) {}
      }
      state.items = state.items.filter((i) => i.id !== rec.id);
      state.activeId = state.items[0]?.id || null;
      persistLocalMirror();
      renderAll();
      showToast(`Removed "${rec.title}"`);
    });

    $("#noteForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const rec = getActive();
      const text = $("#newNoteInput").value.trim();
      if (!rec || !text) return;
      rec.history.push({ at: nowIso(), type: "note", text });
      rec.updatedAt = nowIso();
      $("#newNoteInput").value = "";
      await saveActiveToBackend(rec);
      persistLocalMirror();
      renderActivity(rec);
      renderReport(rec);
      showToast("Added negotiation note");
    });

    $("#copyMdReportBtn").addEventListener("click", () => {
      const rec = getActive();
      if (!rec) return;
      copyText(buildMarkdownReport(rec), "Copied Markdown report!");
    });

    $("#downloadMdReportBtn").addEventListener("click", () => {
      const rec = getActive();
      if (!rec) return;
      downloadFile(`petpigfarm-negotiation-${rec.id}.md`, buildMarkdownReport(rec), "text/markdown;charset=utf-8");
      showToast("Downloaded .md report", "download");
    });

    $("#downloadJsonReportBtn").addEventListener("click", () => {
      const rec = getActive();
      if (!rec) return;
      downloadFile(`petpigfarm-negotiation-${rec.id}.json`, JSON.stringify(rec, null, 2), "application/json;charset=utf-8");
      showToast("Downloaded .json record");
    });

    $("#printReportBtn").addEventListener("click", () => window.print());

    window.addEventListener("petpigfarm:select-negotiation", (e) => {
      const targetId = e.detail?.id;
      if (!targetId) return;
      if (state.items.some((item) => item.id === targetId)) {
        state.activeId = targetId;
        renderQueue();
        renderWorkbench();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !$("#quickAddModal").hidden) {
        $("#quickAddModal").hidden = true;
        document.body.style.overflow = "";
      }
    });
  }

  /* -------------------------------------------
     Boot
  ------------------------------------------- */
  initTheme();
  initMobileNav();
  initQuickAdd();
  initEvents();
  loadNegotiations();
  renderIcons();
  window.addEventListener("load", () => renderIcons());
})();
