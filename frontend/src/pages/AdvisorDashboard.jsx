import { useContext, useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import TaskCompletionChart from "../components/TaskCompletionChart";
import { AuthContext } from "../context/auth-context";
import { fetchStudents, fetchStudentTaskStats, fetchTasksForStudent } from "../api/taskApi";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { CheckCircle, Clock, Search, Users, X } from "lucide-react";

const AdvisorDashboard = () => {
  useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [statsData, setStatsData] = useState({});
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentTasks, setStudentTasks] = useState([]);
  const [studentStats, setStudentStats] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [viewingImage, setViewingImage] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchStudents();
        setStudents(data);
        const values = {};
        await Promise.all(data.map(async (student) => {
          try { values[student._id] = await fetchStudentTaskStats(student._id); } catch (error) { console.error(error); }
        }));
        setStatsData(values);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const selectStudent = async (student) => {
    setSelectedStudent(student);
    const [tasks, stats] = await Promise.all([fetchTasksForStudent(student._id), fetchStudentTaskStats(student._id)]);
    setStudentTasks(tasks);
    setStudentStats(stats);
  };

  const overall = Object.values(statsData).reduce((result, stats) => {
    result.totalTasks += stats.total || 0;
    result.completed += stats.completed || 0;
    return result;
  }, { totalTasks: 0, completed: 0 });
  const cleared = students.filter((student) => {
    const stats = statsData[student._id];
    return stats?.total > 0 && stats.completed === stats.total;
  }).length;
  const filtered = students.filter((student) =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (student.batch || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <DashboardLayout role="advisor"><div className="loading-state"><div><div className="spinner" style={{ margin: "0 auto 12px" }} /><p>Loading advisor workspace...</p></div></div></DashboardLayout>;

  return (
    <DashboardLayout role="advisor">
      <AnimatePresence>{viewingImage && <Motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal-backdrop" onClick={() => setViewingImage(null)}><Motion.div initial={{ scale: .96 }} animate={{ scale: 1 }} className="image-modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" style={{ position: "absolute", right: 28, top: 28, zIndex: 2 }} onClick={() => setViewingImage(null)}><X size={18} /></button><img src={viewingImage} alt="Task proof" /></Motion.div></Motion.div>}</AnimatePresence>
      <div className="page-container">
        <header className="page-heading"><div><span className="eyebrow">Advisor workspace</span><h1>Student progress</h1><p>Monitor clearance status across all assigned batches.</p></div></header>
        <section className="stats-grid">
          <div className="stat-card"><div className="stat-card-head"><small>Students</small><span className="stat-icon"><Users size={19} /></span></div><strong>{students.length}</strong><span className="trend">Across visible batches</span></div>
          <div className="stat-card"><div className="stat-card-head"><small>Cleared</small><span className="stat-icon"><CheckCircle size={19} /></span></div><strong>{cleared}</strong><span className="trend">All tasks completed</span></div>
          <div className="stat-card"><div className="stat-card-head"><small>Task completion</small><span className="stat-icon" style={{ background: "#fff1d9", color: "#b87924" }}><Clock size={19} /></span></div><strong>{overall.totalTasks ? Math.round((overall.completed / overall.totalTasks) * 100) : 0}%</strong><span className="trend">{overall.completed} of {overall.totalTasks} approved</span></div>
        </section>
        <section className="panel">
          <div className="panel-header"><h2>{selectedStudent ? selectedStudent.name : "Student overview"}</h2>{selectedStudent ? <button className="secondary-button" onClick={() => { setSelectedStudent(null); setStudentStats(null); }}>Back to overview</button> : <div className="search-wrap" style={{ width: 280 }}><Search size={17} /><input className="field" placeholder="Search student or batch" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} /></div>}</div>
          <div className="panel-body">
            {!selectedStudent ? (
              <div className="task-list">{filtered.map((student) => {
                const stats = statsData[student._id] || { total: 0, completed: 0, pending: 0 };
                const percent = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;
                return <button key={student._id} onClick={() => selectStudent(student)} className="task-row" style={{ width: "100%", textAlign: "left" }}><div className="task-status-icon"><Users size={18} /></div><div><h3>{student.name}</h3><p>{student.batch || "No batch"} · {stats.completed}/{stats.total} tasks cleared</p><div className="progress-track" style={{ marginTop: 10 }}><div className="progress-fill" style={{ width: `${percent}%` }} /></div></div><div style={{ textAlign: "right" }}><strong>{percent}%</strong><br /><span className={`badge ${percent === 100 ? "badge-success" : "badge-info"}`}>{percent === 100 ? "Cleared" : "In progress"}</span></div></button>;
              })}</div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "minmax(260px,.7fr) 1.3fr", gap: 16 }}>
                <div className="panel" style={{ boxShadow: "none", padding: 18 }}>
                  <h3 style={{ marginBottom: 14 }}>Completion</h3>
                  {studentStats && <TaskCompletionChart data={studentStats} />}
                </div>
                <div className="task-list">{studentTasks.map((task) => <div key={task._id} className="task-row"><div className={`task-status-icon ${task.completedByTeacher ? "done" : task.requestSent ? "waiting" : ""}`}>{task.completedByTeacher ? <CheckCircle size={18} /> : <Clock size={18} />}</div><div><h3>{task.taskId?.title}</h3><p>{task.completedByTeacher ? "Approved" : task.requestSent ? "Awaiting approval" : "Not submitted"}</p></div>{task.proofImage && <button className="proof-link" onClick={() => setViewingImage(task.proofImage)}><img src={task.proofImage} alt="Proof" /></button>}</div>)}</div>
              </div>
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default AdvisorDashboard;
