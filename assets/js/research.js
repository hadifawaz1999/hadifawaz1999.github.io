import { renderShell } from "./components/shell.js";
import { renderProfile } from "./sections/profile.js";
import {
  renderProjects,
  renderStudents,
  renderService,
} from "./sections/research.js";
renderShell();
for (const [render, target] of [
  [renderProfile, "#profile"],
  [renderProjects, "#projects"],
  [renderStudents, "#students"],
  [renderService, "#service"],
])
  render().catch((error) => {
    console.error(error);
    document.querySelector(target).textContent = "Content could not be loaded.";
  });
