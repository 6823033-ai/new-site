const base = import.meta.env.BASE_URL;

const cardArt = [
  ['AK-47 | Redline', 'ak47-redline.png'],
  ['AWP | Asiimov', 'awp-asiimov.png'],
  ['M4A1-S | Printstream', 'm4a1s-printstream.png'],
  ['Glock-18 | Vogue', 'glock18-vogue.png'],
  ['USP-S | Kill Confirmed', 'usp-s-kill-confirmed.png'],
  ['Desert Eagle | Printstream', 'desert-eagle-printstream.png'],
  ['P250 | See Ya Later', 'p250-see-ya-later.png'],
  ['AK-47 | Neon Rider', 'ak47-neon-rider.png'],
  ['M4A4 | Neo-Noir', 'm4a4-neo-noir.png'],
  ['AWP | Hyper Beast', 'awp-hyper-beast.png'],
  ['Karambit | Doppler', 'karambit-doppler.png'],
  ['Butterfly Knife | Fade', 'butterfly-knife-fade.png'],
  ['M9 Bayonet | Crimson Web', 'm9-bayonet-crimson-web.png'],
  ['Driver Gloves | Snow Leopard', 'driver-gloves-snow-leopard.png'],
  ['Sport Gloves | Vice', 'sport-gloves-vice.png'],
  ['AK-47 | Slate', 'ak47-slate.png'],
  ['AWP | Redline', 'awp-redline.png'],
  ['M4A1-S | Decimator', 'm4a1s-decimator.png'],
  ['USP-S | Cortex', 'usp-s-cortex.png'],
  ['Revolution Case', 'revolution-case.png'],
];

export function localAsset(path) {
  if (!path) return `${base}assets/item-placeholder.svg`;
  const normalized = String(path).replace(/^\.\//, '').replace(/^\//, '');
  return `${base}${normalized}`;
}

export async function loadCatalog(game) {
  const file = game === 'dota' ? 'dota-items.json' : 'items.json';
  const response = await fetch(`${base}data/${file}`);
  if (!response.ok) throw new Error(`Could not load ${file} (${response.status}).`);
  const items = await response.json();
  if (!Array.isArray(items)) throw new Error(`${file} must contain a list of items.`);

  let catalog = items;
  let sample = false;
  if (catalog.length === 0 && game !== 'dota') {
    const sampleResponse = await fetch(`${base}data/items.sample.json`);
    if (!sampleResponse.ok) throw new Error(`Market snapshot is empty and sample data could not be loaded (${sampleResponse.status}).`);
    catalog = await sampleResponse.json();
    sample = true;
  }

  if (catalog.some(item => !item || typeof item.name !== 'string')) {
    throw new Error('The market data contains an invalid item. Each item needs a name.');
  }

  return {
    sample,
    items: catalog.map(item => {
      const art = cardArt.find(([name]) => item.name.includes(name))?.[1];
      return {
        ...item,
        imageUrl: art ? `${base}assets/cards/${art}` : localAsset(item.imageUrl),
      };
    }),
  };
}
