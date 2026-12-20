import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import NavBar from '../components/NavBar.jsx';
import { LANGUAGES } from '../utils/moodDetection.js';
import PageBackdrop from '../components/PageBackdrop.jsx';
import s from './ProfilePage.module.css';

const LANG_OPTIONS = LANGUAGES;

export default function ProfilePage() {
  const { user, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [defaultLang, setDefaultLang] = useState(() => localStorage.getItem('mm_default_lang') || 'telugu');
  const [defaultLock, setDefaultLock] = useState(() => localStorage.getItem('mm_default_lock') === 'true');

  useEffect(() => {
    if (!isLoggedIn) navigate('/');
  }, [isLoggedIn, navigate]);

  const saveLang = (l) => { setDefaultLang(l); localStorage.setItem('mm_default_lang', l); };
  const saveLock = (v) => { setDefaultLock(v); localStorage.setItem('mm_default_lock', String(v)); };

  return (
    <PageBackdrop variant="profile">
    <div className={s.page}>
      <NavBar active="profile" />

      <main style={{ maxWidth: '520px', margin: '0 auto', width: '100%' }}>
        <h2 className={s.heading}>Profile</h2>
        <div className={s.headingRule} />

        <div className={s.card}>
          {user && (
            <div className={s.profileRow}>
              {user.images?.[0]?.url ? (
                <img src={user.images[0].url} alt="" className={s.avatarImg} />
              ) : (
                <div className={s.avatarFallback}>
                  {user.display_name?.[0]?.toUpperCase() ?? '🎧'}
                </div>
              )}
              <div>
                <p className={s.name}>{user.display_name}</p>
                <span className={s.spotifyTag}>Connected via Spotify</span>
              </div>
            </div>
          )}

          <section className={s.section}>
            <h3 className={s.sectionTitle}>Default playlist language</h3>
            <div className={s.langRow}>
              {LANG_OPTIONS.map(([l, label]) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => saveLang(l)}
                  className={`${s.langBtn} ${defaultLang === l ? s.langBtnActive : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className={s.helperText}>
              Applies the next time you start a new journal session.
            </p>
          </section>

          <section className={s.section}>
            <h3 className={s.sectionTitle}>Lock mood by default</h3>
            <label className={s.lockRow}>
              <input
                type="checkbox"
                className={s.checkbox}
                checked={defaultLock}
                onChange={(e) => saveLock(e.target.checked)}
              />
              Keep the playlist locked to my first detected mood each session
            </label>
          </section>
        </div>
      </main>
    </div>
    </PageBackdrop>
  );
}