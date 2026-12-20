import styles from './PageBackdrop.module.css';

/**
 * Themed full-page background.
 *   variant: 'insights' | 'profile'
 *   mood (insights only, optional): 'happy' | 'calm' | 'anxious' | 'sad' | 'focused'
 * Wrap the OUTERMOST element of the page with it.
 */
export default function PageBackdrop({ variant = 'profile', mood, children }) {
  return (
    <div className={`${styles.base} ${styles[variant]}`} data-mood={mood || undefined}>
      {children}
    </div>
  );
}