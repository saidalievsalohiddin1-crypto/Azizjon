import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- SQLite bazasini sozlash ---
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      service TEXT NOT NULL,
      duration INTEGER NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT,
      text TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS debts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      telegram TEXT,
      message TEXT,
      has_image INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);
});

// --- Express ilovasi ---
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Sog'liqni tekshirish
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Barber backend ishmoqda' });
});

// --- BOOKINGS (navbatlar) ---

// Ma'lum sana bo'yicha navbatlar
app.get('/api/bookings', (req, res) => {
  const { date } = req.query;
  if (!date) {
    return res.status(400).json({ error: 'date query param kerak (YYYY-MM-DD)' });
  }

  db.all(
    `SELECT * FROM bookings WHERE date = ? ORDER BY time`,
    [date],
    (err, rows) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Bazadan o\'qishda xatolik' });
      }
      res.json(rows);
    }
  );
});

// Yangi navbat qo'shish
app.post('/api/bookings', (req, res) => {
  const { date, time, name, phone, service, duration } = req.body || {};
  if (!date || !time || !name || !phone || !service || !duration) {
    return res.status(400).json({ error: 'date, time, name, phone, service, duration majburiy' });
  }

  const stmt = db.prepare(
    `INSERT INTO bookings (date, time, name, phone, service, duration) VALUES (?, ?, ?, ?, ?, ?)`
  );
  stmt.run([date, time, name, phone, service, duration], function (err) {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Navbatni saqlashda xatolik' });
    }
    res.status(201).json({
      id: this.lastID,
      date,
      time,
      name,
      phone,
      service,
      duration
    });
  });
});

// Navbatni o'chirish
app.delete('/api/bookings/:id', (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM bookings WHERE id = ?`, [id], function (err) {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Navbatni o\'chirishda xatolik' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Navbat topilmadi' });
    }
    res.json({ success: true });
  });
});

// --- MESSAGES (mijoz xabarlari) ---

app.get('/api/messages', (req, res) => {
  db.all(`SELECT * FROM messages ORDER BY created_at DESC`, [], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Xabarlarni olishda xatolik' });
    }
    res.json(rows);
  });
});

app.post('/api/messages', (req, res) => {
  const { name, phone, text } = req.body || {};
  if (!name || !text) {
    return res.status(400).json({ error: 'name va text majburiy, phone ixtiyoriy' });
  }

  const stmt = db.prepare(
    `INSERT INTO messages (name, phone, text) VALUES (?, ?, ?)`
  );
  stmt.run([name, phone || null, text], function (err) {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Xabarni saqlashda xatolik' });
    }
    res.status(201).json({
      id: this.lastID,
      name,
      phone: phone || null,
      text
    });
  });
});

// --- DEBTS (qarz to'lash so'rovlari) ---

app.get('/api/debts', (req, res) => {
  db.all(`SELECT * FROM debts ORDER BY created_at DESC`, [], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Qarz ma\'lumotlarini olishda xatolik' });
    }
    res.json(rows);
  });
});

app.post('/api/debts', (req, res) => {
  const { firstName, lastName, phone, telegram, message, hasImage } = req.body || {};
  if (!firstName || !lastName || !phone) {
    return res.status(400).json({ error: 'firstName, lastName va phone majburiy' });
  }

  const stmt = db.prepare(
    `INSERT INTO debts (first_name, last_name, phone, telegram, message, has_image)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  stmt.run(
    [firstName, lastName, phone, telegram || null, message || null, hasImage ? 1 : 0],
    function (err) {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Qarz ma\'lumotini saqlashda xatolik' });
      }
      res.status(201).json({
        id: this.lastID,
        firstName,
        lastName,
        phone,
        telegram: telegram || null,
        message: message || null,
        hasImage: !!hasImage
      });
    }
  );
});

app.listen(PORT, () => {
  console.log(`Backend server http://localhost:${PORT} da ishga tushdi`);
});

