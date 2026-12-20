import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Spotify callback no longer used — redirect to home
export default function CallbackPage() {
  const navigate = useNavigate();
  useEffect(() => { navigate('/'); }, [navigate]);
  return null;
}