# Mood Music Room 🎵

A web app that detects your mood from how you type + what you write, then auto-queues a matching Spotify playlist.

---

## Project Structure

```
mood-music/
├── backend/        ← Node.js + Express API
│   ├── src/
│   │   ├── index.js
│   │   ├── routes/
│   │   │   ├── auth.js      ← Spotify OAuth
│   │   │   ├── spotify.js   ← Playlist search + playback
│   │   │   └── mood.js      ← Save/fetch mood history
│   │   └── models/
│   │       └── MoodEntry.js ← MongoDB schema
│   ├── .env.example
│   └── package.json
│
└── frontend/       ← React + Vite
    ├── src/
    │   ├── pages/
    │   │   ├── LandingPage.jsx
    │   │   ├── CallbackPage.jsx
    │   │   ├── JournalPage.jsx   ← Main app
    │   │   └── HistoryPage.jsx
    │   ├── components/
    │   │   ├── MoodIndicator.jsx
    │   │   └── PlaylistCard.jsx
    │   ├── utils/
    │   │   └── moodDetection.js  ← Core mood logic
    │   └── context/
    │       └── AuthContext.jsx
    └── package.json
```

---

## Step 1 — Get a Spotify App

1. Go to https://developer.spotify.com/dashboard
2. Click **Create App**
3. Fill in:
   - App name: `Mood Music Room`
   - Redirect URI: `http://localhost:5000/api/auth/callback`
4. Copy your **Client ID** and **Client Secret**

---

## Step 2 — Get a MongoDB URI

1. Go to https://cloud.mongodb.com (free account)
2. Create a free **M0 cluster**
3. Click **Connect → Drivers** and copy the connection string
4. Replace `<password>` in the URI with your DB user password

---

## Step 3 — Set up backend

```bash
cd backend
cp .env.example .env
# Edit .env and fill in your values (see below)
npm install
npm run dev
```

Your `.env` should look like:
```
PORT=5000
MONGO_URI=mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/moodmusic
SPOTIFY_CLIENT_ID=abc123yourClientId
SPOTIFY_CLIENT_SECRET=xyz789yourClientSecret
SPOTIFY_REDIRECT_URI=http://localhost:5000/api/auth/callback
SESSION_SECRET=anyrandomlongstring123
FRONTEND_URL=http://localhost:5173
```

You should see:
```
🚀 Server running on http://localhost:5000
✅ MongoDB connected
```

---

## Step 4 — Set up frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

---

## How it works

### Mood Detection (frontend only, no API cost)

Two signals are combined:

**Signal 1 — Keystroke dynamics** (`moodDetection.js`)
- Measures time between keystrokes (inter-key interval)
- Counts backspace rate (frustration signal)
- Fast typing + high backspaces = anxious/stressed
- Slow typing + low backspaces = calm/sad

**Signal 2 — Text sentiment** (uses `sentiment` npm package)
- Scores each word against a 2,477-word positive/negative lexicon
- Normalizes to 0–1 (0 = very negative, 1 = very positive)

**Combining them:**
```
valence (sentiment) × energy (typing speed) → 2D mood space

High valence + high energy  = 😊 Happy
High valence + low energy   = 😌 Calm
Low valence  + high energy  = 😰 Anxious
Low valence  + low energy   = 😢 Sad
Neutral zone                = 🎯 Focused
```

### Spotify Flow
1. User clicks "Connect with Spotify" → redirected to Spotify OAuth
2. Spotify redirects back to `/api/auth/callback` with a code
3. Backend exchanges code for access + refresh tokens
4. Tokens stored in localStorage
5. When mood is detected, frontend calls `/api/spotify/playlist?mood=calm`
6. Backend searches Spotify for a matching playlist and returns it
7. User clicks Play → backend calls Spotify playback API

---

## Deployment (free)

**Backend → Railway**
1. Push backend to a GitHub repo
2. Go to https://railway.app → New Project → Deploy from GitHub
3. Add all `.env` variables in Railway's dashboard
4. Update `SPOTIFY_REDIRECT_URI` in both Railway env vars and your Spotify app

**Frontend → Vercel**
1. Push frontend to GitHub
2. Go to https://vercel.com → New Project → import repo
3. Add env var: `VITE_API_URL=https://your-railway-url.up.railway.app`
4. Update `FRONTEND_URL` in Railway to your Vercel URL

---

## Common Issues

**"No active device" error when clicking Play**
→ Open Spotify on your phone/laptop first, play anything for 1 second, then come back and click Play.

**Mood not detecting**
→ You need to type at least 8 keystrokes + 30 characters before the algorithm has enough data.

**MongoDB connection failing**
→ In MongoDB Atlas, go to Network Access → Add IP Address → Allow access from anywhere (0.0.0.0/0) for development.

**Spotify says "Invalid redirect URI"**
→ Make sure the redirect URI in your Spotify dashboard exactly matches what's in your `.env` — no trailing slash.
