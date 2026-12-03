import { element, link } from "../core/data.js";
const icons = {
  scholar: "google-scholar",
  dblp: "dblp",
  orcid: "orcid",
  arxiv: "arxiv",
  researchgate: "researchgate",
  webofscience: "publons",
};
export function profileLink(key, name, url) {
  const a = link(name, url);
  const i = element("span", null, "academic-profile-icon");
  i.setAttribute("aria-hidden", "true");
  if (icons[key]) i.classList.add("ai", "ai-" + icons[key]);
  else if (key === "hal")
    i.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none"><path d="M4 3h4v7h8V3h4v18h-4v-7H8v7H4z"/></svg>';
  else if (key === "github")
    i.innerHTML =
      '<svg viewBox="0 0 24 24"><path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.15a10.8 10.8 0 0 1 5.64 0c2.15-1.45 3.1-1.15 3.1-1.15.61 1.55.23 2.7.11 2.98.72.79 1.16 1.79 1.16 3.02 0 4.32-2.63 5.27-5.14 5.55.4.35.76 1.03.76 2.08v3.11c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z"/></svg>';
  else return a;
  a.prepend(i);
  return a;
}
