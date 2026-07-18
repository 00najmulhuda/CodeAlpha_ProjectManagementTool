const db = require('../config/database');

const TaskModel = {
  create({ project_id, title, description, status, due_date, assigned_user_id, created_by }) {
    const stmt = db.prepare(
      `INSERT INTO tasks (project_id, title, description, status, due_date, assigned_user_id, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    const info = stmt.run(
      project_id,
      title,
      description || '',
      status || 'Pending',
      due_date || null,
      assigned_user_id || null,
      created_by
    );
    return info.lastInsertRowid;
  },

  findAllByProject(projectId) {
    return db
      .prepare(
        `SELECT t.*, u.name AS assigned_user_name
         FROM tasks t
         LEFT JOIN users u ON u.id = t.assigned_user_id
         WHERE t.project_id = ?
         ORDER BY t.created_at DESC`
      )
      .all(projectId);
  },

  findAllByUser(userId) {
    return db
      .prepare(
        `SELECT t.*, p.title AS project_title
         FROM tasks t
         JOIN projects p ON p.id = t.project_id
         WHERE p.owner_id = ?
         ORDER BY t.created_at DESC`
      )
      .all(userId);
  },

  findById(id) {
    return db
      .prepare(
        `SELECT t.*, u.name AS assigned_user_name
         FROM tasks t
         LEFT JOIN users u ON u.id = t.assigned_user_id
         WHERE t.id = ?`
      )
      .get(id);
  },

  update(id, { title, description, status, due_date, assigned_user_id }) {
    const stmt = db.prepare(
      `UPDATE tasks SET title = ?, description = ?, status = ?, due_date = ?, assigned_user_id = ?
       WHERE id = ?`
    );
    const info = stmt.run(
      title,
      description || '',
      status || 'Pending',
      due_date || null,
      assigned_user_id || null,
      id
    );
    return info.changes;
  },

  delete(id) {
    const info = db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
    return info.changes;
  },

  getStatsByUser(userId) {
    const totalProjects = db
      .prepare('SELECT COUNT(*) AS count FROM projects WHERE owner_id = ?')
      .get(userId).count;

    const totalTasks = db
      .prepare(
        `SELECT COUNT(*) AS count FROM tasks t
         JOIN projects p ON p.id = t.project_id WHERE p.owner_id = ?`
      )
      .get(userId).count;

    const pendingTasks = db
      .prepare(
        `SELECT COUNT(*) AS count FROM tasks t
         JOIN projects p ON p.id = t.project_id WHERE p.owner_id = ? AND t.status = 'Pending'`
      )
      .get(userId).count;

    const inProgressTasks = db
      .prepare(
        `SELECT COUNT(*) AS count FROM tasks t
         JOIN projects p ON p.id = t.project_id WHERE p.owner_id = ? AND t.status = 'In Progress'`
      )
      .get(userId).count;

    const completedTasks = db
      .prepare(
        `SELECT COUNT(*) AS count FROM tasks t
         JOIN projects p ON p.id = t.project_id WHERE p.owner_id = ? AND t.status = 'Completed'`
      )
      .get(userId).count;

    return { totalProjects, totalTasks, pendingTasks, inProgressTasks, completedTasks };
  }
};

module.exports = TaskModel;
