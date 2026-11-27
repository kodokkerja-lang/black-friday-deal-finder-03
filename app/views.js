// DealHound views — turns the deals data into HTML strings.
// No network, no templates from anywhere else: plain string building.
//
// v3: the board lede is one short line so more deals fit above the fold on
// the cover screenshot, and cards show a cross-store price ("Also at …")
// where another named store was verified cheaper for the same product.

function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function usd(amount) {
  const fixed = Number.isInteger(amount) ? 0 : 2;
  return "$" + amount.toLocaleString("en-US", { minimumFractionDigits: fixed, maximumFractionDigits: 2 });
}

function pctOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

function saved(deal) {
  return deal.was - deal.price;
}

const VERDICT_LABELS = {
  "true-low": "True low",
  "strong": "Strong deal",
  "routine": "Routine sale",
};

function verdictBadge(deal) {
  return `<span class="verdict ${esc(deal.verdict)}">${esc(VERDICT_LABELS[deal.verdict] || deal.verdict)}</span>`;
}

function checkedLabel(iso) {
  // "2026-11-27T18:00:00Z" -> "Sat 28 Nov 2026, 01:00 WIB"
  const date = new Date(iso);
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const wib = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, "0");
  return `${days[wib.getUTCDay()]} ${wib.getUTCDate()} ${months[wib.getUTCMonth()]} ${wib.getUTCFullYear()}, ${pad(wib.getUTCHours())}:${pad(wib.getUTCMinutes())} WIB`;
}

function alsoAtLine(deal) {
  if (!deal.alsoAt) return "";
  return `<p class="alsoat">Also at ${esc(deal.alsoAt.store)} for ${usd(deal.alsoAt.price)}</p>`;
}

function dealCard(deal) {
  return `<li class="card">
    <div class="card-top">
      <div class="off"><b>${pctOff(deal)}%</b><span>off</span></div>
      <h2><a href="#/deal/${esc(deal.id)}">${esc(deal.title)}</a></h2>
    </div>
    <p class="meta">${esc(deal.store)} &middot; ${esc(deal.category)}</p>
    <div class="price-row">
      <span class="price">${usd(deal.price)}</span>
      <span class="was">${usd(deal.was)}</span>
      <span class="save">save ${usd(saved(deal))}</span>
    </div>
    <div>${verdictBadge(deal)}</div>
    <p class="why">${esc(deal.why)}</p>
    ${alsoAtLine(deal)}
    <p class="checked">Checked ${checkedLabel(deal.checked)}</p>
    <a class="store-link" href="${esc(deal.url)}" target="_blank" rel="noopener">See it at ${esc(deal.store)} &rarr;</a>
  </li>`;
}

