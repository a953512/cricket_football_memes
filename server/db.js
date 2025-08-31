const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./memes.db');

db.serialize(() => {
  db.run('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, password TEXT)');
  db.run('CREATE TABLE IF NOT EXISTS memes (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, imageUrl TEXT, category TEXT, uploadDate TEXT, userId INTEGER, isApproved INTEGER DEFAULT 0, FOREIGN KEY (userId) REFERENCES users(id))');
});

module.exports = db;