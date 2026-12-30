import http.server
import json
import os
import urllib.error
import urllib.request

PORT = 5500
NTFY_TOPIC_URL = os.environ.get(
    "NTFY_TOPIC_URL", "https://ntfy.sh/muskan_bandriii"
)
MAX_NTFY_BYTES = 8192


def publish_to_ntfy(message_bytes, topic_url=NTFY_TOPIC_URL):
    req = urllib.request.Request(
        topic_url,
        data=message_bytes,
        method="POST",
        headers={
            "Content-Type": "text/plain; charset=utf-8",
            "User-Agent": "just_for_fun-ntfy-proxy/1.0",
        },
    )
    with urllib.request.urlopen(req, timeout=6) as resp:
        return resp.status


class CustomHandler(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        if self.path.split("?", 1)[0] != "/api/ntfy":
            self.send_error(404, "Not Found")
            return

        try:
            content_length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_error(400, "Invalid Content-Length")
            return

        if content_length <= 0 or content_length > MAX_NTFY_BYTES:
            self.send_error(400, "Invalid notification payload size")
            return

        body = self.rfile.read(content_length).strip()
        if not body:
            self.send_error(400, "Empty notification message")
            return

        try:
            status = publish_to_ntfy(body)
            payload = json.dumps({"ok": True, "status": status}).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
        except urllib.error.HTTPError as err:
            payload = json.dumps({"ok": False, "status": err.code}).encode("utf-8")
            self.send_response(502)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
        except Exception:
            payload = json.dumps({"ok": False, "status": 502}).encode("utf-8")
            self.send_response(502)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)


class ReusableThreadingHTTPServer(http.server.ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    with ReusableThreadingHTTPServer(("", PORT), CustomHandler) as httpd:
        print(f"Serving HTTP at port {PORT}", flush=True)
        httpd.serve_forever()
