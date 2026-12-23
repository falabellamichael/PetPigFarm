#!/usr/bin/env python3
"""Backend-enabled local server for the zero-dependency PetPigFarm webpage."""

from __future__ import annotations

import argparse
import functools
import json
import re
import threading
import time
import uuid
from collections import defaultdict, deque
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
DEFAULT_DATA_FILE = ROOT / "data" / "proposals.jsonl"
MAX_BODY_BYTES = 24 * 1024

VALID_SERVICES = {"workflows", "harness", "config", "finetune", "saas", "advisory", "reach"}
VALID_VMS = {"byo", "sandbox", "modest", "ai-sidecar", "combo", "resolvo"}
VALID_COLLABS = {"sprint", "retainer", "pair", "experiment"}
VALID_STATUSES = {"new", "negotiating", "ready", "finished", "archived"}
PROPOSAL_ID_RE = re.compile(r"^/api/proposals/(ppf_[a-f0-9]{8,32})$")
CONTROL_CHARS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
STATIC_BACKEND_META = '<meta name="petpigfarm-backend" content="static-only" />'
ENABLED_BACKEND_META = '<meta name="petpigfarm-backend" content="enabled" />'


class ValidationError(ValueError):
    pass


def clean_text(value: object, field: str, max_len: int, *, multiline: bool = False) -> str:
    if value is None:
        return ""
    if not isinstance(value, str):
        raise ValidationError(f"{field} must be a string")

    if multiline:
        value = value.replace("\r\n", "\n").replace("\r", "\n")
    else:
        value = re.sub(r"\s+", " ", value)

    value = CONTROL_CHARS.sub("", value).strip()
    if len(value) > max_len:
        raise ValidationError(f"{field} must be {max_len} characters or fewer")
    return value


def validate_proposal(payload: object) -> dict:
    if not isinstance(payload, dict):
        raise ValidationError("request body must be a JSON object")

    services = payload.get("services", [])
    if not isinstance(services, list):
        raise ValidationError("services must be an array")
    if len(services) > len(VALID_SERVICES):
        raise ValidationError("too many services selected")

    clean_services = []
    for service in services:
        if not isinstance(service, str) or service not in VALID_SERVICES:
            raise ValidationError("unknown service selection")
        if service not in clean_services:
            clean_services.append(service)

    vm = payload.get("vm", "byo")
    if not isinstance(vm, str) or vm not in VALID_VMS:
        raise ValidationError("unknown side compute option")

    collab = payload.get("collab", "sprint")
    if not isinstance(collab, str) or collab not in VALID_COLLABS:
        raise ValidationError("unknown collaboration style")

    budget = payload.get("budget", 2)
    if isinstance(budget, bool) or not isinstance(budget, int) or budget not in {1, 2, 3, 4}:
        raise ValidationError("budget must be an integer from 1 through 4")

    return {
        "id": f"ppf_{uuid.uuid4().hex[:16]}",
        "submittedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "title": clean_text(payload.get("title"), "title", 180),
        "name": clean_text(payload.get("name"), "name", 120),
        "contact": clean_text(payload.get("contact"), "contact", 180),
        "idea": clean_text(payload.get("idea"), "idea", 4000, multiline=True),
        "services": clean_services,
        "vm": vm,
        "collab": collab,
        "budget": budget,
        "status": "new",
        "terms": {},
        "history": [
            {
                "at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
                "type": "created",
                "text": "Initial asking negotiation created.",
            }
        ],
        "brief": clean_text(payload.get("brief"), "brief", 12000, multiline=True),
        "clientCreatedAt": clean_text(payload.get("clientCreatedAt"), "clientCreatedAt", 48),
        "source": "petpigfarm-webpage",
    }


