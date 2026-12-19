import { useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isRegister) await register(form);
      else await login({ email: form.email, password: form.password });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <section className="auth-aside">
        <Logo size={34} />
        <h1>Every application, one clear path.</h1>
        <p>
          Keep roles moving from wishlist to offer, and let a model running on your own machine
          read job descriptions, suggest interview questions and draft cover letters.
        </p>
        <ul className="auth-points">
          <li>Drag applications between stages</li>
          <li>AI that never leaves your laptop</li>
          <li>Notes, links and salary in one place</li>
        </ul>
      </section>

      <section className="auth-panel">
        <form onSubmit={submit} className="auth-form" noValidate>
          <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
          {error && <div className="alert" role="alert">{error}</div>}

          {isRegister && (
            <label className="field">
              <span>Name</span>
              <input value={form.name} onChange={set('name')} autoComplete="name" required />
            </label>
          )}
          <label className="field">
            <span>Email</span>
            <input type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={form.password}
              onChange={set('password')}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              placeholder={isRegister ? 'At least 8 characters' : ''}
              required
            />
          </label>

          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'}
          </button>
          <p className="auth-switch">
            {isRegister ? 'Already have an account?' : 'New to JobTrail?'}{' '}
            <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
