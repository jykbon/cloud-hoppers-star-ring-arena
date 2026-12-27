"""Build a network-free game with the same controls on the signs and in play."""
import json
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
TARGET = ROOT / "index.html"
PARTS = ("style.css", "frost.js", "orbit.js", "engine.js", "art.js", "booth.js", "app.js")

# The four columns are left, right, jump and wall. Readiness uses jump.
SEATS = (
    (("KeyA", "A"), ("KeyD", "D"), ("KeyW", "W"), ("KeyF", "F")),
    (("ArrowLeft", "←"), ("ArrowRight", "→"), ("ArrowUp", "↑"), ("KeyL", "L")),
)


def controls(seats=SEATS):
    codes = [[key for key, _ in seat] for seat in seats]
    if len(codes) != 2 or any(len(row) != 4 for row in codes) or len({key for row in codes for key in row}) != 8:
        raise ValueError("Each seat needs four distinct control keys")
    return [{"keys": keys, "names": [escape(label) for _, label in seat]} for keys, seat in zip(codes, seats)]


def bundle():
    html = (SRC / "page.html").read_text(encoding="utf8")
    for name in PARTS:
        token = "/*" + name + "*/"
        if html.count(token) != 1:
            raise ValueError(f"Missing or duplicated source slot for {name}")
        html = html.replace(token, (SRC / name).read_text(encoding="utf8").rstrip())
    data = json.dumps(controls(), ensure_ascii=False, separators=(",", ":"))
    if html.count("/*seat-controls*/[]") != 1:
        raise ValueError("The seat control table must be bound exactly once")
    return html.replace("/*seat-controls*/[]", data).encode("utf8")


if __name__ == "__main__":
    output = bundle()
    TARGET.write_bytes(output)
    print(f"{TARGET.name} built, {len(output):,} bytes")
