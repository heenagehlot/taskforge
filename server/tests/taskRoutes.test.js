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

test("searches descriptions and rejects invalid filter and sort values", async () => {
  await Task.create({
    title: "Record meeting",
    description: "Discuss MERN architecture",
    category: "Work"
  });

  const descriptionSearch = await request(app).get("/api/tasks").query({ search: "architecture" });
  assert.equal(descriptionSearch.status, 200);
  assert.equal(descriptionSearch.body.data.length, 1);

  const invalidStatus = await request(app).get("/api/tasks").query({ status: "Unknown" });
  assert.equal(invalidStatus.status, 400);

  const invalidPriority = await request(app).get("/api/tasks").query({ priority: "Urgent" });
  assert.equal(invalidPriority.status, 400);

  const invalidCategory = await request(app).get("/api/tasks").query({ category: "PersonalData" });
  assert.equal(invalidCategory.status, 400);

  const invalidSort = await request(app).get("/api/tasks").query({ sort: "random" });
  assert.equal(invalidSort.status, 400);
});

test("sorts tasks by newest, oldest, and earliest due date", async () => {
  await Task.create({ title: "Due later", dueDate: "2027-01-01" });
  await Task.create({ title: "Due earliest", dueDate: "2026-01-01" });
  await Task.create({ title: "No due date", dueDate: null });

  const dueDateSort = await request(app).get("/api/tasks").query({ sort: "dueDateAsc" });
  assert.equal(dueDateSort.status, 200);
  assert.equal(dueDateSort.body.data[0].title, "No due date");

  const newestSort = await request(app).get("/api/tasks").query({ sort: "newest" });
  assert.equal(newestSort.status, 200);
  assert.equal(newestSort.body.data[0].title, "No due date");

  const oldestSort = await request(app).get("/api/tasks").query({ sort: "oldest" });
  assert.equal(oldestSort.status, 200);
  assert.equal(oldestSort.body.data[0].title, "Due later");
});

test("rejects invalid due dates and handles update/delete race not found", async () => {
  const invalidDueDate = await request(app).post("/api/tasks").send({
    title: "Valid title",
    dueDate: "not-a-date"
  });
  assert.equal(invalidDueDate.status, 400);

  const missingId = "507f1f77bcf86cd799439011";
  const missingUpdate = await request(app).put(`/api/tasks/${missingId}`).send({ title: "Updated title" });
  assert.equal(missingUpdate.status, 404);

  const missingDelete = await request(app).delete(`/api/tasks/${missingId}`);
  assert.equal(missingDelete.status, 404);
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
