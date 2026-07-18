const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const authenticate = require('../middleware/auth');
const { validateComment } = require('../middleware/validate');

router.use(authenticate);

router.get('/task/:task_id', commentController.getCommentsByTask);
router.post('/', validateComment, commentController.createComment);
router.delete('/:id', commentController.deleteComment);

module.exports = router;
