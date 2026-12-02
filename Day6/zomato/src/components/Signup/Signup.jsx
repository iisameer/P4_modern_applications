import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../AuthLayout/AuthLayout';

export default function Signup() {
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const invalidFields = Array.from(form.elements).filter(
      (field) => field.willValidate && !field.validity.valid,
    );

    setErrors(Object.fromEntries(invalidFields.map((field) => [field.id, field.validationMessage])));
    if (invalidFields.length > 0) {
      invalidFields[0].focus();
      return;
    }

    setSubmitted(true);
    form.reset();
  }

  function updateField(event) {
    const field = event.target;
    setSubmitted(false);
    if (field.willValidate) {
      setErrors((current) => ({
        ...current,
        [field.id]: field.validity.valid ? '' : field.validationMessage,
      }));
    }
  }

  return (
    <AuthLayout>
      <p className="eyebrow">COME FOR THE FOOD. STAY FOR THE JOY.</p>
      <h1>Join the good side<span>.</span></h1>
      <p className="text-secondary mb-4">Your delicious little journey starts here.</p>
      <div className="alert alert-light border demo-note">Demo form only. No account is created or data saved. Please don't use a real password.</div>
      {submitted && <div className="alert alert-success" role="status">Your signup form passed validation. Account creation needs an authentication backend.</div>}
      <form noValidate onSubmit={submit} onChange={updateField}>
        <div className="mb-3">
          <label className="form-label" htmlFor="signup-name">Full name</label>
          <input id="signup-name" className={`form-control${errors['signup-name'] ? ' is-invalid' : ''}`} aria-describedby="signup-name-error" aria-invalid={Boolean(errors['signup-name'])} placeholder="Your name" autoComplete="name" required minLength={2} maxLength={100} pattern=".*\S.*" title="Enter your name, not just spaces." />
          <div id="signup-name-error" className={`invalid-feedback${errors['signup-name'] ? ' d-block' : ''}`} aria-live="polite">{errors['signup-name']}</div>
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="signup-email">Email address</label>
          <input id="signup-email" className={`form-control${errors['signup-email'] ? ' is-invalid' : ''}`} aria-describedby="signup-email-error" aria-invalid={Boolean(errors['signup-email'])} type="email" placeholder="you@example.com" autoComplete="email" required maxLength={254} />
          <div id="signup-email-error" className={`invalid-feedback${errors['signup-email'] ? ' d-block' : ''}`} aria-live="polite">{errors['signup-email']}</div>
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="signup-password">Password</label>
          <div className="input-group">
            <input id="signup-password" className={`form-control${errors['signup-password'] ? ' is-invalid' : ''}`} aria-describedby="signup-password-error" aria-invalid={Boolean(errors['signup-password'])} type={showPassword ? 'text' : 'password'} placeholder="At least 8 characters" autoComplete="new-password" minLength={8} maxLength={128} required />
            <button className="btn btn-outline-secondary" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button>
          </div>
          <div id="signup-password-error" className={`invalid-feedback${errors['signup-password'] ? ' d-block' : ''}`} aria-live="polite">{errors['signup-password']}</div>
        </div>
        <div className="form-check mb-4">
          <input className={`form-check-input${errors['signup-consent'] ? ' is-invalid' : ''}`} aria-describedby="signup-consent-error" aria-invalid={Boolean(errors['signup-consent'])} type="checkbox" id="signup-consent" required />
          <label className="form-check-label demo-note" htmlFor="signup-consent">I understand this is a learning demo, not a real food ordering or account service.</label>
          <div id="signup-consent-error" className={`invalid-feedback${errors['signup-consent'] ? ' d-block' : ''}`} aria-live="polite">{errors['signup-consent']}</div>
        </div>
        <button className="btn btn-brand w-100 py-3" type="submit">Create account <span aria-hidden="true">&#8594;</span></button>
      </form>
      <p className="auth-switch">Already part of the table? <Link to="/login">Log in</Link></p>
    </AuthLayout>
  );
}
