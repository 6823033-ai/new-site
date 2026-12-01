import { renderSidebar, bindSidebarItemSelection } from "../components/sidebar.js";
import { escapeHtml } from "../components/itemCard.js";
import { translate } from "../i18n.js";

let responsiveBindingsInstalled = false;

export function renderSidebarPageLayout() {
  return `<div class="calculator-layout">
    <button id="calculator-sidebar-toggle" class="calculator-sidebar-toggle" type="button" aria-expanded="true" aria-controls="catalog-sidebar" aria-label="${escapeHtml(translate("Toggle item sidebar"))}">☰</button>
    ${renderSidebar()}
    <section class="calculator-main" aria-labelledby="calculator-title">
      <div class="calculator-intro"><p class="eyebrow">${escapeHtml(translate("MARKET PRICE PLANNER"))}</p><h1 id="calculator-title">${escapeHtml(translate("Price & Discount Calculator"))}</h1><p>${escapeHtml(translate("Choose items from the sidebar and adjust quantities to calculate your total."))}</p></div>
      <div id="calculator-items" class="calculator-items" aria-live="polite"></div>
      <section class="calculator-grand-summary" aria-labelledby="calculator-summary-title">
        <h2 id="calculator-summary-title">${escapeHtml(translate("Grand Total Summary"))}</h2>
        <dl>
          <div><dt>${escapeHtml(translate("Total Quantity"))}</dt><dd id="calculator-total-quantity">0</dd></div>
          <div><dt>${escapeHtml(translate("Overall Original Price"))}</dt><dd id="calculator-original-total">$0.00</dd></div>
          <div><dt>${escapeHtml(translate("Overall Discount % / Amount"))}</dt><dd id="calculator-discount-total">0.00% / $0.00</dd></div>
          <div class="calculator-grand-final"><dt>${escapeHtml(translate("Overall Final Price"))}</dt><dd id="calculator-final-total">$0.00</dd></div>
        </dl>
      </section>
    </section>
  </div>`;
}

export function bindSidebarPageLayout() {
  const layout = document.querySelector(".calculator-layout");
  if (!layout) return;
  bindSidebarItemSelection();
  const toggle = layout.querySelector("#calculator-sidebar-toggle");
  const sidebar = layout.querySelector(".site-sidebar");
  if (window.matchMedia("(max-width: 760px)").matches) toggle.setAttribute("aria-expanded", "false");
  toggle.addEventListener("click", () => {
    const mobile = window.matchMedia("(max-width: 760px)").matches;
    const expanded = mobile ? !sidebar.classList.contains("open") : !layout.classList.contains("sidebar-collapsed");
    if (mobile) {
      sidebar.classList.toggle("open", expanded);
      layout.classList.toggle("sidebar-open", expanded);
    } else {
      layout.classList.toggle("sidebar-collapsed", !expanded);
    }
    toggle.setAttribute("aria-expanded", String(expanded));
  });
  if (!responsiveBindingsInstalled) {
    window.addEventListener("resize", () => {
      const mobile = window.matchMedia("(max-width: 760px)").matches;
      const currentLayout = document.querySelector(".calculator-layout");
      const currentSidebar = currentLayout?.querySelector(".site-sidebar");
      const currentToggle = currentLayout?.querySelector("#calculator-sidebar-toggle");
      currentSidebar?.classList.remove("open");
      currentLayout?.classList.remove("sidebar-open");
      if (currentToggle && currentLayout) currentToggle.setAttribute("aria-expanded", String(mobile ? false : !currentLayout.classList.contains("sidebar-collapsed")));
    }, { passive: true });
    document.addEventListener("click", (event) => {
      if (!event.target.closest("[data-calculator-item]") || !window.matchMedia("(max-width: 760px)").matches) return;
      const currentLayout = document.querySelector(".calculator-layout");
      currentLayout?.querySelector(".site-sidebar")?.classList.remove("open");
      currentLayout?.classList.remove("sidebar-open");
      currentLayout?.querySelector("#calculator-sidebar-toggle")?.setAttribute("aria-expanded", "false");
    });
    responsiveBindingsInstalled = true;
  }
}
