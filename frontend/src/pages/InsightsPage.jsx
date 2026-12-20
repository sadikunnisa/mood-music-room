import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useMoodSession } from '../context/MoodSessionContext.jsx';
import { MOOD_META, LANGUAGES } from '../utils/moodDetection.js';
import MoodIndicator from '../components/MoodIndicator.jsx';
import PlaylistCard from '../components/PlaylistCard.jsx';
import NavBar from '../components/NavBar.jsx';
import PageBackdrop from '../components/PageBackdrop.jsx';
import s from './InsightsPage.module.css';

const LANG_OPTIONS = LANGUAGES;

export default function InsightsPage() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const {
    text, mood, moodData, playlist, playlistLoading, locked, setLocked, lang,
    aiInsight, aiLoading, upliftPlaylist, upliftLoading, showUplift, upliftTarget,
    handleNewPlaylist, handleLangSwitch, handleShiftMood, handleDismissUplift, fetchUpliftPlaylist,
  } = useMoodSession();

  useEffect(() => {
    if (!isLoggedIn) navigate('/');
  }, [isLoggedIn, navigate]);

  const meta = (mood && MOOD_META[mood]) || null;

  return (
    <PageBackdrop variant="insights" mood={mood}>
    <div className={s.page}>
      <NavBar active="insights" />

      <main className={s.main}>
        {!moodData || !meta ? (
          <div className={s.emptyWrap}>
            <p className={s.emptyEmoji}>🌤️</p>
            <p className={s.emptyTitle}>No mood detected yet.</p>
            <p className={s.emptySub}>Head to the journal and write a few sentences.</p>
            <button type="button" onClick={() => navigate('/journal')} className={s.emptyCta}>
              Go write →
            </button>
          </div>
        ) : (
          <>
            {text && (
              <div className={s.quoteBox}>
                "{text.length > 140 ? text.slice(0, 140) + '…' : text}"
              </div>
            )}

            <MoodIndicator mood={mood} moodData={moodData} />

            {meta && (
              <div className={s.moodLock}>
                <label className={s.lockLabel}>
                  <input
                    type="checkbox" checked={locked}
                    onChange={(e) => setLocked(e.target.checked)} className={s.lockCheck}
                  />
                  Lock current mood
                </label>
                <span className={s.lockHint}>Prevents playlist from changing</span>
              </div>
            )}

            <div className={s.langRow}>
              {LANG_OPTIONS.map(([l, label]) => (
                <button
                  type="button"
                  key={l} onClick={() => handleLangSwitch(l)}
                  className={`${s.langBtn} ${lang === l ? s.langBtnActive : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <PlaylistCard
              playlist={playlist} loading={playlistLoading}
              mood={mood} playbackStatus={null}
              onPlay={null} onRefresh={handleNewPlaylist}
            />

            {upliftTarget && !showUplift && (
              <button type="button" onClick={handleShiftMood} className={s.upliftBtn}>
                <div className={s.upliftMoodRow}>
                  <span style={{ opacity: 0.7 }}>{meta.emoji}</span>
                  <span className={s.upliftArrowSep}>→</span>
                  <span>{MOOD_META[upliftTarget].emoji}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <p className={s.upliftText}>
                    Try something {MOOD_META[upliftTarget].label.toLowerCase()}
                  </p>
                  <p className={s.upliftSub}>
                    A gentler playlist to ease the {meta.label.toLowerCase()} mood
                  </p>
                </div>
                <span className={s.upliftChevron} style={{ color: MOOD_META[upliftTarget].color }}>›</span>
              </button>
            )}

            {showUplift && upliftTarget && (
              <div className={s.upliftPanel}>
                <div className={s.upliftPanelHeader}>
                  <span className={s.upliftPanelHeaderText}>
                    <span style={{ fontSize: '1rem' }}>{MOOD_META[upliftTarget].emoji}</span>
                    Shifting toward <strong style={{ color: MOOD_META[upliftTarget].color }}>{MOOD_META[upliftTarget].label}</strong>
                  </span>
                  <button type="button" onClick={handleDismissUplift} className={s.dismissBtn}>
                    ✕ dismiss
                  </button>
                </div>
                <div className={s.upliftPanelBody}>
                  <PlaylistCard
                    playlist={upliftPlaylist} loading={upliftLoading}
                    mood={upliftTarget} playbackStatus={null}
                    onPlay={null} onRefresh={() => fetchUpliftPlaylist(upliftTarget)}
                    label="Something brighter ✨"
                  />
                </div>
              </div>
            )}

            {aiInsight && (
              <div className={s.aiBox}>
                <p className={s.aiLabel}>AI understands</p>
                <p className={s.aiText}>{aiInsight.realEmotion}</p>
                {aiInsight.indirectMessage && (
                  <p className={s.aiIndirect}>{aiInsight.indirectMessage}</p>
                )}
                {aiInsight.moodShiftSuggestion && (
                  <p className={s.aiSuggestion}>{aiInsight.moodShiftSuggestion}</p>
                )}
              </div>
            )}

            {moodData && (
              <div className={s.signals}>
                <p className={s.signalsTitle}>Detection signals</p>
                {[['Valence', moodData.valence, '#5b2eff'], ['Energy', moodData.energy, 'rgba(91,46,255,0.45)']].map(([label, val, color]) => (
                  <div key={label} className={s.bar}>
                    <span>{label}</span>
                    <div className={s.track}>
                      <div className={s.fill} style={{ width: Math.round((val ?? 0) * 100) + '%', background: color }} />
                    </div>
                    <span>{Math.round((val ?? 0) * 100)}%</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
    </PageBackdrop>
  );
}