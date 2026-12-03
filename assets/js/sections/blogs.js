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
