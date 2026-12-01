import { getItems, isUsingSampleData } from "../services/itemService.js";
import { renderGrid, renderSkeletons } from "../layouts/gridPageLayout.js";
import { renderCarousels } from "../components/carousel.js";
import { initDetailModal, openModal } from "../components/detailModal.js";
import { filterItems } from "../components/itemSearch.js";
import { HERO_ITEMS_URL, resolveGridItemImages } from "../config.js";
import { translate } from "../i18n.js";
import { setSidebarItems } from "../components/sidebar.js";
import { renderHomePage } from "./homePage.js";

const MOST_EXPENSIVE_COUNT = 8;
let items = [], query = "", category = "", resultsVersion = 0;
let persistentPageBindingsInstalled = false;

function parsePrice(price) {
  const value = String(price ?? "").replace(/[^0-9.,-]/g, "");
  const comma = value.lastIndexOf(","), dot = value.lastIndexOf(".");
  const normalized = comma > dot
    ? value.replace(/\./g, "").replace(",", ".")
    : value.replace(/,/g, "");
  return Number.parseFloat(normalized);
}

function bindCards(root) {
  root.querySelectorAll(".item-card").forEach((card) => {
    const open = () => {
      const item = items[Number(card.dataset.index)];
      if (item) openModal({ ...item, imageUrl: card.dataset.imageUrl || item.imageUrl }, card);
    };
    card.addEventListener("click", open);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); }
    });
  });
}

async function renderMostExpensive() {
  const root = document.getElementById("most-expensive-results");
  if (!root) return;
  const ranked = items
    .map((item, index) => ({ ...item, __index: index, __priceValue: parsePrice(item.price) }))
    .filter((item) => Number.isFinite(item.__priceValue))
    .sort((a, b) => b.__priceValue - a.__priceValue)
    .slice(0, MOST_EXPENSIVE_COUNT);
  const resolved = await resolveGridItemImages(ranked);
  root.innerHTML = resolved.length
    ? renderGrid(resolved)
    : `<div class="state"><p>${translate("No priced items are available.")}</p></div>`;
  bindCards(root);
}

async function renderResults() {
  const version = ++resultsVersion;
  const matched = filterItems(items, query, category).map((item) => ({ ...item, __index: items.indexOf(item) }));
  const results = document.getElementById("results");
  const resultCount = document.getElementById("result-count");
  if (!results || !resultCount) return;
  resultCount.textContent = `${matched.length} ${translate(matched.length === 1 ? "item" : "items")} ${translate("found")}`;
  const imagesResolved = await resolveGridItemImages(matched);
  if (version !== resultsVersion) return;
  const notice = isUsingSampleData() ? `<div class="sample-notice" role="status"><strong>${translate("Sample data:")}</strong> ${translate("illustrative item names and prices are shown because the local market data file is empty or missing.")}</div>` : "";
  results.innerHTML = notice + (matched.length ? renderGrid(imagesResolved) : `<div class="state"><h2>${translate("No items found")}</h2><p>${translate("Try another item name.")}</p></div>`);
  bindCards(results);
}

async function loadData() {
  const results = document.getElementById("results"), count = document.getElementById("result-count");
  count.textContent = translate("Loading items…"); results.innerHTML = renderSkeletons();
  try {
    const [loadedItems, heroResponse] = await Promise.all([getItems(), fetch(HERO_ITEMS_URL)]);
    if (!heroResponse.ok) throw new Error(`Could not load hero items (${heroResponse.status}).`);
    const namesByRow = await heroResponse.json();
    items = loadedItems;
    setSidebarItems(items);
    const carouselItems = await resolveGridItemImages(items);
    renderCarousels(carouselItems, namesByRow); bindCards(document.getElementById("hero-rails"));
    await Promise.all([renderResults(), renderMostExpensive()]);
  } catch (error) {
    count.textContent = translate("Unable to load listings");
    results.innerHTML = `<div class="state error"><h2>${translate("Items couldn’t be loaded")}</h2><p>${String(error.message).replace(/[&<>"']/g, "")}</p><button class="retry-button" id="retry-items" type="button">${translate("Retry")}</button></div>`;
    document.getElementById("retry-items").addEventListener("click", loadData);
  }
}

export async function renderSearchPage() {
  document.getElementById("app").innerHTML = renderHomePage();
  query = "";
  category = "";
  initDetailModal((open) => document.querySelectorAll(".carousel-row").forEach((row) => row.dispatchEvent(new CustomEvent("viewer:modal", { detail: { open } }))));
  if (!persistentPageBindingsInstalled) {
    window.addEventListener("market-viewer:language", () => {
      void Promise.all([renderResults(), renderMostExpensive()]);
    });
    window.addEventListener("market-viewer:home-search", (event) => {
      query = event.detail?.query || "";
      category = "";
      void renderResults();
    });
    document.addEventListener("market-viewer:open-item", (event) => {
      const { item, trigger } = event.detail || {};
      if (item) openModal(item, trigger);
    });
    persistentPageBindingsInstalled = true;
  }
  await loadData();
  if (window.location.hash === "#/items") document.getElementById("items")?.scrollIntoView({ behavior: "smooth" });
}


