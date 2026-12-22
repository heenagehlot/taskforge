const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options
  });
  const body = await response.json().catch(() => ({
    success: false,
    message: "The server returned an unreadable response"
  }));
  if (!response.ok) throw new Error(body.message || "Request failed");
  return body;
}

export const taskService = {
  getTasks: (params = {}) => {
    const query = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, value]) => value))
    );
    return request(`/tasks${query.toString() ? `?${query}` : ""}`);
  },
  getSummary: () => request("/tasks/stats/summary"),
  createTask: (task) => request("/tasks", { method: "POST", body: JSON.stringify(task) }),
  updateTask: (id, task) => request(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(task) }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: "DELETE" })
};
