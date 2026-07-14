#!/usr/bin/env python3
"""
NarraLeaf-Studio i18n tool — local web server.

Runs a tiny HTTP server (standard library only) that serves the web UI and a
handful of JSON endpoints backed by ``catalog.py``. It binds to localhost only:
the process reads and writes files on your machine, so it must never be exposed
to the network.

Usage:
    python3 app.py            # start and open the browser
    python3 app.py --no-open  # start without opening the browser
    python3 app.py --port 9000

Requires only Python 3.8+ (no pip install).
"""

from __future__ import annotations

import argparse
import json
import locale as _locale
import os
import subprocess
import sys
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

import catalog

ROOT = os.path.dirname(os.path.abspath(__file__))
WEB_DIR = os.path.join(ROOT, "web")

CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".png": "image/png",
    ".woff2": "font/woff2",
    ".map": "application/json; charset=utf-8",
}


# --------------------------------------------------------------------------- #
# Native folder picker                                                         #
# --------------------------------------------------------------------------- #

def pick_folder() -> dict:
    """Open a native "choose folder" dialog. Returns {canceled, path?, error?}.

    macOS uses AppleScript (always present, no GUI deps). Other platforms fall
    back to tkinter in a subprocess so the dialog never fights the HTTP thread.
    """
    if sys.platform == "darwin":
        script = (
            'try\n'
            '  set f to choose folder with prompt "选择 NarraLeaf-Studio 项目文件夹"\n'
            '  return POSIX path of f\n'
            'on error number -128\n'
            '  return "__CANCELED__"\n'
            'end try'
        )
        try:
            out = subprocess.run(
                ["osascript", "-e", script],
                capture_output=True, text=True, timeout=300,
            )
            result = out.stdout.strip()
            if result == "__CANCELED__" or not result:
                return {"canceled": True}
            return {"canceled": False, "path": result.rstrip("/") or "/"}
        except Exception as err:  # noqa: BLE001
            return {"canceled": True, "error": str(err)}

    # Windows / Linux: tkinter in a child process.
    helper = (
        "import tkinter as tk\n"
        "from tkinter import filedialog\n"
        "r = tk.Tk(); r.withdraw(); r.attributes('-topmost', True)\n"
        "p = filedialog.askdirectory(title='Select NarraLeaf-Studio project folder')\n"
        "print(p or '')\n"
    )
    try:
        out = subprocess.run(
            [sys.executable, "-c", helper],
            capture_output=True, text=True, timeout=300,
        )
        result = out.stdout.strip()
        if not result:
            return {"canceled": True}
        return {"canceled": False, "path": result}
    except Exception as err:  # noqa: BLE001
        return {"canceled": True, "error": str(err)}


def list_dir(path: str) -> dict:
    """List sub-directories of ``path`` for the in-browser folder browser."""
    if not path:
        path = os.path.expanduser("~")
    path = os.path.abspath(os.path.expanduser(path))
    if not os.path.isdir(path):
        return {"ok": False, "error": "Not a directory.", "path": path}
    dirs = []
    try:
        for name in sorted(os.listdir(path), key=str.lower):
            if name.startswith("."):
                continue
            full = os.path.join(path, name)
            if os.path.isdir(full):
                dirs.append({"name": name, "path": full})
    except OSError as err:
        return {"ok": False, "error": str(err), "path": path}
    parent = os.path.dirname(path)
    return {
        "ok": True,
        "path": path,
        "parent": parent if parent != path else None,
        "dirs": dirs,
        # Does this folder look like a NarraLeaf-Studio project?
        "isProject": os.path.isdir(os.path.join(path, catalog.CATALOG_REL)),
    }


def system_locale() -> str:
    """Best-effort OS UI language, e.g. "zh_CN" -> "zh"."""
    for getter in (
        lambda: os.environ.get("LANG"),
        lambda: os.environ.get("LC_ALL"),
        lambda: _locale.getdefaultlocale()[0],
    ):
        try:
            val = getter()
        except Exception:  # noqa: BLE001
            val = None
        if val:
            return val.split(".")[0].replace("_", "-")
    return "en"


