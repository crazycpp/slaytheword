"""Phone previews: python3 tests/boar-preview.py [bind-address] [--crown]."""
import mimetypes
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

root = Path(__file__).resolve().parents[1]
files = {"/" + name: root / name for name in
         ("index.html", "style.css", "engine.js", "ui.js", "pep-vocabulary.js")}
files["/"] = files["/index.html"]
for asset in (root / "assets").iterdir():
    if asset.suffix in (".png", ".webp") and not asset.is_symlink():
        files["/assets/" + asset.name] = asset

# Loaded only by this test server. Its separate port isolates all browser storage.
fixed_route = b"""
const randomAdventure = freshRun;
freshRun = function(previous) {
  const adventure = randomAdventure(previous);
  Object.assign(adventure.itinerary[0], {layout:'market', marketApproach:'both', thorn:'thorn'});
  return adventure;
};
"""

# Port 64922 starts at the crown fight, after the normal book chooser.
crown_start = b"""
const randomAdventure = freshRun;
freshRun = function(previous) {
  const adventure = randomAdventure(previous);
  adventure.itinerary[0].layout='market';
  adventure.route='creek';
  adventure.trail=['start','creek','camp','boss'];
  enterEncounter(adventure,2);
  const setup=new URLSearchParams(location.search).get('setup') || 'buckle';
  if(['buckle','prism','shell'].includes(setup))improveRelic(adventure,setup);
  if(setup==='heal')Object.assign(adventure,{turn:3,hp:5,enemy:37});
  if(setup==='finish')Object.assign(adventure,{turn:4,hp:3,enemy:6});
  return adventure;
};
"""


class Preview(BaseHTTPRequestHandler):
    def do_GET(self):
        path = files.get(urlsplit(self.path).path)
        if path is None:
            self.send_error(404)
            return
        data = path.read_bytes()
        if path.name == "engine.js":
            data += self.server.fixture
        self.send_response(200)
        self.send_header("Content-Type", mimetypes.guess_type(path.name)[0])
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == "__main__":
    address = sys.argv[1] if len(sys.argv) > 1 else "127.0.0.1"
    crown_mode = "--crown" in sys.argv[2:]
    server = ThreadingHTTPServer((address, 64922 if crown_mode else 64921), Preview)
    server.fixture = crown_start if crown_mode else fixed_route
    server.serve_forever()
