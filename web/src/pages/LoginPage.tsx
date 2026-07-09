import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import { Alert } from '../components/Alert';
import { Field } from '../components/Field';
import { extractErrorMessage } from '../data/httpClient';
import { useAuthStore } from '../state/authStore';

export function LoginPage() {
  const login = useAuthStore(state => state.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your email and password');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-visual" aria-hidden={false}>
        <div className="auth-visual-content">
          <div className="auth-visual-brand">
            <span className="brand-mark">S</span>
            <span className="brand-word">Sterick</span>
          </div>
          <h1>Invoices that feel finished.</h1>
          <p>A calm workspace for freelancers who want to get paid without the clutter.</p>
        </div>
        <div className="auth-visual-footer">
          <div className="auth-stat">
            <strong>PDF</strong>
            <span>Branded downloads</span>
          </div>
          <div className="auth-stat">
            <strong>Live</strong>
            <span>Status tracking</span>
          </div>
          <div className="auth-stat">
            <strong>Fast</strong>
            <span>Create in minutes</span>
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <h1>Welcome back</h1>
          <p className="auth-tagline">Sign in to continue to your workspace.</p>

          <form onSubmit={handleSubmit} noValidate>
            <Field
              label="Email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@business.com"
              autoComplete="email"
              required
            />
            <Field
              label="Password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Your password"
              autoComplete="current-password"
              required
            />
            {error ? <Alert>{error}</Alert> : null}
            <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="auth-footer">
            New here? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
