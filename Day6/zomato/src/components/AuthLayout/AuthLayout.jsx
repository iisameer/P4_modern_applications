import { foodImage } from '../../data/foods';

export default function AuthLayout({ children }) {
  return (
    <section className="container auth-section">
      <div className="row g-0 auth-panel">
        <div className="col-lg-6 auth-art" style={{ backgroundImage: `linear-gradient(0deg, rgba(38, 20, 15, .86), rgba(38, 20, 15, .1)), url("${foodImage('photo-1579751626657-72bc17010498', 1000)}")` }}>
          <span className="auth-art-tag">A WORLD OF FLAVOUR AWAITS</span>
          <div><h2>Good food.<br />Great company.<br /><em>You're invited.</em></h2><p>Your next favourite meal is closer than you think.</p></div>
        </div>
        <div className="col-lg-6 auth-form-wrapper">{children}</div>
      </div>
    </section>
  );
}
