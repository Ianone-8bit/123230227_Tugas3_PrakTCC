const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || '34.172.113.167',
  user: process.env.DB_USER || 'admin',
  password: process.env.DB_PASSWORD || 'mypassword',
  database: process.env.DB_NAME || 'notes_123230227',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Initialize table
async function initDB() {
  const sql = `
    CREATE TABLE IF NOT EXISTS notes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      content TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `;
  await pool.query(sql);
  console.log('Database initialized');
}

// ─── Routes ─────────────────────────────────────────────

// GET /api/notes — list all notes
app.get('/api/notes', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM notes ORDER BY created_at DESC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/notes/:id — get single note
app.get('/api/notes/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM notes WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Note not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/notes — create note
app.post('/api/notes', async (req, res) => {
  const { title, content } = req.body;
  if (!title) return res.status(400).json({ success: false, message: 'Title is required' });
  try {
    const [result] = await pool.query(
      'INSERT INTO notes (title, content) VALUES (?, ?)',
      [title, content || '']
    );
    const [rows] = await pool.query('SELECT * FROM notes WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/notes/:id — update note
app.put('/api/notes/:id', async (req, res) => {
  const { title, content } = req.body;
  if (!title) return res.status(400).json({ success: false, message: 'Title is required' });
  try {
    const [result] = await pool.query(
      'UPDATE notes SET title = ?, content = ? WHERE id = ?',
      [title, content || '', req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Note not found' });
    const [rows] = await pool.query('SELECT * FROM notes WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/notes/:id — delete note
app.delete('/api/notes/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM notes WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Note not found' });
    res.json({ success: true, message: 'Note deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Health check
app.get('/', (req, res) => {
  res.json({ success: true, message: 'Notes API is running' });
});

// Start server
initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
