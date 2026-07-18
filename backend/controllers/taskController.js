const TaskModel = require('../models/taskModel');
const ProjectModel = require('../models/projectModel');

// Helper: ensures the requesting user owns the parent project of a task
function assertProjectOwnership(projectId, userId) {
  const project = ProjectModel.findById(projectId);
  if (!project) return { error: 404, message: 'Project not found.' };
  if (project.owner_id !== userId) return { error: 403, message: 'You do not have access to this project.' };
  return { project };
}

exports.getAllTasks = (req, res) => {
  try {
    const { project_id } = req.query;

    if (project_id) {
      const check = assertProjectOwnership(project_id, req.user.id);
      if (check.error) return res.status(check.error).json({ success: false, message: check.message });
      const tasks = TaskModel.findAllByProject(project_id);
      return res.status(200).json({ success: true, tasks });
    }

    // No project_id given -> return all tasks across the user's projects
    const tasks = TaskModel.findAllByUser(req.user.id);
    res.status(200).json({ success: true, tasks });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching tasks.' });
  }
};

exports.getTaskById = (req, res) => {
  try {
    const task = TaskModel.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }
    const check = assertProjectOwnership(task.project_id, req.user.id);
    if (check.error) return res.status(check.error).json({ success: false, message: check.message });

    res.status(200).json({ success: true, task });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching task.' });
  }
};

exports.createTask = (req, res) => {
  try {
    const { project_id, title, description, status, due_date, assigned_user_id } = req.body;

    const check = assertProjectOwnership(project_id, req.user.id);
    if (check.error) return res.status(check.error).json({ success: false, message: check.message });

    const taskId = TaskModel.create({
      project_id,
      title: title.trim(),
      description,
      status,
      due_date,
      assigned_user_id,
      created_by: req.user.id
    });

    const task = TaskModel.findById(taskId);
    res.status(201).json({ success: true, message: 'Task created successfully.', task });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error creating task.' });
  }
};

exports.updateTask = (req, res) => {
  try {
    const task = TaskModel.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }
    const check = assertProjectOwnership(task.project_id, req.user.id);
    if (check.error) return res.status(check.error).json({ success: false, message: check.message });

    const { title, description, status, due_date, assigned_user_id } = req.body;
    TaskModel.update(req.params.id, {
      title: title ? title.trim() : task.title,
      description: description !== undefined ? description : task.description,
      status: status || task.status,
      due_date: due_date !== undefined ? due_date : task.due_date,
      assigned_user_id: assigned_user_id !== undefined ? assigned_user_id : task.assigned_user_id
    });

    const updated = TaskModel.findById(req.params.id);
    res.status(200).json({ success: true, message: 'Task updated successfully.', task: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error updating task.' });
  }
};

exports.deleteTask = (req, res) => {
  try {
    const task = TaskModel.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }
    const check = assertProjectOwnership(task.project_id, req.user.id);
    if (check.error) return res.status(check.error).json({ success: false, message: check.message });

    TaskModel.delete(req.params.id);
    res.status(200).json({ success: true, message: 'Task deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error deleting task.' });
  }
};

exports.getDashboardStats = (req, res) => {
  try {
    const stats = TaskModel.getStatsByUser(req.user.id);
    res.status(200).json({ success: true, stats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching dashboard stats.' });
  }
};
