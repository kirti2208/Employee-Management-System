
const mongoose = require("mongoose");
const Employee = require("../models/employee");
const Task = require("../models/task");

// Validate MongoDB ID
const validId = (id) => mongoose.Types.ObjectId.isValid(id);

// 1. GET ALL EMPLOYEES
exports.getAllEmployees = async (req, res) => {
  try {
    const employees = await Employee.find();

    res.status(200).json({
      success: true,
      count: employees.length,
      data: employees
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. GET SINGLE EMPLOYEE
exports.getSingleEmployee = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json({
      success: true,
      data: employee
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. UPDATE EMPLOYEE
exports.updateEmployee = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    const allowedFields = [
      "name", "email", "department", "designation", "phone"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No valid fields provided" });
    }

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      data: employee
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// 4. DELETE EMPLOYEE
exports.deleteEmployee = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const assignedTasks = await Task.exists({
      assignedTo: employee._id
    });

    if (assignedTasks) {
      return res.status(409).json({
        message: "Cannot delete employee with assigned tasks"
      });
    }

    await Employee.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Employee deleted successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 5. GET EMPLOYEE TASKS
exports.getEmployeeTasks = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const tasks = await Task.find({
      assignedTo: employee._id
    }).sort({ deadline: 1 });

    res.status(200).json({
      success: true,
      employee: employee.name,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 6. TRACK EMPLOYEE DEADLINES
exports.trackEmployeeDeadlines = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const tasks = await Task.find({
      assignedTo: employee._id
    });

    const now = new Date();

    const startToday = new Date(now);
    startToday.setHours(0, 0, 0, 0);

    const endToday = new Date(now);
    endToday.setHours(23, 59, 59, 999);

    const overdue = tasks.filter(task =>
      task.status !== "completed" &&
      task.deadline < startToday
    );

    const dueToday = tasks.filter(task =>
      task.status !== "completed" &&
      task.deadline >= startToday &&
      task.deadline <= endToday
    );

    const upcoming = tasks.filter(task =>
      task.status !== "completed" &&
      task.deadline > endToday
    );

    const completed = tasks.filter(task =>
      task.status === "completed"
    );

    res.status(200).json({
      success: true,
      employee: employee.name,
      summary: {
        total: tasks.length,
        overdue: overdue.length,
        dueToday: dueToday.length,
        upcoming: upcoming.length,
        completed: completed.length
      },
      data: {
        overdue,
        dueToday,
        upcoming,
        completed
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
