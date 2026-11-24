'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import './auth.css';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirectUrl') || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [previewAvailable, setPreviewAvailable] = useState(false);

  useEffect(() => {
    fetch('/api/auth/preview-login')
      .then((r) => r.json())
      .then((d) => setPreviewAvailable(!!d.available))
      .catch(() => {});
  }, []);

  const enterPreview = async () => {
    setLoading(true);
    const res = await fetch('/api/auth/preview-login', { method: 'POST' });
    if (res.ok) router.replace(redirectUrl);
    else setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (res.status === 202 || res.ok) {
        router.replace(redirectUrl);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.message || 'Invalid email or password.');
      }
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="authPage">
      <div className="authCard">
        <div className="authLogo">
          <span className="authLogoName">Rushdi Ashique</span>
          <span className="authLogoSub">Admin Portal</span>
        </div>

        <span className="authHeading">Sign in to continue</span>

        <form onSubmit={handleSubmit}>
          {error && <div className="authError">{error}</div>}

          <div className="authField">
            <label className="authFieldLabel" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="authInput"
              placeholder="rushdi@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="authField">
            <label className="authFieldLabel" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="authInput"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="authBtn" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {previewAvailable && (
          <button type="button" className="authBtn" style={{ marginTop: 12, background: '#2f5b4e' }} onClick={enterPreview} disabled={loading}>
            Enter preview dashboard (sample data)
          </button>
        )}

        <div className="authLinkRow">
          <Link href="/forgot-password" className="authLink">
            Forgot password?
          </Link>
        </div>
      </div>
    </div>
  );
}
