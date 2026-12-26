import React, { useEffect, useRef, useState } from 'react';
import {
  ShoppingBag,
  ShieldCheck,
  Zap,
  CreditCard,
  User,
  MapPin,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ShieldAlert,
  RefreshCw,
  LogIn
} from 'lucide-react';

function detectMode() {
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith('/good')) return 'good';
  if (path.startsWith('/medium')) return 'medium';
  return 'bad';
}

const META = {
  good: {
    brand: 'VaultPay',
    badge: 'GOOD · Hardened Target (5/5 Pass)',
    accent: 'emerald',
    icon: ShieldCheck,
    ring: 'bg-emerald-500/20 text-emerald-300 ring-emerald-500/40',
    pill: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
  },
  medium: {
    brand: 'SwiftBill',
    badge: 'MEDIUM · Partial Fixes (Needs Work)',
    accent: 'amber',
    icon: Zap,
    ring: 'bg-amber-500/20 text-amber-300 ring-amber-500/40',
    pill: 'border-amber-500/35 bg-amber-500/10 text-amber-300'
  },
  bad: {
    brand: 'NovaCart',
    badge: 'VERY BAD · Intentionally Broken',
    accent: 'red',
    icon: ShoppingBag,
    ring: 'bg-red-500/20 text-red-300 ring-red-500/40',
    pill: 'border-red-500/35 bg-red-500/10 text-red-300'
  }
};

if (typeof window !== 'undefined' && !localStorage.getItem('novacart_token')) {
  localStorage.setItem('novacart_token', 'nc_demo_session_9f8a7b');
}

