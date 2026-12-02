import { useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import Home from './components/Home/Home';
import Food from './components/Food/Food';
import Veg from './components/Veg/Veg';
import Nonveg from './components/Nonveg/Nonveg';
import Login from './components/Login/Login';
import Signup from './components/Signup/Signup';

export default function App() {
  const [cart, setCart] = useState({});
  const location = useLocation();
  const quantity = Object.values(cart).reduce((sum, count) => sum + count, 0);

  function changeQuantity(id, amount) {
    setCart((current) => ({ ...current, [id]: Math.max(0, (current[id] || 0) + amount) }));
  }

  const foodProps = { cart, changeQuantity };

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar quantity={quantity} />
      <main id="main-content" key={location.pathname} tabIndex="-1">
        <Routes>
          <Route path="/" element={<Home {...foodProps} />} />
          <Route path="/food" element={<Food {...foodProps} />} />
          <Route path="/veg" element={<Veg {...foodProps} />} />
          <Route path="/nonveg" element={<Nonveg {...foodProps} />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="*" element={<div className="container text-center py-5"><h1>That bite went missing.</h1><p>We couldn't find this page.</p><Link className="btn btn-brand" to="/">Back to home</Link></div>} />
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-3">
          <Link className="brand footer-brand" to="/">zomato<span>.</span></Link>
          <p className="mb-0">Good food. Great moments. Delivered with love.</p>
          <span className="footer-note">A learning project, not the official Zomato.</span>
        </div>
      </footer>
    </>
  );
}
