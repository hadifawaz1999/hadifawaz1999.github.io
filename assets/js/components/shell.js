import { initTimeSeries } from "../animations/time-series.js";
import { element, link } from "../core/data.js";
export function renderShell() {
  const nav = element("nav");
  nav.setAttribute("aria-label", "Main navigation");
  for (const [id, title, url] of [
    ["home", "Home", "./"],
    ["research", "Research", "research.html"],
    ["publications", "Publications", "publications.html"],
    ["teaching", "Teaching", "teaching/"],
    ["software", "Software", "software.html"],
    ["activities", "Activities", "activities.html"],
    ["blogs", "Blogs", "blogs/"],
    ["about", "About", "about.html"],
  ]) {
    const a = link(title, url);
    a.dataset.sameTab = "true";
    a.removeAttribute("target");
    a.removeAttribute("rel");
    if (document.body.dataset.page === id)
      a.setAttribute("aria-current", "page");
    nav.append(a);
  }
  const header = document.querySelector("#site-header");
  header.append(nav);
  const template = document.createElement("template");
  template.innerHTML = `<section class="signal" aria-label="Animated synthetic time series"><svg viewBox="0 0 640 100" preserveAspectRatio="none" role="img" aria-label="Three synthetic streaming signals"><g class="grid"><path d="M0 17H640 M0 50H640 M0 83H640 M80 0V100 M160 0V100 M240 0V100 M320 0V100 M400 0V100 M480 0V100 M560 0V100"/></g><g class="traces"><path/><path/><path/></g></svg><div class="caption"><span>Synthetic time series · 3 channels</span><button id="motion" type="button">Pause</button></div></section>`;
  header.append(template.content);
  initTimeSeries();
  const footer = document.querySelector("#site-footer");
  footer.append(
    "Ali Ismail-Fawaz · Université de Haute-Alsace · ",
    link("Previous website", "legacy.html"),
  );
}
