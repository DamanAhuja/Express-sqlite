const express = require('express');
const Database = require('better-sqlite3');

const db = new Database('guestbook.db');
db.exec('CREATE TABLE IF NOT EXISTS entries (id INTEGER PRIMARY KEY, name TEXT, message TEXT, at TEXT DEFAULT CURRENT_TIMESTAMP)');
if (db.prepare('SELECT COUNT(*) AS n FROM entries').get().n === 0) {
  db.prepare('INSERT INTO entries (name, message) VALUES (?, ?)').run('Olive', 'First entry, written when the database was created.');
}

const app = express();
app.use(express.urlencoded({ extended: false }));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const version = require('better-sqlite3/package.json').version;

app.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM entries ORDER BY id DESC LIMIT 50').all();
  res.send(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Guestbook</title>
<style>
  body { font: 16px system-ui; background: #fffdf5; color: #222; margin: 0; padding: 20px; }
  form { display: grid; gap: 8px; margin-bottom: 20px; }
  input, textarea { font: inherit; padding: 8px; border: 1px solid #ccb; border-radius: 8px; }
  button { padding: 10px; border: 0; border-radius: 8px; background: #7a8a1a; color: #fff; font: inherit; }
  .e { border-bottom: 1px solid #eed; padding: 10px 0; } .e small { color: #998; }
</style></head><body>
<h1>Guestbook</h1><p>${rows.length} entries, saved in SQLite (better-sqlite3 ${version}).</p>
<form method="post" action="/sign">
  <input name="name" placeholder="Your name" required maxlength="40">
  <textarea name="message" placeholder="Say something" required maxlength="200"></textarea>
  <button>Sign</button>
</form>
${rows.map(r => `<div class="e"><b>${esc(r.name)}</b> <small>${esc(r.at)}</small><br>${esc(r.message)}</div>`).join('')}
</body></html>`);
});

app.post('/sign', (req, res) => {
  if (req.body.name && req.body.message) {
    db.prepare('INSERT INTO entries (name, message) VALUES (?, ?)').run(req.body.name.slice(0, 40), req.body.message.slice(0, 200));
  }
  res.redirect('/');
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log('Guestbook on ' + port));
