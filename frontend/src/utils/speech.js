// Small pure helpers for voice input (kept separate so they are easy to test).

// Language codes the browser's speech service understands.
const SPEECH_LOCALES = { telugu: 'te-IN', hindi: 'hi-IN', english: 'en-IN' };
export const speechLocale = (lang) => SPEECH_LOCALES[lang] ?? 'en-IN';

// The browser's speech recogniser, or null (Firefox and some others don't have one).
export function getRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

const upperFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1); // no effect on Telugu/Hindi script

// Adds a spoken chunk to the existing journal text with sensible spacing and
// a capital letter at the start of a sentence.
export function joinText(prev, chunk) {
  const previous = String(prev ?? '');
  const spoken = String(chunk ?? '').replace(/\s+/g, ' ').trim();
  if (!spoken) return previous;
  if (!previous.trim()) return upperFirst(spoken);
  const gap = /\s$/.test(previous) ? '' : ' ';
  const startsSentence = /[.!?।]\s*$/.test(previous);
  return previous + gap + (startsSentence ? upperFirst(spoken) : spoken);
}

// Plain-language explanation for every error the browser can report.
export function speechErrorMessage(code) {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone access is blocked. Click the 🔒 icon in the address bar, allow the microphone, then try again.';
    case 'audio-capture':
      return 'No microphone found. Check that one is connected and not used by another app.';
    case 'network':
      return 'Voice input needs an internet connection (the browser converts speech online).';
    case 'language-not-supported':
      return "This browser can't recognise that language. Try English, or type instead.";
    case 'no-speech':
      return "I didn't hear anything. Still listening…";
    default:
      return 'Voice input stopped unexpectedly. Please try again.';
  }
}

// Which script a piece of text is written in ('telugu' | 'hindi' | 'english' | null).
export function scriptOf(text) {
  const t = String(text ?? '');
  if (/[\u0C00-\u0C7F]/.test(t)) return 'telugu';
  if (/[\u0900-\u097F]/.test(t)) return 'hindi';
  if (/[A-Za-z]/.test(t)) return 'english';
  return null;
}

// If the browser returned Telugu/Hindi letters that don't match the language the
// user picked (e.g. English selected, but the text came back in Telugu letters),
// returns that script so the UI can say so. English words inside Telugu/Hindi
// speech are normal, so Latin letters never count as a mismatch.
export function languageMismatch(selected, text) {
  const found = scriptOf(text);
  if (found === 'telugu' || found === 'hindi') return found !== selected ? found : null;
  return null;
}

// The speaking language is remembered, so it doesn't silently fall back to the playlist language.
const VOICE_LANG_KEY = 'mm_voice_lang';
const VOICE_LANGS = ['telugu', 'hindi', 'english'];
export function readVoiceLang(fallback) {
  try {
    const saved = localStorage.getItem(VOICE_LANG_KEY);
    if (VOICE_LANGS.includes(saved)) return saved;
  } catch { /* storage blocked */ }
  return VOICE_LANGS.includes(fallback) ? fallback : 'english';
}
export function saveVoiceLang(lang) {
  try { localStorage.setItem(VOICE_LANG_KEY, lang); } catch { /* storage blocked */ }
}