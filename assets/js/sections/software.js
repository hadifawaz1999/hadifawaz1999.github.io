import { loadJSON, element, link, rich } from "../core/data.js";
import { profileLink } from "../components/profile-link.js";
import { openImageLightbox } from "../components/image-lightbox.js";
function tags(values = []) {
  const root = element("div", null, "software-tags");
  for (const value of values) root.append(element("span", value));
  return root;
}
function figure(src, title, alt = title) {
  const button = element("button", null, "publication-thumbnail");
  button.type = "button";
  button.setAttribute("aria-label", "Enlarge image: " + title);
  const img = element("img");
  img.src = src;
  img.alt = alt;
  img.loading = "lazy";
  const zoom = element("span", "+", "publication-zoom");
  zoom.setAttribute("aria-hidden", "true");
  button.append(img, zoom);
  button.addEventListener("click", () => openImageLightbox(src, title));
  img.addEventListener("error", () => {
    button.disabled = true;
    button.textContent = "Figure unavailable";
  });
  return button;
}
function links(repo, docs) {
  const root = element("div", null, "software-links");
  if (repo) root.append(profileLink("github", "GitHub", repo));
  if (docs) root.append(link("Documentation ↗", docs));
  return root;
}
export async function renderOpenSource() {
  const data = await loadJSON("jsons/open-source.json"),
    root = document.querySelector("#software-open-source");
  for (const p of data.projects) {
    const section = element("article", null, "software-open-project");
    const feature = element("div", null, "software-feature");
    const body = element("div", null, "software-body");
    if (p.image_source) {
      feature.classList.add("software-feature-with-image");
      feature.append(figure(p.image_source, p.title, p.image_alt || p.title));
    }
    body.append(element("h3", p.title));
    if (p.role || p.type)
      body.append(element("p", p.role || p.type, "software-date"));
    body.append(
      rich(element("p"), p.description),
      tags(p.tags),
      links(p.repository, p.documentation),
    );
    feature.append(body);
    section.append(feature);
    const details = element("div", null, "software-contribution-details");
    details.id = "contributions-" + p.id;
    details.hidden = true;
    for (const [key, title] of [
      ["maintainer", "Module maintenance"],
      ["mentor", "Google Summer of Code mentoring"],
      ["tutorial", "Tutorials and demonstrations"],
    ]) {
      if (!p[key]?.length) continue;
      const group = element("div", null, "software-subgroup");
      group.append(element("h4", title));
      if (key === "mentor") {
        const intro = element("p");
        intro.append(
          "As part of ",
          link("Google Summer of Code", "https://summerofcode.withgoogle.com/"),
          " under ",
          link(
            "NumFOCUS",
            "https://numfocus.org/sponsored-projects/affiliated-projects",
          ),
          ".",
        );
        group.append(intro);
      }
      if (key === "tutorial") {
        for (const item of p[key]) {
          const row = element("article", null, "software-row"),
            body = element("div", null, "software-body");
          if (item.source_image)
            row.append(
              figure(item.source_image, p.title + " event · " + item.date),
            );
          body.append(
            element("time", item.date, "software-date"),
            rich(element("p"), item.content),
          );
          row.append(body);
          group.append(row);
        }
      } else {
        const list = element("ul");
        for (const item of p[key]) {
          const li = element("li");
          li.append(
            element("strong", item.date + " · ", "software-date"),
            rich(element("span"), item.content),
          );
          list.append(li);
        }
        group.append(list);
      }
      details.append(group);
    }
    if (details.childElementCount) {
      const toggle = element(
        "button",
        "View community contributions",
        "software-contribution-toggle",
      );
      toggle.type = "button";
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-controls", details.id);
      toggle.addEventListener("click", () => {
        details.hidden = !details.hidden;
        toggle.setAttribute("aria-expanded", String(!details.hidden));
        toggle.textContent = details.hidden
          ? "View community contributions"
          : "Hide community contributions";
      });
      body.append(toggle);
      section.append(details);
    }
    root.append(section);
  }
}
export async function renderApps() {
  const data = await loadJSON("jsons/teaching-resources.json"),
    root = document.querySelector("#software-apps");
  for (const item of data.apps) {
    const card = element("article");
    card.append(
      element("h3", item.title),
      element("p", item.description),
      link("Open application ↗", item.url),
    );
    root.append(card);
  }
}
