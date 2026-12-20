import { useEffect, useState } from 'react';
import { MOOD_META } from '../utils/moodDetection.js';
import styles from './MoodIndicator.module.css';

export default function MoodIndicator({ mood, moodData }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (mood) setVisible(true);
  }, [mood]);

  // An unknown mood string (e.g. from the AI) must never crash the card.
  const meta = (mood && MOOD_META[mood]) || null;

  return (
    <div className={styles.card}>
      <p className={styles.label}>Detected mood</p>
      {!meta ? (
        <div className={styles.empty}>
          <div className={styles.pulseRing} />
          <span className={styles.emptyText}>Listening...</span>
        </div>
      ) : (
        <div className={`${styles.moodDisplay} ${visible ? styles.visible : ''}`}>
          <div className={styles.moodOrb} style={{ background: meta.color, boxShadow: `0 0 32px ${meta.color}55` }}>
            <span className={styles.moodEmoji}>{meta.emoji}</span>
          </div>
          <div className={styles.moodInfo}>
            <span className={styles.moodName}>{meta.label}</span>
            <span className={styles.moodDesc}>{meta.desc}</span>
          </div>
          {moodData?.confidence > 0 && (
            <div className={styles.confidence}>
              <span className={styles.confLabel}>
                {moodData.lowConfidence ? 'Confidence — best guess' : 'Confidence'}
              </span>
              <div className={styles.confBar}>
                <div
                  className={styles.confFill}
                  style={{ width: `${Math.round(moodData.confidence * 100)}%`, background: meta.color }}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}