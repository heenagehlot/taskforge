export default function EmptyState({ filtered }) {
  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">✓</div>
      <h2>{filtered ? "No matching tasks" : "Your task list is empty"}</h2>
      <p>{filtered ? "Try clearing or changing your search and filters." : "Add your first task to start organizing your work."}</p>
    </div>
  );
}
