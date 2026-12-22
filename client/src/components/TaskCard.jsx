import { formatDate, isOverdue } from "../utils/dateUtils";

export default function TaskCard({ task, onEdit, onDelete }) {
  const overdue = isOverdue(task);
  return (
    <article className="task-card">
      <div className="task-main">
        <div className="task-heading">
          <h3>{task.title}</h3>
          {overdue && <span className="badge overdue-badge">Overdue</span>}
        </div>
        {task.description && <p className="description">{task.description}</p>}
        <div className="task-meta">
          <span className="category">{task.category}</span>
          <span className={`priority ${task.priority.toLowerCase()}`}>{task.priority} priority</span>
          {task.dueDate && <span>Due {formatDate(task.dueDate)}</span>}
        </div>
      </div>
      <div className="task-actions">
        <span className={`status status-${task.status.toLowerCase().replaceAll(" ", "-")}`}>{task.status}</span>
        <button className="icon-button" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}>Edit</button>
        <button className="icon-button danger" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}>Delete</button>
      </div>
    </article>
  );
}
