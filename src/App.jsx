import { useMemo, useState } from "react";
import {
  LayoutDashboard, CheckSquare, CalendarDays, StickyNote, Search,
  Plus, Bell, MoreHorizontal, Clock3, CircleCheck, Circle, Trash2,
  BookOpen, ArrowUpRight, Sparkles, X
} from "lucide-react";

const initialTasks = [
  { id: 1, title: "Selesaikan makalah membaca pemahaman", course: "Bahasa Indonesia", date: "2026-12-22", priority: "Tinggi", done: false },
  { id: 2, title: "Latihan soal kalkulus", course: "Matematika", date: "2026-12-23", priority: "Sedang", done: false },
  { id: 3, title: "Buat rangkuman materi algoritma", course: "Pemrograman", date: "2026-12-24", priority: "Rendah", done: true },
  { id: 4, title: "Persiapkan presentasi kelompok", course: "Etika Profesi", date: "2026-12-25", priority: "Tinggi", done: false }
];

const initialNotes = [
  { id: 1, title: "Ide project", body: "Bikin aplikasi yang membantu mahasiswa mengatur tugas dan jadwal kuliah.", color: "yellow" },
  { id: 2, title: "Catatan kuliah", body: "Pahami konsep dasar sebelum masuk ke implementasi. Konsisten latihan.", color: "purple" }
];

const schedule = [
  { day: "Senin", items: [{ time: "08:00", name: "Kalkulus", room: "Ruang 204" }, { time: "10:30", name: "Pemrograman Dasar", room: "Lab Komputer" }] },
  { day: "Selasa", items: [{ time: "09:00", name: "Bahasa Indonesia", room: "Ruang 201" }, { time: "13:00", name: "Aljabar Linear", room: "Ruang 204" }] },
  { day: "Rabu", items: [{ time: "08:30", name: "Matematika Diskrit", room: "Ruang 203" }] },
  { day: "Kamis", items: [{ time: "10:00", name: "Etika Profesi", room: "Ruang 202" }] },
  { day: "Jumat", items: [{ time: "08:00", name: "Praktikum", room: "Lab Komputer" }] }
];

const readStore = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
};

