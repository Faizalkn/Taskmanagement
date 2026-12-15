const express = require("express");
const router = express.Router();

const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
} = require("../controller/taskController");

const validate = require("../middleware/validateToken");

router.use(validate);

router.route("/").post(createTask).get(getTasks);

router.route("/:id").put(updateTask).delete(deleteTask);

module.exports = router;
