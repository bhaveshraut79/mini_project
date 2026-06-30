const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const {
  createTask,
  getMyTasks,
  getTaskById,
  updateTask,
  deleteTask,
  assignUserToTask,
  getAssignedUsers,
} = require("../controllers/taskController");

router.post("/", auth, createTask);
router.get("/", auth, getMyTasks);
router.get("/:id", auth, getTaskById);
router.put("/:id", auth, updateTask);
router.delete("/:id", auth, deleteTask);
router.post("/:id/assign", auth, assignUserToTask);
router.get("/:id/users", auth, getAssignedUsers);

module.exports = router;
