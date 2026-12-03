import { initTimeSeries } from "../animations/time-series.js?v=11";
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
  template.innerHTML = `<section class="signal research-animation" aria-label="Animated time series machine learning demonstrations"><canvas role="img" aria-label="Illustrative synthetic time series machine learning tasks"></canvas><div class="caption"><span class="task-name"></span><div class="task-progress" aria-hidden="true"><i></i></div><div class="task-controls"><button type="button" data-step="-1" aria-label="Previous task">‹</button><button id="motion" type="button">Pause</button><button type="button" data-step="1" aria-label="Next task">›</button></div></div></section>`;
  header.append(template.content);
  initTimeSeries();
  const footer = document.querySelector("#site-footer");
  footer.append(
    "Ali Ismail-Fawaz · Université de Haute-Alsace",
  );
}
