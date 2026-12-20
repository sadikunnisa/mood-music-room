// One-time cleanup: collapses duplicate History entries that were created by
// switching language / pressing refresh (same user, same mood, same text, saved
// within 30 minutes of the first one). Keeps the FIRST entry of each group.
//
//   node dedupe-history.js            -> dry run, shows what it would remove
//   node dedupe-history.js --write    -> makes a backup copy, then removes them
//   node dedupe-history.js path/to/mood-data.json [--write]
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const write = args.includes('--write');
const file = path.resolve(args.find((a) => !a.startsWith('--')) ?? 'mood-data.json');
const WINDOW_MS = 30 * 60 * 1000;

if (!fs.existsSync(file)) { console.error('File not found:', file); process.exit(1); }
const entries = JSON.parse(fs.readFileSync(file, 'utf8'));
if (!Array.isArray(entries)) { console.error('Unexpected file format (expected a JSON array)'); process.exit(1); }

const sorted = [...entries].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
const lastKept = new Map(); // userId|mood|snippet -> time of the first entry of that group
const keep = [];
for (const e of sorted) {
  const key = [e.userId, e.mood, e.journalSnippet ?? ''].join('|');
  const t = new Date(e.createdAt).getTime();
  const groupStart = lastKept.get(key);
  if (groupStart !== undefined && t - groupStart < WINDOW_MS) continue; // duplicate
  lastKept.set(key, t);
  keep.push(e);
}

const removed = entries.length - keep.length;
console.log(`Entries: ${entries.length}  ->  ${keep.length}   (${removed} duplicates ${write ? 'removed' : 'would be removed'})`);
if (write && removed > 0) {
  const backup = `${file}.backup-${Date.now()}`;
  fs.copyFileSync(file, backup);
  fs.writeFileSync(file, JSON.stringify(keep, null, 2), 'utf8');
  console.log('Backup saved to', backup);
} else if (!write && removed > 0) {
  console.log('Nothing changed. Run again with --write to apply.');
}