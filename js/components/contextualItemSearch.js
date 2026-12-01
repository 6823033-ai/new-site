import { getItems } from "../services/itemService.js";
import { resolveGridItemImages } from "../config.js";
import { renderGrid } from "../layouts/gridPageLayout.js";
import { escapeHtml } from "./itemCard.js";
import { formatPrice, translate, translateItemName } from "../i18n.js";

let catalogPromise;
let currentMatches = [];
let homeMatches = [];
let updateVersion = 0;

function getCatalog() {
  catalogPromise ||= getItems();
  return catalogPromise;
}

function matchingItems(items, query) {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return [];
  return items.filter((item) => String(item.name || "").toLocaleLowerCase().includes(needle) ||
    translateItemName(item.name).toLocaleLowerCase().includes(needle));
}

function showSuggestions(items, query) {
  const panel = document.getElementById("header-search-results");
  if (!panel) return;
  currentMatches = matchingItems(items, query);
  if (!currentMatches.length) {
    panel.innerHTML = `<p class="search-no-results">${escapeHtml(translate("No matching items."))}</p>`;
  } else {
    const shown = currentMatches.slice(0, 12);
    panel.innerHTML = `<p class="search-result-count">${currentMatches.length} ${escapeHtml(translate("matching items"))}${currentMatches.length > shown.length ? ` · ${escapeHtml(translate("showing first"))} ${shown.length}` : ""}</p><ul>${shown.map((item, index) => `<li><button type="button" class="search-suggestion" data-search-add="${index}"><span>${escapeHtml(translateItemName(item.name))}</span><strong>${escapeHtml(formatPrice(item.price))}</strong></button></li>`).join("")}</ul>`;
  }
  panel.hidden = false;
  positionSuggestions();
}

function positionSuggestions() {
  const input = document.getElementById("header-search");
  const panel = document.getElementById("header-search-results");
  if (!input || !panel || panel.hidden) return;
  const rect = input.getBoundingClientRect();
  const width = Math.min(380, window.innerWidth - 24);
  const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));
  panel.style.left = `${left}px`;
  panel.style.top = `${rect.bottom + 7}px`;
  panel.style.width = `${width}px`;
}

function hideSuggestions() {
  const panel = document.getElementById("header-search-results");
  if (panel) panel.hidden = true;
  currentMatches = [];
}

async function refreshSearch() {
  const version = ++updateVersion;
  const input = document.getElementById("header-search");
  if (!input) return;
  const query = input.value.trim();
  const resultRoot = document.getElementById("top-search-results");
  if (!query) {
    hideSuggestions();
    if (resultRoot) resultRoot.hidden = true;
    if (!document.body.classList.contains("calculation-page")) {
      window.dispatchEvent(new CustomEvent("market-viewer:home-search", { detail: { query: "" } }));
    }
    return;
  }

  try {
    const items = await getCatalog();
    if (version !== updateVersion) return;
    if (document.body.classList.contains("calculation-page")) {
      if (resultRoot) resultRoot.hidden = true;
      showSuggestions(items, query);
      return;
    }

    hideSuggestions();
    const matches = matchingItems(items, query);
    homeMatches = matches;
    window.dispatchEvent(new CustomEvent("market-viewer:home-search", { detail: { query } }));
    if (!resultRoot) return;
    if (!matches.length) {
      resultRoot.innerHTML = `<div class="catalog-heading"><div><p class="eyebrow">${escapeHtml(translate("SEARCH RESULTS"))}</p><h2>${escapeHtml(translate("No matching items."))}</h2></div></div>`;
      resultRoot.hidden = false;
      return;
    }
    const resolved = await resolveGridItemImages(matches);
    if (version !== updateVersion) return;
    homeMatches = resolved;
    resultRoot.innerHTML = `<div class="catalog-heading"><div><p class="eyebrow">${escapeHtml(translate("SEARCH RESULTS"))}</p><h2>${matches.length} ${escapeHtml(translate(matches.length === 1 ? "item" : "items"))}</h2><p>${escapeHtml(translate("Matching items for"))} “${escapeHtml(query)}”</p></div></div>${renderGrid(resolved)}`;
    resultRoot.hidden = false;
  } catch {
    const panel = document.getElementById("header-search-results");
    if (panel && document.body.classList.contains("calculation-page")) {
      panel.innerHTML = `<p class="search-no-results">${escapeHtml(translate("Unable to load items."))}</p>`;
      panel.hidden = false;
      positionSuggestions();
    }
  }
}

export function initContextualItemSearch() {
  const input = document.getElementById("header-search");
  if (!input || input.dataset.contextSearchBound === "true") return;
  input.dataset.contextSearchBound = "true";
  const suggestionPanel = document.getElementById("header-search-results");
  if (suggestionPanel && suggestionPanel.parentElement !== document.body) document.body.append(suggestionPanel);
  input.addEventListener("input", () => { void refreshSearch(); });
  input.addEventListener("keydown", async (event) => {
    if (event.key === "Escape") { hideSuggestions(); return; }
    if (event.key !== "Enter" || !document.body.classList.contains("calculation-page")) return;
    event.preventDefault();
    const query = input.value;
    try {
      const matches = matchingItems(await getCatalog(), query);
      if (matches.length) document.dispatchEvent(new CustomEvent("market-calculator:add-items", { detail: { items: matches } }));
      if (matches.length) {
        input.value = "";
        hideSuggestions();
      }
    } catch {
      showSuggestions([], input.value);
    }
  });

  document.addEventListener("click", (event) => {
    const suggestion = event.target.closest("[data-search-add]");
    if (suggestion) {
      const item = currentMatches[Number(suggestion.dataset.searchAdd)];
      if (item) document.dispatchEvent(new CustomEvent("market-calculator:add-item", { detail: { item } }));
      input.value = "";
      hideSuggestions();
      return;
    }
    const card = event.target.closest("#top-search-results .item-card");
    if (card) {
      const item = homeMatches[Number(card.dataset.index)];
      if (item) document.dispatchEvent(new CustomEvent("market-viewer:open-item", { detail: { item, trigger: card } }));
      return;
    }
    if (!event.target.closest(".header-search-control")) hideSuggestions();
  });
  document.addEventListener("keydown", (event) => {
    const card = event.target.closest?.("#top-search-results .item-card");
    if (!card || !["Enter", " "].includes(event.key)) return;
    event.preventDefault();
    const item = homeMatches[Number(card.dataset.index)];
    if (item) document.dispatchEvent(new CustomEvent("market-viewer:open-item", { detail: { item, trigger: card } }));
  });
  window.addEventListener("resize", positionSuggestions, { passive: true });
  window.addEventListener("scroll", positionSuggestions, { passive: true, capture: true });
  window.addEventListener("market-viewer:route", () => { void refreshSearch(); });
  window.addEventListener("market-viewer:language", () => { void refreshSearch(); });
}
