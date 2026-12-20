import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { MOOD_META } from '../utils/moodDetection.js';
import NavBar from '../components/NavBar.jsx';
import {
  ResponsiveContainer, LineChart, Line,
  XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Cell
} from 'recharts';
import axios from 'axios';
import styles from './HistoryPage.module.css';

const BACKEND = 'http://127.0.0.1:3001';
const MOOD_TO_NUM = { happy: 5, calm: 4, focused: 3, anxious: 2, sad: 1 };
const NUM_TO_MOOD = { 5: 'happy', 4: 'calm', 3: 'focused', 2: 'anxious', 1: 'sad' };

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const meta = MOOD_META[d.mood];
  if (!meta) return null;
  return (
    <div className={styles.tooltip}>
      <span style={{ color: meta.color, fontWeight: 700 }}>{meta.emoji} {meta.label}</span>
      <span className={styles.tooltipTime}>{d.time}</span>
      {d.playlist && <span className={styles.tooltipPlaylist}>🎵 {d.playlist}</span>}
      {d.snippet && <span className={styles.tooltipPlaylist}>"{d.snippet.slice(0, 40)}..."</span>}
    </div>
  );
};

export default function HistoryPage() {
  const { user, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [view, setView] = useState('timeline');

  useEffect(() => {
    if (!isLoggedIn) navigate('/');
  }, [isLoggedIn, navigate]);

  useEffect(() => {
    // ✅ Wait up to 3s for user to load, then fetch
    let timeoutId;

    const fetchHistory = (userId) => {
      axios.get(`${BACKEND}/api/mood/history?userId=${userId}&limit=30`)
        .then(r => {
          setEntries(Array.isArray(r.data) ? r.data : []);
          setError(null);
        })
        .catch(err => {
          console.error('History fetch error:', err.message);
          setError('Could not load history. Make sure backend is running.');
        })
        .finally(() => setLoading(false));
    };

    if (user?.id) {
      fetchHistory(user.id);
    } else {
      // Wait for user to load from localStorage/Spotify
      timeoutId = setTimeout(() => {
        if (user?.id) {
          fetchHistory(user.id);
        } else {
          // Use stored user as fallback
          const stored = localStorage.getItem('spotify_user');
          if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed?.id) {
              fetchHistory(parsed.id);
              return;
            }
          }
          setLoading(false);
          setError('Could not identify user. Please sign in again.');
        }
      }, 2000);
    }

    return () => clearTimeout(timeoutId);
  }, [user]);

  const chartData = [...entries].reverse().map((e) => ({
    value: MOOD_TO_NUM[e.mood] || 3,
    mood: e.mood,
    time: new Date(e.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    playlist: e.playlistName,
    snippet: e.journalSnippet,
  }));

  const moodCounts = entries.reduce((acc, e) => {
    acc[e.mood] = (acc[e.mood] || 0) + 1;
    return acc;
  }, {});

  const barData = Object.entries(moodCounts).map(([mood, count]) => ({
    mood, count,
    label: MOOD_META[mood]?.label || mood,
    color: MOOD_META[mood]?.color || '#888',
  }));

  const dominantMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
  const dominantMeta = dominantMood ? MOOD_META[dominantMood] : null;

  return (
    <div className={styles.page}>
      <NavBar active="history" />
      <div style={{ padding: '22px 32px 0' }}>
        <h1 className={styles.title}>Mood History</h1>
      </div>

      <main className={styles.main}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div style={{
              width: '32px', height: '32px', border: '2px solid #a78bfa',
              borderTopColor: 'transparent', borderRadius: '50%',
              animation: 'spin 0.8s linear infinite', margin: '0 auto 12px'
            }} />
            <p className={styles.loading}>Loading your mood history...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : error ? (
          <div className={styles.empty}>
            <p style={{ fontSize: '2rem' }}>⚠️</p>
            <p style={{ color: '#f87171' }}>{error}</p>
            <button type="button" className={styles.journalBtn} onClick={() => navigate('/journal')}>
              Go to Journal
            </button>
          </div>
        ) : entries.length === 0 ? (
          <div className={styles.empty}>
            <p style={{ fontSize: '2rem' }}>📝</p>
            <p>No mood entries yet.</p>
            <p className={styles.emptyHint}>Start writing in the journal to build your mood timeline.</p>
            <button type="button" className={styles.journalBtn} onClick={() => navigate('/journal')}>
              Go to Journal
            </button>
          </div>
        ) : (
          <>
            {/* Summary cards */}
            <section className={styles.section}>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <div className={styles.summaryCard}>
                  <span className={styles.summaryNum}>{entries.length}</span>
                  <span className={styles.summaryLabel}>Total Sessions</span>
                </div>
                {dominantMeta && (
                  <div className={styles.summaryCard} style={{ borderColor: dominantMeta.color + '55' }}>
                    <span className={styles.summaryNum} style={{ color: dominantMeta.color }}>
                      {dominantMeta.emoji}
                    </span>
                    <span className={styles.summaryLabel}>Most Frequent</span>
                    <span style={{ color: dominantMeta.color, fontSize: '0.8rem' }}>{dominantMeta.label}</span>
                  </div>
                )}
                <div className={styles.summaryCard}>
                  <span className={styles.summaryNum}>{Object.keys(moodCounts).length}</span>
                  <span className={styles.summaryLabel}>Moods Detected</span>
                </div>
              </div>
            </section>

            {/* Mood breakdown */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Mood breakdown</h2>
              <div className={styles.moodGrid}>
                {Object.entries(moodCounts).sort((a, b) => b[1] - a[1]).map(([mood, count]) => {
                  const meta = MOOD_META[mood];
                  if (!meta) return null;
                  return (
                    <div key={mood} className={styles.moodChip} style={{ borderColor: meta.color + '55' }}>
                      <span style={{ color: meta.color }}>{meta.emoji} {meta.label}</span>
                      <span className={styles.chipCount}>{count}x</span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Chart toggle */}
            <section className={styles.section}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h2 className={styles.sectionTitle} style={{ margin: 0 }}>
                  {view === 'timeline' ? 'Mood timeline' : 'Mood frequency'}
                </h2>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {['timeline', 'bar'].map(v => (
                    <button type="button" key={v} onClick={() => setView(v)} style={{
                      padding: '4px 12px', borderRadius: '12px', border: 'none',
                      cursor: 'pointer', fontSize: '0.8rem',
                      background: view === v ? 'var(--focused)' : 'var(--surface2)', color: view === v ? '#fff' : 'var(--text)',
                    }}>
                      {v === 'timeline' ? 'Timeline' : 'Frequency'}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.chart}>
                {view === 'timeline' ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={chartData} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'var(--muted)' }} tickLine={false} />
                      <YAxis
                        domain={[1, 5]} ticks={[1, 2, 3, 4, 5]}
                        tickFormatter={(v) => MOOD_META[NUM_TO_MOOD[v]]?.emoji || ''}
                        tick={{ fontSize: 14, fill: 'var(--muted)' }} tickLine={false} width={32}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Line type="monotone" dataKey="value" stroke="#a78bfa" strokeWidth={2}
                        dot={{ fill: '#a78bfa', r: 4, strokeWidth: 0 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={barData} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--muted)' }} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: 'var(--muted)' }} tickLine={false} width={24} />
                      <Tooltip
                        formatter={(value, name, props) => [value + ' sessions', props.payload.label]}
                        contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text)' }}
                      />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {barData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </section>

            {/* Recent entries */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Recent sessions</h2>
              <div className={styles.list}>
                {entries.slice(0, 15).map((e) => {
                  const meta = MOOD_META[e.mood];
                  if (!meta) return null;
                  return (
                    <div key={e._id} className={styles.entry}>
                      <div className={styles.entryDot} style={{ background: meta.color }} />
                      <div className={styles.entryBody}>
                        <span className={styles.entryMood} style={{ color: meta.color }}>
                          {meta.emoji} {meta.label}
                        </span>
                        {e.playlistName && <span className={styles.entryPlaylist}>🎵 {e.playlistName}</span>}
                        {e.journalSnippet && <p className={styles.entrySnippet}>"{e.journalSnippet}..."</p>}
                        {e.aiAnalysis?.realEmotion && (
                          <p style={{ color: '#a78bfa', fontSize: '0.75rem', margin: '2px 0 0', fontStyle: 'italic' }}>
                            🤖 {e.aiAnalysis.realEmotion}
                          </p>
                        )}
                      </div>
                      <span className={styles.entryTime}>
                        {new Date(e.createdAt).toLocaleDateString('en-IN', {
                          month: 'short', day: 'numeric',
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}