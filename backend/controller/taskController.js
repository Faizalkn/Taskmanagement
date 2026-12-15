const Task = require("../models/taskModel");

// create task
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, color, category, dueDate, repeat } =
      req.body;

    // Create new task
    const task = await Task.create({
      title,
      description,
      status,
      color,
      category,
      dueDate,
      repeat,
      userId: req.user.userId,
    });

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    next(error);
  }
};

// get task

const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({
      userId: req.user.userId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

// update task
const updateTask = async (req, res, next) => {
  try {
    const { title, description, status, color, category, dueDate, repeat } =
      req.body;

    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.userId,
      },
      {
        title,
        description,
        status,
        color,
        category,
        dueDate,
        repeat,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    next(error);
  }
};

//delete
const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};

module.exports = { createTask, getTasks , updateTask, deleteTask};
