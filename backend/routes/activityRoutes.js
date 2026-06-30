const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");

const { getActivityLogs } = require("../controllers/activityController");

router.get("/", auth, getActivityLogs);

module.exports = router;
