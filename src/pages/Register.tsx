import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { usePageMeta } from '@/lib/seo';

export function Register() {
  usePageMeta('Create Account', 'Create a KASSAN DRY FRUIT account for faster checkout, order history and saved addresses.');
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', mobile: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      setBusy(false);
      return;
    }
    const { data, error: err } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { full_name: form.fullName, mobile: form.mobile } },
    });
    setBusy(false);
    if (err) {
      setError(err.message.includes('already registered') ? 'An account with this email already exists.' : err.message);
      return;
    }
    if (data.session) {
      await supabase.from('customers').insert({
        user_id: data.user!.id,
        email: form.email,
        full_name: form.fullName,
        phone: form.mobile,
      });
      navigate('/account');
    } else {
      setDone(true);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="section-title text-center">Create Account</h1>
      <p className="mt-2 text-center text-sm text-olive">For faster checkout and order tracking</p>
      {done ? (
        <div className="card mt-8 p-6 text-center">
          <p className="text-forest/80">Account created. If email confirmation is required, check your inbox — otherwise you can log in now.</p>
          <Link to="/login" className="btn-primary mt-4">Go to Login</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="card mt-8 space-y-4 p-6">
          <div>
            <label htmlFor="r-name" className="label-text">Full Name</label>
            <input id="r-name" required className="input-field" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} autoComplete="name" />
          </div>
          <div>
            <label htmlFor="r-mobile" className="label-text">Mobile Number</label>
            <input id="r-mobile" className="input-field" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} inputMode="numeric" autoComplete="tel" />
          </div>
          <div>
            <label htmlFor="r-email" className="label-text">Email</label>
            <input id="r-email" type="email" required className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" />
          </div>
          <div>
            <label htmlFor="r-password" className="label-text">Password (min 8 characters)</label>
            <input id="r-password" type="password" required minLength={8} className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" />
          </div>
          {error && <p className="text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />} Create Account
          </button>
          <p className="text-center text-sm text-forest/70">
            Already have an account? <Link to="/login" className="text-saffron hover:underline">Log in</Link>
          </p>
        </form>
      )}
    </div>
  );
}
