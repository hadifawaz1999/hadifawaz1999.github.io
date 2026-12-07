import { openImageLightbox } from "../components/image-lightbox.js";
import { loadJSON, element, link } from "../core/data.js";
export async function renderBlogs() {
  const blogs = await loadJSON("blogs/blogs.json");
  const list = document.querySelector("#blogs");
  for (const blog of [...blogs]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)) {
    const row = element("article", null, "blog-row");
    row.append(
      link(
        blog.title,
        new URL(blog.url, new URL("blogs/", document.baseURI)).href,
      ),
      element("p", blog.description),
    );
    list.append(row);
  }
}

function blogURL(blog) {
  return new URL(
    blog.url || "./" + blog.slug + "/",
    new URL("blogs/", document.baseURI),
  ).href;
}
function preview(blog, featured = false) {
  const row = element(
    "article",
    null,
    featured ? "blog-preview blog-preview-featured" : "blog-preview",
  );
  if (blog.image_source) {
    const cover = element("button", null, "blog-preview-cover");
    cover.type = "button";
    cover.setAttribute("aria-label", "View full-size image for " + blog.title);
    const img = element("img");
    img.src = blog.image_source;
    img.alt = "";
    img.loading = "lazy";
    const zoom = element("span", null, "publication-zoom");
    zoom.setAttribute("aria-hidden", "true");
    zoom.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg>';
    cover.append(img, zoom);
    cover.addEventListener("click", () => openImageLightbox(img.src, blog.title));
    row.append(cover);
    img.addEventListener("error", () => cover.remove());
  }
  const body = element("div", null, "blog-preview-body");
  const title = element("h3");
  title.append(link(blog.title, blogURL(blog)));
  const date = element("time", blog.date, "blog-catalogue-meta");
  date.dateTime = blog.date;
  const tags = element("div", null, "software-tags");
  for (const c of blog.categories || []) tags.append(element("span", c));
  body.append(
    date,
    title,
    element("p", blog.description),
    tags,
    link("Open blog ↗", blogURL(blog)),
  );
  row.append(body);
  return row;
}
export async function renderBlogCatalogue() {
  const blogs = (await loadJSON("blogs/blogs.json")).sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  const featured = blogs.find((b) => b.featured);
  const section = document.querySelector("#blog-featured-section"),
    hero = document.querySelector("#blog-featured"),
    root = document.querySelector("#blog-catalogue"),
    search = document.querySelector("#blog-search"),
    category = document.querySelector("#blog-category"),
    count = document.querySelector("#blog-count");
  for (const c of [
    ...new Set(blogs.flatMap((b) => b.categories || [])),
  ].sort()) {
    const opt = element("option", c);
    opt.value = c;
    category.append(opt);
  }
  if (featured) hero.append(preview(featured, true));
  function render() {
    const q = search.value.trim().toLowerCase(),
      c = category.value,
      filtered = Boolean(q || c);
    section.hidden = filtered || !featured;
    const matches = blogs.filter(
      (b) =>
        (!c || b.categories?.includes(c)) &&
        [b.title, b.description, b.author, ...(b.categories || [])]
          .join(" ")
          .toLowerCase()
          .includes(q),
    );
    const visible = matches.filter((b) => filtered || b !== featured);
    root.replaceChildren(...visible.map((b) => preview(b)));
    count.textContent =
      matches.length +
      " of " +
      blogs.length +
      " blogs" +
      (!filtered && featured ? " · including featured" : "");
    if (!matches.length)
      root.append(element("p", "No blogs match your search."));
  }
  search.addEventListener("input", render);
  category.addEventListener("change", render);
  document.querySelector("#blog-reset").addEventListener("click", () => {
    search.value = "";
    category.value = "";
    render();
  });
  render();
}
