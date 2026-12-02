import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../AuthLayout/AuthLayout';

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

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

    form.reset();
    navigate('/', { state: { loginSuccess: true } });
  }

  function updateField(event) {
    const field = event.target;
    if (field.willValidate) {
      setErrors((current) => ({
        ...current,
        [field.id]: field.validity.valid ? '' : field.validationMessage,
      }));
    }
  }

  return (
    <AuthLayout>
      <p className="eyebrow">YOUR TABLE IS WAITING</p>
      <h1>Welcome back<span>.</span></h1>
      <p className="text-secondary mb-4">A little login. A whole lot of delicious.</p>
      <div className="alert alert-light border demo-note">Demo form only. No account is authenticated or data sent. Please don't use a real password.</div>
      <form noValidate onSubmit={submit} onChange={updateField}>
        <div className="mb-3">
          <label className="form-label" htmlFor="login-email">Email address</label>
          <input id="login-email" className={`form-control${errors['login-email'] ? ' is-invalid' : ''}`} aria-describedby="login-email-error" aria-invalid={Boolean(errors['login-email'])} type="email" placeholder="you@example.com" autoComplete="email" required maxLength={254} />
          <div id="login-email-error" className={`invalid-feedback${errors['login-email'] ? ' d-block' : ''}`} aria-live="polite">{errors['login-email']}</div>
        </div>
        <div className="mb-4">
          <label className="form-label" htmlFor="login-password">Password</label>
          <div className="input-group">
            <input id="login-password" className={`form-control${errors['login-password'] ? ' is-invalid' : ''}`} aria-describedby="login-password-error" aria-invalid={Boolean(errors['login-password'])} type={showPassword ? 'text' : 'password'} placeholder="Enter your demo password" autoComplete="current-password" required />
            <button className="btn btn-outline-secondary" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button>
          </div>
          <div id="login-password-error" className={`invalid-feedback${errors['login-password'] ? ' d-block' : ''}`} aria-live="polite">{errors['login-password']}</div>
        </div>
        <button className="btn btn-brand w-100 py-3" type="submit">Log in <span aria-hidden="true">&#8594;</span></button>
      </form>
      <p className="auth-switch">New around here? <Link to="/signup">Create an account</Link></p>
    </AuthLayout>
  );
}
