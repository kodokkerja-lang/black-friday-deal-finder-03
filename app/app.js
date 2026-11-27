// DealHound app — routing, search, filters and sorting.
// Hash routes: "#/" is the deal board, "#/deal/<id>" is one deal's page.
// State lives in the hash for the route and in memory for the filters, so
// the back button and a shared link both land on the same deal.
//
// v3: the default sort is "best" — true lows first, then the biggest
// discount — so the best deals are the first thing a shopper sees.

const app = document.getElementById("app");

const state = {
  q: "",
  category: "All",
  store: "All stores",
  minOff: 0,
  verdict: "all",
  sort: "best",
};

function allCounts() {
  const categories = [...new Set(DEALS.map((d) => d.category))].sort();
  const stores = [...new Set(DEALS.map((d) => d.store))].sort();
  return {
    total: DEALS.length,
    categories,
    stores,
    trueLows: DEALS.filter((d) => d.verdict === "true-low").length,
    biggest: Math.max(...DEALS.map((d) => pctOff(d))),
  };
}

function filteredDeals() {
  const q = state.q.trim().toLowerCase();
  let list = DEALS.filter((deal) => {
    if (q) {
      const hay = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All stores" && deal.store !== state.store) return false;
    if (pctOff(deal) < state.minOff) return false;
    if (state.verdict !== "all" && deal.verdict !== state.verdict) return false;
    return true;
  });

  const rank = (deal) => (deal.verdict === "true-low" ? 0 : 1);
  const by = {
    best: (a, b) => rank(a) - rank(b) || pctOff(b) - pctOff(a) || a.price - b.price,
    discount: (a, b) => pctOff(b) - pctOff(a) || a.price - b.price,
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    saving: (a, b) => saved(b) - saved(a),
    name: (a, b) => a.title.localeCompare(b.title),
  };
  list = [...list].sort(by[state.sort] || by.best);
  return list;
}

function render() {
  const hash = window.location.hash || "#/";
  const match = hash.match(/^#\/deal\/([\w-]+)\/?$/);
  if (match) {
    const deal = DEALS.find((d) => d.id === match[1]);
    app.innerHTML = deal ? detailView(deal) : missingView(match[1]);
  } else {
    app.innerHTML = boardView(state, filteredDeals(), allCounts());
    wireBoard();
  }
  window.scrollTo(0, 0);
  // Signal for screenshots and tests: the page has rendered.
  window.__shotReady = true;
}

function wireBoard() {
  const q = document.getElementById("q");
  const store = document.getElementById("store");
  const minOff = document.getElementById("minoff");
  const sort = document.getElementById("sort");
  if (!q || !store || !minOff || !sort) return;

  q.addEventListener("input", () => {
    state.q = q.value;
    refreshList();
  });
  store.addEventListener("change", () => {
    state.store = store.value;
    refreshList();
  });
  minOff.addEventListener("change", () => {
    state.minOff = Number(minOff.value);
    refreshList();
  });
  sort.addEventListener("change", () => {
    state.sort = sort.value;
    refreshList();
  });

  document.querySelectorAll("[data-category]").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.category = chip.dataset.category;
      document.querySelectorAll("[data-category]").forEach((c) => c.classList.toggle("on", c === chip));
      refreshList();
    });
  });
  document.querySelectorAll("[data-verdict]").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.verdict = chip.dataset.verdict;
      document.querySelectorAll("[data-verdict]").forEach((c) => c.classList.toggle("on", c === chip));
      refreshList();
    });
  });
}

// Re-render only the list + count, keeping the search box focused and its
// text intact while the user types.
function refreshList() {
  const grid = document.querySelector(".grid");
  const empty = document.querySelector(".empty");
  const count = document.querySelector(".result-count");
  const deals = filteredDeals();
  const html = deals.length
    ? `<ul class="grid">${deals.map(dealCard).join("")}</ul>`
    : `<div class="empty"><p>No deals match that search.</p><p>Try a different word, or clear the filters.</p></div>`;
  if (grid) grid.outerHTML = html;
  else if (empty) empty.outerHTML = html;
  if (count) count.textContent = `${deals.length} of ${DEALS.length} deals shown`;
}

window.addEventListener("hashchange", render);
render();
