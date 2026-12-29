import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { usePageMeta } from '@/lib/seo';

export function Login() {
  usePageMeta('Login', 'Log in to your KASSAN DRY FRUIT account to view orders, addresses and more.');
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: string } };
  const from = location.state?.from ?? '/account';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (err) {
      setError(err.message === 'Invalid login credentials' ? 'Incorrect email or password.' : err.message);
      return;
    }
    navigate(from);
  };

  const resetPassword = async () => {
    if (!email) {
      setError('Enter your email first, then click reset.');
      return;
    }
    const { error: err } = await supabase.auth.resetPasswordForEmail(email);
    setResetSent(!err);
    if (err) setError(err.message);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="section-title text-center">Welcome Back</h1>
      <p className="mt-2 text-center text-sm text-olive">Log in to your account</p>
      <form onSubmit={submit} className="card mt-8 space-y-4 p-6">
        <div>
          <label htmlFor="l-email" className="label-text">Email</label>
          <input id="l-email" type="email" required className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        <div>
          <label htmlFor="l-password" className="label-text">Password</label>
          <input id="l-password" type="password" required className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </div>
        {error && <p className="text-sm text-red-700">{error}</p>}
        {resetSent && <p className="text-sm text-green-700">Password reset email sent — check your inbox.</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />} Log In
        </button>
        <button type="button" onClick={resetPassword} className="w-full text-center text-xs text-olive hover:text-saffron">
          Forgot password?
        </button>
        <p className="text-center text-sm text-forest/70">
          New here? <Link to="/register" className="text-saffron hover:underline">Create an account</Link>
        </p>
      </form>
    </div>
  );
}