def validate_proposal_update(payload: object, existing: dict) -> dict:
    if not isinstance(payload, dict):
        raise ValidationError("request body must be a JSON object")

    updated = dict(existing)

    if "title" in payload:
        updated["title"] = clean_text(payload.get("title"), "title", 180)
    if "name" in payload:
        updated["name"] = clean_text(payload.get("name"), "name", 120)
    if "contact" in payload:
        updated["contact"] = clean_text(payload.get("contact"), "contact", 180)
    if "idea" in payload:
        updated["idea"] = clean_text(payload.get("idea"), "idea", 4000, multiline=True)
    if "brief" in payload:
        updated["brief"] = clean_text(payload.get("brief"), "brief", 12000, multiline=True)

    if "services" in payload:
        services = payload.get("services")
        if not isinstance(services, list) or len(services) > len(VALID_SERVICES):
            raise ValidationError("services must be a valid array")
        clean_services = []
        for s in services:
            if not isinstance(s, str) or s not in VALID_SERVICES:
                raise ValidationError("unknown service selection")
            if s not in clean_services:
                clean_services.append(s)
        updated["services"] = clean_services

    if "vm" in payload:
        vm = payload.get("vm")
        if not isinstance(vm, str) or vm not in VALID_VMS:
            raise ValidationError("unknown side compute option")
        updated["vm"] = vm

    if "collab" in payload:
        collab = payload.get("collab")
        if not isinstance(collab, str) or collab not in VALID_COLLABS:
            raise ValidationError("unknown collaboration style")
        updated["collab"] = collab

    if "budget" in payload:
        budget = payload.get("budget")
        if isinstance(budget, bool) or not isinstance(budget, int) or budget not in {1, 2, 3, 4}:
            raise ValidationError("budget must be an integer from 1 through 4")
        updated["budget"] = budget

    if "status" in payload:
        status = payload.get("status")
        if not isinstance(status, str) or status not in VALID_STATUSES:
            raise ValidationError("unknown negotiation status")
        updated["status"] = status
        if status == "finished" and not updated.get("finishedAt"):
            updated["finishedAt"] = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
        elif status != "finished":
            updated["finishedAt"] = ""

    if "terms" in payload:
        raw_terms = payload.get("terms")
        if not isinstance(raw_terms, dict):
            raise ValidationError("terms must be an object")
        updated["terms"] = {
            "askingPrice": clean_text(raw_terms.get("askingPrice"), "askingPrice", 240),
            "targetTimeline": clean_text(raw_terms.get("targetTimeline"), "targetTimeline", 180),
            "hostingPlan": clean_text(raw_terms.get("hostingPlan"), "hostingPlan", 180),
            "scopeChanges": clean_text(raw_terms.get("scopeChanges"), "scopeChanges", 2000, multiline=True),
            "stackNotes": clean_text(raw_terms.get("stackNotes"), "stackNotes", 2000, multiline=True),
            "riskNotes": clean_text(raw_terms.get("riskNotes"), "riskNotes", 2000, multiline=True),
            "finalSummary": clean_text(raw_terms.get("finalSummary"), "finalSummary", 2500, multiline=True),
        }

    if "history" in payload:
        raw_history = payload.get("history")
        if not isinstance(raw_history, list) or len(raw_history) > 100:
            raise ValidationError("history must be an array of up to 100 entries")
        clean_history = []
        for entry in raw_history:
            if not isinstance(entry, dict):
                continue
            clean_history.append({
                "at": clean_text(entry.get("at"), "history.at", 48),
                "type": clean_text(entry.get("type"), "history.type", 40) or "note",
                "text": clean_text(entry.get("text"), "history.text", 1200, multiline=True),
            })
        updated["history"] = clean_history

    updated["updatedAt"] = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    return updated