# --------------------------------------------------------------------------- #
# HTTP handler                                                                 #
# --------------------------------------------------------------------------- #

class Handler(BaseHTTPRequestHandler):
    server_version = "NarraLeafI18n/1.0"

    # Quieter logging.
    def log_message(self, fmt, *args):  # noqa: N802
        sys.stderr.write("  %s\n" % (fmt % args))

    # -- helpers ------------------------------------------------------------ #

    def _send_json(self, obj, status=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _send_file(self, filepath):
        if not os.path.isfile(filepath):
            self._send_text("Not found", 404)
            return
        ext = os.path.splitext(filepath)[1].lower()
        ctype = CONTENT_TYPES.get(ext, "application/octet-stream")
        with open(filepath, "rb") as fh:
            body = fh.read()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _send_text(self, text, status=200):
        body = text.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self):
        length = int(self.headers.get("Content-Length", 0) or 0)
        if not length:
            return {}
        raw = self.rfile.read(length)
        try:
            return json.loads(raw.decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            return {}

    # -- routes ------------------------------------------------------------- #

    def do_GET(self):  # noqa: N802
        parsed = urlparse(self.path)
        path = unquote(parsed.path)
        qs = parse_qs(parsed.query)

        if path == "/" or path == "/index.html":
            self._send_file(os.path.join(WEB_DIR, "index.html"))
            return
        if path == "/api/system-locale":
            self._send_json({"locale": system_locale()})
            return
        if path == "/api/browse":
            self._send_json(list_dir((qs.get("path", [""]) or [""])[0]))
            return

        # Static files from web/ (no directory traversal).
        rel = path.lstrip("/")
        candidate = os.path.normpath(os.path.join(WEB_DIR, rel))
        if candidate.startswith(WEB_DIR) and os.path.isfile(candidate):
            self._send_file(candidate)
            return

        self._send_text("Not found", 404)

    def do_POST(self):  # noqa: N802
        parsed = urlparse(self.path)
        path = unquote(parsed.path)

        if path == "/api/select-folder":
            self._send_json(pick_folder())
            return

        if path == "/api/load-project":
            data = self._read_json()
            project_path = (data.get("path") or "").strip()
            if not project_path:
                self._send_json({"ok": False, "reason": "read-error", "message": "No path provided."})
                return
            try:
                self._send_json(catalog.load_project(os.path.expanduser(project_path)))
            except Exception as err:  # noqa: BLE001
                self._send_json({"ok": False, "reason": "read-error", "message": str(err)})
            return

        if path == "/api/save":
            data = self._read_json()
            project_path = (data.get("path") or "").strip()
            loc = (data.get("locale") or "").strip()
            values = data.get("values") or {}
            if not project_path or not loc:
                self._send_json({"ok": False, "error": "Missing path or locale."})
                return
            try:
                self._send_json(catalog.save_locale(os.path.expanduser(project_path), loc, values))
            except Exception as err:  # noqa: BLE001
                self._send_json({"ok": False, "error": str(err)})
            return

        self._send_text("Not found", 404)


# --------------------------------------------------------------------------- #
# Entry point                                                                  #
# --------------------------------------------------------------------------- #

def find_port(preferred: int) -> int:
    import socket

    for port in [preferred] + list(range(preferred + 1, preferred + 40)):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                s.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue
    return preferred


def main():
    parser = argparse.ArgumentParser(description="NarraLeaf-Studio i18n tool (local web app).")
    parser.add_argument("--port", type=int, default=int(os.environ.get("NL_I18N_PORT", "8760")))
    parser.add_argument("--no-open", action="store_true", help="Do not open a browser window.")
    args = parser.parse_args()

    port = find_port(args.port)
    url = f"http://127.0.0.1:{port}/"

    httpd = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    httpd.daemon_threads = True

    print("\n  NarraLeaf-Studio i18n tool")
    print("  ─────────────────────────────")
    print(f"  ▸ Open:  {url}")
    print("  ▸ Stop:  Ctrl+C\n")

    if not args.no_open:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n  Bye.")
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    main()
