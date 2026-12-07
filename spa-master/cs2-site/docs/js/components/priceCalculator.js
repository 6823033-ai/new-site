import { escapeHtml } from "./itemCard.js";
import { formatPrice, translate, translateItemName } from "../i18n.js";

let selectedItems = [];
let initialized = false;
let nextSelectionId = 0;

function numericPrice(value) {
  const text = String(value ?? "").replace(/[^\d.,-]/g, "");
  const comma = text.lastIndexOf(","), dot = text.lastIndexOf(".");
  const normalized = comma > dot
    ? text.replace(/\./g, "").replace(",", ".")
    : text.replace(/,/g, "");
  const amount = Number.parseFloat(normalized);
  return Number.isFinite(amount) ? amount : 0;
}

function rowPrice(item, quantity) {
  const original = numericPrice(item.price) * quantity;
  const discountRate = quantity > 5 ? 0.1 : 0;
  const discount = original * discountRate;
  return { original, discount, final: original - discount, discountRate };
}

function renderRows() {
  const container = document.getElementById("calculator-items");
  if (!container) return;
  if (!selectedItems.length) {
    container.innerHTML = `<p class="calculator-empty">${escapeHtml(translate("Choose an item from the sidebar to begin."))}</p>`;
    updateTotals();
    return;
  }

  container.innerHTML = selectedItems.map(({ item, quantity, id }) => {
    const key = String(id);
    const name = escapeHtml(translateItemName(item.name));
    const price = numericPrice(item.price);
    const totals = rowPrice(item, quantity);
    return `<article class="calculator-item-card" data-calculator-card="${key}">
      <header class="calculator-item-heading"><h2>${name}</h2><button type="button" class="calculator-remove" data-remove-calculator-item="${key}" aria-label="${escapeHtml(translate("Remove"))} ${name}">×</button></header>
      <div class="calculator-table-wrap"><table class="calculator-table calculator-item-table">
        <thead><tr><th>${escapeHtml(translate("Unit Price"))}</th><th>${escapeHtml(translate("Quantity"))}</th><th>${escapeHtml(translate("Discount %"))}</th><th>${escapeHtml(translate("Original Subtotal"))}</th><th>${escapeHtml(translate("Discount Amount"))}</th><th>${escapeHtml(translate("Final Item Total"))}</th></tr></thead>
        <tbody><tr>
          <td class="calculator-number">${escapeHtml(formatPrice(price))}</td>
          <td><input class="calculator-quantity" type="number" min="1" step="1" value="${quantity}" data-quantity="${key}" aria-label="${escapeHtml(translate("Quantity"))} for ${name}"></td>
          <td class="calculator-number" data-discount>${totals.discountRate ? "10%" : "0%"}</td>
          <td class="calculator-number" data-original>${escapeHtml(formatPrice(totals.original))}</td>
          <td class="calculator-number" data-discount-amount>${escapeHtml(formatPrice(totals.discount))}</td>
          <td class="calculator-number calculator-item-final" data-final>${escapeHtml(formatPrice(totals.final))}</td>
        </tr></tbody>
      </table></div>
    </article>`;
  }).join("");
  updateTotals();
}

function updateTotals() {
  let quantityTotal = 0, originalTotal = 0, discountTotal = 0;
  for (const entry of selectedItems) {
    const input = document.querySelector(`[data-quantity="${entry.id}"]`);
    const quantity = input ? Math.max(0, Number(input.value) || 0) : entry.quantity;
    entry.quantity = quantity;
    const totals = rowPrice(entry.item, quantity);
    quantityTotal += quantity;
    originalTotal += totals.original;
    discountTotal += totals.discount;
    const card = document.querySelector(`[data-calculator-card="${entry.id}"]`);
    if (card) {
      card.querySelector("[data-discount]").textContent = totals.discountRate ? "10%" : "0%";
      card.querySelector("[data-original]").textContent = formatPrice(totals.original);
      card.querySelector("[data-discount-amount]").textContent = formatPrice(totals.discount);
      card.querySelector("[data-final]").textContent = formatPrice(totals.final);
    }
  }
  const finalTotal = originalTotal - discountTotal;
  const discountRate = originalTotal ? (discountTotal / originalTotal) * 100 : 0;
  document.getElementById("calculator-total-quantity").textContent = quantityTotal.toLocaleString();
  document.getElementById("calculator-original-total").textContent = formatPrice(originalTotal);
  document.getElementById("calculator-discount-total").textContent = `${discountRate.toFixed(2)}% / ${formatPrice(discountTotal)}`;
  document.getElementById("calculator-final-total").textContent = formatPrice(finalTotal);
}

export function initPriceCalculator() {
  if (initialized) return;
  initialized = true;
  const addItems = (items) => {
    for (const item of items) {
      if (!item) continue;
      selectedItems.push({ item, quantity: 1, id: ++nextSelectionId });
    }
    renderRows();
    document.querySelector(".calculator-main")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  document.addEventListener("market-calculator:add-item", (event) => addItems([event.detail?.item]));
  document.addEventListener("market-calculator:add-items", (event) => addItems(event.detail?.items || []));
  document.addEventListener("input", (event) => {
    if (event.target.matches(".calculator-quantity")) updateTotals();
  });
  document.addEventListener("change", (event) => {
    if (!event.target.matches(".calculator-quantity")) return;
    event.target.value = String(Math.max(1, Math.floor(Number(event.target.value) || 1)));
    const entry = selectedItems.find((candidate) => String(candidate.id) === event.target.dataset.quantity);
    if (entry) entry.quantity = Number(event.target.value);
    updateTotals();
  });
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove-calculator-item]");
    if (!button) return;
    selectedItems = selectedItems.filter((entry) => String(entry.id) !== button.dataset.removeCalculatorItem);
    renderRows();
  });
  window.addEventListener("market-viewer:language", renderRows);
}

export function renderPriceCalculator() {
  renderRows();
}
