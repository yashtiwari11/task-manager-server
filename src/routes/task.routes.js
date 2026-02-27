const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate.middleware");
const {
  createTaskSchema,
  updateTaskSchema,
} = require("../validators/task.validator");

const {
  createTask,
  getTasks,
  getArchivedTasks,
  updateTask,
  deleteTask,
  archiveTask,
  inviteUser,
  removeInvitedUser,
} = require("../controllers/task.controller");

// CRUD
router.post("/", authMiddleware, validate(createTaskSchema), createTask);
router.get("/", authMiddleware, getTasks);
router.get("/archived", authMiddleware, getArchivedTasks);
router.put("/:id", authMiddleware, validate(updateTaskSchema), updateTask);
router.delete("/:id", authMiddleware, deleteTask);

// Archive
router.patch("/:id/archive", authMiddleware, archiveTask);

// Invite / Collaboration
router.post("/:id/invite", authMiddleware, inviteUser);
router.delete("/:id/invite/:userId", authMiddleware, removeInvitedUser);

module.exports = router;
