import { MOOD_META } from '../utils/moodDetection.js';
import styles from './PlaylistCard.module.css';

function spotifySearchUrl(trackName, artist) {
  const query = encodeURIComponent(trackName + ' ' + artist);
  return 'https://open.spotify.com/search/' + query;
}

function spotifyMoodSearchUrl(moodLabel, lang) {
  const langWord = lang === 'telugu' ? 'Telugu' : 'Hindi';
  const query = encodeURIComponent(moodLabel + ' ' + langWord + ' songs');
  return 'https://open.spotify.com/search/' + query;
}

export default function PlaylistCard({ playlist, loading, mood, playbackStatus, onPlay, onRefresh, label = 'Matched playlist' }) {
  const meta = mood ? MOOD_META[mood] : null;

  if (loading) {
    return (
      <div className={styles.card}>
        <p className={styles.label}>{label}</p>
        <div className={styles.skeleton}>
          <div className={styles.skeletonImg} />
          <div className={styles.skeletonLines}>
            <div className={styles.skeletonLine} style={{ width: '70%' }} />
            <div className={styles.skeletonLine} style={{ width: '45%' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className={styles.card}>
        <p className={styles.label}>{label}</p>
        <p className={styles.empty}>Playlist will appear once your mood is detected.</p>
      </div>
    );
  }

  const langLabel = playlist.lang === 'telugu' ? 'Telugu' : 'Hindi';
  const isFallback = playlist.isFallback || !playlist.id;

  // ── FIX: use moodLabel stored inside playlist — never rely on mood prop ──
  // mood prop can lag behind or be null when playlist first renders
  const safeMoodLabel = playlist.moodLabel ?? meta?.label ?? 'music';
  const safeLang = playlist.lang ?? 'telugu';
  const fallbackPlaylistUrl = spotifyMoodSearchUrl(safeMoodLabel, safeLang);

  const coverBg = (meta?.color ?? '#888') + '33';
  const cardBorder = meta ? meta.color + '44' : undefined;
  const embedSrc = playlist.id && !isFallback
    ? 'https://open.spotify.com/embed/playlist/' + playlist.id + '?utm_source=generator&theme=0'
    : null;
  const tracksHeadingText = isFallback
    ? langLabel + ' songs for this mood'
    : langLabel + ' suggestions';

  return (
    <div className={styles.card} style={{ borderColor: cardBorder }}>
      <p className={styles.label}>{label}</p>

      {/* Playlist header */}
      <div className={styles.playlist}>
        {playlist.image ? (
          <img src={playlist.image} alt={playlist.name} className={styles.cover} />
        ) : (
          <div className={styles.coverFallback} style={{ background: coverBg }}>
            <span>♪</span>
          </div>
        )}
        <div className={styles.info}>
          <p className={styles.name}>{playlist.name}</p>
          <p className={styles.owner}>by {playlist.owner}</p>
          {playlist.tracks > 0 && (
            <p className={styles.tracks}>{playlist.tracks} tracks · {langLabel}</p>
          )}
        </div>
      </div>

      {/* Spotify embed — only for real playlists */}
      {embedSrc && (
        <iframe
          src={embedSrc}
          width="100%"
          height="152"
          frameBorder="0"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          style={{ borderRadius: '12px', marginTop: '12px', border: 'none' }}
        />
      )}

      {/* Local track list */}
      {Array.isArray(playlist.localTracks) && playlist.localTracks.length > 0 && (
        <div style={{ marginTop: '12px' }}>
          <p className={styles.tracksHeading}>{tracksHeadingText}</p>
          {playlist.localTracks.map((track, i) => (
            <a
              key={track.name}
              href={spotifySearchUrl(track.name, track.artist)}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.trackRow}
            >
              <span className={styles.trackNum}>{i + 1}</span>
              <div className={styles.trackInfo}>
                <p className={styles.trackName}>{track.name}</p>
                <p className={styles.trackArtist}>{track.artist}</p>
              </div>
              <span className={styles.trackPlay}>▶</span>
              <span className={styles.trackDur}>{track.dur}</span>
            </a>
          ))}
        </div>
      )}

      {/* Action buttons */}
      <div className={styles.actions}>
        {!isFallback && playlist.external_url && (
          <a
            href={playlist.external_url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.openBtn}
          >
            Open in Spotify ↗
          </a>
        )}

        {isFallback && (
          <a
            href={fallbackPlaylistUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.openBtn}
          >
            Search on Spotify ↗
          </a>
        )}

        <button type="button" className={styles.refreshBtn} onClick={onRefresh} title="Find another playlist">
          ↻
        </button>
      </div>
    </div>
  );
}