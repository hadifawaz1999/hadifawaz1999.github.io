import { loadJSON, element, link, rich } from "../core/data.js";
function named(name, url) {
  return url && url !== "#" ? link(name, url) : element("strong", name);
}
function partners(item, label) {
  if (!Array.isArray(item.partners) || !item.partners.length) return null;
  const p = element("p", null, "record-meta");
  p.append(label + ": ");
  item.partners.forEach((name, i) => {
    if (i) p.append(", ");
    p.append(named(name, item.partners_links?.[i]));
  });
  return p;
}
function group(root, title, items, render) {
  if (!items?.length) return;
  root.append(element("h3", title, "group-title"));
  for (const item of items) root.append(render(item));
}
function record(item) {
  const row = element("article", null, "research-record");
  const heading = element("div", null, "record-heading");
  heading.append(named(item.name, item.link), element("time", item.date));
  row.append(heading);
  if (item.topic) row.append(rich(element("p"), item.topic));
  return row;
}
export async function renderProjects() {
  const data = await loadJSON("jsons/projects.json"),
    root = document.querySelector("#projects");
  for (const [key, title] of [
    ["current", "Ongoing projects"],
    ["past", "Past projects"],
  ])
    group(root, title, data[key], (item) => {
      const row = record(item);
      const meta = [item.role, item.fundings].filter(Boolean).join(" · ");
      if (meta) row.append(element("p", meta, "record-meta"));
      const p = partners(item, "Collaborators");
      if (p) row.append(p);
      return row;
    });
}
export async function renderStudents() {
  const data = await loadJSON("jsons/students.json"),
    root = document.querySelector("#students");
  for (const [key, title] of [
    ["phd", "PhD students"],
    ["postdoc", "Postdoctoral researchers"],
    ["engineers", "Research engineers"],
    ["master", "Master’s students"],
    ["graduated", "Graduated PhD students"],
    ["past_master", "Former master’s students"],
  ])
    group(root, title, data[key], (item) => {
      const row = record(item);
      const meta = [item.position, item.project && "Project: " + item.project]
        .filter(Boolean)
        .join(" · ");
      if (meta) row.append(element("p", meta, "record-meta"));
      const p = partners(item, "Co-supervision / collaborators");
      if (p) row.append(p);
      return row;
    });
}
export async function renderService() {
  const data = await loadJSON("jsons/bio.json"),
    root = document.querySelector("#service");
  if (data.reviewer?.length) {
    root.append(element("h3", "Reviewer", "group-title"));
    const ul = element("ul");
    for (const item of data.reviewer) ul.append(rich(element("li"), item));
    root.append(ul);
  }
}
