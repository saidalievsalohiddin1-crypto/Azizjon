import express from 'express';
import sqlite3 from 'sqlite3';
import cors from 'cors';

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Ma'lumotlar bazasini ulash
const db = new sqlite3.Database('./database.sqlite', (err) => {
  if (err) {
    console.error('Bazaga ulanishda xato:', err.message);
  } else {
    console.log('SQLite bazasiga ulandi.');
    createTables();
  }
});

// Jadval larni yaratish (Agar mavjud bo'lmasa)
function createTables() {
  db.serialize(() => {
    // Navbatlar jadvali
    db.run(`CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT,
      time TEXT,
      name TEXT,
      phone TEXT,
      service TEXT,
      duration TEXT
    )`);

    // Xabarlar jadvali
    db.run(`CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      phone TEXT,
      text TEXT
    )`);

    // Qarzlar jadvali
    db.run(`CREATE TABLE IF NOT EXISTS debts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      firstName TEXT,
      lastName TEXT,
      phone TEXT,
      telegram TEXT,
      message TEXT,
      hasImage BOOLEAN
    )`);
  });
}

// --- API ENDPOINTLAR ---

// 1. Sog'liqni tekshirish
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server ishlamoqda' });
});

// 2. Navbatlar (Bookings)
app.get('/api/bookings', (req, res) => {
  const { date } = req.query;
  const query = date ? "SELECT * FROM bookings WHERE date = ?" : "SELECT * FROM bookings";
  const params = date ? [date] : [];

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/bookings', (req, res) => {
  const { date, time, name, phone, service, duration } = req.body;
  const sql = `INSERT INTO bookings (date, time, name, phone, service, duration) VALUES (?, ?, ?, ?, ?, ?)`;
  
  db.run(sql, [date, time, name, phone, service, duration], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: this.lastID, ...req.body });
  });
});

app.delete('/api/bookings/:id', (req, res) => {
  db.run(`DELETE FROM bookings WHERE id = ?`, req.params.id, function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

// 3. Xabarlar (Messages)
app.get('/api/messages', (req, res) => {
  db.all("SELECT * FROM messages", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/messages', (req, res) => {
  const { name, phone, text } = req.body;
  db.run(`INSERT INTO messages (name, phone, text) VALUES (?, ?, ?)`, [name, phone, text], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: this.lastID, name, phone, text });
  });
});

// 4. Qarzlar (Debts)
app.get('/api/debts', (req, res) => {
  db.all("SELECT * FROM debts", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/debts', (req, res) => {
  const { firstName, lastName, phone, telegram, message, hasImage } = req.body;
  const sql = `INSERT INTO debts (firstName, lastName, phone, telegram, message, hasImage) VALUES (?, ?, ?, ?, ?, ?)`;
  
  db.run(sql, [firstName, lastName, phone, telegram, message, hasImage], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: this.lastID, ...req.body });
  });
});

// Serverni yurgizish
app.listen(PORT, () => {
  console.log(`Backend server http://localhost:${PORT} manzili orqali ishga tushdi`);
});