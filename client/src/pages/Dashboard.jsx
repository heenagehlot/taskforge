import { useCallback, useEffect, useState } from "react";
import Header from "../components/Header";
import SummaryCards from "../components/SummaryCards";
import SearchAndFilters from "../components/SearchAndFilters";
import TaskList from "../components/TaskList";
import TaskForm from "../components/TaskForm";
import { taskService } from "../services/taskService";

const defaultFilters = { search: "", status: "", priority: "", category: "", sort: "newest" };

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({ total: 0, toDo: 0, inProgress: 0, completed: 0, overdue: 0 });
  const [filters, setFilters] = useState(defaultFilters);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [taskResult, summaryResult] = await Promise.all([
        taskService.getTasks(filters),
        taskService.getSummary()
      ]);
      setTasks(taskResult.data);
      setSummary(summaryResult.data);
    } catch (err) {
      setError(err.message || "Unable to load tasks");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(refresh, 150);
    return () => clearTimeout(timer);
  }, [refresh]);

  function openCreate() {
    setEditingTask(null);
    setFormOpen(true);
  }

  function openEdit(task) {
    setEditingTask(task);
    setFormOpen(true);
  }

  async function saveTask(values) {
    setSaving(true);
    setError("");
    try {
      if (editingTask) await taskService.updateTask(editingTask._id, values);
      else await taskService.createTask(values);
      setNotice(editingTask ? "Task updated successfully" : "Task created successfully");
      setFormOpen(false);
      await refresh();
    } catch (err) {
      setError(err.message || "Unable to save task");
    } finally {
      setSaving(false);
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try {
      await taskService.deleteTask(task._id);
      setNotice("Task deleted successfully");
      await refresh();
    } catch (err) {
      setError(err.message || "Unable to delete task");
    }
  }

  const filtered = Boolean(filters.search || filters.status || filters.priority || filters.category);

  return (
    <>
      <Header onAdd={openCreate} />
      <main className="dashboard">
        {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss">×</button></div>}
        {error && <div className="error-banner" role="alert">{error}</div>}
        <SummaryCards summary={summary} />
        <section className="workspace">
          <div className="workspace-heading"><h2>Tasks</h2><span>{tasks.length} shown</span></div>
          <SearchAndFilters filters={filters} onChange={setFilters} onClear={() => setFilters(defaultFilters)} />
          {loading ? <div className="loading">Loading tasks...</div> : (
            <TaskList tasks={tasks} onEdit={openEdit} onDelete={deleteTask} filtered={filtered} />
          )}
        </section>
      </main>
      <TaskForm open={formOpen} task={editingTask} onClose={() => setFormOpen(false)} onSave={saveTask} saving={saving} />
    </>
  );
}
