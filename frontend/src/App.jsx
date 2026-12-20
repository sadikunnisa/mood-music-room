import { Component } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { MoodSessionProvider } from './context/MoodSessionContext.jsx';
import AmbientBackground from './components/AmbientBackground.jsx';
import LandingPage from './pages/LandingPage.jsx';
import CallbackPage from './pages/CallbackPage.jsx';
import JournalPage from './pages/JournalPage.jsx';
import InsightsPage from './pages/InsightsPage.jsx';
import PlaylistsPage from './pages/PlaylistsPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

// If any page throws while rendering, show a friendly message instead of a blank
// white screen (the whole app used to disappear).
class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error, info) { console.error('Page crashed:', error, info?.componentStack); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" style={{ maxWidth: 420, margin: '15vh auto', padding: 24, textAlign: 'center', fontFamily: 'inherit' }}>
        <h2 style={{ marginBottom: 8 }}>Something went wrong</h2>
        <p style={{ color: '#6b6779', marginBottom: 20 }}>This page hit an unexpected problem. Your data is safe.</p>
        <button type="button" onClick={() => window.location.assign('/')}
          style={{ padding: '10px 22px', borderRadius: 10, border: 'none', background: '#5b2eff', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
          Back to home
        </button>
      </div>
    );
  }
}

export default function App() {
  return (
    <AuthProvider>
      <MoodSessionProvider>
        <AmbientBackground />
        <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh' }}>
          <ErrorBoundary>
          <Routes>
            <Route path="/"          element={<LandingPage />} />
            <Route path="/callback"  element={<CallbackPage />} />
            <Route path="/journal"   element={<JournalPage />} />
            <Route path="/insights"  element={<InsightsPage />} />
            <Route path="/playlists" element={<PlaylistsPage />} />
            <Route path="/history"   element={<HistoryPage />} />
            <Route path="/profile"   element={<ProfilePage />} />
            <Route path="*"          element={<Navigate to="/" replace />} />
          </Routes>
          </ErrorBoundary>
        </div>
      </MoodSessionProvider>
    </AuthProvider>
  );
}