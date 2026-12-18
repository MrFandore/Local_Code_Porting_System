"""Small single-user HTTP adapter. No file paths accepted from the client."""
from dataclasses import asdict
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
from threading import Lock
from http.client import HTTPException

from . import ollama
from .core import LANGUAGES, PortError, translate

ROOT = Path(__file__).parent
ASSETS = {"/fonts.css": ("fonts.css", "text/css"), "/boot.js": ("boot.js", "text/javascript"),
          "/art.js": ("art.js", "text/javascript"), "/": ("index.html", "text/html"), "/app.js": ("app.js", "text/javascript"),
          "/style.css": ("style.css", "text/css")}


class Handler(BaseHTTPRequestHandler):
    def reply(self, value, status=200, mime="application/json"):
        body = value if isinstance(value, bytes) else json.dumps(value).encode()
        self.send_response(status)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-ancestors 'none'; base-uri 'none'")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)

    def local(self):
        port = self.server.server_port
        return self.headers.get("Host") in (f"127.0.0.1:{port}", f"localhost:{port}")

    def do_GET(self):
        if not self.local():
            return self.reply({}, 403)
        if self.path in ASSETS:
            filename, mime = ASSETS[self.path]
            return self.reply((ROOT / "static" / filename).read_bytes(), mime=mime)
        if self.path == "/demo":
            files = ROOT / "examples"
            return self.reply({ext: (files / ("math_port." + ext)).read_text(encoding="utf-8")
                               for ext in ("py", "js")})
        if self.path == "/config":
            error = None
            try:
                tags = ollama.models()
            except PortError as exc:
                tags, error = [], str(exc)
            return self.reply(dict(languages=LANGUAGES, models=tags, error=error))
        self.reply({}, 404)

    def do_POST(self):
        if (not self.local() or self.headers.get("Origin") != "http://" + self.headers["Host"]
                or self.headers.get_content_type() != "application/json"):
            return self.reply({}, 403)
        if self.path not in ("/port", "/stream"):
            return self.reply({}, 404)
        if not self.server.busy.acquire(False):
            return self.reply({"error": "Another translation is running."}, 409)
        streaming = False
        try:
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size <= 80000:
                return self.reply({"error": "Invalid request size."}, 413)
            data = json.loads(self.rfile.read(size))
            fields = ("code", "source", "target", "model")
            if not isinstance(data, dict) or not all(isinstance(data.get(k), str) for k in fields):
                raise ValueError()
            def event(stage, attempt=0, detail="", **extra):
                packet = dict(stage=stage, attempt=attempt, detail=detail, **extra)
                self.wfile.write((json.dumps(packet) + "\n").encode())
                self.wfile.flush()

            streaming = self.path == "/stream"
            if streaming:
                self.send_response(200)
                self.send_header("Content-Type", "application/x-ndjson")
                self.send_header("Cache-Control", "no-store")
                self.send_header("Connection", "close")
                self.end_headers()
            result = translate(*(data[k] for k in fields), ollama.generate, self.server.check,
                               notify=event if streaming else None,
                               idiomatic=data.get("idiomatic") is True)
            if streaming:
                event("done", result.attempts, result=asdict(result))
            else:
                self.reply(asdict(result))
        except (ConnectionError, HTTPException):
            return
        except (PortError, ValueError, RecursionError) as exc:
            message = str(exc) if isinstance(exc, PortError) else "Invalid request."
            if streaming:
                event("error", detail=message)
            else:
                self.reply({"error": message}, 422 if isinstance(exc, PortError) else 400)
        finally:
            self.server.busy.release()


def server(port, check):
    httpd = ThreadingHTTPServer((os.getenv("PORTKIT_BIND", "127.0.0.1"), port), Handler)
    httpd.check = check
    httpd.busy = Lock()
    return httpd


def serve(port, check):
    with server(port, check) as httpd:
        print(f"http://127.0.0.1:{httpd.server_port}", flush=True)
        httpd.serve_forever()
