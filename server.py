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

VALID_SERVICES = {"workflows", "harness", "config", "finetune", "saas", "advisory"}
VALID_VMS = {"byo", "sandbox", "modest", "ai-sidecar", "combo"}
VALID_COLLABS = {"sprint", "retainer", "pair", "experiment"}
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
        "brief": clean_text(payload.get("brief"), "brief", 12000, multiline=True),
        "clientCreatedAt": clean_text(payload.get("clientCreatedAt"), "clientCreatedAt", 48),
        "source": "petpigfarm-webpage",
    }


class ProposalStore:
    def __init__(self, path: Path):
        self.path = path
        self.lock = threading.Lock()
        self.path.parent.mkdir(parents=True, exist_ok=True)

    def append(self, record: dict) -> None:
        line = json.dumps(record, ensure_ascii=False, separators=(",", ":")) + "\n"
        with self.lock:
            with self.path.open("a", encoding="utf-8") as fh:
                fh.write(line)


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

    def serve_index(self) -> None:
        try:
            html = (ROOT / "index.html").read_text(encoding="utf-8")
        except OSError:
            self.send_error(404, "index.html not found")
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

    def do_HEAD(self) -> None:
        path = urlparse(self.path).path
        if path in {"/", "/index.html"}:
            self.serve_index()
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
        if path.startswith("/api/"):
            self.send_json(404, {"ok": False, "error": "not found"})
            return
        if path in {"/", "/index.html"}:
            self.serve_index()
            return
        super().do_GET()

    def do_POST(self) -> None:
        path = urlparse(self.path).path
        if path != "/api/proposals":
            self.send_json(404, {"ok": False, "error": "not found"})
            return

        if not self.server.rate_limiter.allow(self.client_address[0]):
            self.send_json(429, {"ok": False, "error": "rate limit exceeded"})
            return

        content_type = self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower()
        if content_type != "application/json":
            self.send_json(415, {"ok": False, "error": "expected application/json"})
            return

        try:
            content_length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_json(400, {"ok": False, "error": "invalid content length"})
            return

        if content_length <= 0:
            self.send_json(400, {"ok": False, "error": "empty request body"})
            return
        if content_length > MAX_BODY_BYTES:
            self.send_json(413, {"ok": False, "error": "request body too large"})
            return

        try:
            raw_body = self.rfile.read(content_length).decode("utf-8")
            payload = json.loads(raw_body)
        except (UnicodeDecodeError, json.JSONDecodeError):
            self.send_json(400, {"ok": False, "error": "invalid JSON"})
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
        self.send_header("Allow", "GET, POST, OPTIONS")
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
