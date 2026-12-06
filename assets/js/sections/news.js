import { loadJSON, element, rich } from "../core/data.js";
export async function renderNews() {
  const { news } = await loadJSON("jsons/news.json");
  const list = document.querySelector("#news"),
    more = document.querySelector("#more-news"),
    less = document.querySelector("#less-news");
  const initial = 5,
    step = 10;
  let count = initial;
  function render() {
    list.replaceChildren();
    for (const item of news.slice(0, count)) {
      const row = element("article", null, "news-row");
      const date = element("time", item.date);
      date.dateTime = item.date;
      row.append(date, rich(element("div"), item.content));
      list.append(row);
    }
    more.hidden = count >= news.length;
    less.hidden = count <= initial;
  }
  more.addEventListener("click", () => {
    count = Math.min(count + step, news.length);
    render();
  });
  less.addEventListener("click", () => {
    count = initial;
    render();
    list.scrollIntoView({ block: "nearest" });
    more.focus({ preventScroll: true });
  });

  render();
}
