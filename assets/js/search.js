const form = document.getElementById("search");
const input = form.elements.q;
const status = document.getElementById("search-status");
const list = document.getElementById("search-results");
const template = document.getElementById("search-result");
let indexRequest;
let revision = 0;

function loadIndex() {
  if (!indexRequest) {
    indexRequest = fetch(form.dataset.index)
      .then(response => {
        if (!response.ok) throw new Error(response.statusText);
        return response.json();
      })
      .catch(error => {
        indexRequest = null;
        throw error;
      });
  }
  return indexRequest;
}

// Build text nodes so neither the query nor article content is treated as HTML.
function highlight(element, text, pattern) {
  let start = 0;
  for (const match of text.matchAll(pattern)) {
    const mark = document.createElement("mark");
    mark.textContent = match[0];
    element.append(text.slice(start, match.index), mark);
    start = match.index + match[0].length;
  }
  element.append(text.slice(start));
}

function render(page, pattern) {
  const item = template.content.cloneNode(true);
  item.querySelector("a").href = page.url;
  highlight(item.querySelector("strong"), page.title, pattern);
  const text = [page.description, page.keywords, page.body]
    .find(field => field.search(pattern) >= 0) || page.description || page.body;
  const start = Math.max(0, text.search(pattern) - 35);
  const snippet = (start ? "…" : "") + text.slice(start, start + 120)
    + (text.length > start + 120 ? "…" : "");
  highlight(item.querySelector("p"), snippet, pattern);
  list.append(item);
}

async function search() {
  const current = ++revision;
  const query = input.value.trim().toLowerCase();
  list.replaceChildren();
  status.textContent = "";
  if (!query) return;

  status.textContent = "正在搜索…";
  let pages;
  try {
    pages = await loadIndex();
  } catch {
    if (current === revision) status.textContent = "搜索索引加载失败，请按回车重试。";
    return;
  }
  if (current !== revision) return;

  const terms = [...new Set(query.split(/\s+/))];
  const results = [];
  for (const page of pages) {
    const fields = [page.title, page.keywords, page.description, page.body]
      .map(field => field.toLowerCase());
    const hits = terms.map(term => fields.findIndex(field => field.includes(term)));
    if (hits.includes(-1)) continue;
    const score = hits.reduce((sum, position) => sum + position, 0);
    results.push({ page, score });
  }
  const escaped = terms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(escaped.join("|"), "gi");
  results.sort((a, b) => a.score - b.score);
  status.textContent = results.length ? "找到 " + results.length + " 篇内容" : "没有找到相关内容";
  for (const { page } of results) render(page, pattern);
}

input.addEventListener("input", event => {
  if (!event.isComposing) search();
});
input.addEventListener("compositionend", search);
form.addEventListener("submit", event => {
  event.preventDefault();
  search();
});
