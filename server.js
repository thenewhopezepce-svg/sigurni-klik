const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(cors());
app.use(express.static(__dirname));

// SQLite baza
const db = new sqlite3.Database('database.db', (err) => {
  if (err) console.error(err.message);
  else console.log('Connected to SQLite database.');
});

// Inicijalizacija tabela ako ne postoje
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS panels (
    id TEXT PRIMARY KEY,
    content TEXT
  )`);

  const panels = ['oNama', 'creative', 'peer', 'motivacija', 'pitanja', 'dokumenti', 'instagram', 'kontakt'];
  panels.forEach(panel => {
    db.get(`SELECT * FROM panels WHERE id = ?`, [panel], (err, row) => {
      if (!row) {
        db.run(`INSERT INTO panels (id, content) VALUES (?, ?)`, [panel, `Tekst za karticu ${panel}`]);
      }
    });
  });
});

// GET sadržaj kartice
app.get('/content/:panel', (req, res) => {
  const panel = req.params.panel;
  db.get(`SELECT content FROM panels WHERE id=?`, [panel], (err, row) => {
    if (err) res.status(500).send(err.message);
    else res.json({ content: row ? row.content : "" });
  });
});

// POST izmjena kartice (admin)
app.post('/content/:panel', (req, res) => {
  const panel = req.params.panel;
  const { password, content } = req.body;
  if(password !== 'adminmladi987') return res.status(403).json({ error: 'Neautorizovano' });
  db.run(`UPDATE panels SET content=? WHERE id=?`, [content, panel], function(err) {
    if(err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Pokretanje servera
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
