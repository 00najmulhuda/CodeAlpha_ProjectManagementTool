const CommentModel = require('../models/commentModel');
const TaskModel = require('../models/taskModel');
const ProjectModel = require('../models/projectModel');

function assertTaskAccess(taskId, userId) {
  const task = TaskModel.findById(taskId);
  if (!task) return { error: 404, message: 'Task not found.' };
  const project = ProjectModel.findById(task.project_id);
  if (!project || project.owner_id !== userId) {
    return { error: 403, message: 'You do not have access to this task.' };
  }
  return { task };
}

exports.getCommentsByTask = (req, res) => {
  try {
    const { task_id } = req.params;
    const check = assertTaskAccess(task_id, req.user.id);
    if (check.error) return res.status(check.error).json({ success: false, message: check.message });

    const comments = CommentModel.findAllByTask(task_id);
    res.status(200).json({ success: true, comments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching comments.' });
  }
};

exports.createComment = (req, res) => {
  try {
    const { task_id, content } = req.body;
    const check = assertTaskAccess(task_id, req.user.id);
    if (check.error) return res.status(check.error).json({ success: false, message: check.message });

    const commentId = CommentModel.create(task_id, req.user.id, content.trim());
    const comments = CommentModel.findAllByTask(task_id);
    const comment = comments.find((c) => c.id === commentId);

    res.status(201).json({ success: true, message: 'Comment added successfully.', comment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error adding comment.' });
  }
};

exports.deleteComment = (req, res) => {
  try {
    const comment = CommentModel.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found.' });
    }
    if (comment.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only delete your own comments.' });
    }

    CommentModel.delete(req.params.id);
    res.status(200).json({ success: true, message: 'Comment deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error deleting comment.' });
  }
};
