import json
import time
from urllib.parse import urlparse, parse_qs
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

messages = []

class ChatHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith("/messages"):
            qs = parse_qs(urlparse(self.path).query)
            after = int(qs.get("after", ["0"])[0])   # was: split("=")[-1], breaks on "?after="
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(messages[after:]).encode())
        else:
            if self.path == "/":
                self.path = "/index.html"
            super().do_GET()

    def do_POST(self):
        if self.path == "/send":
            length = int(self.headers.get("Content-Length", 0))
            data = json.loads(self.rfile.read(length).decode())
            messages.append({
                "id": len(messages),
                "text": data["text"],
                "sender": data["sender"],
                "ts": time.time()
            })
            self.send_response(200)
            self.end_headers()

    def log_message(self, format, *args):
        pass

if __name__ == "__main__":
    print("Chat server running on port 8080...")
    ThreadingHTTPServer(("0.0.0.0", 8080), ChatHandler).serve_forever()
