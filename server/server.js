const express = require('express');
const multer = require('multer');
const path = require('path');
const db = require('./db');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Middleware to verify JWT
const authenticate = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  jwt.verify(token.split(' ')[1], process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Invalid token' });
    req.userId = decoded.userId;
    next();
  });
};

// File upload setup
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// Register user
app.post('/api/register', async (req, res) => {
  const { username, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  db.run('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword], (err) => {
    if (err) {
      console.error('Register error:', err.message);
      return res.status(400).json({ error: 'Username taken' });
    }
    console.log('User registered:', username);
    res.json({ message: 'User registered' });
  });
});

// Login user
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
    if (err || !user || !(await bcrypt.compare(password, user.password))) {
      console.error('Login error:', err ? err.message : 'Invalid credentials');
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    console.log('User logged in:', username);
    res.json({ token });
  });
});

// Upload meme
app.post('/api/memes', authenticate, upload.single('image'), (req, res) => {
  const { title, category } = req.body;
  const imageUrl = '/uploads/${req.file.filename}';
  const uploadDate = new Date().toISOString();
  const userId = req.userId;

  console.log('Uploading meme:', { title, category, imageUrl, userId });
  db.run(
    'INSERT INTO memes (title, imageUrl, category, uploadDate, userId, isApproved) VALUES (?, ?, ?, ?, ?, 1)',
    [title, category, imageUrl, uploadDate, userId],
    (err) => {
      if (err) {
        console.error('Insert error:', err.message);
        return res.status(500).json({ error: err.message });
      }
      console.log('Meme inserted:', { title, imageUrl, category });
      res.json({ message: 'Meme uploaded and approved', imageUrl });
    }
  );
});

// Get all memes
app.get('/api/memes', (req, res) => {
  db.all('SELECT * FROM memes', [], (err, rows) => {
    if (err) {
      console.error('Fetch error:', err.message);
      return res.status(500).json({ error: err.message });
    }
    console.log('Returning memes:', rows);
    res.json(rows || []);
  });
});

// Delete meme
app.delete('/api/memes/:id', authenticate, (req, res) => {
  const memeId = req.params.id;
  console.log('Deleting meme with ID:', memeId);
  db.run('DELETE FROM memes WHERE id = ?', [memeId], (err) => {
    if (err) {
      console.error('Delete error:', err.message);
      return res.status(500).json({ error: err.message });
    }
    console.log('Meme deleted:', memeId);
    res.json({ message: 'Meme deleted' });
  });
});

//const PORT = 5000;
//app.listen(PORT, () => console.log('Server running on port ${PORT}'));

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
