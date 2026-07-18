const db = require('../config/database');

const ProjectModel = {
  create(title, description, ownerId) {
    const stmt = db.prepare(
      'INSERT INTO projects (title, description, owner_id) VALUES (?, ?, ?)'
    );
    const info = stmt.run(title, description || '', ownerId);
    return info.lastInsertRowid;
  },

  findAllByUser(userId) {
    return db
      .prepare(
        `SELECT p.*, u.name AS owner_name,
                (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) AS task_count,
                (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status = 'Completed') AS completed_count
         FROM projects p
         JOIN users u ON u.id = p.owner_id
         WHERE p.owner_id = ?
         ORDER BY p.created_at DESC`
      )
      .all(userId);
  },

  findById(id) {
    return db
      .prepare(
        `SELECT p.*, u.name AS owner_name FROM projects p
         JOIN users u ON u.id = p.owner_id WHERE p.id = ?`
      )
      .get(id);
  },

  update(id, title, description) {
    const stmt = db.prepare('UPDATE projects SET title = ?, description = ? WHERE id = ?');
    const info = stmt.run(title, description || '', id);
    return info.changes;
  },

  delete(id) {
    const info = db.prepare('DELETE FROM projects WHERE id = ?').run(id);
    return info.changes;
  }
};

module.exports = ProjectModel;
