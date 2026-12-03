import { renderShell } from "./components/shell.js";
import { configureLink } from "./core/data.js";
import { renderProfile } from "./sections/profile.js";
import { renderNews } from "./sections/news.js";
import { renderBlogs } from "./sections/blogs.js";
for (const [render, target] of [
  [renderProfile, "#intro"],
  [renderNews, "#news"],
  [renderBlogs, "#blogs"],
])
  render().catch((error) => {
    console.error(error);
    document.querySelector(target).textContent =
      "Content could not be loaded. Please reload the page.";
  });

document.querySelectorAll("a[href]").forEach(configureLink);

renderShell();
