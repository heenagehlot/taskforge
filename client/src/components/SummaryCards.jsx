export default function SummaryCards({ summary }) {
  const cards = [
    ["Total tasks", summary.total, "all"],
    ["To do", summary.toDo, "todo"],
    ["In progress", summary.inProgress, "progress"],
    ["Completed", summary.completed, "done"],
    ["Overdue", summary.overdue, "overdue"]
  ];
  return (
    <section className="summary-grid" aria-label="Task summary">
      {cards.map(([label, value, type]) => (
        <article className={`summary-card ${type}`} key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </article>
      ))}
    </section>
  );
}
