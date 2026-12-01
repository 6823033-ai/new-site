import { translate } from "../i18n.js";

export function renderAboutPage() {
  const app = document.getElementById("app");
  app.innerHTML = `
    <section class="about-page">
      <header class="about-hero">
        <p class="eyebrow">${translate("ABOUT THE PROJECT")}</p>
        <h1>${translate("About")}</h1>
        <p>${translate("A closer look at the CS2 & Dota 2 Market Viewer.")}</p>
      </header>
      <div class="about-grid">
        <article class="about-card">
          <span class="about-icon" aria-hidden="true">◈</span>
          <h2>${translate("Project Overview")}</h2>
          <p>${translate("The CS2 & Dota 2 Market Viewer helps players browse items, check market prices, and calculate discounts in one place.")}</p>
        </article>
        <article class="about-card">
          <span class="about-icon" aria-hidden="true">♙</span>
          <h2>${translate("Team")}</h2>
          <p>${translate("Built as a student project to explore web development, interactive interfaces, and game item markets.")}</p>
          <ul class="about-detail-list">
            <li><strong>${translate("Role")}</strong><span>${translate("Student developer")}</span></li>
            <li><strong>${translate("Project")}</strong><span>CS2 &amp; Dota 2 Market Viewer</span></li>
          </ul>
        </article>
        <article class="about-card">
          <span class="about-icon" aria-hidden="true">⌖</span>
          <h2>${translate("Contact")}</h2>
          <ul class="about-contact-list">
            <li><span aria-hidden="true">⌖</span><span><strong>${translate("Location")}</strong>${translate("Ulaanbaatar, Mongolia")}</span></li>
            <li><span aria-hidden="true">☎</span><span><strong>${translate("Phone")}</strong>${translate("Available on request")}</span></li>
            <li><span aria-hidden="true">✉</span><span><strong>${translate("Email")}</strong>${translate("Available on request")}</span></li>
            <li><span aria-hidden="true">⌘</span><span><strong>GitHub</strong><a href="https://github.com/" target="_blank" rel="noopener noreferrer">GitHub</a></span></li>
          </ul>
        </article>
      </div>
    </section>`;
}