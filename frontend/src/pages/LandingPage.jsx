

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import styles from './LandingPage.module.css';

const MODES = [
  { id: 'login', label: 'Sign In' },
  { id: 'register', label: 'Create Account' },
];

export default function LandingPage() {
  const { isLoggedIn, login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isLoggedIn) navigate('/journal');
  }, [isLoggedIn, navigate]);

  const switchMode = (next) => {
    setMode(next);
    setError('');
  };

  const handleSubmit = async () => {
    setError('');
    if (!username || !password) { setError('Please fill in all fields'); return; }
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(username, password);
      } else {
        if (password.length < 6) { setError('Password must be at least 6 characters'); setLoading(false); return; }
        await register(username, password, displayName || username);
      }
      navigate('/journal');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSubmit();
  };

  return (
    <div className={styles.page}>
      <div className={styles.orb} />
      <div className={styles.card}>
        <div className={styles.logo}>
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.dot} />
        </div>
        <h1 className={styles.title}>Mood Music Room</h1>
        <p className={styles.subtitle}>
          Write freely. AI listens to how you type and finds music that matches your mood.
        </p>

        {/* Tab toggle */}
        <div className={styles.tabs} role="tablist">
          {MODES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              className={`${styles.tab} ${mode === id ? styles.tabActive : ''}`}
              onClick={() => switchMode(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Form fields */}
        <div className={styles.form}>
          {mode === 'register' && (
            <input
              type="text"
              className={styles.input}
              placeholder="Display name (e.g. Sadik)"
              aria-label="Display name"
              autoComplete="nickname"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          )}
          <input
            type="text"
            className={styles.input}
            placeholder="Username"
            aria-label="Username"
            autoComplete="username"
            value={username}
            onChange={e => setUsername(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <input
            type="password"
            className={styles.input}
            placeholder="Password"
            aria-label="Password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        {/* Error message */}
        {error && <p className={styles.error} role="alert">{error}</p>}

        {/* Submit button */}
        <button
          type="button"
          className={`${styles.loginBtn} ${styles.submit}`}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? '...' : mode === 'login' ? '→ Sign In' : '→ Create Account'}
        </button>

        <div className={`${styles.features} ${styles.featuresSpaced}`}>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>🤖</span>
            <span>AI understands indirect messages</span>
          </div>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>◎</span>
            <span>Keystroke rhythm analysis</span>
          </div>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>✦</span>
            <span>Telugu, Hindi &amp; English mood playlists</span>
          </div>
        </div>

        <p className={styles.note}>No data is sold or shared. Your journal stays private.</p>
      </div>
    </div>
  );
}