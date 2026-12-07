# Market Viewer

React and Vite version of the CS2 and Dota 2 market viewer. The site uses the local JSON snapshots in `data/` and the existing artwork in `assets/`.

## Run locally

```sh
npm install
npm run dev
```

Open the URL printed by Vite. The app has three entry pages: `index.html` for CS2, `dota.html` for Dota 2, and `news.html` for news. Create a production build with `npm run build`; preview it with `npm run preview`.

## Features

- Search and browse market listings, open item details, and save items.
- Add listings to the price calculator and apply the quantity discount.
- Filter news by game and save stories.
- Responsive layout with reduced-motion friendly ambient art.
