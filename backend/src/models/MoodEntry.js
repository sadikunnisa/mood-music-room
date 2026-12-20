import mongoose from 'mongoose';

const moodEntrySchema = new mongoose.Schema({
  userId: { type: String, required: true }, // Spotify user ID
  mood: { type: String, enum: ['happy', 'calm', 'anxious', 'sad', 'energetic'], required: true },
  sentimentScore: { type: Number }, // 0-1
  typingScore: { type: Number },    // 0-1
  journalSnippet: { type: String, maxlength: 100 }, // first 100 chars only
  playlistId: { type: String },
  playlistName: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('MoodEntry', moodEntrySchema);