import TaskCard from "./TaskCard";
import EmptyState from "./EmptyState";

export default function TaskList({ tasks, onEdit, onDelete, filtered }) {
  if (!tasks.length) {
    return <EmptyState filtered={filtered} />;
  }
  return (
    <section className="task-list" aria-label="Tasks">
      {tasks.map((task) => (
        <TaskCard key={task._id} task={task} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </section>
  );
}
