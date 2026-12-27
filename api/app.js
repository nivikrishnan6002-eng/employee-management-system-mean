
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const Employee = require("./models/Employee");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

let connectionPromise;

async function connectDB() {
  if (mongoose.connection.readyState === 1) return;

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGODB_URI)
      .catch((error) => {
        connectionPromise = null;
        throw error;
      });
  }

  await connectionPromise;
  console.log("MongoDB connected successfully!");
}

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "Employee Management API"
  });
});

// Connect database before employee operations
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("MongoDB connection error:", error.message);

    res.status(503).json({
      message: "Database unavailable. Check MONGODB_URI."
    });
  }
});

// Error handling
function handleError(error, res) {
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || "field";

    return res.status(409).json({
      message: `${field} already exists.`
    });
  }

  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return res.status(400).json({
      message: error.message
    });
  }

  console.error(error);

  return res.status(500).json({
    message: "Internal server error."
  });
}

// GET: List all employees
app.get("/api/employees", async (req, res) => {
  try {
    const employees = await Employee.find()
      .sort({ createdAt: -1 })
      .lean();

    res.json(employees);
  } catch (error) {
    handleError(error, res);
  }
});

// GET: Get one employee
app.get("/api/employees/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid employee ID."
      });
    }

    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found."
      });
    }

    res.json(employee);
  } catch (error) {
    handleError(error, res);
  }
});

// POST: Create employee
app.post("/api/employees", async (req, res) => {
  try {
    const employee = await Employee.create(req.body);

    res.status(201).json(employee);
  } catch (error) {
    handleError(error, res);
  }
});

// PUT: Update employee
app.put("/api/employees/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid employee ID."
      });
    }

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
        context: "query"
      }
    );

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found."
      });
    }

    res.json(employee);
  } catch (error) {
    handleError(error, res);
  }
});

// DELETE: Delete employee
app.delete("/api/employees/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid employee ID."
      });
    }

    const employee = await Employee.findByIdAndDelete(
      req.params.id
    );

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found."
      });
    }

    res.json({
      message: "Employee deleted successfully."
    });
  } catch (error) {
    handleError(error, res);
  }
});

// Unknown API route
app.use("/api", (req, res) => {
  res.status(404).json({
    message: "API route not found."
  });
});

module.exports = app;
