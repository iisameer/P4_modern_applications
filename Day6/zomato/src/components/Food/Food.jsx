import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import FoodCard from '../FoodCard/FoodCard';
import { foods } from '../../data/foods';

export default function Food({ category = 'all', cart, changeQuantity }) {
  const [params, setParams] = useSearchParams();
  const query = params.get('search') || '';
  const [sort, setSort] = useState('popular');
  const [cuisine, setCuisine] = useState('All cuisines');
  const heading = category === 'veg' ? 'All green. All delicious.' : category === 'nonveg' ? 'Big flavours for meat lovers.' : 'Find your next favourite.';
  const available = foods.filter((food) => category === 'all' || food.category === category);
  const cuisines = ['All cuisines', ...new Set(available.map((food) => food.cuisine))];
  const results = available.filter((food) =>
    (cuisine === 'All cuisines' || food.cuisine === cuisine) &&
    `${food.name} ${food.restaurant} ${food.cuisine}`.toLowerCase().includes(query.trim().toLowerCase()),
  ).sort((a, b) => sort === 'price-low' ? a.price - b.price : sort === 'price-high' ? b.price - a.price : Number(b.rating) - Number(a.rating));
  const total = foods.reduce((sum, food) => sum + food.price * (cart[food.id] || 0), 0);
  const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);

  return (
    <section className="container menu-page section-space">
      <p className="eyebrow">GOOD FOOD IS ALWAYS A GOOD IDEA</p>
      <h1>{heading}</h1>
      <p className="page-description">Discover dishes you'll love, from kitchens worth coming back to.</p>
      <div className="menu-toolbar">
        <div className="diet-tabs" aria-label="Food category">
          <Link className={category === 'all' ? 'selected' : ''} to="/food" aria-current={category === 'all' ? 'page' : undefined}>All food</Link>
          <Link className={category === 'veg' ? 'selected' : ''} to="/veg" aria-current={category === 'veg' ? 'page' : undefined}><span className="diet-marker veg" /> Veg</Link>
          <Link className={category === 'nonveg' ? 'selected' : ''} to="/nonveg" aria-current={category === 'nonveg' ? 'page' : undefined}><span className="diet-marker nonveg" /> Non-veg</Link>
        </div>
        <div className="row g-2 flex-grow-1 justify-content-end">
          <div className="col-12 col-md-5"><label className="visually-hidden" htmlFor="menu-search">Search food</label><input id="menu-search" className="form-control" type="search" placeholder="Search a dish or restaurant" value={query} onChange={(event) => setParams(event.target.value ? { search: event.target.value } : {}, { replace: true })} /></div>
          <div className="col-6 col-md-3"><label className="visually-hidden" htmlFor="cuisine">Cuisine</label><select id="cuisine" className="form-select" value={cuisine} onChange={(event) => setCuisine(event.target.value)}>{cuisines.map((item) => <option key={item}>{item}</option>)}</select></div>
          <div className="col-6 col-md-4"><label className="visually-hidden" htmlFor="sort">Sort food</label><select id="sort" className="form-select" value={sort} onChange={(event) => setSort(event.target.value)}><option value="popular">Top rated</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></div>
        </div>
      </div>
      <div className="d-flex flex-wrap justify-content-between gap-2 mb-4"><p className="results-count mb-0" aria-live="polite">{results.length} delicious {results.length === 1 ? 'option' : 'options'} to explore</p>{count > 0 && <p className="selection-summary mb-0" aria-live="polite">Your selection: {count} {count === 1 ? 'item' : 'items'} &middot; &#8377;{total} <small>(demo only, no checkout)</small></p>}</div>
      <div className="row g-4">
        {results.map((food) => <div className="col-sm-6 col-xl-3" key={food.id}><FoodCard food={food} quantity={cart[food.id]} changeQuantity={changeQuantity} /></div>)}
      </div>
      {results.length === 0 && <div className="empty-state"><h2>No bites found just yet.</h2><p>Try another dish or clear your filters to find something delicious.</p><button className="btn btn-brand" onClick={() => { setParams({}); setCuisine('All cuisines'); }}>Clear filters</button></div>}
      <p className="demo-note mt-4">Sample menu. Prices, ratings, and delivery times are illustrative; no real orders are placed.</p>
    </section>
  );
}
