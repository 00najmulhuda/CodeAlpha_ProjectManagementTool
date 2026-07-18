const db = require('../config/database');

const CommentModel = {
  create(taskId, userId, content) {
    const stmt = db.prepare(
      'INSERT INTO comments (task_id, user_id, content) VALUES (?, ?, ?)'
    );
    const info = stmt.run(taskId, userId, content);
    return info.lastInsertRowid;
  },

  findAllByTask(taskId) {
    return db
      .prepare(
        `SELECT c.*, u.name AS user_name
         FROM comments c
         JOIN users u ON u.id = c.user_id
         WHERE c.task_id = ?
         ORDER BY c.created_at ASC`
      )
      .all(taskId);
  },

  findById(id) {
    return db.prepare('SELECT * FROM comments WHERE id = ?').get(id);
  },

  delete(id) {
    const info = db.prepare('DELETE FROM comments WHERE id = ?').run(id);
    return info.changes;
  }
};

module.exports = CommentModel;
