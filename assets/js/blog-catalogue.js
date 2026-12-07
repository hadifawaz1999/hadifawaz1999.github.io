import { renderShell } from "./components/shell.js";
import { renderProfile } from "./sections/profile.js";
import { renderBlogCatalogue } from "./sections/blogs.js?v=2";
renderShell();
renderProfile().catch(console.error);
renderBlogCatalogue().catch((error) => {
  console.error(error);
  document.querySelector("#blog-catalogue").textContent =
    "Blogs could not be loaded.";
});
