const pool = require("../config/db");

const getActivityLogs = async (req, res) => {
  try {
    const logs = await pool.query(
      `
   SELECT
   al.id,
   al.action,
   al.created_at,
   u.name

   FROM activity_logs al

   LEFT JOIN users u
   ON al.user_id = u.id

   ORDER BY al.created_at DESC
   `,
    );

    res.status(200).json({
      success: true,
      count: logs.rows.length,
      logs: logs.rows,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  getActivityLogs,
};
