import { useEffect, useState } from 'react';
import { apiRequest } from './api';
import Dashboard from './component/Dashboard';
import Login from './component/Login';
import Signup from './component/Signup';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('signup');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/auth/me')
      .then((account) => {
        if (active) setUser(account);
      })
      .catch((requestError) => {
        if (active && requestError.status !== 401) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleAuthSubmit(formData) {
    setBusy(true);
    setError('');
    try {
      const account = await apiRequest(`/auth/${authMode}`, {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setUser(account);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    await apiRequest('/auth/logout', { method: 'POST' });
    setUser(null);
    setAuthMode('login');
    setError('');
  }

  if (loading) {
    return <main className="loading-screen" aria-label="Loading HabitHub">HabitHub</main>;
  }

  if (user) {
    return <Dashboard user={user} onLogout={handleLogout} />;
  }

  return (
    <main className="auth-page">
      <section className="auth-intro">
        <a className="brand" href="/" aria-label="HabitHub home">
          <span className="brand-mark">H</span>
          <span>habit<span className="brand-accent">hub</span></span>
        </a>
        <div className="intro-copy">
          <p className="eyebrow">SMALL STEPS. REAL CHANGE.</p>
          <h1>Build the habits that build <em>you.</em></h1>
          <p className="intro-description">
            A calmer way to show up for yourself, one day at a time.
          </p>
          <div className="intro-note">
            <span className="note-dot" />
            <span>Your next chapter starts with one good habit.</span>
          </div>
        </div>
        <p className="intro-footer">Make consistency feel good.</p>
      </section>

      <section className="auth-panel">
        <div className="mobile-brand">
          <span className="brand-mark">H</span>
          <span>habit<span className="brand-accent">hub</span></span>
        </div>
        <div className="auth-card">
          <div className="auth-heading">
            <p className="eyebrow">{authMode === 'signup' ? 'START YOUR JOURNEY' : 'WELCOME BACK'}</p>
            <h2>{authMode === 'signup' ? 'Create your account' : 'Sign in to HabitHub'}</h2>
            <p>
              {authMode === 'signup'
                ? 'A few details, then you’re on your way.'
                : 'Your habits are right where you left them.'}
            </p>
          </div>
          <div className="auth-tabs" role="tablist" aria-label="Account options">
            <button
              className={authMode === 'signup' ? 'auth-tab active' : 'auth-tab'}
              type="button"
              role="tab"
              aria-selected={authMode === 'signup'}
              onClick={() => { setAuthMode('signup'); setError(''); }}
            >
              Create account
            </button>
            <button
              className={authMode === 'login' ? 'auth-tab active' : 'auth-tab'}
              type="button"
              role="tab"
              aria-selected={authMode === 'login'}
              onClick={() => { setAuthMode('login'); setError(''); }}
            >
              Sign in
            </button>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          {authMode === 'signup'
            ? <Signup onSubmit={handleAuthSubmit} busy={busy} />
            : <Login onSubmit={handleAuthSubmit} busy={busy} />}
          <p className="privacy-note">Your account details are stored securely and never shared.</p>
        </div>
        <p className="panel-footer">© {new Date().getFullYear()} HabitHub</p>
      </section>
    </main>
  );
}

export default App;
