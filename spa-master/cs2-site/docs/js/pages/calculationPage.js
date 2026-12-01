import { getItems } from "../services/itemService.js";
import { setSidebarItems } from "../components/sidebar.js";
import { renderPriceCalculator } from "../components/priceCalculator.js";
import { bindSidebarPageLayout, renderSidebarPageLayout } from "../layouts/sidebarPageLayout.js";
import { escapeHtml } from "../components/itemCard.js";
import { translate } from "../i18n.js";

export async function renderCalculationPage() {
  const app = document.getElementById("app");
  app.innerHTML = renderSidebarPageLayout();
  bindSidebarPageLayout();
  renderPriceCalculator();

  try {
    const items = await getItems();
    setSidebarItems(items);
  } catch (error) {
    const categories = document.getElementById("sidebar-categories");
    if (categories) categories.innerHTML = `<p class="sidebar-empty">${escapeHtml(translate("Could not load the item list:"))} ${String(error.message).replace(/[&<>"']/g, "")}</p>`;
  }
}
