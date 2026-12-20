import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import spotifyRoutes from './routes/spotify.js';
import moodRoutes from './routes/mood.js';

dotenv.config();

const app = express();
app.disable('x-powered-by');

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/spotify', spotifyRoutes);
app.use('/api/mood', moodRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

function startServer(port) {
  app.listen(port, '127.0.0.1')
    .on('listening', () => {
      console.log(`\n🚀 Server running on http://127.0.0.1:${port}`);
      console.log('📁 Users stored in: users.json');
      console.log('📁 Mood data stored in: mood-data.json\n');
    })
    .on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.log(`⚠️  Port ${port} busy, trying ${port + 1}...`);
        startServer(port + 1);
      } else {
        console.error('Server error:', err);
      }
    });
}

startServer(Number(process.env.PORT) || 3001);