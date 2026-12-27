const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String, required: true, unique: true, trim: true, uppercase: true
    },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String, required: true, unique: true, trim: true, lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    phone: { type: String, required: true, match: /^[0-9]{10}$/ },
    department: {
      type: String, required: true,
      enum: ["IT", "HR", "Finance", "Marketing", "Sales", "Operations"]
    },
    designation: { type: String, required: true, trim: true, maxlength: 80 },
    salary: { type: Number, required: true, min: 0 },
    joiningDate: { type: Date, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Employee ||
  mongoose.model("Employee", employeeSchema);