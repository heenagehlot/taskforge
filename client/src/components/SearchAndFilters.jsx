export default function SearchAndFilters({ filters, onChange, onClear }) {
  const set = (field) => (event) => onChange({ ...filters, [field]: event.target.value });
  return (
    <section className="toolbar" aria-label="Search and filter tasks">
      <label className="search-field">
        <span className="sr-only">Search tasks</span>
        <input value={filters.search} onChange={set("search")} placeholder="Search title or description..." />
      </label>
      <select value={filters.status} onChange={set("status")} aria-label="Filter by status">
        <option value="">All statuses</option>
        <option>To Do</option><option>In Progress</option><option>Completed</option>
      </select>
      <select value={filters.priority} onChange={set("priority")} aria-label="Filter by priority">
        <option value="">All priorities</option>
        <option>Low</option><option>Medium</option><option>High</option>
      </select>
      <select value={filters.category} onChange={set("category")} aria-label="Filter by category">
        <option value="">All categories</option>
        <option>Work</option><option>Personal</option><option>Study</option><option>Other</option>
      </select>
      <select value={filters.sort} onChange={set("sort")} aria-label="Sort tasks">
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
        <option value="dueDateAsc">Due date</option>
      </select>
      <button className="text-button" onClick={onClear}>Clear filters</button>
    </section>
  );
}
