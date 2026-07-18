const db = require('../config/database');

const UserModel = {
  create(name, email, hashedPassword) {
    const stmt = db.prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)');
    const info = stmt.run(name, email, hashedPassword);
    return info.lastInsertRowid;
  },

  findByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  },

  findById(id) {
    return db.prepare('SELECT id, name, email, created_at FROM users WHERE id = ?').get(id);
  },

  findAll() {
    return db.prepare('SELECT id, name, email FROM users ORDER BY name ASC').all();
  }
};

module.exports = UserModel;
