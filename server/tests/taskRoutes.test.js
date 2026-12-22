import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import app from "../app.js";
import Task from "../models/Task.js";

let mongo;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await Task.deleteMany({});
});

test("health endpoint responds successfully", async () => {
  const response = await request(app).get("/api/health");
  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
});

test("creates and retrieves a valid task", async () => {
  const created = await request(app).post("/api/tasks").send({
    title: "Prepare project documentation",
    description: "Review the final README",
    category: "Study",
    priority: "High",
    status: "To Do",
    dueDate: "2026-12-30"
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.title, "Prepare project documentation");

  const fetched = await request(app).get(`/api/tasks/${created.body.data._id}`);
  assert.equal(fetched.status, 200);
  assert.equal(fetched.body.data.description, "Review the final README");
});

test("rejects blank, short, and invalid enum values", async () => {
  const blank = await request(app).post("/api/tasks").send({ title: " " });
  assert.equal(blank.status, 400);

  const short = await request(app).post("/api/tasks").send({ title: "ab" });
  assert.equal(short.status, 400);

  const invalid = await request(app).post("/api/tasks").send({
    title: "Valid title",
    status: "Unknown"
  });
  assert.equal(invalid.status, 400);
});

test("updates and deletes a task", async () => {
  const task = await Task.create({ title: "Original task" });
  const updated = await request(app).put(`/api/tasks/${task._id}`).send({
    title: "Updated task",
    status: "Completed"
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.status, "Completed");

  const deleted = await request(app).delete(`/api/tasks/${task._id}`);
  assert.equal(deleted.status, 200);
  assert.equal((await request(app).get(`/api/tasks/${task._id}`)).status, 404);
});

test("searches and combines status, priority, and category filters", async () => {
  await Task.create({ title: "Prepare report", description: "Quarterly notes", category: "Work", priority: "High", status: "In Progress" });
  await Task.create({ title: "Buy groceries", category: "Personal", priority: "Low", status: "To Do" });

  const search = await request(app).get("/api/tasks").query({ search: "report" });
  assert.equal(search.status, 200);
  assert.equal(search.body.data.length, 1);

  const filtered = await request(app).get("/api/tasks").query({
    status: "In Progress",
    priority: "High",
    category: "Work"
  });
  assert.equal(filtered.body.data.length, 1);
});

test("returns summary counts and overdue only for incomplete past-due tasks", async () => {
  await Task.create({ title: "Past incomplete", status: "To Do", dueDate: "2020-01-01" });
  await Task.create({ title: "Past complete", status: "Completed", dueDate: "2020-01-01" });
  await Task.create({ title: "Future work", status: "In Progress", dueDate: "2099-01-01" });

  const response = await request(app).get("/api/tasks/stats/summary");
  assert.equal(response.status, 200);
  assert.deepEqual(response.body.data, {
    total: 3,
    toDo: 1,
    inProgress: 1,
    completed: 1,
    overdue: 1
  });
});

test("returns controlled errors for malformed and missing IDs", async () => {
  const malformed = await request(app).get("/api/tasks/not-an-id");
  assert.equal(malformed.status, 400);

  const missing = await request(app).get("/api/tasks/507f1f77bcf86cd799439011");
  assert.equal(missing.status, 404);
});
