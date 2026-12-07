export function renderFooter() {
  const isDota = document.body.dataset.game === "dota";
  const gameName = isDota ? "Dota 2" : "Counter-Strike 2";
  return `<footer id="about">
    <div class="footer-main">
      <div><a class="brand" href="#/home">${isDota ? "Dota 2" : "CS2"} <b>Market Viewer</b></a><p>A focused way to explore ${gameName} market items.</p></div>
      <div><h2>Quick links</h2><a href="#/home">Home</a><a href="#/items">All items</a><a href="#/calculation">Calculator</a><a href="#about">About</a></div>
      <div><h2>Categories</h2>${isDota ? '<a href="#/items">Weapons</a><a href="#/items">Wearables</a><a href="#/items">Towers</a>' : '<a href="#/items">Knives</a><a href="#/items">Rifles</a><a href="#/items">Gloves</a>'}</div>
      <div><h2>About</h2><p>Browse and inspect local listings.</p></div>
    </div>
    <p class="disclaimer">Item data from Steam Community Market. This site is not affiliated with Valve or any marketplace.</p>
    <div class="footer-bottom">© <span id="copyright-year"></span> ${isDota ? "Dota 2" : "CS2"} Market Viewer <a href="#/home">Back to top ↑</a></div>
  </footer>`;
}
