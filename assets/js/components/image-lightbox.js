import { element } from "../core/data.js";
let dialog, title, image;
export function openImageLightbox(src, caption) {
  if (!dialog) {
    dialog = element("dialog", null, "image-lightbox");
    dialog.setAttribute("aria-labelledby", "image-lightbox-title");
    const header = element("div", null, "image-lightbox-header");
    title = element("h2", null, "image-lightbox-title");
    title.id = "image-lightbox-title";
    const close = element("button", "×", "image-lightbox-close");
    close.type = "button";
    close.setAttribute("aria-label", "Close image");
    close.autofocus = true;
    close.addEventListener("click", () => dialog.close());
    image = element("img");
    header.append(title, close);
    dialog.append(header, image);
    document.body.append(dialog);
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      )
        dialog.close();
    });
    dialog.addEventListener("close", () => image.removeAttribute("src"));
  }
  title.textContent = caption;
  image.alt = "Figure for " + caption;
  image.src = src;
  dialog.showModal();
}
