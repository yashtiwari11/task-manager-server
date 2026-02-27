const Task = require("../models/task.model");
const User = require("../models/user.model");

exports.createTask = async ({ title, description, priority, dueDate, userId }) => {
  const task = await Task.create({
    title,
    description,
    priority,
    dueDate,
    user: userId,
  });
  return task;
};

exports.getTasks = async ({ userId, page = 1, limit = 5, status, priority, search }) => {
  const skip = (page - 1) * limit;

  const query = {
    $or: [{ user: userId }, { invitedUsers: userId }],
    isArchived: false,
  };

  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (search) query.title = { $regex: search, $options: "i" };

  const tasks = await Task.find(query)
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .populate("user", "name email")
    .populate("invitedUsers", "name email");

  const total = await Task.countDocuments(query);

  return {
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalTasks: total,
    tasks,
  };
};

exports.getArchivedTasks = async ({ userId, page = 1, limit = 5 }) => {
  const skip = (page - 1) * limit;

  const query = { user: userId, isArchived: true };

  const tasks = await Task.find(query)
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .populate("invitedUsers", "name email");

  const total = await Task.countDocuments(query);

  return {
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalTasks: total,
    tasks,
  };
};

exports.updateTask = async ({ taskId, userId, updates }) => {
  const task = await Task.findById(taskId);

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }

  const isCreator = task.user.toString() === userId;
  const isInvited = task.invitedUsers.map((u) => u.toString()).includes(userId);

  if (!isCreator && !isInvited) {
    const error = new Error("Forbidden: You do not have access to this task");
    error.statusCode = 403;
    throw error;
  }

  // Invited users can only update status
  if (isInvited && !isCreator) {
    const allowedFields = ["status"];
    const updateKeys = Object.keys(updates);
    const hasDisallowedFields = updateKeys.some((k) => !allowedFields.includes(k));

    if (hasDisallowedFields) {
      const error = new Error("Forbidden: Invited users can only update task status");
      error.statusCode = 403;
      throw error;
    }
  }

  Object.assign(task, updates);
  await task.save();

  await task.populate("user", "name email");
  await task.populate("invitedUsers", "name email");

  return task;
};

exports.deleteTask = async ({ taskId, userId }) => {
  const task = await Task.findById(taskId);

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }

  if (task.user.toString() !== userId) {
    const error = new Error("Forbidden: Only the task creator can delete this task");
    error.statusCode = 403;
    throw error;
  }

  await Task.findByIdAndDelete(taskId);
  return true;
};

exports.archiveTask = async ({ taskId, userId, archive }) => {
  const task = await Task.findById(taskId);

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }

  if (task.user.toString() !== userId) {
    const error = new Error("Forbidden: Only the task creator can archive/unarchive this task");
    error.statusCode = 403;
    throw error;
  }

  task.isArchived = archive;
  await task.save();

  await task.populate("invitedUsers", "name email");
  return task;
};

exports.inviteUser = async ({ taskId, creatorId, email }) => {
  const task = await Task.findById(taskId);

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }

  if (task.user.toString() !== creatorId) {
    const error = new Error("Forbidden: Only the task creator can invite users");
    error.statusCode = 403;
    throw error;
  }

  const invitedUser = await User.findOne({ email });
  if (!invitedUser) {
    const error = new Error("User with this email is not registered");
    error.statusCode = 400;
    throw error;
  }

  if (invitedUser._id.toString() === creatorId) {
    const error = new Error("You cannot invite yourself");
    error.statusCode = 400;
    throw error;
  }

  if (task.invitedUsers.map((u) => u.toString()).includes(invitedUser._id.toString())) {
    const error = new Error("User is already invited to this task");
    error.statusCode = 400;
    throw error;
  }

  task.invitedUsers.push(invitedUser._id);
  await task.save();

  await task.populate("invitedUsers", "name email");
  await task.populate("user", "name email");

  return task;
};

exports.removeInvitedUser = async ({ taskId, creatorId, userId }) => {
  const task = await Task.findById(taskId);

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }

  if (task.user.toString() !== creatorId) {
    const error = new Error("Forbidden: Only the task creator can remove invited users");
    error.statusCode = 403;
    throw error;
  }

  task.invitedUsers = task.invitedUsers.filter((u) => u.toString() !== userId);
  await task.save();

  await task.populate("invitedUsers", "name email");
  return task;
};
