import { openImageLightbox } from "../components/image-lightbox.js";
import { profileLink } from "../components/profile-link.js";
import { element, link, loadJSON } from "../core/data.js";
const categories = [
  "Preprints",
  "International journals",
  "International conferences",
  "National conferences",
  "Book chapters",
  "Other",
  "International workshops",
];
function category(e) {
  const t = e.entryTags;
  switch (e.entryType.toLowerCase()) {
    case "article":
      return /preprint|arxiv/i.test(t.journal || "")
        ? categories[0]
        : categories[1];
    case "inproceedings":
      return t.isnational === "yes"
        ? categories[3]
        : t.isworkshop === "yes"
          ? categories[6]
          : categories[2];
    case "inbook":
    case "incollection":
      return categories[4];
    default:
      return categories[5];
  }
}
function valid(value) {
  return value && value.trim() !== "#";
}
function icon(key) {
  const shapes = {
    pdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-16-4 20"/>',
    webpage:
      '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
    url: '<path d="M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2"/>',
    slides:
      '<rect x="3" y="3" width="18" height="14" rx="1"/><path d="M12 17v5m-4 0h8M7 12l4-4 3 3 3-4"/>',
    poster:
      '<rect x="4" y="2" width="16" height="20" rx="1"/><path d="M8 6h8M8 10h8M8 14h5"/>',
    bibtex: '<path d="M9 3H7v7l-3 2 3 2v7h2m6-18h2v7l3 2-3 2v7h-2"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  };
  const span = element("span", null, "publication-icon");
  span.setAttribute("aria-hidden", "true");
  span.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    (shapes[key] || shapes.url) +
    "</svg>";
  return span;
}
function record(e) {
  const t = e.entryTags,
    row = element("article", null, "publication-record"),
    body = element("div", null, "publication-body");
  if (valid(t.image_source)) {
    const img = element("img");
    img.src = t.image_source;
    img.alt = "";
    img.loading = "lazy";
    const frame = element("button", null, "publication-thumbnail");
    frame.type = "button";
    frame.setAttribute(
      "aria-label",
      "View full-size figure for " + (t.title || e.citationKey),
    );
    const zoom = element("span", null, "publication-zoom");
    zoom.setAttribute("aria-hidden", "true");
    zoom.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg>';
    frame.append(img, zoom);
    frame.addEventListener("click", () =>
      openImageLightbox(t.image_source, t.title || e.citationKey),
    );
    img.addEventListener("error", () => {
      frame.disabled = true;
      frame.textContent = "Figure unavailable";
    });
    row.append(frame);
  }
  const title = element("h3", t.title || e.citationKey, "publication-title");
  body.append(title);
  const authors = element("p", null, "publication-authors");
  (t.author || "").split(/\s+and\s+/i).forEach((author, i) => {
    if (i) authors.append(", ");
    const parts = author.split(",").map((s) => s.trim());
    const name = parts.length === 2 ? parts[1] + " " + parts[0] : author;
    authors.append(
      /ismail[-\s]fawaz/i.test(name)
        ? element("strong", name)
        : document.createTextNode(name),
    );
  });
  body.append(authors);
  body.append(
    element(
      "p",
      [
        t.journal || t.booktitle,
        t.volume && "Vol. " + t.volume,
        t.number && "No. " + t.number,
        t.pages && "pp. " + t.pages,
        t.city,
        t.country,
        t.year,
      ]
        .filter(Boolean)
        .join(" · "),
      "record-meta",
    ),
    element("p", category(e), "record-meta"),
  );
  const actions = element("div", null, "publication-actions");
  for (const [key, label] of [
    ["pdf", "PDF"],
    ["url", "Publisher"],
    ["doi", "DOI"],
    ["code", "Code"],
    ["webpage", "Webpage"],
    ["slides", "Slides"],
    ["poster", "Poster"],
  ]) {
    if (valid(t[key])) {
      const a = link(
        key === "url" && /doi\.org/.test(t[key]) ? "DOI" : label,
        key === "doi" && !/^https?:/.test(t[key])
          ? "https://doi.org/" + t[key]
          : t[key],
      );
      a.prepend(icon(key));
      actions.append(a);
    }
  }
  const details = element("details"),
    summary = element("summary", "BibTeX"),
    pre = element("pre", window.bibtexParse.toBibtex([{ ...e, entryTags: Object.fromEntries(Object.entries(t).filter(([key]) => !['slides', 'image_source', 'webpage'].includes(key.toLowerCase()))) }], false)),
    copy = element("button", "Copy BibTeX");
  summary.prepend(icon("bibtex"));
  copy.prepend(icon("copy"));
  copy.type = "button";
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pre.textContent);
      copy.textContent = "Copied!";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(pre);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = "Selected — press Ctrl+C";
    }
  });
  details.append(summary, pre, copy);
  body.append(actions, details);
  row.append(body);
  return row;
}
export async function renderPublications() {
  const response = await fetch("publis/my_publis.bib");
  if (!response.ok) throw Error(response.status);
  const entries = window.bibtexParse
    .toJSON(await response.text())
    .filter((e) => e.entryTags?.title)
    .sort(
      (a, b) => Number(b.entryTags.year || 0) - Number(a.entryTags.year || 0),
    );
  const search = document.querySelector("#pub-search"),
    year = document.querySelector("#pub-year"),
    cat = document.querySelector("#pub-category"),
    root = document.querySelector("#publications-list"),
    count = document.querySelector("#pub-count");
  for (const y of [
    ...new Set(entries.map((e) => e.entryTags.year).filter(Boolean)),
  ])
    year.add(new Option(y, y));
  const total = element("div", null, "publication-total");
  total.append(
    element("strong", String(entries.length), "publication-stat-number"),
    element("span", "Total publications"),
  );
  cat.append(total);
  for (const c of [
    categories[1],
    categories[2],
    categories[6],
    categories[3],
    categories[0],
    categories[4],
    categories[5],
  ]) {
    const n = entries.filter((e) => category(e) === c).length;
    if (n) {
      const label = element("label"),
        box = element("input");
      box.type = "checkbox";
      box.value = c;
      box.checked = true;
      label.append(
        element("strong", String(n), "publication-stat-number"),
        element("span", c),
        box,
      );
      cat.append(label);
    }
  }
  loadJSON("jsons/profil.json")
    .then((profile) => {
      const root = document.querySelector("#pub-profiles");
      for (const [key, name] of [
        ["scholar", "Google Scholar"],
        ["dblp", "DBLP"],
        ["orcid", "ORCID"],
        ["hal", "HAL"],
        ["arxiv", "arXiv"],
        ["researchgate", "ResearchGate"],
        ["github", "GitHub"],
      ]) {
        if (profile.links?.[key]) {
          root.append(profileLink(key, name, profile.links[key]));
        }
      }
    })
    .catch(console.error);
  function render() {
    const q = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const filtered = entries.filter(
      (e) =>
        (!year.value || e.entryTags.year === year.value) &&
        [...cat.querySelectorAll("input:checked")].some(
          (box) => box.value === category(e),
        ) &&
        q.every((word) =>
          Object.values(e.entryTags).join(" ").toLowerCase().includes(word),
        ),
    );
    count.textContent =
      filtered.length + " of " + entries.length + " publications";
    root.replaceChildren();
    let last = null;
    for (const e of filtered) {
      const y = e.entryTags.year || "Undated";
      if (y !== last) {
        root.append(element("h2", y, "publication-year"));
        last = y;
      }
      root.append(record(e));
    }
    if (!filtered.length)
      root.append(element("p", "No matching publications."));
  }
  search.addEventListener("input", render);
  year.addEventListener("change", render);
  cat.addEventListener("change", render);
  document.querySelector("#pub-reset").addEventListener("click", () => {
    search.value = year.value = "";
    cat.querySelectorAll("input").forEach((box) => (box.checked = true));
    render();
  });
  render();
}
