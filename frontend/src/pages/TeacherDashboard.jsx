import { useContext, useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { AuthContext } from "../context/auth-context";
import { approveStudentTask, createTaskForAllStudents, fetchStudents, fetchTasksForStudent } from "../api/taskApi";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { CheckCircle, Clock, Image as ImageIcon, Plus, Search, UserCheck, Users, X } from "lucide-react";

const TeacherDashboard = () => {
  const { user } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentTasks, setStudentTasks] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [activeTab, setActiveTab] = useState("students");
  const [searchTerm, setSearchTerm] = useState("");
  const [viewingImage, setViewingImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newTask, setNewTask] = useState({ title: "", description: "", proofRequired: false });

  const loadStudents = async () => {
    try {
      const data = await fetchStudents();
      setStudents(data);
      const requests = [];
      await Promise.all(data.map(async (student) => {
        try {
          const tasks = await fetchTasksForStudent(student._id);
          tasks.filter((task) => task.requestSent && !task.completedByTeacher).forEach((task) => requests.push({ ...task, studentName: student.name, studentBatch: student.batch }));
        } catch (error) { console.error(error); }
      }));
      setPendingRequests(requests);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadStudents(); }, []);

  const selectStudent = async (studentId) => {
    setSelectedStudent(studentId);
    setStudentTasks(await fetchTasksForStudent(studentId));
  };

  const approve = async (taskId, bulk = false) => {
    await approveStudentTask(taskId);
    if (bulk) setPendingRequests((items) => items.filter((item) => item._id !== taskId));
    if (selectedStudent) setStudentTasks(await fetchTasksForStudent(selectedStudent));
  };

  const createTask = async (event) => {
    event.preventDefault();
    await createTaskForAllStudents(newTask);
    setNewTask({ title: "", description: "", proofRequired: false });
    setShowCreate(false);
    await loadStudents();
  };

  const filtered = students.filter((student) =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (student.batch || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (student.email || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <DashboardLayout role="teacher"><div className="loading-state"><div><div className="spinner" style={{ margin: "0 auto 12px" }} /><p>Loading teacher workspace...</p></div></div></DashboardLayout>;

  return (
    <DashboardLayout role={user?.role || "teacher"}>
      <AnimatePresence>
        {viewingImage && <Motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal-backdrop" onClick={() => setViewingImage(null)}><Motion.div initial={{ scale: .96 }} animate={{ scale: 1 }} className="image-modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" style={{ position: "absolute", right: 28, top: 28, zIndex: 2 }} onClick={() => setViewingImage(null)}><X size={18} /></button><img src={viewingImage} alt="Task proof" /></Motion.div></Motion.div>}
        {showCreate && <Motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal-backdrop"><form onSubmit={createTask} className="modal"><div className="modal-head"><h2>Create task</h2><button type="button" className="modal-close" onClick={() => setShowCreate(false)}><X size={18} /></button></div><div className="modal-body" style={{ display: "grid", gap: 14 }}><label className="auth-label">Title<input required className="field" value={newTask.title} onChange={(event) => setNewTask({ ...newTask, title: event.target.value })} /></label><label className="auth-label">Description<textarea className="field" value={newTask.description} onChange={(event) => setNewTask({ ...newTask, description: event.target.value })} /></label><label style={{ display: "flex", alignItems: "center", gap: 8 }}><input type="checkbox" checked={newTask.proofRequired} onChange={(event) => setNewTask({ ...newTask, proofRequired: event.target.checked })} /> Proof image required</label><button type="submit" className="primary-button">Assign to all students</button></div></form></Motion.div>}
      </AnimatePresence>

      <div className="page-container">
        <header className="page-heading"><div><span className="eyebrow">Faculty workspace</span><h1>Task approvals</h1><p>Manage assignments and review student submissions.</p></div><button className="primary-button" onClick={() => setShowCreate(true)}><Plus size={18} /> Create task</button></header>
        <section className="stats-grid">
          <div className="stat-card"><div className="stat-card-head"><small>Total students</small><span className="stat-icon"><Users size={19} /></span></div><strong>{students.length}</strong><span className="trend">In your student directory</span></div>
          <div className="stat-card"><div className="stat-card-head"><small>Pending review</small><span className="stat-icon" style={{ background: "#fff1d9", color: "#b87924" }}><Clock size={19} /></span></div><strong>{pendingRequests.length}</strong><span className="trend">Requests awaiting action</span></div>
          <div className="stat-card"><div className="stat-card-head"><small>Selected student</small><span className="stat-icon"><UserCheck size={19} /></span></div><strong>{selectedStudent ? "Open" : "-"}</strong><span className="trend">Student task detail</span></div>
        </section>

        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          <button className={activeTab === "students" ? "primary-button" : "secondary-button"} onClick={() => setActiveTab("students")}>Students</button>
          <button className={activeTab === "pending" ? "primary-button" : "secondary-button"} onClick={() => setActiveTab("pending")}>Pending ({pendingRequests.length})</button>
        </div>

        {activeTab === "students" ? (
          <section className="panel">
            <div className="panel-header"><h2>Student directory</h2><div className="search-wrap" style={{ width: 280 }}><Search size={17} /><input className="field" placeholder="Search name or batch" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} /></div></div>
            <div className="panel-body" style={{ display: "grid", gridTemplateColumns: "minmax(260px,.38fr) 1fr", gap: 16 }}>
              <div className="task-list">
                {filtered.map((student) => <button key={student._id} onClick={() => selectStudent(student._id)} className="task-row" style={{ width: "100%", textAlign: "left", borderColor: selectedStudent === student._id ? "#91ad9f" : "#e7ece9" }}><div className="task-status-icon"><Users size={18} /></div><div><h3>{student.name}</h3><p>{student.batch || "No batch"} · {student.email}</p></div></button>)}
              </div>
              <div className="panel" style={{ boxShadow: "none" }}><div className="panel-header"><h2>Task details</h2></div><div className="panel-body">{selectedStudent ? studentTasks.length ? <div className="task-list">{studentTasks.map((task) => <div key={task._id} className="task-row"><div className={`task-status-icon ${task.completedByTeacher ? "done" : task.requestSent ? "waiting" : ""}`}>{task.completedByTeacher ? <CheckCircle size={18} /> : <Clock size={18} />}</div><div><h3>{task.taskId?.title}</h3><p>{task.completedByTeacher ? "Approved" : task.requestSent ? "Waiting for approval" : "Not submitted"}</p></div><div className="task-actions">{task.proofImage && <button className="proof-link" onClick={() => setViewingImage(task.proofImage)}><img src={task.proofImage} alt="Proof" /></button>}{task.requestSent && !task.completedByTeacher && <button className="primary-button" onClick={() => approve(task._id)}><CheckCircle size={16} /> Approve</button>}</div></div>)}</div> : <p style={{ color: "var(--muted)" }}>No tasks assigned.</p> : <p style={{ color: "var(--muted)" }}>Select a student to view tasks.</p>}</div></div>
            </div>
          </section>
        ) : (
          <section className="panel"><div className="panel-header"><h2>Pending submissions</h2><span className="badge badge-warning">{pendingRequests.length} pending</span></div><div className="panel-body"><div className="task-list">{pendingRequests.length ? pendingRequests.map((task) => <div key={task._id} className="task-row"><div className="task-status-icon waiting"><Clock size={18} /></div><div><h3>{task.taskId?.title}</h3><p>{task.studentName} · {task.studentBatch || "No batch"}</p></div><div className="task-actions">{task.proofImage && <button className="proof-link" onClick={() => setViewingImage(task.proofImage)}><ImageIcon size={17} /></button>}<button className="primary-button" onClick={() => approve(task._id, true)}><CheckCircle size={16} /> Approve</button></div></div>) : <p style={{ color: "var(--muted)" }}>No submissions are waiting.</p>}</div></div></section>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TeacherDashboard;