class ProposalStore:
    def __init__(self, path: Path):
        self.path = path
        self.lock = threading.Lock()
        self.path.parent.mkdir(parents=True, exist_ok=True)

    def _read_all_unlocked(self) -> list[dict]:
        if not self.path.exists():
            return []
        records: list[dict] = []
        with self.path.open("r", encoding="utf-8") as fh:
            for line in fh:
                line = line.strip()
                if not line:
                    continue
                try:
                    obj = json.loads(line)
                    if isinstance(obj, dict) and obj.get("id"):
                        obj.setdefault("status", "new")
                        obj.setdefault("terms", {})
                        obj.setdefault("history", [])
                        records.append(obj)
                except json.JSONDecodeError:
                    continue
        return records

    def _write_all_unlocked(self, records: list[dict]) -> None:
        tmp_path = self.path.with_suffix(".jsonl.tmp")
        with tmp_path.open("w", encoding="utf-8") as fh:
            for record in records:
                fh.write(json.dumps(record, ensure_ascii=False, separators=(",", ":")) + "\n")
        tmp_path.replace(self.path)

    def list_all(self) -> list[dict]:
        with self.lock:
            records = self._read_all_unlocked()
        records.reverse()
        return records

    def append(self, record: dict) -> None:
        line = json.dumps(record, ensure_ascii=False, separators=(",", ":")) + "\n"
        with self.lock:
            with self.path.open("a", encoding="utf-8") as fh:
                fh.write(line)

    def update(self, proposal_id: str, updater) -> dict | None:
        with self.lock:
            records = self._read_all_unlocked()
            for idx, rec in enumerate(records):
                if rec.get("id") == proposal_id:
                    updated = updater(rec)
                    records[idx] = updated
                    self._write_all_unlocked(records)
                    return updated
        return None

    def delete(self, proposal_id: str) -> bool:
        with self.lock:
            records = self._read_all_unlocked()
            remaining = [r for r in records if r.get("id") != proposal_id]
            if len(remaining) == len(records):
                return False
            self._write_all_unlocked(remaining)
            return True


class RateLimiter:
    def __init__(self, max_requests: int = 12, window_seconds: float = 600.0):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.hits = defaultdict(deque)
        self.lock = threading.Lock()

    def allow(self, key: str) -> bool:
        now = time.monotonic()
        with self.lock:
            entries = self.hits[key]
            while entries and now - entries[0] > self.window_seconds:
                entries.popleft()
            if len(entries) >= self.max_requests:
                return False
            entries.append(now)
            return True


