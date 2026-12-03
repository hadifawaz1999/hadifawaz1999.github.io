export async function loadJSON(path) {
  const response = await fetch(new URL(path, document.baseURI));
  if (!response.ok) throw new Error(path + ": " + response.status);
  return response.json();
}
export function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}
export function link(text, href) {
  const node = element("a", text);
  node.href = href;
  configureLink(node);
  return node;
}
// Existing repository-authored JSON includes trusted HTML markup.
export function rich(node, html) {
  node.innerHTML = html || "";
  node.querySelectorAll("a[href]").forEach(configureLink);
  return node;
}
export function configureLink(node) {
  if (
    node.closest('nav[aria-label="Main navigation"]') ||
    node.dataset.sameTab === "true"
  ) {
    node.removeAttribute("target");
    node.removeAttribute("rel");
    return;
  }
  node.target = "_blank";
  node.rel = "noopener noreferrer";
}