export default function App() {
  const [tasks, setTasks] = useState(() => readStore("deskbuddy_tasks", initialTasks));
  const [notes, setNotes] = useState(() => readStore("deskbuddy_notes", initialNotes));
  const [active, setActive] = useState("overview");
  const [query, setQuery] = useState("");
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [newTask, setNewTask] = useState({ title: "", course: "", date: "", priority: "Sedang" });
  const [newNote, setNewNote] = useState({ title: "", body: "" });

  const saveTasks = (next) => { setTasks(next); localStorage.setItem("deskbuddy_tasks", JSON.stringify(next)); };
  const saveNotes = (next) => { setNotes(next); localStorage.setItem("deskbuddy_notes", JSON.stringify(next)); };
  const completed = tasks.filter(t => t.done).length;
  const pending = tasks.length - completed;
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  const filteredTasks = useMemo(() => tasks.filter(t => `${t.title} ${t.course}`.toLowerCase().includes(query.toLowerCase())), [tasks, query]);

  const addTask = (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    saveTasks([{ ...newTask, id: Date.now(), done: false }, ...tasks]);
    setNewTask({ title: "", course: "", date: "", priority: "Sedang" });
    setShowTaskForm(false);
  };

  const addNote = (e) => {
    e.preventDefault();
    if (!newNote.title.trim()) return;
    saveNotes([{ ...newNote, id: Date.now(), color: "blue" }, ...notes]);
    setNewNote({ title: "", body: "" });
    setShowNoteForm(false);
  };

  const toggleTask = (id) => saveTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTask = (id) => saveTasks(tasks.filter(t => t.id !== id));
  const deleteNote = (id) => saveNotes(notes.filter(n => n.id !== id));

  const nav = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "tasks", label: "My Tasks", icon: CheckSquare },
    { id: "schedule", label: "Schedule", icon: CalendarDays },
    { id: "notes", label: "Quick Notes", icon: StickyNote }
  ];

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><BookOpen size={20} /></div><span>deskbuddy<span className="brand-dot">.</span></span></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav.map(item => {
        const Icon = item.icon;
        return <button key={item.id} className={`nav-item ${active === item.id ? "active" : ""}`} onClick={() => setActive(item.id)}>
          <Icon size={18} /><span>{item.label}</span>{item.id === "tasks" && <span className="nav-count">{pending}</span>}
        </button>;
      })}</nav>
      <div className="sidebar-bottom">
        <div className="tip-card"><div className="tip-icon"><Sparkles size={16} /></div><strong>Small steps matter.</strong><p>Progress is built one task at a time.</p></div>
        <div className="profile"><div className="avatar">H</div><div><strong>My Workspace</strong><small>Student account</small></div><MoreHorizontal size={18} className="muted-icon" /></div>
      </div>
    </aside>

    <main className="main-content">
      <header className="topbar">
        <div className="breadcrumb">Workspace <span>/</span> <strong>{nav.find(n => n.id === active)?.label}</strong></div>
        <div className="top-actions"><div className="search-box"><Search size={16} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search anything..." /></div><button className="icon-button" aria-label="Notifications"><Bell size={18} /><i /></button></div>
      </header>

      {active === "overview" && <section className="page">
        <div className="welcome-row"><div><div className="eyebrow">MONDAY, DECEMBER 21, 2026</div><h1>Keep your day <span>in focus.</span></h1><p className="subtitle">A little progress each day adds up to big results.</p></div><button className="primary-btn" onClick={() => { setActive("tasks"); setShowTaskForm(true); }}><Plus size={17} /> Add new task</button></div>
        <div className="stats-grid">
          <StatCard label="Total tasks" value={tasks.length} detail="All your assignments" icon={<CheckSquare size={18} />} tone="blue" />
          <StatCard label="Completed" value={completed} detail="Tasks finished" icon={<CircleCheck size={18} />} tone="green" />
          <StatCard label="In progress" value={pending} detail="Still on your list" icon={<Clock3 size={18} />} tone="orange" />
        </div>
        <div className="content-grid">
          <section className="panel task-panel"><div className="panel-heading"><div><h2>Upcoming tasks</h2><p>Keep an eye on what’s next.</p></div><button className="text-btn" onClick={() => setActive("tasks")}>View all <ArrowUpRight size={15} /></button></div>
            <div className="task-list">{tasks.filter(t => !t.done).slice(0, 4).map(task => <TaskRow key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />)}{pending === 0 && <Empty text="All caught up. Nice work!" />}</div>
          </section>
          <section className="panel progress-panel"><div className="panel-heading"><div><h2>Your progress</h2><p>A snapshot of your productivity.</p></div><span className="mini-icon"><Sparkles size={17} /></span></div>
            <div className="progress-circle" style={{ "--progress": `${progress}%` }}><div><strong>{progress}%</strong><small>completed</small></div></div><div className="progress-legend"><span><i className="dot blue-dot" />Completed <b>{completed}</b></span><span><i className="dot gray-dot" />Remaining <b>{pending}</b></span></div>
          </section>
        </div>
        <section className="panel schedule-preview"><div className="panel-heading"><div><h2>This week</h2><p>Your class schedule at a glance.</p></div><button className="text-btn" onClick={() => setActive("schedule")}>Full schedule <ArrowUpRight size={15} /></button></div><div className="week-strip">{schedule.map((day, i) => <div className="day-card" key={day.day}><span className="day-name">{day.day}</span><strong>{day.items.length}</strong><small>{day.items.length === 1 ? "class" : "classes"}</small><div className={`day-indicator ${i === 0 ? "today" : ""}`} /></div>)}</div></section>
      </section>}

      {active === "tasks" && <section className="page"><div className="page-heading"><div><div className="eyebrow">STAY ORGANIZED</div><h1>My tasks<span>.</span></h1><p className="subtitle">Everything you need to get done, in one place.</p></div><button className="primary-btn" onClick={() => setShowTaskForm(true)}><Plus size={17} /> Add task</button></div>
        {showTaskForm && <form className="form-panel" onSubmit={addTask}><div className="form-title"><strong>New task</strong><button type="button" className="close-btn" onClick={() => setShowTaskForm(false)}><X size={18} /></button></div><input required placeholder="Task title" value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })} /><div className="form-row"><input placeholder="Course / category" value={newTask.course} onChange={e => setNewTask({ ...newTask, course: e.target.value })} /><input type="date" value={newTask.date} onChange={e => setNewTask({ ...newTask, date: e.target.value })} /><select value={newTask.priority} onChange={e => setNewTask({ ...newTask, priority: e.target.value })}><option>Tinggi</option><option>Sedang</option><option>Rendah</option></select></div><button className="primary-btn" type="submit">Save task</button></form>}
        <section className="panel"><div className="panel-heading"><div><h2>Task list</h2><p>{pending} remaining · {completed} completed</p></div><span className="list-count">{tasks.length} tasks</span></div><div className="task-list">{filteredTasks.map(task => <TaskRow key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />)}{filteredTasks.length === 0 && <Empty text="No tasks found. Add a new one to get started." />}</div></section>
      </section>}

      {active === "schedule" && <section className="page"><div className="page-heading"><div><div className="eyebrow">PLAN AHEAD</div><h1>Class schedule<span>.</span></h1><p className="subtitle">Your weekly classes, neatly organized.</p></div></div><div className="schedule-grid">{schedule.map(day => <section className="panel schedule-day" key={day.day}><div className="schedule-day-title"><h2>{day.day}</h2><span>{day.items.length} classes</span></div>{day.items.map(item => <div className="class-item" key={item.name}><div className="class-time">{item.time}</div><div><strong>{item.name}</strong><small>{item.room}</small></div></div>)}</section>)}</div></section>}

      {active === "notes" && <section className="page"><div className="page-heading"><div><div className="eyebrow">YOUR THOUGHTS, SAVED</div><h1>Quick notes<span>.</span></h1><p className="subtitle">Keep ideas and reminders close by.</p></div><button className="primary-btn" onClick={() => setShowNoteForm(true)}><Plus size={17} /> Add note</button></div>
        {showNoteForm && <form className="form-panel" onSubmit={addNote}><div className="form-title"><strong>New note</strong><button type="button" className="close-btn" onClick={() => setShowNoteForm(false)}><X size={18} /></button></div><input required placeholder="Note title" value={newNote.title} onChange={e => setNewNote({ ...newNote, title: e.target.value })} /><textarea placeholder="Write something..." rows="4" value={newNote.body} onChange={e => setNewNote({ ...newNote, body: e.target.value })} /><button className="primary-btn" type="submit">Save note</button></form>}
        <div className="notes-grid">{notes.map(note => <article className={`note-card ${note.color}`} key={note.id}><div className="note-top"><StickyNote size={17} /><button className="delete-btn" onClick={() => deleteNote(note.id)} aria-label="Delete note"><Trash2 size={16} /></button></div><h3>{note.title}</h3><p>{note.body}</p></article>)}{notes.length === 0 && <Empty text="No notes yet. Save your first idea." />}</div>
      </section>}
      <footer className="footer">Made for focused days <span>·</span> DeskBuddy © 2026</footer>
    </main>
  </div>;
}

function StatCard({ label, value, detail, icon, tone }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div></div>;
}

function TaskRow({ task, onToggle, onDelete }) {
  return <div className={`task-row ${task.done ? "is-done" : ""}`}><button className="check-btn" onClick={() => onToggle(task.id)} aria-label="Toggle task">{task.done ? <CircleCheck size={21} /> : <Circle size={21} />}</button><div className="task-info"><strong>{task.title}</strong><span>{task.course || "General"}{task.date ? ` · ${task.date}` : ""}</span></div><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span><button className="delete-btn" onClick={() => onDelete(task.id)} aria-label="Delete task"><Trash2 size={16} /></button></div>;
}

function Empty({ text }) { return <div className="empty-state"><CircleCheck size={22} /><span>{text}</span></div>; }