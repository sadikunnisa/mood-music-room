import { MOOD_META } from '../utils/moodDetection.js';
import styles from './PlaylistCard.module.css';

export default function PlaylistCard({ playlist, loading, mood, onRefresh }) {
  const meta = mood ? MOOD_META[mood] : null;

  if (loading) {
    return (
      <div className={styles.card}>
        <p className={styles.label}>Matched playlist</p>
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
        <p className={styles.label}>Matched playlist</p>
        <p className={styles.empty}>Playlist will appear once your mood is detected.</p>
      </div>
    );
  }

  if (playlist.isFallback) {
    return (
      <div className={styles.card} style={{ borderColor: meta ? `${meta.color}44` : undefined }}>
        <p className={styles.label}>Matched playlist</p>
        <div className={styles.playlist}>
          <div className={styles.coverFallback} style={{ background: (meta?.color || '#888') + '33' }}>
            <span>♪</span>
          </div>
          <div className={styles.info}>
            <p className={styles.name}>{playlist.name}</p>
            <p className={styles.owner}>{playlist.owner}</p>
            <p className={styles.tracks}>{playlist.tracks} tracks</p>
          </div>
        </div>
        <p style={{ color: '#f87171', fontSize: '0.8rem', marginTop: '8px' }}>
          ⚠️ Could not reach music service.
        </p>
        <div className={styles.actions}>
          <button className={styles.refreshBtn} onClick={onRefresh}>↻ Retry</button>
        </div>
      </div>
    );
  }

  const isYouTube = playlist.source === 'youtube';
  const isSpotify = playlist.source !== 'youtube' && playlist.source !== 'jiosaavn' && playlist.id;

  return (
    <div className={styles.card} style={{ borderColor: meta ? `${meta.color}44` : undefined }}>
      <p className={styles.label}>Matched playlist</p>

      <div className={styles.playlist}>
        {playlist.image ? (
          <img src={playlist.image} alt={playlist.name} className={styles.cover} />
        ) : (
          <div className={styles.coverFallback} style={{ background: (meta?.color || '#888') + '33' }}>
            <span>{isYouTube ? '▶' : '♪'}</span>
          </div>
        )}
        <div className={styles.info}>
          <p className={styles.name}>{playlist.name}</p>
          <p className={styles.owner}>by {playlist.owner}</p>
          {playlist.tracks > 0 && <p className={styles.tracks}>{playlist.tracks} tracks</p>}
          {isYouTube && (
            <p style={{ fontSize: '0.7rem', color: '#ff0000', marginTop: '2px' }}>via YouTube Music</p>
          )}
        </div>
      </div>

      {/* Spotify embed */}
      {isSpotify && (
        <iframe
          src={`https://open.spotify.com/embed/playlist/${playlist.id}?utm_source=generator&theme=0`}
          width="100%"
          height="152"
          frameBorder="0"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          style={{ borderRadius: '12px', marginTop: '12px', border: 'none' }}
        />
      )}

      {/* YouTube Music button */}
      {isYouTube && playlist.external_url && (
        <a
          href={playlist.external_url}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'block',
            marginTop: '12px',
            padding: '10px 16px',
            background: '#ff0000',
            color: '#fff',
            borderRadius: '8px',
            textAlign: 'center',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '0.9rem',
          }}
        >
          ▶ Open on YouTube Music
        </a>
      )}

      <div className={styles.actions}>
        <button className={styles.refreshBtn} onClick={onRefresh} title="Find another playlist">
          ↻
        </button>
      </div>
    </div>
  );
}