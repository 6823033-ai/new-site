import { escapeHtml } from "./itemCard.js";
import { translate, translateItemName } from "../i18n.js";

let catalogItems = [];
let selectionBound = false;

function categoryFor(item, isDota) {
  const name = String(item.name || "").toLowerCase();
  const type = `${item.type || ""} ${item.category || ""}`.toLowerCase();
  if (isDota) {
    if (type.includes("tower")) return "Towers";
    if (/weapon|rifle|dagger|spear|staff|gun/.test(type)) return "Weapons";
    if (/wearable|head|arms|shoulder/.test(type)) return "Wearables";
    return item.hero || "Other Items";
  }
  if (/knife|karambit|bayonet|dagger|talon|kukri/.test(name)) return "Knives";
  if (/gloves|hand wraps/.test(name)) return "Gloves";
  if (/case|capsule|package/.test(name)) return "Cases";
  if (/ak-|m4|awp|aug|sg 553|galil|famas|ssg|scar-20|g3sg1|rifle/.test(`${name} ${type}`)) return "Rifles";
  if (/glock|usp|p2[05]0|desert eagle|five-seven|tec-9|cz75|p2000|dual berettas|r8 revolver/.test(name)) return "Pistols";
  if (/mp[579]|mac-10|ump-45|p90|pp-bizon|mp7|mp9/.test(name)) return "SMGs";
  if (/nova|xm1014|mag-7|sawed-off|m249|negev/.test(name)) return "Heavy";
  return "Other Items";
}

function renderCategoryList(openCategories = new Set()) {
  const isDota = document.body.dataset.game === "dota";
  const grouped = new Map();
  for (const item of catalogItems) {
    const category = categoryFor(item, isDota);
    if (!grouped.has(category)) grouped.set(category, []);
    grouped.get(category).push(item);
  }
  const preferred = isDota
    ? ["Weapons", "Wearables", "Towers", "Other Items"]
    : ["Knives", "Rifles", "Pistols", "SMGs", "Heavy", "Gloves", "Cases", "Other Items"];
  const categories = [...preferred.filter((name) => grouped.has(name)), ...[...grouped.keys()].filter((name) => !preferred.includes(name))];
  return categories.map((name) => `<details class="sidebar-category" data-category="${escapeHtml(name)}" ${openCategories.has(name) ? "open" : ""}>
    <summary>${escapeHtml(translate(name))}<span class="sidebar-category-count">${grouped.get(name).length}</span></summary>
    <ul>${grouped.get(name).map((item) => {
      const index = catalogItems.indexOf(item);
      return `<li><button type="button" class="sidebar-item" data-calculator-item="${index}" title="${escapeHtml(translateItemName(item.name))}"><span>${escapeHtml(translateItemName(item.name))}</span><small>${escapeHtml(item.price ?? "—")}</small></button></li>`;
    }).join("")}</ul>
  </details>`).join("") || `<p class="sidebar-empty">${escapeHtml(translate("No items available."))}</p>`;
}

export function renderSidebar() {
  return `<aside class="site-sidebar" id="catalog-sidebar" aria-label="${escapeHtml(translate("Item categories"))}">
    <div class="sidebar-heading"><h2>${escapeHtml(translate("Browse categories"))}</h2><p>${escapeHtml(translate("Choose an item to add it to your calculator."))}</p></div>
    <div id="sidebar-categories" class="sidebar-categories"><p class="sidebar-empty">${escapeHtml(translate("Loading items…"))}</p></div>
  </aside>`;
}

export function setSidebarItems(items = []) {
  catalogItems = items;
  const list = document.getElementById("sidebar-categories");
  if (list) {
    const openCategories = new Set([...list.querySelectorAll(".sidebar-category[open]")].map((category) => category.dataset.category));
    list.innerHTML = renderCategoryList(openCategories);
  }
}

export function bindSidebarItemSelection() {
  if (selectionBound) return;
  selectionBound = true;
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-calculator-item]");
    if (!button) return;
    const item = catalogItems[Number(button.dataset.calculatorItem)];
    if (!item) return;
    document.dispatchEvent(new CustomEvent("market-calculator:add-item", { detail: { item } }));
  });
  window.addEventListener("market-viewer:language", () => setSidebarItems(catalogItems));
}
