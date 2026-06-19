'use client';
import { useState } from 'react';
import Link from 'next/link';
import '../login/auth.css';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('loading');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setStatus('sent');
      } else {
        const data = await res.json().catch(() => ({}));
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

        <Link href="/login" className="authBack">
          ← Back to login
        </Link>

        {status === 'sent' ? (
          <div className="authSuccess">
            <span className="authSuccessIcon">✓</span>
            <p className="authSuccessTitle">Check your email</p>
            <p className="authSuccessText">
              A reset link has been sent to <strong>{email}</strong>.
              Check your spam folder if you don&apos;t see it within
              a few minutes. The link expires in 1 hour.
            </p>
            <Link href="/login" className="authLink">
              Back to login →
            </Link>
          </div>
        ) : (
          <>
            <span className="authHeading">Reset your password</span>

            <p className="authNote">
              Enter your email address and we&apos;ll send you a
              secure link to reset your password. It expires in 1 hour.
            </p>

            <form onSubmit={handleSubmit}>
              {error && <div className="authError">{error}</div>}
              <div className="authField">
                <label className="authFieldLabel" htmlFor="email">
                  Email address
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
              <button
                type="submit"
                className="authBtn"
                disabled={status === 'loading'}
              >
                {status === 'loading' ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