export default function App() {
  const [mode] = useState(detectMode);
  const meta = META[mode];
  const BrandIcon = meta.icon;

  const isGood = mode === 'good';
  const isMedium = mode === 'medium';

  const [tab, setTab] = useState('checkout');
  const [orders, setOrders] = useState([]);
  const [paying, setPaying] = useState(false);
  const payLockRef = useRef(false);
  const [orderMsg, setOrderMsg] = useState('');
  const [offlineError, setOfflineError] = useState(false);
  const [pendingLocked, setPendingLocked] = useState(() =>
    isGood && sessionStorage.getItem('vp_order_locked') === '1'
  );

  const [profile, setProfile] = useState({
    name: 'Aarav Mehta',
    email: 'aarav@acmelabs.in',
    bio: 'Building fast web apps and shipping late.'
  });
  const [savedProfile, setSavedProfile] = useState(profile);
  const [profileStatus, setProfileStatus] = useState('');

  const [billing, setBilling] = useState({
    company: 'Acme Labs Pvt Ltd',
    address: '42 Indiranagar 100ft Rd, Bengaluru',
    gstin: '29ABCDE1234F1Z5'
  });
  const [billingStatus, setBillingStatus] = useState('');
  const [showRelogin, setShowRelogin] = useState(false);

  const fetchState = async () => {
    try {
      const r = await fetch('/api/state');
      if (r.ok) {
        const data = await r.json();
        setOrders(data.orders || []);
        if (data.profile) {
          setProfile(data.profile);
          setSavedProfile(data.profile);
        }
        if (data.billing) setBilling(data.billing);
      }
    } catch {
      // ignore if offline
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  const handlePay = async () => {
    // GOOD & MEDIUM: synchronous ref lock + idempotency key prevents double charges
    if ((isGood || isMedium) && (payLockRef.current || paying || pendingLocked)) return;

    payLockRef.current = true;
    setPaying(true);
    setOfflineError(false);
    setOrderMsg('Processing payment…');

    if (isGood) {
      sessionStorage.setItem('vp_order_locked', '1');
      setPendingLocked(true);
    }

    try {
      const endpoint = isGood || isMedium ? '/api/orders-safe' : '/api/orders';
      const headers = { 'Content-Type': 'application/json' };
      if (isGood || isMedium) {
        headers['Idempotency-Key'] = `key-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      }
      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ item: `${meta.brand} Pro Annual`, amount: 999 })
      });
      const data = await res.json();
      setOrders((prev) => [...prev, data.order]);
      setOrderMsg(`Charged ₹999 — Order ${data.order.id} confirmed`);
      setPaying(false);
      payLockRef.current = false;
    } catch (err) {
      if (isGood) {
        // GOOD: cleanly stops spinner & offers safe Retry button
        setPaying(false);
        payLockRef.current = false;
        setPendingLocked(false);
        sessionStorage.removeItem('vp_order_locked');
        setOrderMsg('');
        setOfflineError(true);
      } else {
        // MEDIUM & BAD: leaves spinner stuck forever with unhandled error
        console.error('Unhandled order submission error:', err);
        setOfflineError(true);
      }
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileStatus('Saving…');
    const cleanProfile = isGood
      ? {
          name: profile.name.slice(0, 80),
          email: profile.email.slice(0, 120),
          bio: profile.bio.slice(0, 280)
        }
      : profile;
    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cleanProfile)
      });
      const data = await res.json();
      setSavedProfile(data.profile || cleanProfile);
      setProfileStatus('Profile saved.');
    } catch {
      setSavedProfile(cleanProfile);
      setProfileStatus('Saved locally (offline).');
    }
  };

  const handleSaveBilling = async (e) => {
    e.preventDefault();
    setBillingStatus('');
    const token = localStorage.getItem('novacart_token') || '';
    try {
      const res = await fetch('/api/billing', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify(billing)
      });
      if (res.status === 401) {
        if (isGood || isMedium) {
          // GOOD & MEDIUM: preserve draft and clearly prompt re-login
          sessionStorage.setItem('billing_draft', JSON.stringify(billing));
          setShowRelogin(true);
          setBillingStatus('Session expired — please sign in again. Your draft is saved.');
        } else {
          console.error('401 Unauthorized on POST /api/billing — session missing');
          setBillingStatus('Request failed (401)');
        }
        return;
      }
      setBillingStatus('Billing address updated.');
    } catch (err) {
      console.error('Billing save error:', err);
    }
  };

  const handleReset = async () => {
    localStorage.setItem('novacart_token', 'nc_demo_session_9f8a7b');
    sessionStorage.removeItem('vp_order_locked');
    payLockRef.current = false;
    setPendingLocked(false);
    setPaying(false);
    setOfflineError(false);
    setShowRelogin(false);
    setOrderMsg('');
    setProfileStatus('');
    setBillingStatus('');
    try {
      await fetch('/api/reset', { method: 'POST' });
    } catch {
      // ignore
    }
    setOrders([]);
    const defProfile = {
      name: 'Aarav Mehta',
      email: 'aarav@acmelabs.in',
      bio: 'Building fast web apps and shipping late.'
    };
    setProfile(defProfile);
    setSavedProfile(defProfile);
  };

  const switchSite = (path) => {
    window.location.href = path;
  };

  return (
    <div className={`min-h-screen bg-[#07070A] text-zinc-100 ${isGood ? 'overflow-x-clip' : ''}`}>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07070A]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-9 w-9 items-center justify-center rounded-lg ring-1 ${meta.ring}`}>
              <BrandIcon className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-white">{meta.brand}</span>
            <span className={`rounded-full border px-3 py-0.5 font-mono text-xs ${meta.pill}`}>
              {meta.badge}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {['good', 'medium', 'bad'].map((m) => (
              <button
                key={m}
                onClick={() => switchSite(`/${m}`)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition ${
                  mode === m
                    ? 'border-white bg-white text-black'
                    : 'border-white/15 bg-white/5 text-zinc-300 hover:text-white'
                }`}
              >
                {m === 'bad' ? 'Very Bad' : m}
              </button>
            ))}
            <button
              onClick={handleReset}
              className="ml-2 flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8 inline-flex rounded-xl border border-white/10 bg-white/[0.03] p-1">
          {[
            { id: 'checkout', label: 'Checkout', icon: CreditCard },
            { id: 'profile', label: 'Profile Editor', icon: User },
            { id: 'billing', label: 'Billing Address', icon: MapPin }
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                  active ? 'bg-white text-black shadow' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {tab === 'checkout' && (
          <div className="grid gap-6 md:grid-cols-5">
            <section className="rounded-3xl border border-white/10 bg-[#0D0D12] p-8 md:col-span-3">
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-violet-400">
                Checkout · {meta.brand}
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-white">
                Complete your annual upgrade
              </h1>
              <p className="mt-2 text-sm text-zinc-400">
                {meta.brand} Pro Annual includes unlimited projects, priority builds, and team roles.
              </p>

              <div className="mt-6 rounded-2xl border border-white/10 bg-black/40 p-5">
                <div className="flex items-center justify-between text-base">
                  <span className="text-zinc-300">{meta.brand} Pro Annual</span>
                  <span className="font-mono text-white">₹999.00</span>
                </div>
                <div className="my-4 h-px bg-white/10" />
                <div className="flex items-center justify-between text-lg font-semibold text-white">
                  <span>Total Due</span>
                  <span className="font-mono">₹999</span>
                </div>
              </div>

              <button
                type="button"
                data-testid="pay-button"
                disabled={(isGood || isMedium) && (paying || pendingLocked)}
                onClick={handlePay}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-4 text-base font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {paying && <Loader2 className="h-5 w-5 animate-spin" />}
                {paying
                  ? 'Processing Payment…'
                  : pendingLocked
                  ? 'Order In Progress / Completed'
                  : 'Pay ₹999'}
              </button>

              {orderMsg && (
                <p className="mt-4 flex items-center gap-2 text-sm text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  {orderMsg}
                </p>
              )}

              {offlineError && isGood && (
                <div className="mt-4 flex items-center justify-between rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
                  <span>Connection lost. Your card was not charged.</span>
                  <button
                    onClick={handlePay}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-black"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Retry Payment
                  </button>
                </div>
              )}

              {offlineError && !isGood && (
                <div className="mt-4 rounded-xl border border-red-500/35 bg-red-500/10 p-4 text-sm text-red-300">
                  TypeError: Failed to fetch (spinner stuck — no recovery implemented)
                </div>
              )}
            </section>

            <aside className="rounded-3xl border border-white/10 bg-[#0D0D12] p-7 md:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-white">Created Orders</h2>
                <span
                  data-testid="order-count"
                  className={`rounded-full px-3 py-0.5 font-mono text-xs ${
                    orders.length > 1
                      ? 'bg-red-500/20 text-red-300 ring-1 ring-red-500/40'
                      : 'bg-white/10 text-zinc-300'
                  }`}
                >
                  {orders.length} order{orders.length === 1 ? '' : 's'}
                </span>
              </div>

              {orders.length > 1 && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  <span>
                    Duplicate charge detected! Total billed:{' '}
                    <strong className="font-mono">₹{orders.length * 999}</strong>
                  </span>
                </div>
              )}

              <div className="mt-4 space-y-2">
                {orders.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-zinc-500">
                    No charges yet.
                  </p>
                ) : (
                  orders.map((o, idx) => (
                    <div
                      key={`${o.id}-${idx}`}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <div className="font-mono text-white">{o.id}</div>
                        <div className="text-[11px] text-zinc-500">{o.item}</div>
                      </div>
                      <span className="font-mono text-zinc-200">₹{o.amount}</span>
                    </div>
                  ))
                )}
              </div>
            </aside>
          </div>
        )}

        {tab === 'profile' && (
          <div className="grid gap-6 md:grid-cols-2">
            <form
              onSubmit={handleSaveProfile}
              className="rounded-3xl border border-white/10 bg-[#0D0D12] p-8"
            >
              <h2 className="text-xl font-semibold text-white">Profile Editor</h2>
              <p className="mt-1 text-xs text-zinc-400">
                {isGood
                  ? 'Enforces maxLength limits and wraps long Unicode strings safely.'
                  : 'No maxLength or overflow wrapping — vulnerable to long emoji/URL fuzzing.'}
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs text-zinc-400">Display Name</label>
                  <input
                    name="name"
                    type="text"
                    maxLength={isGood ? 80 : undefined}
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-zinc-400">Email</label>
                  <input
                    name="email"
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-zinc-400">Bio</label>
                  <textarea
                    name="bio"
                    rows={3}
                    maxLength={isGood ? 280 : undefined}
                    value={profile.bio}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="mt-5 w-full rounded-xl bg-white py-3 text-sm font-semibold text-black hover:bg-zinc-200"
              >
                Save Profile
              </button>
              {profileStatus && <p className="mt-3 text-xs text-emerald-400">{profileStatus}</p>}
            </form>

            <div className={`${isGood ? 'min-w-0 ' : ''}rounded-3xl border border-white/10 bg-[#0D0D12] p-8`}>
              <h2 className="text-sm font-semibold text-zinc-400">Live Public Profile Card</h2>
              <div
                data-testid="profile-preview"
                className={`mt-4 rounded-2xl border border-white/10 bg-black/60 p-5 ${
                  isGood ? 'overflow-hidden break-words' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-violet-600/30 font-semibold text-violet-300">
                    {(savedProfile.name || 'A')[0]}
                  </div>
                  <div className={isGood ? 'min-w-0 break-words' : 'whitespace-nowrap'}>
                    <div className="text-lg font-semibold text-white">{savedProfile.name}</div>
                    <div className="font-mono text-xs text-zinc-400">{savedProfile.email}</div>
                  </div>
                </div>
                <p
                  className={`mt-4 text-sm text-zinc-300 ${
                    isGood ? 'break-words' : 'whitespace-nowrap'
                  }`}
                >
                  {savedProfile.bio}
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === 'billing' && (
          <form
            onSubmit={handleSaveBilling}
            className="max-w-xl rounded-3xl border border-white/10 bg-[#0D0D12] p-8"
          >
            <div className="flex items-center gap-2 text-amber-400">
              <ShieldAlert className="h-4 w-4" />
              <span className="font-mono text-xs uppercase tracking-wider">Protected Action</span>
            </div>
            <h2 className="mt-2 text-xl font-semibold text-white">Billing Address</h2>
            <p className="mt-1 text-xs text-zinc-400">
              {isGood || isMedium
                ? 'Handles 401 session expiry gracefully by saving your draft and prompting re-login.'
                : 'Fails silently with 401 when localStorage token is cleared.'}
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs text-zinc-400">Company</label>
                <input
                  name="company"
                  value={billing.company}
                  onChange={(e) => setBilling({ ...billing, company: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-zinc-400">Address</label>
                <input
                  name="address"
                  value={billing.address}
                  onChange={(e) => setBilling({ ...billing, address: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-zinc-400">GSTIN</label>
                <input
                  name="gstin"
                  value={billing.gstin}
                  onChange={(e) => setBilling({ ...billing, gstin: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 font-mono text-sm text-white outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-5 w-full rounded-xl bg-white py-3 text-sm font-semibold text-black hover:bg-zinc-200"
            >
              Save Billing Address
            </button>

            {showRelogin && (
              <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                <span>Session expired — sign in to restore your draft.</span>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.setItem('novacart_token', 'nc_demo_session_9f8a7b');
                    setShowRelogin(false);
                    setBillingStatus('Signed back in! Ready to save.');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-black"
                >
                  <LogIn className="h-3.5 w-3.5" /> Sign In
                </button>
              </div>
            )}

            {billingStatus && (
              <p
                className={`mt-3 text-xs ${
                  billingStatus.includes('401') ? 'text-red-400' : 'text-emerald-400'
                }`}
              >
                {billingStatus}
              </p>
            )}
          </form>
        )}
      </main>
    </div>
  );
}
