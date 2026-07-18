// Simple input validation helpers used across routes

function validateRegister(req, res, next) {
  const { name, email, password } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, message: 'Name is required.' });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: 'A valid email is required.' });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
  }
  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }
  next();
}

function validateProject(req, res, next) {
  const { title } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ success: false, message: 'Project title is required.' });
  }
  next();
}

function validateTask(req, res, next) {
  const { title, project_id, status } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ success: false, message: 'Task title is required.' });
  }
  if (!project_id) {
    return res.status(400).json({ success: false, message: 'project_id is required.' });
  }
  if (status && !['Pending', 'In Progress', 'Completed'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status value.' });
  }
  next();
}

function validateComment(req, res, next) {
  const { task_id, content } = req.body;
  if (!task_id) {
    return res.status(400).json({ success: false, message: 'task_id is required.' });
  }
  if (!content || !content.trim()) {
    return res.status(400).json({ success: false, message: 'Comment content is required.' });
  }
  next();
}

module.exports = {
  validateRegister,
  validateLogin,
  validateProject,
  validateTask,
  validateComment
};
