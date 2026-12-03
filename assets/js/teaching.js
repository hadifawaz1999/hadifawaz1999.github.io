import { renderShell } from "./components/shell.js";
import { renderProfile } from "./sections/profile.js";
import { renderTeaching } from "./sections/teaching.js";
renderShell();
renderProfile().catch(console.error);
renderTeaching().catch((error) => {
  console.error(error);
  document.querySelector("#teaching-courses").textContent =
    "Teaching resources could not be loaded.";
});
