import { useState, useEffect, useCallback } from "react";

const PRIORITIES = ["Low", "Medium", "High"];
const STATUSES = ["Todo", "In Progress", "Done"];

const STATUS_COLORS = {
  "Todo": { bg: "#EEF2FF", text: "#4338CA", border: "#C7D2FE" },
  "In Progress": { bg: "#FFF7ED", text: "#C2410C", border: "#FED7AA" },
  "Done": { bg: "#F0FDF4", text: "#15803D", border: "#BBF7D0" },
};

const PRIORITY_COLORS = {
  "Low": { dot: "#22C55E" },
  "Medium": { dot: "#F59E0B" },
  "High": { dot: "#EF4444" },
};

const USERS = [
  { id: "u1", name: "Alice", avatar: "A", color: "#6366F1" },
  { id: "u2", name: "Bob", avatar: "B", color: "#EC4899" },
  { id: "u3", name: "Carol", avatar: "C", color: "#14B8A6" },
];

const DEMO_TASKS = [
  { id: "t1", title: "Design login screen", description: "Create wireframes and mockups for user authentication flow.", status: "Done", priority: "High", assignee: "u1", due: "2026-06-10", createdAt: Date.now() - 86400000 * 5, tags: ["UI", "Auth"] },
  { id: "t2", title: "Implement REST API", description: "Build CRUD endpoints for task management.", status: "In Progress", priority: "High", assignee: "u2", due: "2026-06-20", createdAt: Date.now() - 86400000 * 3, tags: ["Backend"] },
  { id: "t3", title: "Write unit tests", description: "Cover all service-layer functions with Jest.", status: "Todo", priority: "Medium", assignee: "u3", due: "2026-06-25", createdAt: Date.now() - 86400000 * 2, tags: ["Testing"] },
  { id: "t4", title: "Responsive layout", description: "Ensure the app works on mobile and tablet viewports.", status: "Todo", priority: "Low", assignee: "u1", due: "2026-06-28", createdAt: Date.now() - 86400000, tags: ["UI"] },
  { id: "t5", title: "WebSocket integration", description: "Add real-time task updates using WebSockets.", status: "Todo", priority: "Medium", assignee: "u2", due: "2026-07-01", createdAt: Date.now(), tags: ["Backend", "Real-time"] },
];

function Avatar({ userId, size = 28 }) {
  const user = USERS.find(u => u.id === userId);
  if (!user) return null;
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: user.color, color: "#fff",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.42, fontWeight: 700, flexShrink: 0,
    }}>{user.avatar}</div>
  );
}

function Badge({ label, colors }) {
  return (
    <span style={{
      background: colors.bg, color: colors.text,
      border: `1px solid ${colors.border}`,
      borderRadius: 20, padding: "2px 10px",
      fontSize: 11, fontWeight: 600, whiteSpace: "nowrap",
    }}>{label}</span>
  );
}

function PriorityDot({ priority }) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#64748B" }}>
      <span style={{ width: 8, height: 8, borderRadius: "50%", background: PRIORITY_COLORS[priority].dot, display: "inline-block" }} />
      {priority}
    </span>
  );
}

function Modal({ children, onClose }) {
  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 1000, padding: 16,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#fff", borderRadius: 16, padding: 28,
        width: "100%", maxWidth: 480, boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
        maxHeight: "90vh", overflowY: "auto",
      }}>
        {children}
      </div>
    </div>
  );
}

function TaskForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || {
    title: "", description: "", status: "Todo",
    priority: "Medium", assignee: "u1", due: "", tags: "",
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const inputStyle = {
    width: "100%", border: "1.5px solid #E2E8F0", borderRadius: 8,
    padding: "9px 12px", fontSize: 14, outline: "none",
    fontFamily: "inherit", boxSizing: "border-box", color: "#0F172A",
  };
  const labelStyle = { fontSize: 12, fontWeight: 600, color: "#475569", marginBottom: 5, display: "block" };

  return (
    <div>
      <h2 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 700, color: "#0F172A" }}>
        {initial ? "Edit Task" : "New Task"}
      </h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div>
          <label style={labelStyle}>Title *</label>
          <input style={inputStyle} value={form.title} onChange={e => set("title", e.target.value)} placeholder="Task title…" />
        </div>
        <div>
          <label style={labelStyle}>Description</label>
          <textarea style={{ ...inputStyle, minHeight: 72, resize: "vertical" }} value={form.description} onChange={e => set("description", e.target.value)} placeholder="Optional details…" />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={labelStyle}>Status</label>
            <select style={inputStyle} value={form.status} onChange={e => set("status", e.target.value)}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Priority</label>
            <select style={inputStyle} value={form.priority} onChange={e => set("priority", e.target.value)}>
              {PRIORITIES.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={labelStyle}>Assignee</label>
            <select style={inputStyle} value={form.assignee} onChange={e => set("assignee", e.target.value)}>
              {USERS.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Due Date</label>
            <input type="date" style={inputStyle} value={form.due} onChange={e => set("due", e.target.value)} />
          </div>
        </div>
        <div>
          <label style={labelStyle}>Tags (comma-separated)</label>
          <input style={inputStyle} value={form.tags} onChange={e => set("tags", e.target.value)} placeholder="e.g. UI, Backend" />
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 22, justifyContent: "flex-end" }}>
        <button onClick={onCancel} style={{
          padding: "9px 18px", borderRadius: 8, border: "1.5px solid #E2E8F0",
          background: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#475569",
        }}>Cancel</button>
        <button onClick={() => form.title.trim() && onSave(form)} style={{
          padding: "9px 20px", borderRadius: 8, border: "none",
          background: form.title.trim() ? "#4F46E5" : "#C7D2FE",
          color: "#fff", cursor: form.title.trim() ? "pointer" : "not-allowed",
          fontSize: 13, fontWeight: 700,
        }}>Save Task</button>
      </div>
    </div>
  );
}

function TaskCard({ task, onClick, onDelete }) {
  const isOverdue = task.due && task.status !== "Done" && new Date(task.due) < new Date();
  const tags = typeof task.tags === "string" ? task.tags.split(",").map(t => t.trim()).filter(Boolean) : task.tags || [];

  return (
    <div onClick={onClick} style={{
      background: "#fff", borderRadius: 12, padding: "14px 16px",
      border: "1.5px solid #F1F5F9", cursor: "pointer",
      boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
      transition: "box-shadow 0.15s, transform 0.15s",
      marginBottom: 10,
    }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 4px 16px rgba(79,70,229,0.10)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.05)"; e.currentTarget.style.transform = ""; }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <p style={{ margin: 0, fontWeight: 650, fontSize: 14, color: "#0F172A", lineHeight: 1.4 }}>{task.title}</p>
        <button onClick={e => { e.stopPropagation(); onDelete(task.id); }} style={{
          background: "none", border: "none", cursor: "pointer",
          color: "#CBD5E1", fontSize: 16, padding: 0, lineHeight: 1, flexShrink: 0,
        }} title="Delete">✕</button>
      </div>
      {task.description && (
        <p style={{ margin: "6px 0 10px", fontSize: 12, color: "#94A3B8", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {task.description}
        </p>
      )}
      {tags.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 10 }}>
          {tags.map(tag => (
            <span key={tag} style={{ background: "#F1F5F9", color: "#64748B", borderRadius: 20, padding: "2px 8px", fontSize: 10, fontWeight: 600 }}>{tag}</span>
          ))}
        </div>
      )}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <PriorityDot priority={task.priority} />
          {task.due && (
            <span style={{ fontSize: 11, color: isOverdue ? "#EF4444" : "#94A3B8", fontWeight: isOverdue ? 600 : 400 }}>
              {isOverdue ? "⚠ " : "📅 "}{task.due}
            </span>
          )}
        </div>
        <Avatar userId={task.assignee} size={24} />
      </div>
    </div>
  );
}

