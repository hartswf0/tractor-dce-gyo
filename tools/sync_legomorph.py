"""Refresh the static LegoMorph section of the Tractor project manifest.

Run python3 tools/sync_legomorph.py to read the published world index, or
pass a local copy of legomorph/worlds/index.html as the only argument.
The manifest contains ordinary links. Artwork and videos stay with each world.
"""
from collections import Counter
from html import escape
from html.parser import HTMLParser
from pathlib import Path
import re
import sys
from urllib.parse import urljoin, urlsplit
from urllib.request import urlopen

BASE = "https://hartswf0.github.io/in-other-worlds/legomorph/worlds/"
PAGE = Path(__file__).resolve().parents[1] / "index.html"
START = "<!-- LegoMorph:begin -->"
END = "<!-- LegoMorph:end -->"
PICKS = {"harbour", "beacon", "post", "slip-yard", "isle-scaean-gate", "film-butter"}


class WorldIndex(HTMLParser):
    def __init__(self):
        super().__init__()
        self.worlds = []
        self.entry = None
        self.title = False

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "li" and "data-id" in attributes:
            self.entry = {k[5:]: v for k, v in attrs if k.startswith("data-")}
            self.entry["name"] = ""
        elif self.entry is not None:
            if tag == "a":
                self.entry["href"] = urljoin(BASE, attributes["href"])
            if tag == "span" and attributes.get("class") == "title":
                self.title = True

    def handle_data(self, data):
        if self.title:
            self.entry["name"] += data

    def handle_endtag(self, tag):
        if tag == "span":
            self.title = False
        if tag == "li" and self.entry is not None:
            self.worlds.append(self.entry)
            self.entry = None


def render(worlds):
    ids = set()
    counts = Counter()
    items = []
    for world in worlds:
        key, clip, family = (world[k] for k in ("id", "clip", "family"))
        link = urlsplit(world["href"])
        if (key in ids or not world["name"] or
                not all(re.fullmatch(r"[A-Za-z0-9_-]+", v) for v in (key, clip, family)) or
                link.scheme != "https" or link.netloc != "hartswf0.github.io"):
            raise ValueError(f"Invalid world entry {key!r}")
        ids.add(key)
        counts[family] += 1
        name, href, series, hint = (escape(world[k]) for k in ("name", "href", "series", "hint"))
        terms = escape(" ".join(world.get(k, "") for k in ("terms", "when", "tag", "alt")).strip())
        pick = " data-pick" if key in PICKS else ""
        items.append(
            f'            <article class="world" data-world="{key}" data-family="{family}" '
            f'data-clip="{clip}" data-terms="{terms}"{pick}>\n'
            f'                <a class="launch" href="{href}" title="{hint}">\n'
            f'                    <img loading="lazy" decoding="async" width="704" height="440" '
            f'src="{BASE}stills/{clip}.webp" alt="">\n'
            f'                    <span><strong>{name}</strong><small>{series}</small></span>\n'
            f'                </a>\n'
            f'                <a class="watch" href="{BASE}?preview=use#{key}" '
            f'aria-label="Preview {name}" title="Preview {name}"><svg viewBox="0 0 20 20" '
            f'aria-hidden="true"><path d="M5 3L17 10 5 17Z"/></svg></a>\n'
            f'            </article>'
        )
    if not PICKS.issubset(ids) or len(ids) < 92:
        raise ValueError("World index is incomplete. Check the source and featured entries.")
    filters = ['<button type="button" data-show="picks" aria-pressed="true">Featured</button>']
    for label, count in [*counts.items(), ("All", len(ids))]:
        filters.append(f'<button type="button" data-show="{label}" aria-pressed="false">'
                       f'{label} <span>{count}</span></button>')
    return f'''        <section class="project" id="legomorph" aria-labelledby="lmTitle">
            <div class="lm-heading">
                <h2 class="section-title" id="lmTitle">LegoMorph</h2>
                <div class="families" role="group" aria-label="LegoMorph collections">
                    {" ".join(filters)}
                </div>
                <a class="visit" href="{BASE}">World index ↗</a>
            </div>
            <div class="worlds">
{chr(10).join(items)}
            </div>
        </section>'''


def main():
    if len(sys.argv) > 1:
        source = Path(sys.argv[1]).read_text(encoding="utf-8")
    else:
        with urlopen(BASE, timeout=25) as response:
            source = response.read().decode("utf-8")
    parser = WorldIndex()
    parser.feed(source)
    parser.close()
    before, rest = PAGE.read_text(encoding="utf-8").split(START)
    _, after = rest.split(END)
    PAGE.write_text(before + START + "\n" + render(parser.worlds) + "\n        " + END + after, encoding="utf-8")
    print(f"Indexed {len(parser.worlds)} LegoMorph destinations")


if __name__ == "__main__":
    main()
