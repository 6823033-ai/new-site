import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Search, ArrowDown, ArrowUpRight, X, Star, Menu, Newspaper, Gamepad2, SlidersHorizontal, ChevronDown } from 'lucide-react';
import './style.css';
import { loadCatalog, localAsset } from './catalog.js';

const PLACEHOLDER = localAsset('assets/item-placeholder.svg');
const SAVED_KEY = 'market-viewer-saved-items';
const formatMoney = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(String(value ?? '').replace(/[^\d.-]/g, '')) || 0);
const priceValue = (value) => Number(String(value ?? '').replace(/[^\d.-]/g, '')) || 0;
const savedKey = (item, game = 'cs') => item?.title ? `news:${item.title}` : `${item?.game || game}:${item?.market_hash_name || item?.marketHashName || item?.name || ''}`;
function readSavedItems() {
  const found = [];
  for (const key of [SAVED_KEY, 'market-saved-items']) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(parsed)) found.push(...parsed.filter(item => item && (typeof item.name === 'string' || typeof item.title === 'string')));
    } catch { /* Ignore malformed saved state and recover from other known key. */ }
  }
  return [...new Map(found.map(item => [savedKey(item), item])).values()];
}

function useGame() { return window.location.pathname.toLowerCase().includes('dota') ? 'dota' : 'cs'; }
function App() {
  const game = useGame();
  const isNews = window.location.pathname.endsWith('news.html');
  const [route, setRoute] = useState(location.hash.slice(1) || '/home');
  const [items, setItems] = useState([]);
  const [news, setNews] = useState([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [saved, setSaved] = useState(readSavedItems);
  const [calc, setCalc] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [language, setLanguage] = useState(() => localStorage.getItem('market-viewer-locale') || 'EN');
  const [error, setError] = useState('');
  const [isSample, setIsSample] = useState(false);
  useEffect(() => { const change = () => setRoute(location.hash.slice(1) || '/home'); addEventListener('hashchange', change); return () => removeEventListener('hashchange', change); }, []);
  useEffect(() => {
    let cancelled = false;
    setError('');
    if (isNews) {
      fetch(`${import.meta.env.BASE_URL}data/news.json`).then(r => { if (!r.ok) throw Error(`News could not be loaded (${r.status}).`); return r.json(); }).then(data => { if (!cancelled) setNews(data); }).catch(e => { if (!cancelled) setError(e.message); });
      return () => { cancelled = true; };
    }
    loadCatalog(game).then(({items: catalog, sample}) => {
      if (cancelled) return;
      setItems(catalog.map(item => ({ ...item, game })));
      setIsSample(sample);
    }).catch(e => { if (!cancelled) setError(e.message); });
    return () => { cancelled = true; };
  }, [game, isNews]);
  useEffect(() => { try { localStorage.setItem(SAVED_KEY, JSON.stringify(saved)); } catch { /* Saving remains available for this session if storage is disabled. */ } }, [saved]);
  useEffect(() => { document.body.dataset.game = game === 'dota' ? 'dota' : ''; document.body.classList.toggle('calculation-page', route === '/calculation'); }, [game, route]);
  const visible = useMemo(() => items.filter(item => item.name.toLowerCase().includes(query.toLowerCase())), [items, query]);
  const toggleSaved = (item) => setSaved(curr => curr.some(x => savedKey(x, game) === savedKey(item, game)) ? curr.filter(x => savedKey(x, game) !== savedKey(item, game)) : [...curr, item.title ? item : { ...item, game }]);
  const isSaved = (item) => saved.some(entry => savedKey(entry, game) === savedKey(item, game));
  const addCalc = (item) => setCalc(curr => [...curr, { ...item, id: crypto.randomUUID(), quantity: 1 }]);

  return <>
    {!isNews && <Header game={game} language={language} setLanguage={setLanguage} query={query} setQuery={setQuery} savedCount={saved.length} />}
    {isNews ? <NewsPage news={news} error={error} filter={filter} setFilter={setFilter} saved={saved} toggleSaved={toggleSaved} savedCount={saved.length} /> : <main>
      {route === '/saved' ? <SavedPage saved={saved} removeSaved={toggleSaved} open={setSelected} isSaved={isSaved} /> : route === '/about' ? <About /> : route === '/calculation' ? <Calculator items={items} calc={calc} setCalc={setCalc} open={setSelected} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} game={game} /> : <Home items={items} visible={visible} query={query} setQuery={setQuery} open={setSelected} saved={saved} toggleSaved={toggleSaved} error={error} game={game} isSample={isSample} />}
    </main>}
    {!isNews && <Footer game={game} />}
    {selected && <ItemDialog item={selected} close={() => setSelected(null)} saved={isSaved(selected)} toggleSaved={() => toggleSaved(selected)} />}
  </>;
}

function Header({ game, language, setLanguage, query, setQuery, savedCount }) {
  return <header className="site-header"><a className="brand" href="#/home">{game === 'dota' ? 'Dota 2' : 'CS2'} <b>Market Viewer</b></a><div className="game-switch"><a className={game === 'cs' ? 'active' : ''} href="./index.html">CS2</a><a className={game === 'dota' ? 'active' : ''} href="./dota.html">Dota 2</a></div><nav className="site-navigation"><a href="#/home">Home</a><a href="#/items">All items</a><a href="#/calculation">Calculator</a><a href="#/saved">Saved <span className="saved-count">{savedCount}</span></a><a href="#/about">About</a><a href="./news.html">News</a></nav><label className="header-search"><Search size={15}/><input aria-label="Search items" placeholder="Search items" value={query} onChange={e => { setQuery(e.target.value); if (location.hash !== '#/items') location.hash = '/items'; }} /></label><select aria-label="Language" className="language-select" value={language} onChange={e => { setLanguage(e.target.value); localStorage.setItem('market-viewer-locale', e.target.value); }}><option value="EN">EN</option><option value="MN">MN</option><option value="ZH">中文</option></select></header>;
}

function Home({ items, visible, query, setQuery, open, saved, toggleSaved, error, game, isSample }) {
  const sorted = [...items].sort((a,b) => priceValue(b.price)-priceValue(a.price));
  const hero = items.slice(0, 8);
  return <>
    <div className="ambient-art" aria-hidden="true">{Array.from({length:6},(_,i)=><img key={i} className="ambient-icon" src={`/assets/ambient/${game === 'dota' ? (i%2?'dota-item.svg':'dota-tower.svg') : (i%2?'cs-rifle.svg':'cs-knife.svg')}`} />)}</div>
    <section className="hero"><div className="hero-copy"><p className="eyebrow">THE COMMUNITY MARKET, IN FOCUS</p><h1>Find your next<br/><em>favorite item.</em></h1><p>Browse a locally saved snapshot of {game === 'dota' ? 'Dota 2' : 'Counter-Strike 2'} market listings.</p><a className="cta" href="#/items">Explore all items <ArrowDown size={15}/></a><div className="hero-proof"><span><i></i> Local market snapshot</span><span>{items.length.toLocaleString()} listings</span></div></div><div className="hero-visual"><div className="visual-glow"></div><div className="hero-stack">{hero.slice(0,4).map((item,i)=><button key={item.name} className={`hero-float float-${i}`} onClick={()=>open(item)}><img src={item.imageUrl || PLACEHOLDER}/><span>{item.name}</span><b>{item.price}</b></button>)}</div><div className="hero-orbit orbit-one"></div><div className="hero-orbit orbit-two"></div><span className="visual-label">MARKET / {game === 'dota' ? 'DOTA 2' : 'CS2'}</span></div></section>
    {error ? <section className="catalog"><div className="state error"><h2>Listings could not be loaded</h2><p>{error}</p><button className="retry-button" onClick={()=>location.reload()}>Retry</button></div></section> : <>
      <section className="catalog" aria-labelledby="top-title"><div className="catalog-heading"><div><p className="eyebrow">TOP MARKET PICKS</p><h2 id="top-title">Most Expensive</h2><p>The highest priced items in the current collection.</p></div><a href="#/items">View the collection <ArrowUpRight size={15}/></a></div><ItemGrid items={sorted.slice(0,8)} open={open} saved={saved} toggleSaved={toggleSaved}/></section>
      <section className="catalog" id="items"><div className="catalog-heading"><div><p className="eyebrow">LOCAL MARKET SNAPSHOT</p><h2>{query ? 'Search results' : 'Explore items'}</h2><p>Search the collection by item name.</p></div><span>{visible.length} items found</span></div>{isSample && <div className="sample-notice" role="status"><strong>Sample data:</strong> the CS2 market snapshot is empty, so illustrative item names and prices are shown.</div>}<label className="catalog-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by name…"/><span>{visible.length} results</span></label>{visible.length ? <ItemGrid items={visible} open={open} saved={saved} toggleSaved={toggleSaved}/> : <div className="state"><h2>No items found</h2><p>Try another item name.</p></div>}</section>
    </>}
  </>;
}

function ItemGrid({ items, open, saved, toggleSaved }) { return <div className="item-grid">{items.map(item=><ItemCard key={item.name} item={item} open={()=>open(item)} saved={saved.some(x=>savedKey(x, item.game)===(item.game||'cs')+':'+(item.market_hash_name||item.marketHashName||item.name))} toggleSaved={()=>toggleSaved(item)}/>)}</div>; }
function ItemCard({ item, open, saved, toggleSaved }) { return <article className="item-card modern-card"><button className="card-open" onClick={open} aria-label={`View details for ${item.name}`}><div className="item-art"><img src={item.imageUrl || PLACEHOLDER} loading="lazy" onError={e=>e.currentTarget.src=PLACEHOLDER}/><span className="card-view">View item <ArrowUpRight size={14}/></span></div><div className="item-details"><small>{item.type || item.rarity || 'MARKET ITEM'}</small><h3 title={item.name}>{item.name}</h3><div className="item-meta"><strong>{item.price}</strong><span>{Number(item.quantity||0).toLocaleString()} listed</span></div></div></button><button className={`save-chip ${saved?'saved':''}`} aria-label={saved?'Remove saved item':'Save item'} aria-pressed={saved} onClick={toggleSaved}><Star size={15} fill={saved?'currentColor':'none'}/></button></article>; }

function ItemDialog({ item, close, saved, toggleSaved }) { useEffect(()=>{ const fn=e=>e.key==='Escape'&&close(); window.addEventListener('keydown',fn); return()=>window.removeEventListener('keydown',fn); },[close]); return <div className="backdrop" onMouseDown={e=>e.target===e.currentTarget&&close()}><section className="modal modern-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="close" onClick={close} aria-label="Close"><X/></button><div className="modal-showcase"><p className="eyebrow">MARKET ITEM</p><h2 id="modal-title">{item.name}</h2><img className="modal-img" src={item.imageUrl||PLACEHOLDER} onError={e=>e.currentTarget.src=PLACEHOLDER}/></div><div className="modal-info-band"><div className="insight-grid"><Insight label="Current price" value={item.price}/><Insight label="Active listings" value={Number(item.quantity||0).toLocaleString()}/><Insight label="Rarity" value={item.rarity||'Unavailable'}/><Insight label="Type" value={item.type||'Unavailable'}/></div><div className="modal-market-action"><button className="save-button" onClick={toggleSaved}>{saved?'★ Saved':'☆ Save item'}</button>{item.marketUrl && <a className="modal-market-link" href={item.marketUrl} target="_blank" rel="noreferrer">View Steam listing <ArrowUpRight size={14}/></a>}</div></div></section></div>; }
function Insight({label,value}) {return <article className="insight-card"><span>{label}</span><strong>{value}</strong></article>;}

function SavedPage({ saved, removeSaved, open, isSaved }) {
  const marketItems = saved.filter(item => typeof item.name === 'string');
  const stories = saved.filter(item => typeof item.title === 'string');
  return <section className="catalog saved-page">
    <div className="catalog-heading"><div><p className="eyebrow">YOUR COLLECTION</p><h1>Saved items</h1><p>Your saved market listings and news stories, stored on this device.</p></div><span>{saved.length} saved</span></div>
    {marketItems.length > 0 ? <ItemGrid items={marketItems.map(item=>({...item,imageUrl:localAsset(item.imageUrl)}))} open={open} saved={saved} toggleSaved={removeSaved}/> : <div className="state saved-empty"><Star size={24}/><h2>No market items saved yet</h2><p>Tap the star on an item card to add it here.</p><a href="#/items">Explore items <ArrowUpRight size={14}/></a></div>}
    {stories.length > 0 && <section className="saved-stories"><h2>Saved stories</h2>{stories.map(story=><article className="news-item modern-news" key={story.title}><a className="news-thumb" href={story.url} target="_blank" rel="noreferrer"><img src={story.image} alt=""/></a><div className="news-copy"><a className="news-title" href={story.url} target="_blank" rel="noreferrer">{story.title}</a><div className="news-meta"><span>{story.author}</span><span>{story.source}</span><time>{story.date}</time></div><button className="news-save saved" onClick={()=>removeSaved(story)}>Remove saved <Star size={15}/></button></div></article>)}</section>}
  </section>;
}

function Calculator({ items, calc, setCalc, open, sidebarOpen, setSidebarOpen, game }) {
 const grouped = items.reduce((acc,item)=>{const key=item.type||item.rarity||'Other items';(acc[key] ||= []).push(item);return acc;},{});
 const update=(id,quantity)=>setCalc(curr=>curr.map(x=>x.id===id?{...x,quantity}:x));
 const totals=calc.reduce((a,x)=>{const orig=priceValue(x.price)*x.quantity, disc=x.quantity>5?orig*.1:0;return {quantity:a.quantity+x.quantity,original:a.original+orig,discount:a.discount+disc};},{quantity:0,original:0,discount:0});
 return <div className={`calculator-layout ${sidebarOpen?'':'sidebar-collapsed'}`}><button className="calculator-sidebar-toggle" onClick={()=>setSidebarOpen(!sidebarOpen)} aria-label="Toggle item categories"><Menu/></button><aside className="site-sidebar"><div className="sidebar-heading"><h2>Browse categories</h2><p>Choose an item to add it to your calculator.</p></div>{Object.entries(grouped).map(([category,group])=><details className="sidebar-category" key={category}><summary>{category}<span className="sidebar-category-count">{group.length}</span></summary><ul>{group.map(item=><li key={item.name}><button className="sidebar-item" onClick={()=>setCalc(c=>[...c,{...item,id:crypto.randomUUID(),quantity:1}])}><span>{item.name}</span><small>{item.price}</small></button></li>)}</ul></details>)}</aside><section className="calculator-main"><div className="calculator-intro"><p className="eyebrow">MARKET PRICE PLANNER</p><h1>Price &amp; Discount Calculator</h1><p>Choose items from the sidebar and adjust quantities to calculate your total.</p></div><div className="calculator-items">{calc.length===0?<p className="calculator-empty">Choose an item from the sidebar to begin.</p>:calc.map(item=>{const original=priceValue(item.price)*item.quantity, discount=item.quantity>5?original*.1:0;return <article className="calculator-item-card" key={item.id}><header className="calculator-item-heading"><h2>{item.name}</h2><button className="calculator-remove" onClick={()=>setCalc(c=>c.filter(x=>x.id!==item.id))}>×</button></header><div className="calculator-table-wrap"><table className="calculator-table calculator-item-table"><thead><tr>{['Unit price','Quantity','Discount','Original subtotal','Discount amount','Final total'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody><tr><td>{item.price}</td><td><input className="calculator-quantity" type="number" min="1" value={item.quantity} onChange={e=>update(item.id,Math.max(1,Number(e.target.value)))}/></td><td>{item.quantity>5?'10%':'0%'}</td><td>{formatMoney(original)}</td><td>{formatMoney(discount)}</td><td className="calculator-item-final">{formatMoney(original-discount)}</td></tr></tbody></table></div></article>})}</div><section className="calculator-grand-summary"><h2>Grand total summary</h2><dl><div><dt>Total quantity</dt><dd>{totals.quantity}</dd></div><div><dt>Original price</dt><dd>{formatMoney(totals.original)}</dd></div><div><dt>Discount / amount</dt><dd>{totals.original?((totals.discount/totals.original)*100).toFixed(2):'0.00'}% / {formatMoney(totals.discount)}</dd></div><div className="calculator-grand-final"><dt>Final price</dt><dd>{formatMoney(totals.original-totals.discount)}</dd></div></dl></section></section></div>;
}

function NewsPage({news,error,filter,setFilter,saved,toggleSaved,savedCount}) { const shown=news.filter(x=>filter==='all'||x.category===filter);return <><header className="news-topbar"><nav className="news-tabs"><button className={`news-tab ${filter==='all'?'active':''}`} onClick={()=>setFilter('all')}>All stories</button><button className={`news-tab ${filter==='CS2'?'active':''}`} onClick={()=>setFilter('CS2')}>CS2</button><button className={`news-tab ${filter==='DOTA2'?'active':''}`} onClick={()=>setFilter('DOTA2')}>Dota 2</button></nav><a className="news-market-link" href="./index.html#/saved">Saved <span className="saved-count">{savedCount}</span></a><a className="news-market-link" href="./index.html">Market <ArrowUpRight size={14}/></a></header><main className="news-list"><div className="news-heading"><p className="eyebrow">THE LATEST</p><h1>Market &amp; esports news</h1><p>Stories and updates from across CS2 and Dota 2.</p></div>{error?<p className="news-error">{error}</p>:shown.map((article,i)=><article className="news-item modern-news" key={`${article.title}-${i}`}><a className="news-thumb" href={article.url} target="_blank" rel="noreferrer"><img src={localAsset(article.image)}/></a><div className="news-copy"><a className="news-title" href={article.url} target="_blank" rel="noreferrer">{article.title}</a><div className="news-tags"><span className="news-tag" data-category={article.category}>{article.category}</span></div><div className="news-meta"><span>{article.author}</span><span>{article.source}</span><time>{article.date}</time></div><button className={`news-save ${saved.some(x=>x.title===article.title)?'saved':''}`} onClick={()=>toggleSaved(article)}>{saved.some(x=>x.title===article.title)?'Saved':'Save'} <Star size={15}/></button></div></article>)}</main></>; }

function About(){return <section className="about-page"><header className="about-hero"><p className="eyebrow">ABOUT THE PROJECT</p><h1>Built for the curious collector.</h1><p>A focused workspace for browsing game items, checking local market snapshots, and planning purchases.</p></header><div className="about-grid"><article className="about-card"><span className="about-icon"><Gamepad2/></span><h2>Project overview</h2><p>Explore CS2 and Dota 2 listings, inspect item details, and compare your planned basket in one place.</p></article><article className="about-card"><span className="about-icon"><SlidersHorizontal/></span><h2>Market tools</h2><p>Search snapshots by name, save interesting finds, and calculate quantity discounts before you buy.</p></article><article className="about-card"><span className="about-icon"><Newspaper/></span><h2>Made for fans</h2><p>A student project about game economies, useful interfaces, and the communities around them.</p></article></div></section>;}
function Footer({game}){return <footer><div className="footer-main"><div><a className="brand" href="#/home">{game==='dota'?'Dota 2':'CS2'} <b>Market Viewer</b></a><p>A focused way to explore game market items.</p></div><div><h2>Explore</h2><a href="#/home">Home</a><a href="#/items">All items</a><a href="#/calculation">Calculator</a></div><div><h2>Discover</h2><a href="./news.html">News</a><a href="#/about">About the project</a></div></div><p className="disclaimer">Item data from Steam Community Market. This site is not affiliated with Valve or any marketplace.</p><div className="footer-bottom">© {new Date().getFullYear()} {game==='dota'?'Dota 2':'CS2'} Market Viewer <a href="#/home">Back to top ↑</a></div></footer>;}

createRoot(document.getElementById('root')).render(<App/>);
