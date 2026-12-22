import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [3, "Title must contain at least 3 characters"],
      maxlength: [100, "Title must not exceed 100 characters"]
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description must not exceed 500 characters"],
      default: ""
    },
    category: {
      type: String,
      enum: {
        values: ["Work", "Personal", "Study", "Other"],
        message: "Category must be Work, Personal, Study, or Other"
      },
      default: "Personal"
    },
    priority: {
      type: String,
      enum: {
        values: ["Low", "Medium", "High"],
        message: "Priority must be Low, Medium, or High"
      },
      default: "Medium"
    },
    status: {
      type: String,
      enum: {
        values: ["To Do", "In Progress", "Completed"],
        message: "Status must be To Do, In Progress, or Completed"
      },
      default: "To Do"
    },
    dueDate: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

export default mongoose.model("Task", taskSchema);
