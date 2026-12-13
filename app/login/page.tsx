'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../lib/auth';
import { ResolveLogo } from '../components/ResolveLogo';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Animated canvas for left panel
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const draw = (t: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const r = window.devicePixelRatio || 1;

      if (w) {
        if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) {
          canvas.width = w * r;
          canvas.height = h * r;
        }
        ctx.setTransform(r, 0, 0, r, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const end = h * 0.34;
        for (let i = 0; i < 34; i++) {
          const y0 = h * 0.75 * ((i * 0.618) % 1);
          const at = (u: number) => {
            const e = u * u * (3 - 2 * u);
            return y0 + (end - y0) * e + Math.sin(u * 7 + i + t / 2600) * 22 * (1 - e);
          };

          ctx.beginPath();
          for (let k = 0; k <= 60; k++) {
            ctx.lineTo((w * k) / 60, at(k / 60));
          }
          ctx.strokeStyle = 'rgba(138, 164, 200, 0.16)';
          ctx.stroke();

          if (i % 3 === 0) {
            const u = (t / 14000 + i * 0.137) % 1;
            ctx.fillStyle = u > 0.75 ? '#7dab8b' : '#8aa4c8';
            ctx.fillRect(w * u - 1.5, at(u) - 1.5, 3, 3);
          }
        }
      }

      if (!still) {
        requestAnimationFrame(draw);
      }
    };

    draw(0);
    if (still) {
      window.addEventListener('resize', () => draw(0));
      return () => window.removeEventListener('resize', () => draw(0));
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      className="auth"
      style={{
        display: 'grid',
        gridTemplateColumns: '1.15fr 1fr',
        minHeight: '100vh',
      }}
    >
      {/* Left panel with animation */}
      <div
        className="art"
        style={{
          position: 'relative',
          overflow: 'hidden',
          background: 'var(--side)',
          borderRight: '1px solid var(--line)',
          padding: '32px 40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '24px',
        }}
      >
        <canvas
          ref={canvasRef}
          id="fx2"
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        />
        <h2 style={{ position: 'relative', fontSize: '16px' }}><ResolveLogo size={22} fontSize={16} /></h2>
        <p style={{ position: 'relative', fontSize: '30px', lineHeight: '1.2', letterSpacing: '-0.02em', color: 'var(--text)', maxWidth: '16ch' }}>
          Every complaint, followed through to resolved.
        </p>
      </div>

      {/* Right panel with form */}
      <div
        className="entry"
        style={{
          display: 'grid',
          gridTemplateRows: 'auto 1fr',
          padding: '24px',
        }}
      >
        <button
          className="link"
          onClick={() => router.push('/')}
          style={{
            background: 'none',
            border: 0,
            color: 'var(--muted)',
            justifySelf: 'end',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--text)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--muted)';
          }}
        >
          Back to home
        </button>

        <div
          className="form2"
          style={{
            width: 'min(360px, 100%)',
            margin: 'auto',
            display: 'grid',
            gap: '20px',
          }}
        >
          <div>
            <h1 style={{ fontSize: '28px' }}>Sign in</h1>
            <p style={{ color: 'var(--muted)' }}>Use your university account.</p>
          </div>

          {error && (
            <div style={{ color: 'var(--bad)', fontSize: '13px' }}>{error}</div>
          )}

          <label style={{ gap: '8px' }}>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@university.edu"
              autoComplete="email"
              required
              style={{ height: '44px' }}
            />
          </label>

          <label style={{ gap: '8px' }}>
            Password
            <span className="pw" style={{ position: 'relative', display: 'block' }}>
              <input
                id="pw"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                style={{ height: '44px', paddingRight: '64px' }}
              />
              <button
                type="button"
                className="link"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '2px',
                  top: '6px',
                  background: 'none',
                  border: 0,
                  color: 'var(--muted)',
                  cursor: 'pointer',
                  padding: '6px 12px',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--text)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--muted)';
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </span>
          </label>

          <button
            className="p"
            type="submit"
            onClick={handleSubmit}
            disabled={loading}
            style={{ height: '44px', justifySelf: 'start' }}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                Signing in...
              </span>
            ) : (
              'Sign in'
            )}
          </button>

          <p style={{ color: 'var(--muted)' }}>
            No account?{' '}
            <button
              onClick={() => router.push('/signup')}
              style={{
                background: 'none',
                border: 0,
                color: 'var(--new)',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              Sign up as a student
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
