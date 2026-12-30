const taskService = require('../services/task.service');

/**
 * Task Controller for AI Task Planning & Execution
 */

/**
 * GET /api/tasks
 * Retrieve recent tasks
 */
const getTasks = (req, res) => {
  const tasks = taskService.getAllTasks();
  res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks
  });
};

/**
 * GET /api/tasks/:id
 * Retrieve a specific task by ID
 */
const getTaskById = (req, res) => {
  const { id } = req.params;
  const task = taskService.getTaskById(id);

  if (!task) {
    return res.status(404).json({
      success: false,
      error: {
        message: `Task not found with ID: ${id}`,
        code: 'TASK_NOT_FOUND'
      }
    });
  }

  res.status(200).json({
    success: true,
    task
  });
};

/**
 * POST /api/tasks
 * Create a new task and generate its execution plan
 */
const createTask = async (req, res, next) => {
  try {
    const userRequest = req.body.userRequest || req.body.prompt;
    if (!userRequest || typeof userRequest !== 'string' || !userRequest.trim()) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'userRequest is required.',
          code: 'MISSING_USER_REQUEST'
        }
      });
    }

    const task = await taskService.createTask(userRequest.trim(), req.body.context || {});

    res.status(201).json({
      success: true,
      task
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/tasks/:id/execute
 * Execute the task steps sequentially using registered tools
 */
const executeTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const task = await taskService.executeTask(id, req.body.context || {});

    res.status(200).json({
      success: true,
      task
    });
  } catch (err) {
    if (err.statusCode === 404) {
      return res.status(404).json({
        success: false,
        error: {
          message: err.message,
          code: 'TASK_NOT_FOUND'
        }
      });
    }
    next(err);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  executeTask
};
