export function renderHomePage() {
  const isDota = document.body.dataset.game === "dota";
  const gameName = isDota ? "Dota 2" : "Counter-Strike 2";
  return `<section id="top-search-results" class="top-search-results catalog" aria-live="polite" hidden></section>
  <div class="ambient-art" aria-hidden="true">${Array.from({ length: 6 }, (_, index) => {
    const file = isDota ? (index % 2 ? "dota-item.svg" : "dota-tower.svg") : (index % 2 ? "cs-rifle.svg" : "cs-knife.svg");
    return `<img class="ambient-icon" src="./assets/ambient/${file}" alt="">`;
  }).join("")}</div>
  <section class="hero" id="home"><div class="hero-copy"><p class="eyebrow">THE COMMUNITY MARKET, IN FOCUS</p><h1>Find your next<br><em>favorite item.</em></h1><p>Browse a locally saved snapshot of ${gameName} market listings.</p><a class="cta" href="#/items">Explore all items ↓</a></div><div id="hero-rails" class="hero-rails"></div></section>
  <section id="most-expensive" class="catalog" aria-labelledby="most-expensive-title"><div class="catalog-heading"><div><p class="eyebrow">TOP MARKET PICKS</p><h2 id="most-expensive-title">Most Expensive</h2><p>The highest priced items in the current collection.</p></div></div><div id="most-expensive-results" aria-live="polite"><p class="state">Loading most expensive items…</p></div></section>
  <section id="items" class="catalog"><div class="catalog-heading"><div><p class="eyebrow">LOCAL MARKET SNAPSHOT</p><h2>Explore items</h2><p>Search the collection by item name.</p></div><span id="result-count" aria-live="polite">Loading…</span></div><div id="results"></div></section>
  <div class="backdrop" id="item-modal" hidden><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1"><button class="close" aria-label="Close">×</button><div id="modal-content"></div></section></div>`;
}
