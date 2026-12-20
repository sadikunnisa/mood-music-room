import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMoodSession } from '../context/MoodSessionContext.jsx';
import { LANGUAGES } from '../utils/moodDetection.js';
import {
  getRecognitionCtor, languageMismatch, readVoiceLang, saveVoiceLang, speechErrorMessage, speechLocale,
} from '../utils/speech.js';
import s from './VoiceInput.module.css';

const RESTART_DELAY_MS = 250;
const MAX_QUICK_RESTARTS = 3;       // this many restarts within QUICK_WINDOW_MS = something is wrong, stop
const QUICK_WINDOW_MS = 3000;
const SWITCH_WAIT_MS = 700;         // max wait for the old session to end before starting the new language
const LABELS = Object.fromEntries(LANGUAGES);

// Drop this next to the journal textarea:  <VoiceInput />
// It appends what you say to the journal text, so mood detection, playlists and
// everything else work exactly as if you had typed it.
export default function VoiceInput() {
  const { appendText, lang } = useMoodSession();
  const Recognition = useMemo(getRecognitionCtor, []);

  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [notice, setNotice] = useState('');
  // The speaking language is the user's explicit choice and is remembered. (Before, it
  // fell back to the playlist language, so English was spoken into a Telugu recogniser.)
  const [speechLang, setSpeechLang] = useState(() => readVoiceLang(lang));
  const [activeLang, setActiveLang] = useState(null); // language the running session really uses

  const recRef = useRef(null);
  const wantRef = useRef(false);       // the user wants to be listening (browsers end sessions by themselves)
  const timerRef = useRef(null);
  const quickRestartsRef = useRef([]);
  const activeLangRef = useRef(null);
  const mountedRef = useRef(true);

  const detach = useCallback((rec) => {
    if (!rec) return;
    rec.onresult = null; rec.onerror = null; rec.onend = null;
    try { rec.abort ? rec.abort() : rec.stop(); } catch { /* already stopped */ }
  }, []);

  const stop = useCallback((message = '') => {
    wantRef.current = false;
    clearTimeout(timerRef.current);
    const rec = recRef.current;
    recRef.current = null;
    detach(rec);
    if (!mountedRef.current) return;
    setListening(false);
    setInterim('');
    setNotice(message);
  }, [detach]);

  const begin = useCallback((langId) => {
    const rec = new Recognition();
    activeLangRef.current = langId;
    setActiveLang(langId);
    rec.lang = speechLocale(langId);
    // Android Chrome repeats text in continuous mode, so there we use short
    // sessions and restart them (handled in onend below).
    rec.continuous = !/Android/i.test(navigator.userAgent || '');
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      let finalText = '';
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result[0]?.transcript ?? '';
        if (result.isFinal) finalText += transcript + ' ';
        else interimText += transcript;
      }
      if (finalText.trim()) appendText(finalText);
      if (!mountedRef.current) return;
      setInterim(interimText);
      // Telugu/Hindi letters that don't match the chosen language: say so instead of leaving it a mystery.
      const wrong = finalText.trim() ? languageMismatch(activeLangRef.current, finalText) : null;
      setNotice(wrong
        ? `That was written in ${LABELS[wrong]} letters, but ${LABELS[activeLangRef.current]} is selected. Pick the language you are speaking.`
        : '');
    };

    rec.onerror = (event) => {
      if (recRef.current !== rec) return;
      if (event.error === 'aborted') return;
      if (event.error === 'no-speech') { setNotice(speechErrorMessage('no-speech')); return; } // not fatal
      stop(speechErrorMessage(event.error));
    };

    rec.onend = () => {
      // The browser ends a session after silence or a time limit. If the user
      // hasn't pressed Stop, quietly start a new one.
      if (!wantRef.current || recRef.current !== rec) return;
      const now = Date.now();
      quickRestartsRef.current = quickRestartsRef.current.filter((t) => now - t < QUICK_WINDOW_MS);
      if (quickRestartsRef.current.length >= MAX_QUICK_RESTARTS) {
        stop('Voice input keeps stopping. Please try again.');
        return;
      }
      quickRestartsRef.current.push(now);
      timerRef.current = setTimeout(() => {
        if (wantRef.current && recRef.current === rec) begin(activeLangRef.current);
      }, RESTART_DELAY_MS);
    };

    recRef.current = rec;
    try {
      rec.start();
    } catch {
      stop('Could not start the microphone. Please try again.');
    }
  }, [Recognition, appendText, stop]);

  const start = () => {
    wantRef.current = true;
    quickRestartsRef.current = [];
    setNotice('');
    setListening(true);
    begin(speechLang);
  };

  const chooseLanguage = (id) => {
    setSpeechLang(id);
    saveVoiceLang(id);
    if (!wantRef.current) return; // not listening: the choice is used the next time Speak is pressed

    // Switch language while listening: fully end the old session first, THEN start a
    // new one. (Starting a second session while the first is still shutting down is
    // unreliable and could leave the old language running.)
    const old = recRef.current;
    recRef.current = null;
    setInterim('');
    setNotice(`Switching to ${LABELS[id]}…`);
    let started = false;
    const startNew = () => {
      if (started) return;
      started = true;
      clearTimeout(timerRef.current);
      if (wantRef.current && mountedRef.current) { setNotice(''); begin(id); }
    };
    if (!old) { startNew(); return; }
    old.onresult = null; old.onerror = null; old.onend = startNew;
    try { old.abort ? old.abort() : old.stop(); } catch { startNew(); }
    timerRef.current = setTimeout(startNew, SWITCH_WAIT_MS);
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; stop(); };
  }, [stop]);

  if (!Recognition) {
    return <p className={s.unsupported}>🎙️ Voice input works in Chrome, Edge and Safari. You can still type.</p>;
  }

  const status = notice || (listening
    ? (interim ? `… ${interim}` : `Listening in ${LABELS[activeLang] ?? ''}… speak now`)
    : '');

  return (
    <div className={s.wrap}>
      <div className={s.row}>
        <button
          type="button"
          onClick={listening ? () => stop() : start}
          aria-pressed={listening}
          aria-label={listening ? 'Stop voice input' : 'Start voice input'}
          className={`${s.mic} ${listening ? s.micOn : ''}`}
        >
          <span aria-hidden="true">{listening ? '■' : '🎙️'}</span>
          {listening ? 'Stop' : 'Speak'}
        </button>

        <div className={s.langs} role="group" aria-label="Speaking language">
          {LANGUAGES.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={speechLang === id}
              onClick={() => chooseLanguage(id)}
              className={`${s.lang} ${speechLang === id ? s.langOn : ''}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <p className={s.status} aria-live="polite">{status}</p>
      <p className={s.privacy}>
        Your browser sends your voice to its speech service (Google, in Chrome) to turn it into text.
        This app never stores audio.
      </p>
    </div>
  );
}