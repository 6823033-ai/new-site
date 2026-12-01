import { renderNavbar } from "./components/navbar.js";
import { renderFooter } from "./components/footer.js";
import { initLanguage } from "./i18n.js";
import { initSavedItems } from "./components/savedItems.js";
import { initPriceCalculator } from "./components/priceCalculator.js";
import { initContextualItemSearch } from "./components/contextualItemSearch.js";
import { initRouter } from "./router.js";

document.getElementById("navbar").innerHTML = renderNavbar();
document.getElementById("footer").innerHTML = renderFooter();
initLanguage();
initSavedItems();
initPriceCalculator();
initContextualItemSearch();
initRouter();
