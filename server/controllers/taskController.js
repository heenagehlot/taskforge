import mongoose from "mongoose";
import Task from "../models/Task.js";

const STATUSES = ["To Do", "In Progress", "Completed"];
const PRIORITIES = ["Low", "Medium", "High"];
const CATEGORIES = ["Work", "Personal", "Study", "Other"];
const SORTS = ["newest", "oldest", "dueDateAsc"];

function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function validateId(id) {
  if (!mongoose.isValidObjectId(id)) throw badRequest("Invalid task ID");
}

function validateTaskBody(body) {
  if (body.title !== undefined) {
    if (typeof body.title !== "string") throw badRequest("Title must be text");
    const title = body.title.trim();
    if (title.length < 3) throw badRequest("Title must contain at least 3 characters");
    if (title.length > 100) throw badRequest("Title must not exceed 100 characters");
  }
  if (body.description !== undefined) {
    if (typeof body.description !== "string") throw badRequest("Description must be text");
    if (body.description.trim().length > 500) throw badRequest("Description must not exceed 500 characters");
  }
  if (body.category !== undefined && !CATEGORIES.includes(body.category)) throw badRequest("Invalid category");
  if (body.priority !== undefined && !PRIORITIES.includes(body.priority)) throw badRequest("Invalid priority");
  if (body.status !== undefined && !STATUSES.includes(body.status)) throw badRequest("Invalid status");
  if (body.dueDate !== undefined && body.dueDate !== null && body.dueDate !== "") {
    if (typeof body.dueDate !== "string" || Number.isNaN(Date.parse(body.dueDate))) {
      throw badRequest("Due date must be a valid date");
    }
  }
}

export async function getTasks(req, res) {
  const { search, status, priority, category, sort = "newest" } = req.query;
  if (status && !STATUSES.includes(status)) throw badRequest("Invalid status filter");
  if (priority && !PRIORITIES.includes(priority)) throw badRequest("Invalid priority filter");
  if (category && !CATEGORIES.includes(category)) throw badRequest("Invalid category filter");
  if (!SORTS.includes(sort)) throw badRequest("Invalid sort value");

  const filter = {};
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const searchPattern = new RegExp(escapedSearch, "i");
    filter.$or = [{ title: searchPattern }, { description: searchPattern }];
  }
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (category) filter.category = category;

  const sortOptions = sort === "oldest"
    ? { createdAt: 1 }
    : sort === "dueDateAsc"
      ? { dueDate: 1, createdAt: -1 }
      : { createdAt: -1 };

  const tasks = await Task.find(filter).sort(sortOptions);
  res.json({ success: true, data: tasks });
}

export async function getSummary(req, res) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [total, toDo, inProgress, completed, overdue] = await Promise.all([
    Task.countDocuments(),
    Task.countDocuments({ status: "To Do" }),
    Task.countDocuments({ status: "In Progress" }),
    Task.countDocuments({ status: "Completed" }),
    Task.countDocuments({ dueDate: { $lt: today }, status: { $ne: "Completed" } })
  ]);
  res.json({
    success: true,
    data: { total, toDo, inProgress, completed, overdue }
  });
}

export async function getTask(req, res) {
  validateId(req.params.id);
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ success: false, message: "Task not found" });
  res.json({ success: true, data: task });
}

export async function createTask(req, res) {
  validateTaskBody(req.body);
  if (!req.body.title) throw badRequest("Title is required");
  const payload = { ...req.body };
  if (payload.dueDate === "" || payload.dueDate == null) payload.dueDate = null;
  const task = await Task.create(payload);
  res.status(201).json({ success: true, message: "Task created successfully", data: task });
}

export async function updateTask(req, res) {
  validateId(req.params.id);
  validateTaskBody(req.body);
  const payload = { ...req.body };
  if (payload.dueDate === "" || payload.dueDate == null) payload.dueDate = null;
  const task = await Task.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true
  });
  if (!task) return res.status(404).json({ success: false, message: "Task not found" });
  res.json({ success: true, message: "Task updated successfully", data: task });
}

export async function deleteTask(req, res) {
  validateId(req.params.id);
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return res.status(404).json({ success: false, message: "Task not found" });
  res.json({ success: true, message: "Task deleted successfully" });
}
