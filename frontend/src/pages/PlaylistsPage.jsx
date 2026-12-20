import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import NavBar from '../components/NavBar.jsx';
import PlaylistCard from '../components/PlaylistCard.jsx';
import { MOOD_META, LANGUAGES } from '../utils/moodDetection.js';
import { loadPlaylist, fallbackPlaylist } from '../utils/playlists.js';
import s from './PlaylistsBrowse.module.css';

const MOOD_ORDER = ['calm', 'happy', 'sad', 'energetic', 'anxious'];
const LANG_IDS = LANGUAGES.map(([id]) => id);

function readDefaultLang() {
  try {
    const l = localStorage.getItem('mm_default_lang');
    return LANG_IDS.includes(l) ? l : 'telugu';
  } catch { return 'telugu'; }
}

// "#EF9F27" -> "239, 159, 39" so the page can tint its background with rgba(var(--tint), a)
function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(', ');
}

export default function PlaylistsPage() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [mood, setMood] = useState('happy');
  const [lang, setLang] = useState(readDefaultLang);
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(false);
  const reqRef = useRef(0); // a slow older response must never overwrite a newer one

  useEffect(() => {
    if (!isLoggedIn) navigate('/');
  }, [isLoggedIn, navigate]);

  const load = useCallback(async () => {
    const reqId = ++reqRef.current;
    setLoading(true);
    try {
      const data = await loadPlaylist(mood, lang);
      if (reqId !== reqRef.current) return;
      setPlaylist({ ...data, lang, mood, moodLabel: MOOD_META[mood].label });
    } catch {
      if (reqId !== reqRef.current) return;
      setPlaylist(fallbackPlaylist(mood, lang));
    } finally {
      if (reqId === reqRef.current) setLoading(false);
    }
  }, [mood, lang]);

  useEffect(() => { load(); }, [load]);

  const meta = MOOD_META[mood];
  const pageStyle = { '--tint': hexToRgb(meta.color), '--mood': meta.color };

  return (
    <div className={s.page} style={pageStyle}>
      <NavBar active="playlists" />

      <main className={s.main}>
        <h2 className={s.heading}>Browse playlists</h2>
        <p className={s.sub}>Explore music by mood — no journaling needed.</p>

        <div className={s.moodRow}>
          {MOOD_ORDER.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMood(m)}
              className={`${s.moodChip} ${mood === m ? s.moodChipActive : ''}`}
              style={mood === m ? { '--chip': MOOD_META[m].color } : undefined}
            >
              <span className={s.moodEmoji}>{MOOD_META[m].emoji}</span>
              {MOOD_META[m].label}
            </button>
          ))}
        </div>

        <div className={s.langRow}>
          {LANGUAGES.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setLang(id)}
              className={`${s.langChip} ${lang === id ? s.langChipActive : ''}`}
            >
              {label}
            </button>
          ))}
        </div>

        <PlaylistCard
          playlist={playlist} loading={loading}
          mood={mood} playbackStatus={null}
          onPlay={null} onRefresh={load}
        />
      </main>
    </div>
  );
}