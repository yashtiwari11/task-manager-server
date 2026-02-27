const taskService = require("../services/task.service");

// CREATE TASK
exports.createTask = async (req, res) => {
  try {
    const { title, description, priority, dueDate } = req.body;

    const task = await taskService.createTask({
      title,
      description,
      priority,
      dueDate,
      userId: req.user.id,
    });

    res.status(201).json({
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message });
  }
};

// GET USER TASKS WITH PAGINATION + FILTER + SEARCH
exports.getTasks = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const { status, priority, search } = req.query;

    const result = await taskService.getTasks({
      userId: req.user.id,
      page,
      limit,
      status,
      priority,
      search,
    });

    res.json(result);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message });
  }
};

// GET ARCHIVED TASKS
exports.getArchivedTasks = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;

    const result = await taskService.getArchivedTasks({
      userId: req.user.id,
      page,
      limit,
    });

    res.json(result);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message });
  }
};

// UPDATE TASK
exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await taskService.updateTask({
      taskId: id,
      userId: req.user.id,
      updates: req.body,
    });

    res.json({
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message });
  }
};

// DELETE TASK
exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    await taskService.deleteTask({
      taskId: id,
      userId: req.user.id,
    });

    res.json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message });
  }
};

// ARCHIVE / UNARCHIVE TASK
exports.archiveTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { archive } = req.body;

    const task = await taskService.archiveTask({
      taskId: id,
      userId: req.user.id,
      archive: archive !== false, // default to true
    });

    res.json({
      message: archive !== false ? "Task archived successfully" : "Task unarchived successfully",
      task,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message });
  }
};

// INVITE USER TO TASK
exports.inviteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const task = await taskService.inviteUser({
      taskId: id,
      creatorId: req.user.id,
      email,
    });

    res.json({
      message: "User invited successfully",
      task,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message });
  }
};

// REMOVE INVITED USER FROM TASK
exports.removeInvitedUser = async (req, res) => {
  try {
    const { id, userId } = req.params;

    const task = await taskService.removeInvitedUser({
      taskId: id,
      creatorId: req.user.id,
      userId,
    });

    res.json({
      message: "User removed from task successfully",
      task,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message });
  }
};