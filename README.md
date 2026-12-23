# PetPigFarm

A bubbly, blurple-and-pink marketing and interactive scoping webpage for **PetPigFarm** (*Pig Out on the Cloud*) — a negotiable cloud studio built around a **farm of many AI models, many harness and workflow engines, and many custom services**, featuring our flagship **[SignalREACH / REACH Subscription Plus](https://www.signalreach.ca/)** (CAD $25/mo tax-included unlimited AI), modest VMs and AI slots on the side, and an official infrastructure partnership with **[Resolvo Cloud](https://resolvocloud.com)** for big Private Cloud VPS, LXC Containers, Dedicated Bare-Metal, Colocation, Web Hosting & Domains.

## Structure

- `index.html` — Semantic markup for hero, the **Farm Roster** (many models, many engines, many services), services, side VMs & AI offerings, filterable example scenarios, interactive Negotiate Builder, process steps, honest FAQ, CTA banner, footer, and blueprint/saved-draft modals.
- `negotiations.html` & `negotiations.js` — Dedicated **Negotiations Desk & Finished Asking Report** workspace for managing all added negotiations (search/filter, status pipeline, counter-terms, activity log) and generating print-ready / downloadable Markdown & JSON reports.
- `styles.css` — Design tokens (`:root` and `html[data-theme="twilight"]`), animated sky/clouds/bubbles/sparkles, Farm stall tabs/grids, Negotiations Desk & print styles, responsive layouts, and `prefers-reduced-motion` support.
- `script.js` — Client-side data catalogs (`SERVICE_META`, `VM_META`, `COLLAB_META`, `BUDGET_META`, `FARM_STALLS`, `SCENARIOS`), interactive Farm Roster stall queueing, live brief builder, poppable bubbles & poofable clouds, `localStorage` persistence for drafts/saved sketches/theme preference, mascot boop animation, scenario blueprint modal, FAQ accordion, clipboard copy fallback, and progressive backend submission.
- `server.py` — Zero-dependency backend-enabled local server. Serves `/` and `/negotiations`, exposes `GET /api/health`, `GET /api/proposals`, `POST /api/proposals`, `PATCH /api/proposals/<id>`, and `DELETE /api/proposals/<id>`, validates payloads, rate-limits repeated posts, and persists to a local JSONL inbox.
- `.gitignore` — Keeps the generated proposal inbox and Python cache files out of version control because submissions can contain contact details.
- `assets/petpig-cloud.jpg` — Hero PetPig cloud-shaped piglet mascot illustration.
- `assets/petpig-workflow.jpg` — Spotlight illustration featuring PetPig floating above a miniature blurple server cube with workflow ribbons.

## Backend-Enabled Local Preview

From this folder:

```bash
py server.py --port 8123
```

Then visit `http://localhost:8123`.

When the page is served by `server.py`, **Save & Preview Proposal Sketch** still stores a browser draft and also sends the structured proposal to `POST /api/proposals`. Accepted submissions are appended to:

```text
data/proposals.jsonl
```

The JSONL inbox is intentionally local-only and gitignored. It can be tailed, copied into a CRM, or later forwarded to a webhook without changing the page.

Useful API check:

```bash
curl http://127.0.0.1:8123/api/health
```

## Static-Only Fallback

The page still works as a static site. Open `index.html` directly in a browser, or run:

```bash
py -m http.server 8123
```

In static-only mode the page detects that no backend was announced, skips the API call entirely, keeps sketches saved in `localStorage`, labels them **Browser only**, and leaves them ready to copy manually.

## Notes for Collaborators

- Zero build step and zero runtime dependencies (Google Fonts `Fredoka` and `Nunito` load via CDN with rounded system fallbacks).
- Browser keys: `petpigfarm_deal_draft_v1`, `petpigfarm_saved_sketches_v1`, and `petpigfarm_theme_v1`.
- Contact email (`hello@petpigfarm.cloud`) is a placeholder ready to be replaced when deploying.
- `server.py` binds to `127.0.0.1` by default. For a real deployment, put it behind a production server or replace the JSONL store with a managed database/webhook.
