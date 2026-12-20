import { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext.jsx';
import {
  createKeystrokeTracker, detectMood, getUpliftMood, LANGUAGES, MOOD_META, MOOD_SIGNALS,
} from '../utils/moodDetection.js';
import { loadPlaylist, fallbackPlaylist } from '../utils/playlists.js';
import { joinText } from '../utils/speech.js';

const BACKEND = 'http://127.0.0.1:3001';
const DEBOUNCE_MS = 2000;
// The AI pass understands arbitrary phrasing; the local detector is a fast
// keyword heuristic with gaps. Firing the AI sooner means fewer entries are
// stuck with only the shallower local read.
const AI_DEBOUNCE_MS = 1500;
// Matches the backend's own minimum (mood.js rejects text under 10 chars).
const AI_MIN_CHARS = 10;
const LANGS = LANGUAGES.map(([id]) => id);

const MoodSessionContext = createContext(null);

const isValidMood = (m) => typeof m === 'string' && Object.keys(MOOD_META).includes(m);

function readPref(key, fallback) {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}
const readDefaultLang = () => {
  const l = readPref('mm_default_lang', 'telugu');
  return LANGS.includes(l) ? l : 'telugu';
};
const readDefaultLock = () => readPref('mm_default_lock', 'false') === 'true';

// Holds the live journal text, detected mood, matched playlist, AI insight,
// and the mood-shift ("uplift") state. Lifted out of JournalPage so that
// navigating to /insights (or anywhere else) doesn't lose the current session.
export function MoodSessionProvider({ children }) {
  const { user } = useAuth();

  const [text, setText] = useState('');
  const [mood, setMood] = useState(null);
  const [moodData, setMoodData] = useState(null);
  const [playlist, setPlaylist] = useState(null);
  const [playlistLoading, setPlaylistLoading] = useState(false);
  const [locked, setLockedState] = useState(readDefaultLock);
  const [lang, setLang] = useState(readDefaultLang);
  const [aiInsight, setAiInsight] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const [upliftPlaylist, setUpliftPlaylist] = useState(null);
  const [upliftLoading, setUpliftLoading] = useState(false);
  const [showUplift, setShowUplift] = useState(false);

  // Timers fire seconds after the render that created them, so anything they
  // read must live in a ref — otherwise they act on stale `locked`/`text`/`user`.
  const lockedRef = useRef(locked);
  const langRef = useRef(lang);
  const textRef = useRef('');
  const userRef = useRef(user);
  userRef.current = user;

  const trackerRef = useRef(createKeystrokeTracker());
  const debounceRef = useRef(null);
  const aiDebounceRef = useRef(null);
  const moodRef = useRef(null);       // mood currently shown
  const prevMoodRef = useRef(null);   // mood the playlist was last fetched for
  const lastLocalRef = useRef(null);  // latest local detection result
  const aiStatusRef = useRef('idle'); // idle | pending | done | failed — for the CURRENT text
  const hasAiMoodRef = useRef(false); // an AI mood is already showing this session
  // Request counters: a slow, older response must never overwrite a newer one.
  const aiReqRef = useRef(0);
  const playlistReqRef = useRef(0);
  const upliftReqRef = useRef(0);

  useEffect(() => () => {
    clearTimeout(debounceRef.current);
    clearTimeout(aiDebounceRef.current);
  }, []);

  const setLocked = useCallback((v) => {
    lockedRef.current = v;
    setLockedState(v);
  }, []);

  // ── playlists ──────────────────────────────────────────────────────────────
  const fetchUpliftPlaylist = useCallback(async (targetMood, overrideLang) => {
    if (!isValidMood(targetMood)) return;
    const activeLang = overrideLang ?? langRef.current;
    const reqId = ++upliftReqRef.current;
    const moodLabel = MOOD_META[targetMood].label;

    setUpliftLoading(true);
    try {
      const chosen = await loadPlaylist(targetMood, activeLang);
      if (reqId !== upliftReqRef.current) return;
      setUpliftPlaylist({ ...chosen, lang: activeLang, mood: targetMood, moodLabel });
    } catch {
      if (reqId !== upliftReqRef.current) return;
      setUpliftPlaylist(fallbackPlaylist(targetMood, activeLang));
    } finally {
      if (reqId === upliftReqRef.current) setUpliftLoading(false);
    }
  }, []);

  // `save` is true only when a mood was newly detected. Switching language or
  // pressing refresh re-fetches the playlist but is not a new mood reading, so it
  // must not add another History entry (it used to: one entry per click).
  const fetchPlaylist = useCallback(async (detectedMood, overrideLang, { save = false } = {}) => {
    if (!isValidMood(detectedMood)) return;
    // A fresh mood detection supersedes any "brighter" suggestion tied to the old mood.
    setShowUplift(false);
    setUpliftPlaylist(null);
    const activeLang = overrideLang ?? langRef.current;
    const reqId = ++playlistReqRef.current;
    const moodLabel = MOOD_META[detectedMood].label;

    setPlaylistLoading(true);
    try {
      const chosen = await loadPlaylist(detectedMood, activeLang);
      if (reqId !== playlistReqRef.current) return;
      setPlaylist({ ...chosen, lang: activeLang, mood: detectedMood, moodLabel });

      const userId = userRef.current?.id;
      if (save && userId) {
        axios.post(BACKEND + '/api/mood/save', {
          userId,
          mood: detectedMood,
          journalSnippet: textRef.current.slice(0, 100),
          playlistId: chosen.id,
          playlistName: chosen.name,
        }).catch(() => {});
      }
    } catch {
      if (reqId !== playlistReqRef.current) return;
      setPlaylist(fallbackPlaylist(detectedMood, activeLang));
    } finally {
      if (reqId === playlistReqRef.current) setPlaylistLoading(false);
    }
  }, []);

  // ── mood state ─────────────────────────────────────────────────────────────
  // "Locked" means: keep the first detected mood (and its playlist) for the
  // session. The very first detection must still go through — previously, with
  // lock on by default, no playlist ever loaded.
  const isFrozen = useCallback(() => lockedRef.current && prevMoodRef.current !== null, []);

  const showMood = useCallback((newMood) => {
    if (moodRef.current !== newMood) {
      moodRef.current = newMood;
      setShowUplift(false);
      setUpliftPlaylist(null);
    }
    setMood(newMood);
  }, []);

  // Shows a mood without fetching a playlist (used for the quick local read
  // while the AI is still thinking).
  const previewMood = useCallback((newMood) => {
    if (!isValidMood(newMood) || isFrozen()) return;
    showMood(newMood);
  }, [showMood, isFrozen]);

  const commitMood = useCallback((newMood) => {
    if (!isValidMood(newMood) || isFrozen()) return;
    showMood(newMood);
    if (newMood !== prevMoodRef.current) {
      prevMoodRef.current = newMood;
      fetchPlaylist(newMood, undefined, { save: true });
    }
  }, [showMood, fetchPlaylist, isFrozen]);

  // The AI picked the mood: keep the signal bars consistent with the mood shown.
  const applyAiMood = useCallback((aiMood, insight) => {
    if (!isValidMood(aiMood) || isFrozen()) return;
    hasAiMoodRef.current = true;
    const signals = MOOD_SIGNALS[aiMood];
    const aiConfidence = typeof insight?.confidence === 'number'
      ? Math.max(0, Math.min(1, insight.confidence)) : null;
    setMoodData((prev) => ({
      ...(prev || {}),
      mood: aiMood,
      valence: signals.valence,
      energy: Math.min(1, signals.energy * 0.7 + trackerRef.current.getScore() * 0.3),
      confidence: aiConfidence ?? prev?.confidence ?? 0.7,
      lowConfidence: false,
      uplift: getUpliftMood(aiMood),
    }));
    commitMood(aiMood);
  }, [commitMood, isFrozen]);

  const runAiAnalysis = useCallback(async (currentText) => {
    if (currentText.trim().length < AI_MIN_CHARS) return;
    const reqId = ++aiReqRef.current;
    aiStatusRef.current = 'pending';
    setAiLoading(true);
    try {
      const res = await axios.post(BACKEND + '/api/mood/analyze', { text: currentText }, { timeout: 12000 });
      if (reqId !== aiReqRef.current) return; // a newer request or a clear superseded this one
      const insight = res.data;
      if (!insight || typeof insight !== 'object') throw new Error('Unexpected AI response');
      aiStatusRef.current = 'done';
      setAiInsight(insight);
      // The mood shown is the mood the text expresses. (Before, `playlistGoal`
      // overrode it — sad text with an "uplifting" goal was shown as Happy.
      // Brightening is what the mood-shift button is for.)
      const aiMood = isValidMood(insight.mood) ? insight.mood : lastLocalRef.current?.mood;
      applyAiMood(aiMood, insight);
    } catch (err) {
      if (reqId !== aiReqRef.current) return;
      aiStatusRef.current = 'failed';
      console.warn('AI analysis unavailable:', err.message);
      // Fall back to the local read so the user still gets a mood and playlist.
      if (lastLocalRef.current?.mood) commitMood(lastLocalRef.current.mood);
    } finally {
      if (reqId === aiReqRef.current) setAiLoading(false);
    }
  }, [applyAiMood, commitMood]);

  const runMoodDetection = useCallback((currentText) => {
    const result = detectMood(currentText, trackerRef.current.getScore());
    if (!result.mood) return;
    lastLocalRef.current = result;
    if (isFrozen()) return; // mood is locked for this session

    const status = aiStatusRef.current;
    if (status === 'done' && hasAiMoodRef.current) return; // AI already read this exact text

    const aiPending = status === 'idle' || status === 'pending';
    // Keep local signals current, but don't overwrite what the AI said about the
    // mood while it is the one in charge.
    if (!hasAiMoodRef.current || !aiPending) setMoodData(result);

    const aiExpected = currentText.trim().length >= AI_MIN_CHARS && aiPending;
    if (!aiExpected) commitMood(result.mood);
    else if (!hasAiMoodRef.current) previewMood(result.mood); // quick read while AI thinks
  }, [commitMood, previewMood, isFrozen]);

  const resetSession = useCallback((applyDefaults) => {
    clearTimeout(debounceRef.current);
    clearTimeout(aiDebounceRef.current);
    // Invalidate anything still in flight so late responses can't revive old state.
    aiReqRef.current++; playlistReqRef.current++; upliftReqRef.current++;
    aiStatusRef.current = 'idle';
    hasAiMoodRef.current = false;
    moodRef.current = null;
    prevMoodRef.current = null;
    lastLocalRef.current = null;
    textRef.current = '';
    trackerRef.current.reset();

    setText(''); setMood(null); setMoodData(null);
    setPlaylist(null); setAiInsight(null);
    setUpliftPlaylist(null); setShowUplift(false);
    setPlaylistLoading(false); setAiLoading(false); setUpliftLoading(false);

    // Pressing Clear starts a new session, which picks up the defaults saved on the
    // Profile page. (Just deleting the text keeps the current language and lock.)
    if (applyDefaults) {
      const defaultLang = readDefaultLang();
      langRef.current = defaultLang;
      setLang(defaultLang);
      setLocked(readDefaultLock());
    }
  }, [setLocked]);

  const handleClear = useCallback(() => resetSession(true), [resetSession]);

  // A different person signing in on the same browser tab must never see the
  // previous person's journal text, mood or playlist (and signing out clears it).
  const userId = user?.id ?? null;
  const prevUserIdRef = useRef(userId);
  useEffect(() => {
    if (prevUserIdRef.current !== userId) {
      prevUserIdRef.current = userId;
      resetSession(true);
    }
  }, [userId, resetSession]);

  const handleTextChange = useCallback((val) => {
    clearTimeout(debounceRef.current);
    clearTimeout(aiDebounceRef.current);
    if (val.length === 0) { resetSession(false); return; } // user deleted everything

    setText(val);
    textRef.current = val;
    aiStatusRef.current = 'idle'; // text changed: any earlier AI read is out of date
    debounceRef.current = setTimeout(() => runMoodDetection(val), DEBOUNCE_MS);
    if (val.trim().length >= AI_MIN_CHARS) {
      aiDebounceRef.current = setTimeout(() => runAiAnalysis(val), AI_DEBOUNCE_MS);
    }
  }, [runMoodDetection, runAiAnalysis, resetSession]);

  // Adds dictated text to the journal. It reads the LATEST text from a ref, so two
  // chunks arriving in the same moment (or typing during dictation) never overwrite each other.
  const appendText = useCallback((chunk) => {
    const next = joinText(textRef.current, chunk);
    if (next !== textRef.current) handleTextChange(next);
  }, [handleTextChange]);

  const handleKeyDown = useCallback(() => trackerRef.current.onKeyDown(), []);
  const handleNewPlaylist = useCallback(() => { if (mood) fetchPlaylist(mood); }, [mood, fetchPlaylist]);

  const handleLangSwitch = useCallback((newLang) => {
    if (!LANGS.includes(newLang)) return;
    setLang(newLang);
    langRef.current = newLang;
    if (mood) fetchPlaylist(mood, newLang);
    if (showUplift && upliftPlaylist?.mood) fetchUpliftPlaylist(upliftPlaylist.mood, newLang);
  }, [mood, fetchPlaylist, showUplift, upliftPlaylist, fetchUpliftPlaylist]);

  // Based on the mood actually shown (not the local detector's separate guess).
  const upliftTarget = mood ? getUpliftMood(mood) : null;

  const handleShiftMood = useCallback(() => {
    if (!upliftTarget) return;
    setShowUplift(true);
    if (!upliftPlaylist || upliftPlaylist.mood !== upliftTarget) fetchUpliftPlaylist(upliftTarget);
  }, [upliftTarget, upliftPlaylist, fetchUpliftPlaylist]);

  const handleDismissUplift = useCallback(() => setShowUplift(false), []);

  const value = {
    text, mood, moodData, playlist, playlistLoading, locked, setLocked, lang,
    aiInsight, aiLoading, upliftPlaylist, upliftLoading, showUplift, upliftTarget,
    handleTextChange, appendText, handleKeyDown, handleNewPlaylist, handleLangSwitch,
    handleShiftMood, handleDismissUplift, handleClear, fetchUpliftPlaylist,
  };

  return (
    <MoodSessionContext.Provider value={value}>
      {children}
    </MoodSessionContext.Provider>
  );
}

export function useMoodSession() {
  const ctx = useContext(MoodSessionContext);
  if (!ctx) throw new Error('useMoodSession must be used within a MoodSessionProvider');
  return ctx;
}