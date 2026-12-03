#!/usr/bin/env python3
"""Validate the academic website's local resources. Run from any directory."""
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit, unquote

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://ai-fawaz.fr/"
HOSTS = {"ai-fawaz.fr", "hadifawaz1999.github.io"}
PAGES = ["index.html", "research.html", "publications.html", "teaching/index.html",
         "software.html", "activities.html", "blogs/index.html", "about.html"]
errors = []
warnings = []
checked = 0

def check(value, source, base=ORIGIN):
    global checked
    if not isinstance(value, str) or not value.strip() or value.startswith("#"):
        return
    u = urlsplit(urljoin(base, value.strip()))
    if u.scheme not in ("http", "https") or u.hostname not in HOSTS:
        return
    p = ROOT / unquote(u.path).lstrip("/")
    if p.is_dir():
        p = p / "index.html"
    checked += 1
    if not p.is_file():
        # Other GitHub Pages repositories may share the same hostname.
        if u.hostname == "hadifawaz1999.github.io" and not (ROOT / u.path.strip("/").split("/")[0]).exists():
            return  # Independent GitHub Pages project; external availability not checked.
        else:
            errors.append(f"{source}: missing {value}")

class Markup(HTMLParser):
    def __init__(self, source, base=ORIGIN, runtime=False):
        super().__init__()
        self.source, self.base = source, base
        self.runtime = runtime
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "base" and a.get("href"):
            self.base = urljoin(self.base, a["href"])
            return
        for key in ("href", "src", "poster"):
            if key in a:
                check(a[key], self.source, self.base)
        if not self.runtime and tag == "a" and a.get("href") and not a["href"].startswith("#"):
            if a.get("target") != "_blank" or not {"noopener", "noreferrer"} <= set(a.get("rel", "").split()):
                warnings.append(f"{self.source}: link needs runtime normalization: {a['href']}")

def walk(value, source, base=ORIGIN, key=""):
    if isinstance(value, dict):
        for k, v in value.items():
            walk(v, source, base, k)
    elif isinstance(value, list):
        for v in value:
            walk(v, source, base, key)
    elif isinstance(value, str):
        if "<" in value:
            Markup(source, base, runtime=True).feed(value)
        elif key in {"url", "link", "image", "image_source", "source_image", "slides", "video", "pdf", "webpage", "code", "poster", "partners_links", "places_links", "school_links", "supervisors_links", "detailed_skill_link", "invited_by_workplace_link"}:
            check(value, source, base)

for name in PAGES:
    p = ROOT / name
    if p.is_file():
        Markup(name, urljoin(ORIGIN, name)).feed(p.read_text(encoding="utf-8"))
    else:
        errors.append(f"Missing page: {name}")

for p in sorted((ROOT / "jsons").glob("*.json")) + [ROOT / "blogs/blogs.json"]:
    name = str(p.relative_to(ROOT))
    try:
        data = json.loads(p.read_text(encoding="utf-8"))
        # Blog URL is relative to blogs/, but cover paths are site-relative.
        if name == "blogs/blogs.json":
            for entry in data:
                for k, v in entry.items():
                    walk(v, name, urljoin(ORIGIN, "blogs/") if k == "url" else ORIGIN, k)
        else:
            walk(data, name)
    except (OSError, ValueError) as exc:
        errors.append(f"{name}: {exc}")

bib = (ROOT / "publis/my_publis.bib").read_text(encoding="utf-8")
keys = re.findall(r"@\w+\s*\{\s*([^,]+),", bib)
for k in sorted(set(keys)):
    if keys.count(k) > 1:
        errors.append(f"Duplicate BibTeX key: {k}")
for m in re.finditer(r"(?im)^\s*(pdf|url|code|slides|poster|image_source|webpage)\s*=\s*\{([^{}]*)\}", bib):
    check(m.group(2), "publis/my_publis.bib")

for p in (ROOT / "assets").rglob("*.css"):
    base = urljoin(ORIGIN, p.relative_to(ROOT).as_posix())
    for m in re.finditer(r"url\(\s*['\"]?([^)'\"]+)['\"]?\s*\)", p.read_text(encoding="utf-8")):
        check(m.group(1), str(p.relative_to(ROOT)), base)

node = shutil.which("node")
for p in (ROOT / "assets/js").rglob("*.js"):
    name = p.relative_to(ROOT).as_posix()
    s = p.read_text(encoding="utf-8")
    for m in re.finditer(r"\bfrom\s*['\"](\.[^'\"]+)['\"]", s):
        check(m.group(1), name, urljoin(ORIGIN, name))
    if node:
        result = subprocess.run([node, "--input-type=module", "--check"], input=s, text=True, capture_output=True)
        if result.returncode:
            errors.append(f"{name}: {result.stderr.strip()}")
if not node:
    warnings.append("Node.js unavailable; JavaScript syntax checks skipped.")

for msg in sorted(set(warnings)):
    print("WARNING:", msg)
for msg in sorted(set(errors)):
    print("ERROR:", msg)
print(f"Checked {checked} local references and {len(keys)} BibTeX entries; {len(set(errors))} errors, {len(set(warnings))} warnings.")
sys.exit(bool(errors))
