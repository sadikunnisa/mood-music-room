import axios from 'axios';
import { MOOD_META, MOOD_TRACKS, LANGUAGE_NAMES } from './moodDetection.js';

const BACKEND = 'http://127.0.0.1:3001';

// English playlists are built here, so they work even though the server's
// playlist route only knows Telugu and Hindi. The button opens a YouTube Music
// search for that mood; the card also lists a few real songs (MOOD_TRACKS).
const ENGLISH_QUERIES = {
  calm: 'calm relaxing english songs',
  happy: 'happy feel good english songs',
  sad: 'sad english songs',
  energetic: 'energetic english workout songs',
  anxious: 'soothing english songs to calm down',
};

export function englishPlaylist(mood) {
  const moodLabel = MOOD_META[mood].label;
  const localTracks = MOOD_TRACKS?.[mood]?.english ?? [];
  const url = 'https://music.youtube.com/search?q=' + encodeURIComponent(ENGLISH_QUERIES[mood] ?? moodLabel + ' english songs');
  return {
    id: 'english-' + mood,
    name: moodLabel + ' English Songs',
    owner: 'YouTube Music',
    tracks: localTracks.length,
    image: null,
    external_url: url,
    url,
    source: 'youtube',
    provider: 'youtube',
    localTracks,
  };
}

// The one place that knows where a playlist comes from. Every page that shows a
// playlist should call this instead of calling the server directly.
export async function loadPlaylist(mood, lang) {
  if (lang === 'english') return englishPlaylist(mood);
  const res = await axios.get(BACKEND + '/api/spotify/playlist', { params: { mood, lang }, timeout: 6000 });
  return res.data;
}

// Shown when the server can't be reached (Telugu / Hindi only; English never needs it).
export function fallbackPlaylist(mood, lang) {
  const moodLabel = MOOD_META[mood]?.label ?? mood;
  const tracks = MOOD_TRACKS?.[mood]?.[lang] ?? [];
  return {
    id: null,
    name: moodLabel + ' — ' + (LANGUAGE_NAMES[lang] ?? lang) + ' Mix',
    owner: 'Local playlist',
    tracks: tracks.length,
    image: null, external_url: null,
    lang, mood, moodLabel,
    isFallback: true,
  };
}