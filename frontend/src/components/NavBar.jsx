import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Each section gets its own bold flat color — a distinctly Duolingo trait
// (compare their skill-tree/practice/leaderboard tabs) rather than one
// monochrome accent color for every active state.
const NAV_ITEMS = [
  { key: 'journal',   label: 'Journal',   path: '/journal',   emoji: '✍️', color: '#4e7bff' },
  { key: 'insights',  label: 'Insights',  path: '/insights',  emoji: '🔍', color: '#b657ff' },
  { key: 'playlists', label: 'Playlists', path: '/playlists', emoji: '🎵', color: '#ffc800' },
  { key: 'history',   label: 'History',   path: '/history',   emoji: '📈', color: '#1cc8b0' },
  { key: 'profile',   label: 'Profile',   path: '/profile',   emoji: '🙂', color: '#ff6a3d' },
];

// Chunky 3D-pressable button: flat color + a solid offset bottom-shadow that
// compresses on press, the single most recognizable Duolingo UI signature.
function chunkyStyle(color, isActive) {
  return {
    position: 'relative', display: 'flex', alignItems: 'center', gap: '6px',
    padding: '8px 16px', borderRadius: '16px', border: 'none', cursor: 'pointer',
    fontSize: '0.85rem', fontFamily: 'var(--font-display, inherit)', fontWeight: 700,
    background: isActive ? color : 'transparent',
    color: isActive ? '#1a1a24' : '#9a9aa8',
    boxShadow: isActive ? `0 4px 0 rgba(0,0,0,0.28)` : 'none',
    transform: 'translateY(0)',
    transition: 'transform 0.08s ease, box-shadow 0.08s ease, background 0.15s ease, color 0.15s ease',
  };
}

export default function NavBar({ active }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <header
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 24px', flexWrap: 'wrap', gap: '10px',
        position: 'sticky', top: 0, zIndex: 10,
        background: 'var(--surface, #1a1a24)', borderBottom: '3px solid var(--border, rgba(255,255,255,0.08))',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
        <span
          onClick={() => navigate('/journal')}
          style={{
            fontWeight: 800, fontSize: '1.15rem', color: '#fff', cursor: 'pointer',
            whiteSpace: 'nowrap', fontFamily: 'var(--font-display, inherit)',
          }}
        >
          🎧 Mood Music Room
        </span>
        <nav style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.key;
            return (
              <button
                key={item.key}
                onClick={() => navigate(item.path)}
                onMouseDown={(e) => { if (isActive) { e.currentTarget.style.transform = 'translateY(4px)'; e.currentTarget.style.boxShadow = '0 0 0 rgba(0,0,0,0.28)'; } }}
                onMouseUp={(e) => { if (isActive) { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 0 rgba(0,0,0,0.28)'; } }}
                onMouseLeave={(e) => { if (isActive) { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 0 rgba(0,0,0,0.28)'; } }}
                style={chunkyStyle(item.color, isActive)}
              >
                <span style={{ fontSize: '1rem' }}>{item.emoji}</span>
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {user && <span style={{ color: '#9a9aa8', fontSize: '0.82rem', fontWeight: 700 }}>{user.display_name}</span>}
        <button
          onClick={logout}
          style={{
            padding: '7px 16px', borderRadius: '14px', border: '2.5px solid var(--border, rgba(255,255,255,0.08))',
            background: 'transparent', color: '#ccc', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 700,
          }}
        >
          Sign out
        </button>
      </div>
    </header>
  );
}