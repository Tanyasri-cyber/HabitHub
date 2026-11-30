import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../api';

const categories = ['Wellness', 'Mindfulness', 'Learning', 'Fitness', 'Other'];

function Dashboard({ user, onLogout }) {
  const [habits, setHabits] = useState([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Wellness');
  const [frequency, setFrequency] = useState('Daily');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const loadHabits = useCallback(async () => {
    try {
      const results = await apiRequest('/habits');
      setHabits(results);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHabits();
  }, [loadHabits]);

  async function handleAddHabit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const habit = await apiRequest('/habits', {
        method: 'POST',
        body: JSON.stringify({ name, category, frequency }),
      });
      setHabits((current) => [habit, ...current]);
      setName('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleToggle(habit) {
    setError('');
    try {
      const updatedHabit = await apiRequest(`/habits/${habit.id}/toggle`, { method: 'PATCH' });
      setHabits((current) => current.map((item) => item.id === updatedHabit.id ? updatedHabit : item));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await apiRequest(`/habits/${id}`, { method: 'DELETE' });
      setHabits((current) => current.filter((habit) => habit.id !== id));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleLogout() {
    setError('');
    try {
      await onLogout();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const completedCount = habits.filter((habit) => habit.completed).length;
  const progress = habits.length ? Math.round((completedCount / habits.length) * 100) : 0;
  const firstName = user.name.trim().split(/\s+/)[0];

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <a className="brand dashboard-brand" href="/" aria-label="HabitHub home">
          <span className="brand-mark">H</span>
          <span>habit<span className="brand-accent">hub</span></span>
        </a>
        <div className="account-menu">
          <span className="avatar" aria-hidden="true">{firstName.charAt(0).toUpperCase()}</span>
          <span className="account-name">{user.name}</span>
          <button type="button" className="logout-button" onClick={handleLogout}>Log out</button>
        </div>
      </header>

      <section className="dashboard-main">
        <div className="welcome-row">
          <div>
            <p className="eyebrow">YOUR PERSONAL SPACE</p>
            <h1>Good to see you, {firstName}.</h1>
            <p className="welcome-subtitle">A little progress adds up. What will you show up for today?</p>
          </div>
          <div className="date-chip">
            <span className="date-label">TODAY</span>
            <strong>{new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}</strong>
          </div>
        </div>

        <section className="progress-card" aria-label="Today's progress">
          <div className="progress-copy">
            <span className="progress-icon" aria-hidden="true">✓</span>
            <div>
              <p className="progress-title">Your progress</p>
              <p className="progress-caption">
                {habits.length === 0
                  ? 'Add your first habit to get started.'
                  : `${completedCount} of ${habits.length} ${habits.length === 1 ? 'habit' : 'habits'} completed in this cycle`}
              </p>
            </div>
          </div>
          <div className="progress-meter" aria-label={`${progress}% complete`}>
            <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
            <strong>{progress}%</strong>
          </div>
        </section>

        {error && <p className="form-error dashboard-error" role="alert">{error}</p>}

        <div className="dashboard-columns">
          <section className="habits-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">KEEP YOUR PROMISES</p>
                <h2>Your habits</h2>
              </div>
              <span className="habit-count">{habits.length} total</span>
            </div>

            {loading ? (
              <div className="empty-state">Loading your habits…</div>
            ) : habits.length === 0 ? (
              <div className="empty-state">
                <span className="empty-mark" aria-hidden="true">+</span>
                <h3>A fresh start</h3>
                <p>Choose one small habit to begin building your routine.</p>
              </div>
            ) : (
              <div className="habit-list">
                {habits.map((habit) => (
                  <article className={habit.completed ? 'habit-card completed' : 'habit-card'} key={habit.id}>
                    <button
                      type="button"
                      className="habit-check"
                      onClick={() => handleToggle(habit)}
                      aria-label={habit.completed ? `Mark ${habit.name} incomplete` : `Mark ${habit.name} complete`}
                    >
                      {habit.completed ? '✓' : ''}
                    </button>
                    <div className="habit-info">
                      <h3>{habit.name}</h3>
                      <p>{habit.category}<span>·</span>{habit.frequency}</p>
                    </div>
                    <button
                      type="button"
                      className="delete-habit"
                      onClick={() => handleDelete(habit.id)}
                      aria-label={`Delete ${habit.name}`}
                    >
                      ×
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>

          <aside className="add-habit-card">
            <div className="add-habit-heading">
              <span className="add-icon" aria-hidden="true">+</span>
              <div>
                <p className="eyebrow">MAKE IT A ROUTINE</p>
                <h2>Add a habit</h2>
              </div>
            </div>
            <form className="habit-form" onSubmit={handleAddHabit}>
              <label htmlFor="habit-name">Habit name</label>
              <input
                id="habit-name"
                type="text"
                placeholder="e.g. Read for 10 minutes"
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
              <label htmlFor="habit-category">Category</label>
              <select id="habit-category" value={category} onChange={(event) => setCategory(event.target.value)}>
                {categories.map((item) => <option key={item}>{item}</option>)}
              </select>
              <label htmlFor="habit-frequency">Frequency</label>
              <select id="habit-frequency" value={frequency} onChange={(event) => setFrequency(event.target.value)}>
                <option>Daily</option>
                <option>Weekly</option>
              </select>
              <button className="primary-button add-submit" type="submit" disabled={busy}>
                {busy ? 'Saving…' : 'Add to my habits'}
              </button>
            </form>
          </aside>
        </div>
        <p className="dashboard-footnote">Consistency is built one small win at a time.</p>
      </section>
    </main>
  );
}

export default Dashboard;
