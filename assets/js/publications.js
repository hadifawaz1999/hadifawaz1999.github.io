import { renderShell } from "./components/shell.js";
import { renderProfile } from "./sections/profile.js";
import { renderPublications } from "./sections/publications.js?v=2";
renderShell();
renderProfile().catch(console.error);
renderPublications().catch((error) => {
  console.error(error);
  document.querySelector("#publications-list").textContent =
    "Publications could not be loaded.";
});
