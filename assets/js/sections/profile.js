import { profileLink } from "../components/profile-link.js";
import { loadJSON, element, link, rich } from "../core/data.js";
export async function renderProfile() {
  const p = await loadJSON("jsons/profil.json");
  if (document.querySelector("#name"))
    document.querySelector("#name").textContent = p.name;
  const intro = document.querySelector("#intro");
  if (intro) rich(intro, p.abstract);
  const keywords = element("div", null, "research-keywords");
  for (const keyword of p.keywords || [])
    keywords.append(element("span", keyword));
  if (intro) intro.append(keywords);
  const aside = document.querySelector("#profile");
  const image = element("img");
  image.src = p.image;
  image.alt = p.name;
  aside.append(image, rich(element("p"), p.title));
  const c = p.contact;
  aside.append(
    element(
      "p",
      [c.employer, c.street, c.city, c.email].filter(Boolean).join(" · "),
    ),
  );
  const profiles = element("div", null, "profiles");
  for (const [key, url] of Object.entries(p.links)) {
    if (url)
      profiles.append(
        profileLink(
          key,
          {
            scholar: "Google Scholar",
            github: "GitHub",
            linkedin: "LinkedIn",
            orcid: "ORCID",
            hal: "HAL",
            dblp: "DBLP",
            arxiv: "arXiv",
            researchgate: "ResearchGate",
            webofscience: "Web of Science",
          }[key] || key,
          url,
        ),
      );
  }
  aside.append(profiles, link("Download CV", "CV/my_CV.pdf"));
}
