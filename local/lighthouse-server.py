#!/usr/bin/env python3
"""
Lighthouse for Roblox — local launcher.

Serves the app at http://localhost:8787 and forwards its Roblox lookups from the
same address, so the browser has no cross-origin call to refuse and there is
nothing to configure.

Run it:      python3 lighthouse-server.py
Stop it:     Ctrl-C in this window

It stores nothing, writes nothing, and only ever talks to the Roblox hosts listed
below. Close this window and it is gone.
"""

import http.server, socketserver, urllib.request, urllib.error, os, sys, threading, webbrowser

PORT = 8787
APP = "Lighthouse-Standalone.html"
HOSTS = {
    "users.roblox.com", "friends.roblox.com", "presence.roblox.com",
    "games.roblox.com", "thumbnails.roblox.com", "groups.roblox.com",
    "apis.roblox.com",
}
HERE = os.path.dirname(os.path.abspath(__file__))


class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass  # no request log

    def _app(self):
        path = os.path.join(HERE, APP)
        if not os.path.exists(path):
            self._send(404, b"Lighthouse-Standalone.html is not next to this script.", "text/plain")
            return
        with open(path, "rb") as fh:
            self._send(200, fh.read(), "text/html; charset=utf-8")

    def _cors(self):
        # so a Lighthouse page served from anywhere else can use this as its relay
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET,POST,OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Max-Age", "86400")

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def _send(self, code, body, ctype):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self._cors()
        self.end_headers()
        try:
            self.wfile.write(body)
        except BrokenPipeError:
            pass

    def _relay(self, method):
        raw = self.path.lstrip("/")
        host, _, rest = raw.partition("/")
        host = host.split("?")[0]
        if host not in HOSTS:
            self._send(403, b'{"error":"not a Roblox host"}', "application/json")
            return
        target = "https://" + host + "/" + rest
        body = None
        if method == "POST":
            n = int(self.headers.get("Content-Length") or 0)
            body = self.rfile.read(n)
        req = urllib.request.Request(
            target, data=body, method=method,
            headers={"Content-Type": "application/json", "Accept": "application/json",
                     "User-Agent": "Lighthouse/1.0"})
        try:
            with urllib.request.urlopen(req, timeout=20) as r:
                self._send(r.status, r.read(), "application/json; charset=utf-8")
        except urllib.error.HTTPError as e:
            self._send(e.code, e.read() or b"{}", "application/json; charset=utf-8")
        except Exception as e:
            self._send(502, ('{"error":"%s"}' % str(e).replace('"', "'")).encode(),
                       "application/json; charset=utf-8")

    def do_GET(self):
        if self.path in ("/", "/index.html") or self.path.startswith("/?"):
            self._app()
        else:
            self._relay("GET")

    def do_POST(self):
        self._relay("POST")


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    url = "http://localhost:%d/" % PORT
    try:
        srv = Server(("127.0.0.1", PORT), Handler)
    except OSError as e:
        print("\n  Could not open port %d — is Lighthouse already running?\n  (%s)\n" % (PORT, e))
        sys.exit(1)
    print("\n  Lighthouse is running.\n")
    print("  Open:  " + url)
    print("\n  Leave this window open while you use it.")
    print("  Press Ctrl-C to stop.\n")
    threading.Timer(1.0, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\n  Stopped.\n")
