import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import { Alert } from '../components/Alert';
import { Field } from '../components/Field';
import { extractErrorMessage } from '../data/httpClient';
import { useAuthStore } from '../state/authStore';

export function RegisterPage() {
  const register = useAuthStore(state => state.register);
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!fullName.trim() || !email.trim() || !password) {
      setError('Name, email and password are required');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await register({
        full_name: fullName.trim(),
        business_name: businessName.trim() || undefined,
        email: email.trim().toLowerCase(),
        password,
      });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-visual">
        <div className="auth-visual-content">
          <div className="auth-visual-brand">
            <span className="brand-mark">S</span>
            <span className="brand-word">Sterick</span>
          </div>
          <h1>Start invoicing in under a minute.</h1>
          <p>Set up your account, add a client, and send your first invoice — without the spreadsheet mess.</p>
        </div>
        <div className="auth-visual-footer">
          <div className="auth-stat">
            <strong>Free</strong>
            <span>To get started</span>
          </div>
          <div className="auth-stat">
            <strong>Secure</strong>
            <span>Session tokens</span>
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <h1>Create account</h1>
          <p className="auth-tagline">Your workspace is one form away.</p>

          <form onSubmit={handleSubmit} noValidate>
            <Field
              label="Full name"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              placeholder="Jane Doe"
              autoComplete="name"
              required
            />
            <Field
              label="Business name"
              value={businessName}
              onChange={e => setBusinessName(e.target.value)}
              placeholder="Jane Studio"
              hint="Optional — shown on invoices"
            />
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
              placeholder="At least 8 characters"
              autoComplete="new-password"
              hint="Minimum 8 characters"
              required
            />
            {error ? <Alert>{error}</Alert> : null}
            <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
              {loading ? 'Creating…' : 'Create account'}
            </button>
          </form>

          <p className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
