import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/auth-context";
import DashboardLayout from "../components/DashboardLayout";
import Certificate from "../components/Certificate";
import { fetchStudentTasks, requestTaskCompletion } from "../api/taskApi";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { Award, CheckCircle, Clock, Download, FileText, Image as ImageIcon, Target, Upload } from "lucide-react";

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCertificate, setShowCertificate] = useState(false);
  const [uploadingTaskId, setUploadingTaskId] = useState(null);

  const loadTasks = async () => {
    try {
      setTasks(await fetchStudentTasks());
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTasks(); }, []);

  const handleRequest = async (taskId, proofRequired) => {
    let proofImage = null;
    if (proofRequired) {
      const fileInput = document.getElementById(`file-${taskId}`);
      if (!fileInput?.files[0]) return alert("Please select an image as proof.");
      const file = fileInput.files[0];
      if (file.size > 10 * 1024 * 1024) return alert("Please upload an image under 10MB.");
      setUploadingTaskId(taskId);
      proofImage = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
    } else {
      setUploadingTaskId(taskId);
    }
    try {
      await requestTaskCompletion(taskId, proofImage);
      await loadTasks();
    } catch (error) {
      alert(error.message || "Failed to send request");
    } finally {
      setUploadingTaskId(null);
    }
  };

  if (loading) return <DashboardLayout role="student"><div className="loading-state"><div><div className="spinner" style={{ margin: "0 auto 12px" }} /><p>Loading your workspace...</p></div></div></DashboardLayout>;

  const completed = tasks.filter((task) => task.completedByTeacher).length;
  const waiting = tasks.filter((task) => task.requestSent && !task.completedByTeacher).length;
  const pending = tasks.length - completed - waiting;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const allCompleted = tasks.length > 0 && completed === tasks.length;

  return (
    <DashboardLayout role="student">
      <AnimatePresence>
        {showCertificate && (
          <Motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal-backdrop">
            <div className="modal" style={{ width: "min(920px, calc(100vw - 40px))", height: "min(680px, calc(100vh - 40px))" }}>
              <div className="modal-head"><h2>No-Due Certificate</h2><div style={{ display: "flex", gap: 8 }}><button className="secondary-button" onClick={() => setShowCertificate(false)}>Close</button><button className="primary-button" onClick={() => window.print()}><Download size={17} /> Print</button></div></div>
              <div className="modal-body" style={{ padding: 0, height: "calc(100% - 77px)", overflow: "hidden" }}><Certificate studentName={user?.name || "Student"} batch={user?.batch || "N/A"} date={new Date().toLocaleDateString()} /></div>
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
      <div className="page-container">
        <header className="page-heading">
          <div><span className="eyebrow">Student workspace</span><h1>Good morning, {user?.name?.split(" ")[0] || "Student"}</h1><p>Review tasks and keep your clearance current.</p></div>
          {allCompleted && <button className="primary-button" onClick={() => setShowCertificate(true)}><Award size={18} /> View certificate</button>}
        </header>

        <section className="stats-grid">
          <div className="stat-card"><div className="stat-card-head"><small>Completed</small><span className="stat-icon"><CheckCircle size={19} /></span></div><strong>{completed}</strong><span className="trend">Approved by faculty</span></div>
          <div className="stat-card"><div className="stat-card-head"><small>Awaiting review</small><span className="stat-icon" style={{ background: "#fff1d9", color: "#b87924" }}><Clock size={19} /></span></div><strong>{waiting}</strong><span className="trend">Submitted requests</span></div>
          <div className="stat-card"><div className="stat-card-head"><small>Overall progress</small><span className="stat-icon"><Target size={19} /></span></div><strong>{progress}%</strong><span className="trend">{completed} of {tasks.length} tasks</span></div>
        </section>

        <section className="panel">
          <div className="panel-header"><div><h2>My clearance tasks</h2><p style={{ margin: "5px 0 0", color: "var(--muted)", fontSize: 13 }}>{pending} not started, {waiting} awaiting approval</p></div><span className="badge badge-info">{tasks.length} total</span></div>
          <div className="panel-body">
            {tasks.length === 0 ? <div style={{ textAlign: "center", padding: "36px 12px", color: "var(--muted)" }}><FileText size={32} style={{ marginBottom: 10 }} /><p>No tasks have been assigned yet.</p></div> : (
              <div className="task-list">
                {tasks.map((task) => {
                  const status = task.completedByTeacher ? "Completed" : task.requestSent ? "Waiting review" : "Not started";
                  const iconClass = task.completedByTeacher ? "done" : task.requestSent ? "waiting" : "";
                  return (
                    <Motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} key={task._id} className="task-row">
                      <div className={`task-status-icon ${iconClass}`}>{task.completedByTeacher ? <CheckCircle size={19} /> : task.requestSent ? <Clock size={19} /> : <FileText size={19} />}</div>
                      <div><h3>{task.taskId?.title || "Untitled task"}</h3><p>{task.taskId?.description || "No description provided"}</p>{task.taskId?.createdBy?.name && <p>Assigned by {task.taskId.createdBy.name}</p>}</div>
                      <div className="task-actions">
                        <span className={`badge ${task.completedByTeacher ? "badge-success" : task.requestSent ? "badge-warning" : "badge-info"}`}>{status}</span>
                        {!task.completedByTeacher && (
                          <>
                            {task.taskId?.proofRequired && <label className="proof-link" title="Choose proof image"><input id={`file-${task._id}`} type="file" accept="image/*" hidden /><span style={{ width: "100%", height: "100%", display: "grid", placeItems: "center", color: "#7b8781" }}><ImageIcon size={17} /></span></label>}
                            <button disabled={uploadingTaskId === task._id} className="primary-button" onClick={() => handleRequest(task._id, task.taskId?.proofRequired)}><Upload size={16} />{uploadingTaskId === task._id ? "Sending..." : task.requestSent ? "Resubmit" : "Submit"}</button>
                          </>
                        )}
                      </div>
                    </Motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;
