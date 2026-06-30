const pool = require("../config/db");

const createTask = async (req, res) => {
  try {
    const { title, description } = req.body;

    const userId = req.user.id;

    if (!title) {
      return res.status(400).json({
        message: "Title Required",
      });
    }

    const task = await pool.query(
      `INSERT INTO tasks
            (title,description,created_by)
            VALUES($1,$2,$3)
            RETURNING *`,
      [title, description, userId],
    );

    const taskId = task.rows[0].id;

    await pool.query(
      `INSERT INTO task_assignments
            (task_id,user_id)
            VALUES($1,$2)`,
      [taskId, userId],
    );

    await pool.query(
      `INSERT INTO activity_logs
            (user_id,task_id,action)
            VALUES($1,$2,$3)`,
      [userId, taskId, "Task Created"],
    );

    res.status(201).json({
      success: true,
      task: task.rows[0],
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

const getMyTasks = async (req, res) => {
  try {
    const userId = req.user.id;

    const tasks = await pool.query(
      `
            SELECT
            t.id,
            t.title,
            t.description,
            t.status,
            t.created_at

            FROM tasks t

            JOIN task_assignments ta
            ON t.id = ta.task_id

            WHERE ta.user_id = $1

            ORDER BY t.created_at DESC
            `,
      [userId],
    );

    res.status(200).json({
      success: true,
      count: tasks.rows.length,
      tasks: tasks.rows,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

const getTaskById = async (req, res) => {
  try {
    const taskId = req.params.id;

    const task = await pool.query(
      `
            SELECT *
            FROM tasks
            WHERE id = $1
            `,
      [taskId],
    );

    if (task.rows.length === 0) {
      return res.status(404).json({
        message: "Task Not Found",
      });
    }

    res.json(task.rows[0]);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

const updateTask = async (req, res) => {
  try {
    const taskId = req.params.id;

    const userId = req.user.id;

    const role = req.user.role;

    const { title, description, status } = req.body;

    const task = await pool.query(
      `
   SELECT *
   FROM tasks
   WHERE id=$1
   `,
      [taskId],
    );

    if (task.rows.length === 0) {
      return res.status(404).json({
        message: "Task Not Found",
      });
    }

    const assignment = await pool.query(
      `
   SELECT *
   FROM task_assignments
   WHERE task_id=$1
   AND user_id=$2
   `,
      [taskId, userId],
    );

    const isAssigned = assignment.rows.length > 0;

    const isAdmin = role === "admin";

    if (!isAssigned && !isAdmin) {
      return res.status(403).json({
        message: "Not Authorized",
      });
    }

    const updatedTask = await pool.query(
      `
   UPDATE tasks
   SET
   title=$1,
   description=$2,
   status=$3
   WHERE id=$4
   RETURNING *
   `,
      [title, description, status, taskId],
    );

    await pool.query(
      `
   INSERT INTO activity_logs
   (user_id,task_id,action)
   VALUES($1,$2,$3)
   `,
      [userId, taskId, "Task Updated"],
    );

    res.status(200).json({
      success: true,
      task: updatedTask.rows[0],
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

const deleteTask = async (req, res) => {
  try {
    const taskId = req.params.id;

    const userId = req.user.id;

    const role = req.user.role;

    // Check task exists

    const task = await pool.query(
      `
            SELECT *
            FROM tasks
            WHERE id = $1
            `,
      [taskId],
    );

    if (task.rows.length === 0) {
      return res.status(404).json({
        message: "Task Not Found",
      });
    }

    // Check assignment

    const assignment = await pool.query(
      `
            SELECT *
            FROM task_assignments
            WHERE task_id = $1
            AND user_id = $2
            `,
      [taskId, userId],
    );

    const isAssigned = assignment.rows.length > 0;

    const isAdmin = role === "admin";

    if (!isAssigned && !isAdmin) {
      return res.status(403).json({
        message: "Not Authorized",
      });
    }

    // Activity log before delete

    await pool.query(
      `
            INSERT INTO activity_logs
            (user_id, task_id, action)
            VALUES($1,$2,$3)
            `,
      [userId, taskId, "Task Deleted"],
    );

    // Delete assignments first

    await pool.query(
      `
            DELETE FROM task_assignments
            WHERE task_id = $1
            `,
      [taskId],
    );

    // Delete task

    await pool.query(
      `
            DELETE FROM tasks
            WHERE id = $1
            `,
      [taskId],
    );

    res.status(200).json({
      success: true,
      message: "Task Deleted Successfully",
    });
  } catch (error) {
    console.error("DELETE TASK ERROR:");
    console.error(error);

    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

const assignUserToTask = async (req, res) => {
  try {
    const taskId = req.params.id;

    const { userId } = req.body;

    const currentUserRole = req.user.role;

    if (currentUserRole !== "admin") {
      return res.status(403).json({
        message: "Only Admin Can Assign Users",
      });
    }

    const task = await pool.query(
      `
   SELECT *
   FROM tasks
   WHERE id=$1
   `,
      [taskId],
    );

    if (task.rows.length === 0) {
      return res.status(404).json({
        message: "Task Not Found",
      });
    }

    const user = await pool.query(
      `
   SELECT *
   FROM users
   WHERE id=$1
   `,
      [userId],
    );

    if (user.rows.length === 0) {
      return res.status(404).json({
        message: "User Not Found",
      });
    }

    const alreadyAssigned = await pool.query(
      `
   SELECT *
   FROM task_assignments
   WHERE task_id=$1
   AND user_id=$2
   `,
      [taskId, userId],
    );

    if (alreadyAssigned.rows.length > 0) {
      return res.status(400).json({
        message: "User Already Assigned",
      });
    }

    await pool.query(
      `
   INSERT INTO task_assignments
   (task_id,user_id)
   VALUES($1,$2)
   `,
      [taskId, userId],
    );

    await pool.query(
      `
   INSERT INTO activity_logs
   (user_id,task_id,action)
   VALUES($1,$2,$3)
   `,
      [req.user.id, taskId, `Assigned User ${userId}`],
    );

    res.status(200).json({
      success: true,
      message: "User Assigned Successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

const getAssignedUsers = async (req, res) => {
  try {
    const taskId = req.params.id;

    const users = await pool.query(
      `
   SELECT
   u.id,
   u.name,
   u.email,
   u.role

   FROM users u

   JOIN task_assignments ta
   ON u.id = ta.user_id

   WHERE ta.task_id = $1
   `,
      [taskId],
    );

    res.status(200).json({
      success: true,
      count: users.rows.length,
      users: users.rows,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  createTask,
  getMyTasks,
  getTaskById,
  updateTask,
  deleteTask,
  assignUserToTask,
  getAssignedUsers,
};
