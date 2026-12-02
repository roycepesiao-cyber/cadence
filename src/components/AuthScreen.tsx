import { useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, Lock } from 'lucide-react';
import { CadenceLogo } from './CadenceLogo';

interface AuthScreenProps {
  onSignIn: (email: string, password: string) => Promise<string | null>;
  onSignUp: (name: string, email: string, password: string) => Promise<{ error: string | null; notice?: string }>;
  onContinueAsGuest: () => void;
}

export function AuthScreen({ onSignIn, onSignUp, onContinueAsGuest }: AuthScreenProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);

    try {
      if (mode === 'signin') {
        const err = await onSignIn(email, password);
        if (err) setError(err);
      } else {
        const res = await onSignUp(name, email, password);
        if (res.error) setError(res.error);
        if (res.notice) setNotice(res.notice);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-10 text-ink">
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', bounce: 0.12, duration: 0.4 }}
        className="liquid-glass-modal w-full max-w-md rounded-[30px] p-7 sm:p-8"
      >
        <div className="flex flex-col items-center text-center">
          <CadenceLogo className="h-14 w-14 shadow-md" />
          <h1 className="mt-4 font-serif text-[32px] font-bold leading-tight text-ink">
            Cadence
          </h1>
          <p className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-subink">
            <Lock className="h-3.5 w-3.5 text-accent" />
            <span>Sign in to access your private workspace</span>
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="neu-inset mt-6 grid grid-cols-2 gap-1 rounded-[14px] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
              setNotice(null);
            }}
            className={`min-h-[40px] rounded-[11px] text-[13px] font-bold transition-colors ${
              mode === 'signin' ? 'neu-card text-ink' : 'text-subink'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
              setNotice(null);
            }}
            className={`min-h-[40px] rounded-[11px] text-[13px] font-bold transition-colors ${
              mode === 'signup' ? 'neu-card text-ink' : 'text-subink'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="block text-[13px] font-bold text-subink">
                Your name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alex"
                className="neu-inset mt-1 min-h-[46px] w-full rounded-[14px] px-4 text-[15px] font-semibold text-ink outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-[13px] font-bold text-subink">
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="neu-inset mt-1 min-h-[46px] w-full rounded-[14px] px-4 text-[15px] font-semibold text-ink outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-[13px] font-bold text-subink">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'signin' ? 'Enter your password' : 'At least 6 characters'}
              className="neu-inset mt-1 min-h-[46px] w-full rounded-[14px] px-4 text-[15px] font-semibold text-ink outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          {error && (
            <p className="rounded-[12px] bg-danger/10 px-3.5 py-2.5 text-[13px] font-bold text-danger">
              {error}
            </p>
          )}

          {notice && (
            <p className="rounded-[12px] bg-win/10 px-3.5 py-2.5 text-[13px] font-bold text-win">
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="coquette-btn mt-2 min-h-[48px] w-full rounded-[16px] text-[15px] font-bold disabled:opacity-60"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'signin'
              ? 'Sign In'
              : 'Create Account'}
          </button>
        </form>

        <div className="mt-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-separator" />
          <span className="text-[13px] font-semibold text-subink">or</span>
          <span className="h-px flex-1 bg-separator" />
        </div>

        <button
          type="button"
          onClick={onContinueAsGuest}
          className="neu-btn mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[16px] text-[15px] font-bold text-ink"
        >
          <Compass className="h-4 w-4 text-accent" />
          <span>Continue as Guest</span>
        </button>
        <p className="mt-2 text-center text-[13px] font-medium text-subink">
          Test Cadence locally without an account. Data stays in this browser.
        </p>
      </motion.div>
    </div>
  );
}
