'use client';
import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import '../login/auth.css';

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) setStatus('invalid');
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setStatus('loading');
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus('success');
      } else {
        setError(data.message || 'Something went wrong.');
        setStatus('idle');
      }
    } catch {
      setError('Connection error. Please try again.');
      setStatus('idle');
    }
  };

  return (
    <div className="authPage">
      <div className="authCard">
        <div className="authLogo">
          <span className="authLogoName">Rushdi Ashique</span>
          <span className="authLogoSub">Admin Portal</span>
        </div>

        {status === 'invalid' && (
          <div className="authSuccess">
            <span className="authSuccessIcon" style={{ color: '#a93226' }}>
              ✕
            </span>
            <p className="authSuccessTitle">Invalid reset link</p>
            <p className="authSuccessText">
              This reset link is missing or invalid.
            </p>
            <Link href="/forgot-password" className="authLink">
              Request a new link →
            </Link>
          </div>
        )}

        {status === 'success' && (
          <div className="authSuccess">
            <span className="authSuccessIcon">✓</span>
            <p className="authSuccessTitle">Password updated</p>
            <p className="authSuccessText">
              Your password has been changed successfully.
              You can now sign in with your new password.
            </p>
            <button
              className="authBtn"
              onClick={() => router.push('/login')}
              style={{ marginTop: '21px' }}
            >
              Sign In →
            </button>
          </div>
        )}

        {(status === 'idle' || status === 'loading') && token && (
          <>
            <Link href="/login" className="authBack">
              ← Back to login
            </Link>

            <span className="authHeading">Choose a new password</span>

            <form onSubmit={handleSubmit}>
              {error && <div className="authError">{error}</div>}

              <div className="authField">
                <label className="authFieldLabel" htmlFor="password">
                  New password
                </label>
                <input
                  id="password"
                  type="password"
                  className="authInput"
                  placeholder="Min. 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
              </div>

              <div className="authField">
                <label className="authFieldLabel" htmlFor="confirm">
                  Confirm password
                </label>
                <input
                  id="confirm"
                  type="password"
                  className="authInput"
                  placeholder="Repeat new password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  autoComplete="new-password"
                />
              </div>

              <button
                type="submit"
                className="authBtn"
                disabled={status === 'loading'}
              >
                {status === 'loading' ? 'Updating...' : 'Reset Password'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
