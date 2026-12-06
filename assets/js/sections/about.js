import { loadJSON, element, link, rich } from "../core/data.js";
const root = (id) => document.querySelector("#about-" + id);
function named(name, url) {
  return url ? link(name, url) : element("span", name);
}
function names(values = [], urls = []) {
  const span = element("span");
  values.forEach((v, i) => {
    if (i) span.append(" · ");
    span.append(named(v, urls[i]));
  });
  return span;
}
function timeline(target, date, title, place, content, extra) {
  const row = element("article", null, "about-timeline-entry");
  row.append(
    element("time", date, "software-date"),
    rich(element("h3"), title),
  );
  if (place) row.append(place);
  if (content) row.append(rich(element("p"), content));
  if (extra) row.append(extra);
  root(target).append(row);
}
function dated(target, items) {
  for (const item of items) {
    const row = element("article", null, "about-dated");
    row.append(
      element("time", item.date, "software-date"),
      rich(element("div"), item.content),
    );
    root(target).append(row);
  }
}
export async function renderAbout() {
  const [profile, bio, activities] = await Promise.all(
    ["profil", "bio", "activities"].map((n) =>
      loadJSON("jsons/" + n + ".json"),
    ),
  );
  rich(root("bio"), profile.abstract);
  timeline(
    "experience",
    "2025–present",
    "Associate Professor in Computer Science",
    names(
      ["Université de Haute-Alsace", "ENSISA", "IRIMAS · MSD team"],
      [
        "https://www.uha.fr/",
        "https://www.ensisa.uha.fr/",
        "https://msd-irimas.github.io/",
      ],
    ),
    "Teaching and research in machine learning for time series.",
  );
  for (const e of bio.experience) {
    const supervisors = element("p");
    supervisors.append(
      "Supervisors: ",
      names(e.supervisors, e.supervisors_links),
    );
    timeline(
      "experience",
      e.date + " · " + e.duration,
      e.type,
      names(e.places, e.places_links),
      e.about,
      supervisors,
    );
  }
  for (const e of bio.education)
    timeline(
      "education",
      e.date,
      e.degree,
      names(e.school, e.school_links),
      e.content,
    );
  dated("awards", activities.awards);
  dated("certificates", activities.certificats);
  dated(
    "responsibilities",
    bio.responsibilities.map((e) => ({
      date: e.date,
      content: e.title + " · " + e.place,
    })),
  );

  for (const e of bio.skills) {
    const row = element("div", null, "about-skill");
    row.append(
      element("h3", e.skill),
      names(e.detailed_skill, e.detailed_skill_link),
    );
    root("skills").append(row);
  }
}