function KanbanColumn({ status, tasks, onCardClick, onDelete }) {
  const colors = STATUS_COLORS[status];
  return (
    <div style={{ minWidth: 280, flex: 1 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
        <span style={{
          background: colors.bg, color: colors.text, border: `1px solid ${colors.border}`,
          borderRadius: 20, padding: "3px 12px", fontSize: 12, fontWeight: 700,
        }}>{status}</span>
        <span style={{ fontSize: 12, color: "#94A3B8", fontWeight: 600 }}>{tasks.length}</span>
      </div>
      <div style={{ minHeight: 100 }}>
        {tasks.map(t => (
          <TaskCard key={t.id} task={t} onClick={() => onCardClick(t)} onDelete={onDelete} />
        ))}
        {tasks.length === 0 && (
          <div style={{
            border: "1.5px dashed #E2E8F0", borderRadius: 12, padding: "24px 16px",
            textAlign: "center", color: "#CBD5E1", fontSize: 13,
          }}>No tasks yet</div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [tasks, setTasks] = useState(DEMO_TASKS);
  const [view, setView] = useState("kanban"); // kanban | list
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");
  const [modal, setModal] = useState(null); // null | { mode: "create" } | { mode: "edit", task }
  const [auth, setAuth] = useState(null); // null = logged out
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [notification, setNotification] = useState(null);

  const notify = useCallback((msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 2800);
  }, []);

  const handleLogin = () => {
    if (!loginForm.email.includes("@")) { setLoginError("Enter a valid email."); return; }
    if (loginForm.password.length < 4) { setLoginError("Password too short."); return; }
    const user = USERS.find(u => u.name.toLowerCase() === loginForm.email.split("@")[0].toLowerCase()) || USERS[0];
    setAuth(user);
    notify(`Welcome, ${user.name}!`);
  };

  const handleSave = (form) => {
    const tags = typeof form.tags === "string" ? form.tags : (form.tags || []).join(", ");
    if (modal?.mode === "edit") {
      setTasks(ts => ts.map(t => t.id === modal.task.id ? { ...t, ...form, tags } : t));
      notify("Task updated.");
    } else {
      const newTask = { ...form, tags, id: "t" + Date.now(), createdAt: Date.now() };
      setTasks(ts => [...ts, newTask]);
      notify("Task created!");
    }
    setModal(null);
  };

  const handleDelete = (id) => {
    setTasks(ts => ts.filter(t => t.id !== id));
    notify("Task deleted.", "info");
  };

  const filtered = tasks.filter(t => {
    const q = search.toLowerCase();
    const matchSearch = !q || t.title.toLowerCase().includes(q) || (t.description || "").toLowerCase().includes(q);
    const matchStatus = filterStatus === "All" || t.status === filterStatus;
    const matchPriority = filterPriority === "All" || t.priority === filterPriority;
    return matchSearch && matchStatus && matchPriority;
  });

  const stats = {
    total: tasks.length,
    done: tasks.filter(t => t.status === "Done").length,
    overdue: tasks.filter(t => t.due && t.status !== "Done" && new Date(t.due) < new Date()).length,
  };

  // ── Login Screen ──────────────────────────────────────────
  if (!auth) {
    return (
      <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #EEF2FF 0%, #F0FDF4 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Inter', system-ui, sans-serif", padding: 16 }}>
        <div style={{ background: "#fff", borderRadius: 20, padding: 36, width: "100%", maxWidth: 380, boxShadow: "0 8px 40px rgba(79,70,229,0.12)" }}>
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: "#4F46E5", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
              <span style={{ fontSize: 26 }}>✓</span>
            </div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#0F172A" }}>TaskFlow</h1>
            <p style={{ margin: "6px 0 0", color: "#94A3B8", fontSize: 13 }}>Sign in to manage your tasks</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#475569", display: "block", marginBottom: 5 }}>Email</label>
              <input
                style={{ width: "100%", border: "1.5px solid #E2E8F0", borderRadius: 8, padding: "10px 12px", fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit" }}
                type="email" placeholder="alice@example.com"
                value={loginForm.email} onChange={e => setLoginForm(f => ({ ...f, email: e.target.value }))}
                onKeyDown={e => e.key === "Enter" && handleLogin()}
              />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#475569", display: "block", marginBottom: 5 }}>Password</label>
              <input
                style={{ width: "100%", border: "1.5px solid #E2E8F0", borderRadius: 8, padding: "10px 12px", fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit" }}
                type="password" placeholder="••••••••"
                value={loginForm.password} onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))}
                onKeyDown={e => e.key === "Enter" && handleLogin()}
              />
            </div>
            {loginError && <p style={{ margin: 0, fontSize: 12, color: "#EF4444" }}>{loginError}</p>}
            <button onClick={handleLogin} style={{
              background: "#4F46E5", color: "#fff", border: "none", borderRadius: 8,
              padding: "11px", fontSize: 14, fontWeight: 700, cursor: "pointer", marginTop: 4,
            }}>Sign In</button>
          </div>
          <p style={{ textAlign: "center", fontSize: 11, color: "#CBD5E1", marginTop: 20 }}>Try: alice@example.com / password</p>
        </div>
      </div>
    );
  }

  // ── Main App ──────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", background: "#F8FAFC", fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* Notification */}
      {notification && (
        <div style={{
          position: "fixed", top: 18, right: 18, zIndex: 2000,
          background: notification.type === "success" ? "#4F46E5" : "#64748B",
          color: "#fff", borderRadius: 10, padding: "11px 18px",
          fontSize: 13, fontWeight: 600, boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
          animation: "fadeIn 0.2s ease",
        }}>{notification.msg}</div>
      )}

      {/* Header */}
      <header style={{
        background: "#fff", borderBottom: "1px solid #F1F5F9",
        padding: "0 24px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "#4F46E5", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: "#fff", fontSize: 16, fontWeight: 800 }}>✓</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 17, color: "#0F172A" }}>TaskFlow</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Avatar userId={auth.id} size={32} />
          <button onClick={() => setAuth(null)} style={{
            background: "none", border: "1.5px solid #E2E8F0", borderRadius: 7,
            padding: "5px 12px", fontSize: 12, cursor: "pointer", color: "#64748B", fontWeight: 600,
          }}>Sign out</button>
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 16px" }}>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
          {[
            { label: "Total Tasks", value: stats.total, color: "#4F46E5", bg: "#EEF2FF" },
            { label: "Completed", value: stats.done, color: "#15803D", bg: "#F0FDF4" },
            { label: "Overdue", value: stats.overdue, color: "#EF4444", bg: "#FEF2F2" },
          ].map(s => (
            <div key={s.label} style={{ background: s.bg, borderRadius: 12, padding: "14px 16px" }}>
              <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</p>
              <p style={{ margin: "2px 0 0", fontSize: 11, color: "#64748B", fontWeight: 500 }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 20, alignItems: "center" }}>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search tasks…"
            style={{ flex: "1 1 180px", border: "1.5px solid #E2E8F0", borderRadius: 8, padding: "8px 12px", fontSize: 13, outline: "none", fontFamily: "inherit", minWidth: 0 }}
          />
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            style={{ border: "1.5px solid #E2E8F0", borderRadius: 8, padding: "8px 10px", fontSize: 13, background: "#fff", cursor: "pointer" }}>
            <option value="All">All Status</option>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)}
            style={{ border: "1.5px solid #E2E8F0", borderRadius: 8, padding: "8px 10px", fontSize: 13, background: "#fff", cursor: "pointer" }}>
            <option value="All">All Priority</option>
            {PRIORITIES.map(p => <option key={p}>{p}</option>)}
          </select>

          {/* View toggle */}
          <div style={{ display: "flex", border: "1.5px solid #E2E8F0", borderRadius: 8, overflow: "hidden" }}>
            {[["kanban", "⬛"], ["list", "☰"]].map(([v, icon]) => (
              <button key={v} onClick={() => setView(v)} style={{
                padding: "7px 12px", border: "none", cursor: "pointer", fontSize: 14,
                background: view === v ? "#4F46E5" : "#fff", color: view === v ? "#fff" : "#64748B",
                fontWeight: 600,
              }}>{icon}</button>
            ))}
          </div>

          <button onClick={() => setModal({ mode: "create" })} style={{
            background: "#4F46E5", color: "#fff", border: "none", borderRadius: 8,
            padding: "8px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer",
          }}>+ New Task</button>
        </div>

        {/* Kanban View */}
        {view === "kanban" && (
          <div style={{ display: "flex", gap: 16, overflowX: "auto", paddingBottom: 8 }}>
            {STATUSES.map(status => (
              <KanbanColumn
                key={status} status={status}
                tasks={filtered.filter(t => t.status === status)}
                onCardClick={t => setModal({ mode: "edit", task: t })}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {/* List View */}
        {view === "list" && (
          <div style={{ background: "#fff", borderRadius: 14, border: "1.5px solid #F1F5F9", overflow: "hidden" }}>
            {filtered.length === 0 && (
              <div style={{ padding: 40, textAlign: "center", color: "#CBD5E1" }}>No tasks found.</div>
            )}
            {filtered.map((task, i) => {
              const isOverdue = task.due && task.status !== "Done" && new Date(task.due) < new Date();
              const tags = typeof task.tags === "string" ? task.tags.split(",").map(t => t.trim()).filter(Boolean) : task.tags || [];
              return (
                <div key={task.id} onClick={() => setModal({ mode: "edit", task })} style={{
                  padding: "14px 18px", borderBottom: i < filtered.length - 1 ? "1px solid #F8FAFC" : "none",
                  display: "flex", alignItems: "center", gap: 14, cursor: "pointer",
                  transition: "background 0.1s",
                }}
                  onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
                  onMouseLeave={e => e.currentTarget.style.background = ""}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 650, fontSize: 14, color: "#0F172A" }}>{task.title}</span>
                      <Badge label={task.status} colors={STATUS_COLORS[task.status]} />
                      {tags.map(tag => <span key={tag} style={{ background: "#F1F5F9", color: "#64748B", borderRadius: 20, padding: "1px 7px", fontSize: 10, fontWeight: 600 }}>{tag}</span>)}
                    </div>
                    {task.description && <p style={{ margin: "3px 0 0", fontSize: 12, color: "#94A3B8" }}>{task.description}</p>}
                  </div>
                  <PriorityDot priority={task.priority} />
                  {task.due && <span style={{ fontSize: 11, color: isOverdue ? "#EF4444" : "#94A3B8", whiteSpace: "nowrap" }}>{task.due}</span>}
                  <Avatar userId={task.assignee} size={26} />
                  <button onClick={e => { e.stopPropagation(); handleDelete(task.id); }} style={{
                    background: "none", border: "none", cursor: "pointer", color: "#CBD5E1", fontSize: 16, padding: 0,
                  }}>✕</button>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Modal */}
      {modal && (
        <Modal onClose={() => setModal(null)}>
          <TaskForm
            initial={modal.mode === "edit" ? {
              ...modal.task,
              tags: typeof modal.task.tags === "string" ? modal.task.tags : (modal.task.tags || []).join(", ")
            } : null}
            onSave={handleSave}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}

      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }`}</style>
    </div>
  );
}
