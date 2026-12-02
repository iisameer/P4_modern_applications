import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import FoodCard from '../FoodCard/FoodCard';
import { foods, foodImage } from '../../data/foods';

const slides = [
  { eyebrow: 'A LITTLE HUNGER. A LOT OF POSSIBILITIES.', title: <>Your next happy<br />bite is <em>right here.</em></>, description: 'From comfort classics to new cravings, discover food that makes your day a little more delicious.', image: 'photo-1633945274405-b6c8069047b0', alt: 'A freshly prepared bowl of aromatic biryani', tag: 'Made for your cravings', dish: 'Happiness, served fresh', note: 'Your favourites are just a few clicks away.' },
  { eyebrow: 'FRESH INGREDIENTS. BIG FLAVOURS.', title: <>Good greens.<br /><em>Great cravings.</em></>, description: 'Colourful bowls, creamy paneer, and cheesy favourites. Discover the delicious side of vegetarian.', image: 'photo-1512621776951-a57141f2eefd', alt: 'A colourful fresh vegetarian bowl', tag: 'Fresh, green & delicious', dish: 'A fresh kind of favourite', note: 'A little goodness in every single bite.' },
  { eyebrow: 'FOR THE LOVE OF COMFORT FOOD.', title: <>Big flavour.<br /><em>Zero boring bites.</em></>, description: 'Golden crusts and melty cheese. Bring a little extra joy to your table with a crowd-pleasing classic.', image: 'photo-1579751626657-72bc17010498', alt: 'Freshly baked pizza with tomato and basil', tag: 'Your comfort food era', dish: 'Better together. Better cheesy.', note: 'Because every day deserves a delicious ending.' },
];

export default function Home({ cart, changeQuantity }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [query, setQuery] = useState('');
  const [loginSuccess, setLoginSuccess] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!location.state?.loginSuccess) return;
    setLoginSuccess(true);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, [paused]);

  function search(event) {
    event.preventDefault();
    navigate(`/food${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ''}`);
  }

  return (
    <>
      {loginSuccess && <div className="container pt-3"><div className="alert alert-success mb-0" role="status">Login successful! Welcome back. This demo does not authenticate accounts.</div></div>}
      <section className="hero-section">
        <div className="container">
          <div className="carousel hero-carousel" aria-roledescription="carousel" aria-label="Discover your next favourite meal" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)}>
            <div className="carousel-inner">
            {slides.map((slide, index) => (
              <div key={slide.image} className={`carousel-item ${active === index ? 'active' : ''}`}>
                <div className="row align-items-center g-4">
                  <div className="col-lg-6 hero-copy">
                    <p className="eyebrow"><span />{slide.eyebrow}</p>
                    <h1>{slide.title}</h1>
                    <p className="hero-description">{slide.description}</p>
                    <Link to={index === 1 ? '/veg' : '/food'} className="btn btn-brand hero-cta">Explore the menu <span aria-hidden="true">&#8599;</span></Link>
                    <div className="hero-trust"><span className="trust-stars" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span><span>Good food. Better moods.</span></div>
                  </div>
                  <div className="col-lg-6">
                    <div className="hero-visual">
                      <div className="hero-image" style={{ backgroundImage: `url("${foodImage(slide.image, 1000)}")` }} role="img" aria-label={slide.alt} />
                      <span className="floating-tag"><span aria-hidden="true">&#10003;</span> {slide.tag}</span>
                      <div className="hero-image-caption"><small>A TASTE OF SOMETHING GOOD</small><h2>{slide.dish}</h2><p>{slide.note}</p></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            </div>
            <div className="carousel-navigation">
              <div className="slide-dots">{slides.map((_, index) => <button key={index} className={index === active ? 'selected' : ''} onClick={() => setActive(index)} aria-label={`Show slide ${index + 1}`} aria-current={index === active ? 'true' : undefined} />)}</div>
              <div className="d-flex gap-2">
                <button className="carousel-arrow pause-button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>{paused ? '\u25b6' : '\u2016'}</button>
                <button className="carousel-arrow" onClick={() => setActive((active + slides.length - 1) % slides.length)} aria-label="Previous slide">&#8592;</button>
                <button className="carousel-arrow" onClick={() => setActive((active + 1) % slides.length)} aria-label="Next slide">&#8594;</button>
              </div>
            </div>
          </div>
          <form className="search-bar" onSubmit={search} role="search">
            <span className="search-location d-none d-md-block"><span aria-hidden="true">&#9673;</span> Bengaluru <small>India</small></span>
            <label htmlFor="home-search" className="visually-hidden">Search dishes, restaurants, or cuisines</label>
            <span className="search-icon" aria-hidden="true">&#9906;</span>
            <input id="home-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="What are you craving today?" />
            <button type="submit" className="btn btn-brand">Find food <span className="d-none d-sm-inline" aria-hidden="true">&#8594;</span></button>
          </form>
        </div>
      </section>

      <section className="container section-space">
        <div className="section-heading"><div><p className="eyebrow">FOLLOW YOUR CRAVINGS</p><h2>Something for every appetite<span>.</span></h2></div><p>Whatever your mood, we've got your food.</p></div>
        <div className="row g-4">
          {[{ to: '/veg', title: 'All things green', text: 'Fresh, flavourful & entirely vegetarian', image: 'photo-1512621776951-a57141f2eefd', className: 'veg-category', label: 'Explore veg' }, { to: '/nonveg', title: 'For the meat lovers', text: 'Bold bites. Unforgettable flavours.', image: 'photo-1532550907401-a500c9a57435', className: 'nonveg-category', label: 'Explore non-veg' }].map((category) => (
            <div className="col-md-6" key={category.to}>
              <Link to={category.to} className={`category-card ${category.className}`}>
                <div><small>CURATED FOR YOU</small><h3>{category.title}</h3><p>{category.text}</p><strong>{category.label} <span aria-hidden="true">&#8594;</span></strong></div>
                <img src={foodImage(category.image, 400)} alt="" loading="lazy" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="container section-space pt-0">
        <div className="section-heading"><div><p className="eyebrow">THE CROWD FAVOURITES</p><h2>Great food, on repeat<span>.</span></h2></div><Link className="text-link" to="/food">View all food <span aria-hidden="true">&#8594;</span></Link></div>
        <div className="row g-4">{foods.slice(0, 4).map((food) => <div key={food.id} className="col-sm-6 col-xl-3"><FoodCard food={food} quantity={cart[food.id]} changeQuantity={changeQuantity} /></div>)}</div>
      </section>
      <section className="container mb-5">
        <div className="good-food-banner"><span className="banner-symbol" aria-hidden="true">&#9825;</span><div><h2>A good day starts with good food.</h2><p>Find a new favourite. Make a little moment. Enjoy every bite.</p></div><Link className="btn btn-dark" to="/food">Let's eat <span aria-hidden="true">&#8594;</span></Link></div>
      </section>
    </>
  );
}
