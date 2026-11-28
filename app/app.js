// Filtering, sorting and rendering for the deal finder.
// State lives in one object; renderDeals() rebuilds the grid from it.
import { DEALS, CHECKED_AT, CHECKED_NOTE, CATEGORIES, STORES, discountPct, savedAmount, money } from "./deals.js";

const state = { query: "", category: "All", store: "All", minDiscount: 0, signal: "All", sort: "discount" };

const grid = document.getElementById("dealGrid");
const countLine = document.getElementById("countLine");
const emptyBox = document.getElementById("emptyBox");

function signalClass(signal) {
  return "badge-" + signal.toLowerCase().replace(/ /g, "-");
}

function applyFilters(list) {
  const q = state.query.trim().toLowerCase();
  return list.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.signal !== "All" && d.signal !== state.signal) return false;
    if (discountPct(d) < state.minDiscount) return false;
    if (q && !(d.name + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
}

function applySort(list) {
  const copy = [...list];
  if (state.sort === "discount") copy.sort((a, b) => discountPct(b) - discountPct(a));
  if (state.sort === "saving") copy.sort((a, b) => savedAmount(b) - savedAmount(a));
  if (state.sort === "price-low") copy.sort((a, b) => a.sale - b.sale);
  if (state.sort === "price-high") copy.sort((a, b) => b.sale - a.sale);
  if (state.sort === "name") copy.sort((a, b) => a.name.localeCompare(b.name));
  return copy;
}

function cardHtml(d) {
  const pct = discountPct(d);
  return `<article class="card" data-id="${d.id}">
    <div class="card-top"><span class="cat">${d.category}</span><span class="badge ${signalClass(d.signal)}">${d.signal}</span></div>
    <h3>${d.name}</h3>
    <p class="store">at <strong>${d.store}</strong></p>
    <p class="prices"><span class="sale">${money(d.sale)}</span> <s class="usual">${money(d.usual)}</s> <span class="pct">−${pct}%</span></p>
    <p class="save">You save ${money(savedAmount(d))}</p>
    <p class="evidence">${d.evidence}</p>
    <p class="meta">Checked ${CHECKED_AT} · Source: ${d.source}</p>
    <a class="buy" href="${d.url}" target="_blank" rel="noopener">View at ${d.store} →</a>
  </article>`;
}

function renderDeals() {
  const filtered = applySort(applyFilters(DEALS));
  grid.innerHTML = filtered.map(cardHtml).join("");
  const totalSaved = filtered.reduce((s, d) => s + savedAmount(d), 0);
  countLine.textContent = `Showing ${filtered.length} of ${DEALS.length} deals · total saving on screen ${money(totalSaved)}`;
  emptyBox.hidden = filtered.length !== 0;
  document.getElementById("resultCount").textContent = filtered.length;
}

function buildChips() {
  const wrap = document.getElementById("catChips");
  ["All", ...CATEGORIES].forEach((c) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (c === "All" ? " active" : "");
    b.textContent = c === "All" ? "All categories" : c;
    b.addEventListener("click", () => {
      state.category = c;
      wrap.querySelectorAll(".chip").forEach((x) => x.classList.toggle("active", x === b));
      renderDeals();
    });
    wrap.appendChild(b);
  });
}

function buildSelect(id, options, onChange) {
  const el = document.getElementById(id);
  options.forEach((o) => {
    const opt = document.createElement("option");
    opt.value = o.value;
    opt.textContent = o.label;
    el.appendChild(opt);
  });
  el.addEventListener("change", () => onChange(el.value));
}

function renderStats() {
  const best = [...DEALS].sort((a, b) => discountPct(b) - discountPct(a))[0];
  const newLows = DEALS.filter((d) => d.signal === "NEW LOW").length;
  const totalSaved = DEALS.reduce((s, d) => s + savedAmount(d), 0);
  document.getElementById("statDeals").textContent = DEALS.length;
  document.getElementById("statNewLow").textContent = newLows;
  document.getElementById("statSaved").textContent = money(totalSaved);
  document.getElementById("statBest").textContent = "−" + discountPct(best) + "%";
  document.getElementById("statBestName").textContent = best.name + " at " + best.store;
  document.getElementById("checkedNote").textContent = CHECKED_NOTE + " Checked " + CHECKED_AT + ".";
}

document.getElementById("searchBox").addEventListener("input", (e) => {
  state.query = e.target.value;
  renderDeals();
});
buildSelect("storeFilter", [{ value: "All", label: "All stores" }, ...STORES.map((s) => ({ value: s, label: s }))], (v) => { state.store = v; renderDeals(); });
buildSelect("discountFilter", [
  { value: "0", label: "Any discount" },
  { value: "25", label: "25% off or more" },
  { value: "40", label: "40% off or more" },
  { value: "50", label: "50% off or more" },
], (v) => { state.minDiscount = Number(v); renderDeals(); });
buildSelect("signalFilter", [{ value: "All", label: "Any signal" }, ...["NEW LOW", "STRONG PRICE", "ROUTINE SALE", "INFLATED"].map((s) => ({ value: s, label: s }))], (v) => { state.signal = v; renderDeals(); });
buildSelect("sortSelect", [
  { value: "discount", label: "Biggest discount first" },
  { value: "saving", label: "Biggest $ saving first" },
  { value: "price-low", label: "Lowest price first" },
  { value: "price-high", label: "Highest price first" },
  { value: "name", label: "Name A–Z" },
], (v) => { state.sort = v; renderDeals(); });
document.getElementById("resetBtn").addEventListener("click", () => {
  state.query = ""; state.category = "All"; state.store = "All"; state.minDiscount = 0; state.signal = "All"; state.sort = "discount";
  document.getElementById("searchBox").value = "";
  document.getElementById("storeFilter").value = "All";
  document.getElementById("discountFilter").value = "0";
  document.getElementById("signalFilter").value = "All";
  document.getElementById("sortSelect").value = "discount";
  document.querySelectorAll("#catChips .chip").forEach((x, i) => x.classList.toggle("active", i === 0));
  renderDeals();
});

buildChips();
renderStats();
renderDeals();
