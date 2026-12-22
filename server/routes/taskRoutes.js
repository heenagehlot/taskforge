import { Router } from "express";
import asyncHandler from "../utils/asyncHandler.js";
import {
  getTasks, getSummary, getTask, createTask, updateTask, deleteTask
} from "../controllers/taskController.js";

const router = Router();

router.get("/health", (req, res) => {
  res.json({ success: true, message: "TaskForge API is running" });
});
router.get("/tasks/stats/summary", asyncHandler(getSummary));
router.get("/tasks", asyncHandler(getTasks));
router.get("/tasks/:id", asyncHandler(getTask));
router.post("/tasks", asyncHandler(createTask));
router.put("/tasks/:id", asyncHandler(updateTask));
router.delete("/tasks/:id", asyncHandler(deleteTask));

export default router;
