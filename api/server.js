import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import express from 'express';

const SITE = path.join(import.meta.dirname, '..'); // the folder with index.html

const db = new DatabaseSync(path.join(import.meta.dirname, 'guestbook.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

const { count } = db.prepare('SELECT COUNT(*) AS count FROM messages').get();
if (count === 0) {
  db.prepare('INSERT INTO messages (name, message) VALUES (?, ?)').run(
    'Host',
    'Welcome to my portfolio guestbook! Leave a message below.'
  );
}

const app = express();
app.set('trust proxy', 'loopback');
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.get('/api/messages', (req, res) => {
  const rows = db
    .prepare('SELECT id, name, message, created_at FROM messages ORDER BY id DESC')
    .all();
  res.json(rows);
});

app.post('/api/messages', (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!name || !message) {
    return res.status(400).json({ error: 'Both name and message are required.' });
  }
  if (name.length > 60 || message.length > 500) {
    return res.status(400).json({ error: 'Name (max 60) or message (max 500) is too long.' });
  }

  const info = db
    .prepare('INSERT INTO messages (name, message) VALUES (?, ?)')
    .run(name, message);

  const created = db
    .prepare('SELECT id, name, message, created_at FROM messages WHERE id = ?')
    .get(info.lastInsertRowid);

  res.status(201).json(created);
});

app.delete('/api/messages/:id', (req, res) => {
  const adminKey = process.env.ADMIN_KEY;
  if (!adminKey || req.get('x-admin-key') !== adminKey) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid message id' });
  }

  const info = db.prepare('DELETE FROM messages WHERE id = ?').run(id);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Message not found' });
  }

  res.json({ deleted: id });
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: `No route ${req.method} ${req.originalUrl}` });
});

app.use(express.static(SITE));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '127.0.0.1';

app.listen(PORT, HOST, (err) => {
  if (err) throw err; // Express 5 passes listen errors here
  console.log(`Guestbook on http://${HOST}:${PORT}`);
});
