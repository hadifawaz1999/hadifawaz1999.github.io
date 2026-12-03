import { renderShell } from "./components/shell.js";
import { renderProfile } from "./sections/profile.js";
import { renderOpenSource, renderApps } from "./sections/software.js";
renderShell();
for (const [render, target] of [
  [renderProfile, "#profile"],
  [renderOpenSource, "#software-open-source"],
  [renderApps, "#software-apps"],
])
  render().catch((error) => {
    console.error(error);
    document.querySelector(target).textContent = "Content could not be loaded.";
  });
