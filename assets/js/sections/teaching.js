import { loadJSON, element, link } from "../core/data.js";
const symbols = {
  algorithm:
    '<rect x="3" y="3" width="6" height="6"/><rect x="15" y="15" width="6" height="6"/><path d="M6 9v9h9M9 6h9v9"/>',
  brain:
    '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M6 8h6m0 8h6M6 12v5m12-10v5"/>',
  network:
    '<circle cx="4" cy="5" r="2"/><circle cx="4" cy="19" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="20" cy="5" r="2"/><circle cx="20" cy="19" r="2"/><path d="m6 6 4 5m-4 7 4-5m4-2 4-5m-4 7 4 5"/>',
  code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-16-4 20"/>',
  chart: '<path d="M3 3v18h18M5 16l5-6 4 3 6-8"/>',
};
function card(item, action) {
  const node = element("article", null, "teaching-card"),
    symbol = element("span", null, "teaching-symbol");
  symbol.setAttribute("aria-hidden", "true");
  symbol.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
    symbols[item.icon] +
    "</svg>";
  node.append(symbol);
  if (item.level) node.append(element("span", item.level, "teaching-level"));
  node.append(
    element("h3", item.title),
    element("p", item.description),
    link(action + " ↗", item.url),
  );
  return node;
}
export async function renderTeaching() {
  const data = await loadJSON("jsons/teaching-resources.json");
  for (const [items, id, action] of [
    [data.courses, "teaching-courses", "Course materials"],
    [data.apps, "teaching-apps", "Open application"],
  ]) {
    const root = document.getElementById(id);
    for (const item of items) root.append(card(item, action));
  }
  const root = document.querySelector("#teaching-institutions");
  for (const item of data.institutions) {
    const row = element("article", null, "teaching-institution"),
      heading = element("h3");
    heading.append(link(item.name, item.url));
    row.append(heading, element("p", item.description));
    root.append(row);
  }
}
