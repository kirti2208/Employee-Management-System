
const express = require("express");
const router = express.Router();

const {
  getAllEmployees,
  getSingleEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeTasks,
  trackEmployeeDeadlines
} = require("../controllers/employeeController");

// Get all employees
router.get("/", getAllEmployees);

// Get tasks assigned to employee
router.get("/:id/tasks", getEmployeeTasks);

// Track employee deadlines
router.get("/:id/deadlines", trackEmployeeDeadlines);

// Get single employee
router.get("/:id", getSingleEmployee);

// Update employee
router.put("/:id", updateEmployee);

// Delete employee
router.delete("/:id", deleteEmployee);

module.exports = router;
