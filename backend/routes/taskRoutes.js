const express = require('express');
const {
  createTask,
  getAllTasks,
  getMyTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
} = require('../controllers/taskController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

router.use(protect);

// Must come before /:id so 'my-tasks' is not matched as an :id param
router.get('/my-tasks', getMyTasks);

router
  .route('/')
  .post(authorizeRoles('MANAGER'), createTask)
  .get(authorizeRoles('MANAGER'), getAllTasks);

router
  .route('/:id')
  .get(validateObjectId('id'), getTaskById)
  .put(authorizeRoles('MANAGER'), validateObjectId('id'), updateTask)
  .delete(authorizeRoles('MANAGER'), validateObjectId('id'), deleteTask);

router.patch('/:id/status', validateObjectId('id'), updateTaskStatus);

module.exports = router;
