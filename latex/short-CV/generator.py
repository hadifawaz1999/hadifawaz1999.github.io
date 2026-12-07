"""Generate an academic CV from the website data. Edit CONFIG below."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, quote
import argparse
import json
import re
import subprocess
import shutil

from pylatexenc.latex2text import LatexNodes2Text
import bibtexparser

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SITE = "https://ai-fawaz.fr/"
DEFAULT_CONFIG = {
    "sections": {
        "research_interests": True,
        "biography": False,
        "experience": True,
        "education": True,
        "awards": True,
        "publications": True,
        "projects": False,
        "supervision": False,
        "teaching": True,
        "responsibilities": False,
        "software": True,
        "maintenance": False,
        "mentoring": False,
        "tutorials": False,
        "talks": False,
        "reviewer": False,
        "subreviewer": False,
        "skills": True,
        "certificates": False,
        "visitors": False,
        "teaching_apps": False,
        "blogs": False,
        "news": False,
    },
    "contact": {"employer": True, "street": False, "city": True,
                "email": True, "phone": False},
    "profile_links": ["scholar", "orcid", "github", "hal"],
    "photo": False,
    "education_limit": 3,  # None = all qualifications
    "award_limit": 1,  # None = all awards
    "headline": "Associate Professor in Computer Science | Machine Learning",
    "appointment_date": "2025–present",
    "publication_categories": {
        "International journals": True,
        "International conferences": True,
        "International workshops": True,
        "National conferences": False,
        "Book chapters": True,
        "Preprints": False,
        "Other": False,
    },
    "publication_min_year": None,
    "publication_links": True,
    "project_groups": {"current": True, "past": True},
    "student_groups": {"phd": True, "graduated": True, "postdoc": True,
                       "engineers": True, "past_engineers": True,
                       "master": True, "past_master": True},
    "include_partners": False,
    "include_descriptions": False,
    "software_ids": ["aeon"],  # None = all projects
    "news_limit": 10,
}

CONFIG = DEFAULT_CONFIG.copy()
LANG = "en"
TRANSLATIONS = {}

ESC = {"\\": r"\textbackslash{}", "&": r"\&", "%": r"\%", "$": r"\$",
       "#": r"\#", "_": r"\_", "{": r"\{", "}": r"\}",
       "~": r"\textasciitilde{}", "^": r"\textasciicircum{}"}

def escape(value):
    return "".join(ESC.get(c, c) for c in str(value or ""))

def link(label, url):
    if not url or url == "#":
        return label
    url = urljoin(SITE, url)
    if not url.startswith(("https://", "http://", "mailto:")):
        return label
    safe = quote(url, safe=":/?&=+@.,;!~-_#%")
    return r"\href{" + escape(safe) + "}{" + label + "}"

class RichText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.anchors = []
    def handle_data(self, data):
        self.parts.append(escape(re.sub(r"\s+", " ", data)))
    def handle_starttag(self, tag, attrs):
        if tag == "a":
            self.anchors.append((len(self.parts), dict(attrs).get("href")))
        elif tag in ("strong", "b"):
            self.parts.append(r"\textbf{")
        elif tag in ("em", "i"):
            self.parts.append(r"\emph{")
        elif tag in ("p", "br", "li"):
            self.parts.append(" ")
    def handle_endtag(self, tag):
        if tag == "a" and self.anchors:
            start, url = self.anchors.pop()
            self.parts[start:] = [link("".join(self.parts[start:]), url)]
        elif tag in ("strong", "b", "em", "i"):
            self.parts.append("}")
        elif tag in ("p", "li"):
            self.parts.append(" ")

def rich(value):
    if isinstance(value, str):
        value = TRANSLATIONS.get(value, value)
    if isinstance(value, list):
        return ", ".join(rich(v) for v in value)
    parser = RichText()
    parser.feed(str(value or ""))
    parser.close()
    return "".join(parser.parts).strip()

def load(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8-sig"))

def entry(date, title, *details):
    return r"\cventry{" + rich(date) + "}{" + title + "}{" + (
        r"\par ".join(d for d in details if d)
    ) + "}\n"

def desc(value):
    return rich(value) if CONFIG["include_descriptions"] else ""

def field(label, value):
    return rich(label) + ": " + rich(value) if value else ""

def section(title, rows):
    body = "".join(rows)
    return r"\section{" + escape(TRANSLATIONS.get(title, title)) + "}\n" + body if body.strip() else ""

def dated(rows):
    return [entry(r.get("date"), rich(r.get("content"))) for r in rows]

def category(e):
    kind = e["ENTRYTYPE"].lower()
    if kind == "article":
        return "Preprints" if re.search("preprint|arxiv", e.get("journal", ""), re.I) else "International journals"
    if kind == "inproceedings":
        if e.get("isnational") == "yes":
            return "National conferences"
        if e.get("isworkshop") == "yes":
            return "International workshops"
        return "International conferences"
    return "Book chapters" if kind in ("inbook", "incollection") else "Other"

def publications():
    with (ROOT / "publis/my_publis.bib").open(encoding="utf-8") as stream:
        records = bibtexparser.load(stream).entries
    if not records:
        raise ValueError("No publications parsed from BibTeX")
    decoder = LatexNodes2Text()
    def clean(s):
        return escape(decoder.latex_to_text(s or ""))
    result = []
    for group, enabled in CONFIG["publication_categories"].items():
        if not enabled:
            continue
        rows = []
        for e in sorted(records, key=lambda x: x.get("year", ""), reverse=True):
            if category(e) != group:
                continue
            year = e.get("year", "")
            if CONFIG["publication_min_year"] is not None and int(year or 0) < CONFIG["publication_min_year"]:
                continue
            authors = []
            for author in re.split(r"\s+and\s+", e.get("author", "")):
                name = clean(author)
                if re.search(r"ismail[-\s]fawaz", author, re.I):
                    name = r"\textbf{" + name + "}"
                authors.append(name)
            venue = ", ".join(clean(e.get(k)) for k in ("journal", "booktitle", "volume", "number", "pages") if e.get(k))
            links = []
            if CONFIG["publication_links"]:
                for key, label in (("pdf", "PDF"), ("url", "Publisher"), ("code", "Code")):
                    if e.get(key) and e[key] != "#":
                        links.append(link(label, e[key]))
                if e.get("doi"):
                    links.append(link("DOI", "https://doi.org/" + e["doi"]))
            rows.append(r"\pubentry{" + clean(year) + "}{" + clean(e.get("title", e["ID"])) + "}{" + ", ".join(authors) + "}{" + venue + "}{" + " | ".join(links) + "}\n")
        if rows:
            result.append(r"\subsection{" + escape(group) + "}\n" + "".join(rows))
    return result

def generate():
    p = load("jsons/profil.json")
    b = load("jsons/bio.json")
    a = load("jsons/activities.json")
    projects = load("jsons/projects.json")
    students = load("jsons/students.json")
    teaching = load("jsons/teaching-resources.json")
    software = load("jsons/open-source.json")["projects"]
    parts = []
    publication_parts = []
    def add(key, title, rows):
        if CONFIG["sections"][key]:
            (publication_parts if key == "publications" else parts).append(section(title, rows))
    add("research_interests", "Research interests", [rich(p["keywords"]) + "\n"])
    add("biography", "Biography", [rich(p["abstract"]) + "\n"])
    # The current appointment is in profil.json, not the historical experience list.
    add("experience", "Professional experience", [
        entry(CONFIG["appointment_date"], rich(CONFIG["headline"]), rich(p["contact"]["employer"]))
    ] + [entry(r["date"], rich(r["type"]), rich(r["places"]), rich(r.get("duration")),
               desc(r.get("about")), field("Supervisors", r.get("supervisors")) if CONFIG["include_partners"] else "")
         for r in b["experience"]])
    add("education", "Education", [entry(r["date"], rich(r["degree"]), rich(r["school"]), desc(r.get("content"))) for r in b["education"][:CONFIG["education_limit"]]])
    add("awards", "Honours and awards", dated(a["awards"][:CONFIG["award_limit"]]))
    if CONFIG["sections"]["publications"]:
        add("publications", "Publications", publications())
    add("projects", "Research projects", [
        entry(r["date"], link(rich(r["name"]), r.get("link")), rich(r["topic"]),
              field("Role", r.get("role")), field("Funding", r.get("fundings")),
              field("Partners", r.get("partners")) if CONFIG["include_partners"] else "")
        for group, enabled in CONFIG["project_groups"].items() if enabled for r in projects.get(group, [])])
    labels = {"phd":"PhD students", "graduated":"Graduated PhD students", "postdoc":"Postdoctoral researchers",
              "engineers":"Engineers", "past_engineers":"Former engineers", "master":"Master students", "past_master":"Former Master students"}
    supervision = []
    for group, enabled in CONFIG["student_groups"].items():
        rows = [entry(r["date"], link(rich(r["name"]), r.get("link")), rich(r.get("topic")),
                      field("Project", r.get("project")), field("Co-supervisors / partners", r.get("partners")) if CONFIG["include_partners"] else "")
                for r in students.get(group, [])] if enabled else []
        if rows:
            supervision.append(r"\subsection{" + labels[group] + "}\n" + "".join(rows))
    add("supervision", "Supervision", supervision)
    def short_level(level):
        labels = {
            "ENSISA · 1st year": ("1st year eng.", "1re année ing."),
            "ENSISA · 2nd year": ("2nd year eng.", "2e année ing."),
            "ENSISA · 3rd year": ("3rd year eng.", "3e année ing."),
            "FST · Master 2 · IM / IMDS / MIAGE": ("Master 2", "Master 2"),
        }
        return escape(labels.get(level, (level, level))[LANG == "fr"])

    add("teaching", "Teaching", [
        entry("", link(rich(r["title"]), r.get("url")) + r" {\normalfont\small (" + short_level(r["level"]) + ")}")
        for r in teaching["courses"]
    ])
    add("responsibilities", "Academic responsibilities", [entry(r["date"], rich(r["title"]), rich(r["place"])) for r in b["responsibilities"]])
    add("software", "Open-source software", [entry("", link(rich(r["title"]), r.get("repository")), rich(r.get("role")), desc(r.get("description"))) for r in software if CONFIG["software_ids"] is None or r["id"] in CONFIG["software_ids"]])
    for key, source, title in [("maintenance","maintainer","Software maintenance"),("mentoring","mentor","Open-source mentoring"),("tutorials","tutorial","Conference tutorials")]:
        add(key, title, [row for project in software for row in dated(project.get(source, []))])
    add("talks", "Invited talks and presentations", [entry(r["date"], rich(r["topic"]), rich([r.get("invited_by_workplace"), r.get("city"), r.get("country")]), desc(r.get("content")), link("Slides", r["slides"]) if r.get("slides") else "") for r in load("jsons/talks.json")["talks"]])
    for key, title in [("reviewer","Peer review"),("subreviewer","Subreviewing")]:
        add(key, title, [entry("", rich(r)) for r in b[key]])
    add("skills", "Skills and languages", [entry("", rich(r["skill"]), rich(r["detailed_skill"])) for r in b["skills"]])
    add("certificates", "Certificates", dated(a["certificats"]))
    add("visitors", "Academic visitors", [entry(r["date"], rich(r["visitor"]), rich(r.get("visitor_workplace")), rich(r.get("topic")), desc(r.get("content"))) for r in load("jsons/visitors.json")["visitors"]])
    add("teaching_apps", "Educational applications", [entry("", link(rich(r["title"]), r.get("url")), desc(r.get("description"))) for r in teaching["apps"]])
    add("blogs", "Educational articles", [entry(r["date"], link(rich(r["title"]), "blogs/" + r["slug"] + "/"), desc(r.get("description"))) for r in load("blogs/blogs.json")])
    add("news", "Recent news", dated(load("jsons/news.json")["news"][:CONFIG["news_limit"]]))
    contact = []
    for key, enabled in CONFIG["contact"].items():
        value = p["contact"].get(key)
        if enabled and value:
            contact.append(link(escape(value), "mailto:" + value) if key == "email" else rich(value))
    profiles = [link("Website", SITE)]
    for key in CONFIG["profile_links"]:
        value = p["links"].get(key)
        if isinstance(value, str) and value.startswith(("https://", "http://")):
            profiles.append(link(escape(key.upper() if key == "hal" else key.title()), value))
    photo = r"\includegraphics[width=2.5cm]{\detokenize{" + str(ROOT / p["image"]) + "}}" if CONFIG["photo"] else ""
    template = (HERE / "template.tex").read_text(encoding="utf-8")
    values = {"NAME": rich(p["name"]), "TITLE": rich(CONFIG["headline"] or p["title"]),
              "CONTACT": r" \enspace\textbar\enspace ".join(contact), "LINKS": r" \enspace\textbar\enspace ".join(profiles),
              "PHOTO": photo, "BODY": "\n".join(parts + publication_parts)}
    return re.sub(r"@@([A-Z]+)@@", lambda m: values[m.group(1)], template)

def main(config, lang="en", translations=None):
    global CONFIG, LANG, TRANSLATIONS
    CONFIG, LANG, TRANSLATIONS = config, lang, translations or {}
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--tex-only", action="store_true", help="Generate LaTeX without compiling")
    args = parser.parse_args()
    output = HERE / "build" / LANG
    output.mkdir(parents=True, exist_ok=True)
    (output / "cv.tex").write_text(generate(), encoding="utf-8")
    print(output / "cv.tex")
    if not args.tex_only:
        if not shutil.which("latexmk"):
            parser.error("Install latexmk and LuaLaTeX, or use --tex-only")
        # Remove stale auxiliary files from previous template versions.
        for suffix in (".aux", ".out", ".toc", ".fls", ".fdb_latexmk", ".log"):
            (output / ("cv" + suffix)).unlink(missing_ok=True)
        subprocess.run(["latexmk", "-lualatex", "-interaction=nonstopmode", "-halt-on-error", "cv.tex"], cwd=output, check=True)
        print(output / "cv.pdf")
        return output / "cv.pdf"
    return None


