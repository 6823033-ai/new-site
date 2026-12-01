import { renderSearchPage } from "./pages/searchPage.js";
import { renderCalculationPage } from "./pages/calculationPage.js";
import { renderAboutPage } from "./pages/aboutPage.js";
import { applyLanguage } from "./i18n.js";

let routeVersion = 0;

export function initRouter() {
  async function renderRoute() {
    const route = window.location.hash;
    if (route && !route.startsWith("#/")) return;
    const version = ++routeVersion;
    document.body.classList.toggle("calculation-page", route === "#/calculation");
    if (route === "#/about") {
      renderAboutPage();
    } else if (route === "#/calculation") {
      await renderCalculationPage();
    } else if (["", "#/", "#/home", "#/items", "#/overview"].includes(route)) {
      await renderSearchPage();
    } else {
      document.getElementById("app").innerHTML = '<section class="state"><h2>Page not found</h2><a href="#/home">Return home</a></section>';
    }
    if (version !== routeVersion) return;
    applyLanguage();
    document.getElementById("copyright-year").textContent = new Date().getFullYear();
    window.dispatchEvent(new CustomEvent("market-viewer:route", { detail: { route: route || "#/home" } }));
  }

  window.addEventListener("hashchange", renderRoute);
  void renderRoute();
}
