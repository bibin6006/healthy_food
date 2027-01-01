import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import logoImg from '../assets/logo.jpg';

export default function AdminDashboard() {
  const {
    user,
    isAdmin,
    authLoading,
    dbConnected,
    signIn,
    signOut,
    setEditMode,
    setActiveDrawer,
    brand,
    menuItems,
    plans,
    inquiries,
    customers,
  } = useData();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Clean up any legacy sessionStorage auth flag from the old non-Supabase admin panel
  useEffect(() => {
    try {
      sessionStorage.removeItem('fitfuel_admin_auth');
    } catch {
      // ignore
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await signIn(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Invalid email or password.');
      return;
    }
    setEditMode(true);
    navigate('/', { replace: true });
  };

  const handleOpenLiveEditor = () => {
    setEditMode(true);
    navigate('/');
  };

  const handleOpenDrawer = (drawer) => {
    setEditMode(true);
    navigate('/');
    setActiveDrawer(drawer);
  };

  if (authLoading) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-paper text-sm text-muted">
        Checking Supabase session...
      </div>
    );
  }

  // Signed-in Admin Control Hub (never silently skips without showing account & Sign Out!)
  if (isAdmin && user) {
    const newInquiries = inquiries.filter((i) => i.status === 'New').length;
    return (
      <div className="min-h-[82vh] flex items-center justify-center bg-paper px-4 py-16">
        <div className="w-full max-w-lg bg-card rounded-card border border-rule p-8 shadow-card">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-rule">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={brand.logoUrl?.trim() || logoImg}
                alt={brand.name || 'FitFuel Nutrition'}
                className="h-12 w-12 object-cover rounded-control border border-primary/20 shrink-0"
              />
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary">
                  <span className="w-2 h-2 rounded-pill bg-primary" aria-hidden="true" />
                  {dbConnected ? 'Live Supabase Connected' : 'Admin Session Active'}
                </span>
                <h1 className="text-xl font-display font-semibold text-ink truncate">
                  Admin Panel
                </h1>
                <p className="text-xs text-muted truncate">{user.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={signOut}
              className="px-3.5 py-2 rounded-pill border border-error/35 text-error hover:bg-error/10 text-xs font-semibold cursor-pointer shrink-0 transition-colors"
            >
              Sign out
            </button>
          </div>

          <p className="text-xs text-muted leading-relaxed mt-5">
            Every change you make updates the live <strong>Supabase database</strong> immediately. Open the Live Website Editor to click and edit any heading, sentence, navigation link, footer, FAQ, phone number, WhatsApp number, or location directly on your site.
          </p>

          <button
            type="button"
            onClick={handleOpenLiveEditor}
            className="mt-5 w-full bg-accent hover:bg-primary-dark text-accent-ink font-semibold text-sm py-3.5 rounded-pill transition-colors cursor-pointer shadow-sm"
          >
            ✎ Open Live Website Editor
          </button>

          <div className="grid grid-cols-2 gap-3 mt-4">
            <button
              type="button"
              onClick={() => handleOpenDrawer('menu')}
              className="p-3.5 rounded-control border border-rule bg-paper hover:border-primary text-left cursor-pointer transition-colors"
            >
              <p className="text-xs font-semibold text-ink">Food & Menu</p>
              <p className="text-[11px] text-muted mt-0.5">{menuItems.length} dishes in DB</p>
            </button>
            <button
              type="button"
              onClick={() => handleOpenDrawer('plans')}
              className="p-3.5 rounded-control border border-rule bg-paper hover:border-primary text-left cursor-pointer transition-colors"
            >
              <p className="text-xs font-semibold text-ink">Subscription Plans</p>
              <p className="text-[11px] text-muted mt-0.5">{plans.length} plans in DB</p>
            </button>
            <button
              type="button"
              onClick={() => handleOpenDrawer('settings')}
              className="p-3.5 rounded-control border border-rule bg-paper hover:border-primary text-left cursor-pointer transition-colors"
            >
              <p className="text-xs font-semibold text-ink">Contact & Settings</p>
              <p className="text-[11px] text-muted mt-0.5">WhatsApp, Location, Nav</p>
            </button>
            <button
              type="button"
              onClick={() => handleOpenDrawer('customers')}
              className="p-3.5 rounded-control border border-rule bg-paper hover:border-primary text-left cursor-pointer transition-colors col-span-2"
            >
              <p className="text-xs font-semibold text-ink">Customers & Subscriptions</p>
              <p className="text-[11px] text-muted mt-0.5">
                {customers.length} customer{customers.length === 1 ? '' : 's'} in DB · Add name, plan, dates, payment & status
              </p>
            </button>
            <button
              type="button"
              onClick={() => handleOpenDrawer('inquiries')}
              className="p-3.5 rounded-control border border-rule bg-paper hover:border-primary text-left cursor-pointer transition-colors"
            >
              <p className="text-xs font-semibold text-ink">
                Inquiries {newInquiries > 0 ? `(${newInquiries} new)` : ''}
              </p>
              <p className="text-[11px] text-muted mt-0.5">{inquiries.length} total in DB</p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Logged-out Admin Sign In screen (Supabase Auth)
  return (
    <div className="min-h-[82vh] flex items-center justify-center bg-paper px-4 py-16">
      <div className="w-full max-w-md bg-card rounded-card border border-rule p-8 shadow-card text-center">
        <div className="flex justify-center mb-4">
          <img
            src={brand.logoUrl?.trim() || logoImg}
            alt={brand.name || 'FitFuel Nutrition'}
            className="h-14 w-14 object-cover rounded-control border border-primary/20 shadow-xs"
          />
        </div>
        <span className="inline-block text-2xs font-semibold text-accent border border-rule rounded-pill px-3 py-0.5 mb-2">
          Live Visual CMS · Supabase Auth
        </span>
        <h1 className="text-2xl font-display font-semibold text-ink mb-1">
          Admin Sign In
        </h1>
        <p className="text-xs text-muted mb-6 leading-relaxed">
          Sign in with your Supabase administrator email and password. You&apos;ll land directly on the live website where you can click any section, heading, sentence, navigation link, footer, plan, dish, WhatsApp number, or location to edit it.
        </p>

        <form onSubmit={handleLogin} className="space-y-4 text-left">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-ink mb-1.5">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value.replace(/[\s\u200B-\u200D\uFEFF|]/g, ''));
                if (error) setError('');
              }}
              placeholder="admin@yourdomain.com"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-control border border-rule bg-paper text-sm sm:text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <div>
            <label htmlFor="admin-pass" className="block text-xs font-semibold text-ink mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-pass"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter password"
                className="w-full pl-3.5 pr-16 py-2.5 rounded-control border border-rule bg-paper text-sm sm:text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-1 rounded-control text-[11px] font-semibold text-muted hover:text-ink cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs text-error bg-error/10 border border-error/25 rounded-control p-2.5 leading-relaxed">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-accent hover:bg-primary-dark text-accent-ink font-semibold text-xs py-3 rounded-pill transition-colors cursor-pointer shadow-sm disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign In & Open Live Editor'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-rule text-center">
          <Link to="/" className="text-xs text-muted hover:text-ink transition-colors">
            Return to public website
          </Link>
        </div>
      </div>
    </div>
  );
}
