import { translate } from "../i18n.js";

export function renderNavbar() {
  const isDota = document.body.dataset.game === "dota";
  return `<header class="site-header">
    <a class="brand" href="#/home">${isDota ? "Dota 2" : "CS2"} <b>Market Viewer</b></a>
    <div class="game-switch" role="group" aria-label="Choose a game">
      <a class="${isDota ? "" : "active"}" href="./index.html" ${isDota ? "" : 'aria-current="page"'}>CS</a>
      <a class="${isDota ? "active" : ""}" href="./dota.html" ${isDota ? 'aria-current="page"' : ""}>Dota</a>
    </div>
    <nav class="site-navigation" aria-label="Main navigation">
      <a href="#/home">${translate("Home")}</a><a href="#/items">${translate("All Items")}</a><a href="#/calculation">${translate("Calculator")}</a><a href="#/about">${translate("About")}</a><a href="./news.html">${translate("News")}</a>
    </nav>
    <div class="header-search-control"><label class="header-search">⌕ <input id="header-search" type="search" placeholder="Search items" aria-label="Search items"></label><div id="header-search-results" class="header-search-results" hidden></div></div>
  </header>`;
}
