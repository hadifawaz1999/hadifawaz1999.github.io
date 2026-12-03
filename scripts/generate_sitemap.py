#!/usr/bin/env python3
"""Generate sitemap.xml from academic routes and the blog catalogue."""
import json
from pathlib import Path
from urllib.parse import urljoin, urlsplit
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://ai-fawaz.fr/"
ROUTES = ["","research.html","publications.html","teaching/","software.html","activities.html","blogs/","about.html"]
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
ET.register_namespace("", NS)
root = ET.Element(f"{{{NS}}}urlset")
urls = dict.fromkeys(urljoin(ORIGIN, route) for route in ROUTES)
for blog in json.loads((ROOT / "blogs/blogs.json").read_text(encoding="utf-8")):
    url = urljoin(ORIGIN + "blogs/", blog["url"])
    if urlsplit(url).netloc == urlsplit(ORIGIN).netloc:
        urls[url] = None
for url in urls:
    entry = ET.SubElement(root, f"{{{NS}}}url")
    ET.SubElement(entry, f"{{{NS}}}loc").text = url
ET.indent(root, space="  ")
ET.ElementTree(root).write(ROOT / "sitemap.xml", encoding="utf-8", xml_declaration=True)
print(f"Generated sitemap with {len(urls)} URLs.")
