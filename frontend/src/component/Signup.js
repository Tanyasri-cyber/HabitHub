import { useState } from 'react';

function Signup({ onSubmit, busy }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({ name, email, password });
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <label htmlFor="signup-name">Your name</label>
      <input
        id="signup-name"
        type="text"
        autoComplete="name"
        placeholder="How should we call you?"
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
      />
      <label htmlFor="signup-email">Email address</label>
      <input
        id="signup-email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />
      <label htmlFor="signup-password">Password</label>
      <input
        id="signup-password"
        type="password"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        minLength={8}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />
      <button className="primary-button auth-submit" type="submit" disabled={busy}>
        {busy ? 'Creating account…' : 'Create my account'}
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}

export default Signup;