class PetPigFarmRequestHandler(SimpleHTTPRequestHandler):
    server_version = "PetPigFarmHTTP/1.0"

    def end_headers(self) -> None:
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        if urlparse(self.path).path.startswith("/api/"):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def serve_html(self, filename: str) -> None:
        try:
            html = (ROOT / filename).read_text(encoding="utf-8")
        except OSError:
            self.send_error(404, f"{filename} not found")
            return

        if STATIC_BACKEND_META in html:
            html = html.replace(STATIC_BACKEND_META, ENABLED_BACKEND_META, 1)
        elif ENABLED_BACKEND_META not in html:
            html = html.replace("</head>", f"  {ENABLED_BACKEND_META}\n</head>", 1)

        body = html.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def serve_index(self) -> None:
        self.serve_html("index.html")

    def read_json_body(self) -> tuple[dict | None, tuple[int, str] | None]:
        content_type = self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower()
        if content_type != "application/json":
            return None, (415, "expected application/json")
        try:
            content_length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return None, (400, "invalid content length")
        if content_length <= 0:
            return None, (400, "empty request body")
        if content_length > MAX_BODY_BYTES:
            return None, (413, "request body too large")
        try:
            raw_body = self.rfile.read(content_length).decode("utf-8")
            payload = json.loads(raw_body)
        except (UnicodeDecodeError, json.JSONDecodeError):
            return None, (400, "invalid JSON")
        return payload, None

    def do_HEAD(self) -> None:
        path = urlparse(self.path).path
        if path in {"/", "/index.html"}:
            self.serve_html("index.html")
            return
        if path in {"/negotiations", "/negotiations.html"}:
            self.serve_html("negotiations.html")
            return
        super().do_HEAD()

    def do_GET(self) -> None:
        path = urlparse(self.path).path
        if path == "/api/health":
            self.send_json(200, {
                "ok": True,
                "service": "petpigfarm-proposal-inbox",
                "time": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
            })
            return
        if path == "/api/proposals":
            try:
                proposals = self.server.proposal_store.list_all()
            except OSError:
                self.send_json(500, {"ok": False, "error": "could not read proposals"})
                return
            self.send_json(200, {"ok": True, "proposals": proposals})
            return
        if path.startswith("/api/"):
            self.send_json(404, {"ok": False, "error": "not found"})
            return
        if path in {"/", "/index.html"}:
            self.serve_html("index.html")
            return
        if path in {"/negotiations", "/negotiations.html"}:
            self.serve_html("negotiations.html")
            return
        super().do_GET()

    def do_PATCH(self) -> None:
        path = urlparse(self.path).path
        match = PROPOSAL_ID_RE.match(path)
        if not match:
            self.send_json(404, {"ok": False, "error": "not found"})
            return
        proposal_id = match.group(1)

        payload, err = self.read_json_body()
        if err:
            self.send_json(err[0], {"ok": False, "error": err[1]})
            return

        try:
            updated = self.server.proposal_store.update(
                proposal_id,
                lambda existing: validate_proposal_update(payload, existing),
            )
        except ValidationError as exc:
            self.send_json(422, {"ok": False, "error": str(exc)})
            return
        except OSError:
            self.send_json(500, {"ok": False, "error": "could not update proposal"})
            return

        if updated is None:
            self.send_json(404, {"ok": False, "error": "proposal not found"})
            return

        self.send_json(200, {"ok": True, "proposal": updated})

    def do_DELETE(self) -> None:
        path = urlparse(self.path).path
        match = PROPOSAL_ID_RE.match(path)
        if not match:
            self.send_json(404, {"ok": False, "error": "not found"})
            return
        proposal_id = match.group(1)
        try:
            removed = self.server.proposal_store.delete(proposal_id)
        except OSError:
            self.send_json(500, {"ok": False, "error": "could not delete proposal"})
            return
        if not removed:
            self.send_json(404, {"ok": False, "error": "proposal not found"})
            return
        self.send_json(200, {"ok": True, "deleted": proposal_id})

    def do_POST(self) -> None:
        path = urlparse(self.path).path
        if path != "/api/proposals":
            self.send_json(404, {"ok": False, "error": "not found"})
            return

        if not self.server.rate_limiter.allow(self.client_address[0]):
            self.send_json(429, {"ok": False, "error": "rate limit exceeded"})
            return

        payload, err = self.read_json_body()
        if err:
            self.send_json(err[0], {"ok": False, "error": err[1]})
            return

        try:
            record = validate_proposal(payload)
        except ValidationError as exc:
            self.send_json(422, {"ok": False, "error": str(exc)})
            return

        try:
            self.server.proposal_store.append(record)
        except OSError:
            self.log_error("failed to persist proposal %s", record["id"])
            self.send_json(500, {"ok": False, "error": "could not save proposal"})
            return

        self.send_json(201, {"ok": True, "id": record["id"], "stored": "server"})

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self.send_header("Allow", "GET, POST, PATCH, DELETE, OPTIONS")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Serve PetPigFarm with a local proposal inbox API.")
    parser.add_argument("--host", default="127.0.0.1", help="bind host (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8123, help="bind port (default: 8123)")
    parser.add_argument(
        "--data-file",
        type=Path,
        default=DEFAULT_DATA_FILE,
        help=f"JSONL proposal inbox path (default: {DEFAULT_DATA_FILE})",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    data_file = args.data_file.expanduser()
    if not data_file.is_absolute():
        data_file = ROOT / data_file

    handler = functools.partial(PetPigFarmRequestHandler, directory=str(ROOT))
    server = ThreadingHTTPServer((args.host, args.port), handler)
    server.proposal_store = ProposalStore(data_file.resolve())
    server.rate_limiter = RateLimiter()

    print(f"PetPigFarm server running at http://{args.host}:{args.port}/")
    print(f"Proposal inbox: {server.proposal_store.path}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nPetPigFarm server stopped")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
