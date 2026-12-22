import { useEffect, useState } from "react";
import { toDateInputValue } from "../utils/dateUtils";

const defaults = {
  title: "",
  description: "",
  category: "Personal",
  priority: "Medium",
  status: "To Do",
  dueDate: ""
};

export default function TaskForm({ open, task, onClose, onSave, saving }) {
  const [values, setValues] = useState(defaults);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (task) {
      setValues({
        title: task.title,
        description: task.description || "",
        category: task.category,
        priority: task.priority,
        status: task.status,
        dueDate: toDateInputValue(task.dueDate)
      });
    } else {
      setValues(defaults);
    }
    setErrors({});
  }, [task, open]);

  if (!open) return null;

  const set = (field) => (event) => setValues({ ...values, [field]: event.target.value });

  function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!values.title.trim()) nextErrors.title = "Title is required";
    else if (values.title.trim().length < 3) nextErrors.title = "Title must contain at least 3 characters";
    else if (values.title.trim().length > 100) nextErrors.title = "Title must not exceed 100 characters";
    if (values.description.length > 500) nextErrors.description = "Description must not exceed 500 characters";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    onSave({ ...values, title: values.title.trim(), description: values.description.trim(), dueDate: values.dueDate || null });
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="task-form-title">
        <div className="modal-header">
          <h2 id="task-form-title">{task ? "Edit task" : "Add task"}</h2>
          <button className="icon-button" onClick={onClose} aria-label="Close task form">×</button>
        </div>
        <form onSubmit={submit} noValidate>
          <label>
            Title <span aria-hidden="true">*</span>
            <input value={values.title} onChange={set("title")} maxLength={100} aria-invalid={!!errors.title} />
            {errors.title && <small className="field-error">{errors.title}</small>}
          </label>
          <label>
            Description
            <textarea value={values.description} onChange={set("description")} rows={4} maxLength={500} aria-invalid={!!errors.description} />
            <span className="character-count">{values.description.length}/500</span>
            {errors.description && <small className="field-error">{errors.description}</small>}
          </label>
          <div className="form-grid">
            <label>Category
              <select value={values.category} onChange={set("category")}>
                <option>Work</option><option>Personal</option><option>Study</option><option>Other</option>
              </select>
            </label>
            <label>Priority
              <select value={values.priority} onChange={set("priority")}>
                <option>Low</option><option>Medium</option><option>High</option>
              </select>
            </label>
            <label>Status
              <select value={values.status} onChange={set("status")}>
                <option>To Do</option><option>In Progress</option><option>Completed</option>
              </select>
            </label>
            <label>Due date
              <input type="date" value={values.dueDate} onChange={set("dueDate")} />
            </label>
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button" disabled={saving}>{saving ? "Saving..." : task ? "Save changes" : "Create task"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