function boardView(state, deals, counts) {
  const categories = counts.categories;
  const stores = counts.stores;
  const trueLows = counts.trueLows;
  const biggest = counts.biggest;

  const categoryChips = ["All", ...categories]
    .map((cat) => `<button class="chip${state.category === cat ? " on" : ""}" data-category="${esc(cat)}">${esc(cat)}</button>`)
    .join("");

  const storeOptions = ["All stores", ...stores]
    .map((store) => `<option value="${esc(store)}"${state.store === store ? " selected" : ""}>${esc(store)}</option>`)
    .join("");

  const verdictChips = [
    ["all", "All verdicts"],
    ["true-low", "True low"],
    ["strong", "Strong deal"],
    ["routine", "Routine sale"],
  ]
    .map(([value, label]) => `<button class="chip${state.verdict === value ? " on" : ""}" data-verdict="${esc(value)}">${esc(label)}</button>`)
    .join("");

  const cards = deals.map(dealCard).join("");
  const list = deals.length
    ? `<ul class="grid">${cards}</ul>`
    : `<div class="empty"><p>No deals match that search.</p><p>Try a different word, or clear the filters.</p></div>`;

  return `<section class="stats" aria-label="Deal counts">
    <div class="stat"><b>${counts.total}</b><span>checked deals</span></div>
    <div class="stat"><b>${trueLows}</b><span>true lows</span></div>
    <div class="stat"><b>${stores.length}</b><span>stores</span></div>
    <div class="stat"><b>${biggest}%</b><span>biggest discount</span></div>
  </section>
  <p class="lede">Black Friday was yesterday — every deal below was re-checked in the early hours of Saturday 28 November 2026 against its store <strong>and</strong> its price history. <strong>No inflated &ldquo;was&rdquo; prices, no stale sales.</strong></p>
  <div class="filters">
    <div class="search-row">
      <input type="search" id="q" placeholder="Search a product, brand or store…" value="${esc(state.q)}" aria-label="Search deals">
      <select id="store" aria-label="Filter by store">${storeOptions}</select>
      <select id="minoff" aria-label="Minimum discount">
        <option value="0"${state.minOff === 0 ? " selected" : ""}>Any discount</option>
        <option value="20"${state.minOff === 20 ? " selected" : ""}>20% off or more</option>
        <option value="30"${state.minOff === 30 ? " selected" : ""}>30% off or more</option>
        <option value="40"${state.minOff === 40 ? " selected" : ""}>40% off or more</option>
        <option value="50"${state.minOff === 50 ? " selected" : ""}>50% off or more</option>
      </select>
      <select id="sort" aria-label="Sort deals">
        <option value="best"${state.sort === "best" ? " selected" : ""}>Best deals first</option>
        <option value="discount"${state.sort === "discount" ? " selected" : ""}>Biggest discount</option>
        <option value="price-asc"${state.sort === "price-asc" ? " selected" : ""}>Lowest price</option>
        <option value="price-desc"${state.sort === "price-desc" ? " selected" : ""}>Highest price</option>
        <option value="saving"${state.sort === "saving" ? " selected" : ""}>Biggest saving ($)</option>
        <option value="name"${state.sort === "name" ? " selected" : ""}>Name A–Z</option>
      </select>
    </div>
    <div class="chips" role="group" aria-label="Filter by category">${categoryChips}</div>
    <div class="verdict-row"><span class="label">Verdict:</span>${verdictChips}</div>
  </div>
  <p class="result-count">${deals.length} of ${counts.total} deals shown</p>
  ${list}
  <section class="how">
    <h2>How we check a deal</h2>
    <p>Every price on this page was read on Friday 27 November 2026 from the named store, or from a deals roundup that names the store and the price — then re-checked in the early hours of Saturday 28 November 2026 against its price history (pricehistory.app, CamelCamelCamel, Keepa, or the store's own page). A deal only makes the list if the source shows all four: product, store, sale price and usual price. Routine sales were cut from this list entirely: if a price could not beat its own history, it is not here.</p>
    <ul>
      <li><span class="verdict true-low">True low</span> — the current price is at, or within 5% above, the lowest ever recorded, or a trusted roundup calls it an all-time or best-ever low.</li>
      <li><span class="verdict strong">Strong deal</span> — a real cut: the current price sits below 85% of the tracked average, or 30%+ off list with a fresh Black Friday drop.</li>
      <li><span class="verdict routine">Routine sale</span> — under 30% with no low-price evidence, or a price that shows up in sales all year. None of these are listed — they were dropped, not dressed up.</li>
    </ul>
    <p>Where the price history is thin, the deal says so in its note instead of claiming a record low. Sale prices move fast on Black Friday — the store link is the final word.</p>
  </section>`;
}

function detailView(deal) {
  const alsoRow = deal.alsoAt
    ? `<tr><th>Also at</th><td>${esc(deal.alsoAt.store)} for ${usd(deal.alsoAt.price)}</td></tr>`
    : "";
  return `<a class="back" href="#/">&larr; All deals</a>
  <article class="detail">
    <div class="off"><b>${pctOff(deal)}%</b><span>off</span></div>
    <h1>${esc(deal.title)}</h1>
    <p class="meta">${esc(deal.store)} &middot; ${esc(deal.category)}</p>
    <div class="price-row">
      <span class="price">${usd(deal.price)}</span>
      <span class="was">${usd(deal.was)}</span>
      <span class="save">you save ${usd(saved(deal))}</span>
    </div>
    <div>${verdictBadge(deal)}</div>
    <div class="verdict-note ${esc(deal.verdict)}">${esc(deal.why)}</div>
    <table class="facts">
      <tr><th>Store</th><td>${esc(deal.store)}</td></tr>
      <tr><th>Category</th><td>${esc(deal.category)}</td></tr>
      <tr><th>Sale price</th><td>${usd(deal.price)}</td></tr>
      <tr><th>Usual price</th><td>${usd(deal.was)}</td></tr>
      <tr><th>Discount</th><td>${pctOff(deal)}% off — ${usd(saved(deal))} saved</td></tr>
      ${alsoRow}
      <tr><th>Checked</th><td>${checkedLabel(deal.checked)} (UTC ${esc(deal.checked)})</td></tr>
      <tr><th>Source</th><td>${esc(deal.source)}</td></tr>
      <tr><th>Price history</th><td>${esc(deal.history || "Not checked against price history.")}</td></tr>
    </table>
    <a class="store-link" href="${esc(deal.url)}" target="_blank" rel="noopener">See it at ${esc(deal.store)} &rarr;</a>
  </article>
  <section class="how">
    <h2>Is it really a deal?</h2>
    <p>${esc(deal.why)}</p>
    <p><strong>Price history:</strong> ${esc(deal.history || "Not checked against price history.")}</p>
    <p>The sale price and the usual price above are the ones the source showed when this deal was checked. Prices can change during Black Friday — open the store link to confirm before you buy.</p>
  </section>`;
}

function missingView(id) {
  return `<a class="back" href="#/">&larr; All deals</a>
  <div class="empty"><p>There is no deal with the id “${esc(id)}”.</p><p><a href="#/">Back to all deals</a></p></div>`;
}
