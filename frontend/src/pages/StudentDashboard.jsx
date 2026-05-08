import { useState, useEffect, useContext } from "react";
import { fetchStudentTasks, requestTaskCompletion } from "../api/taskApi";
import DashboardLayout from "../components/DashboardLayout";
import Certificate from "../components/Certificate";
import { AuthContext } from "../context/auth-context";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  Clock,
  Upload,
  FileText,
  Download,
  Award,
  TrendingUp,
  ArrowLeft
} from "lucide-react";

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCertificate, setShowCertificate] = useState(false);
  const [uploadingTaskId, setUploadingTaskId] = useState(null);

  const loadTasks = async () => {
    try {
      const data = await fetchStudentTasks();
      setTasks(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleRequest = async (taskId, proofRequired) => {
    let proofImage = null;

    if (proofRequired) {
      const fileInput = document.getElementById(`file-${taskId}`);
      if (!fileInput || !fileInput.files[0]) {
        alert("Please select a screenshot/image as proof.");
        return;
      }

      const file = fileInput.files[0];
      if (file.size > 10 * 1024 * 1024) {
        alert("File too large. Please upload image under 10MB.");
        return;
      }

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
      loadTasks();
    } catch (err) {
      alert(err.message || "Failed to send request");
    } finally {
      setUploadingTaskId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="spinner h-8 w-8"></div>
          <p className="font-bold text-slate-500">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const allCompleted = tasks.length > 0 && tasks.every(t => t.completedByTeacher);
  const pendingCount = tasks.filter(t => !t.completedByTeacher).length;
  const completedCount = tasks.filter(t => t.completedByTeacher).length;
  const progressPercentage = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  if (showCertificate) {
    return (
      <Motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 print:absolute print:inset-0 print:bg-white print:overflow-visible"
      >
        <div className="flex min-h-screen flex-col items-center justify-center p-4 print:block print:h-full print:p-0">
          <div className="glass-panel relative w-full max-w-4xl overflow-hidden bg-white print:w-full print:max-w-none print:rounded-none print:border-none print:shadow-none">
            <div className="absolute left-4 top-4 z-10 print:hidden">
              <button onClick={() => setShowCertificate(false)} className="btn-secondary flex items-center gap-2 px-4 py-2 text-sm">
                <ArrowLeft size={16} />
                Back
              </button>
            </div>
            <div className="absolute right-4 top-4 z-10 print:hidden">
              <button onClick={() => window.print()} className="btn-primary flex items-center gap-2 px-4 py-2 text-sm">
                <Download size={16} />
                Print Certificate
              </button>
            </div>
            <div className="relative h-[800px] bg-white print:h-screen print:w-screen">
              <Certificate
                studentName={user?.name || "Student"}
                batch={user?.batch || "N/A"}
                date={new Date().toLocaleDateString()}
              />
            </div>
          </div>
        </div>
      </Motion.div>
    );
  }

  return (
    <DashboardLayout role="student">
      <div className="page-wrap">
        <div className="page-header">
          <div>
            <h1 className="page-title">Hi, {user?.name?.split(" ")[0] || "Student"}</h1>
            <p className="page-subtitle">Track your academic clearance tasks with a cleaner workflow.</p>
          </div>
          {allCompleted && (
            <button onClick={() => setShowCertificate(true)} className="btn-success flex items-center gap-2">
              <Award size={18} />
              Get Certificate
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="glass-card stat-card">
            <p className="stat-label">Completed</p>
            <div className="mt-3 flex items-center justify-between">
              <p className="stat-value text-emerald-600">{completedCount}</p>
              <CheckCircle className="text-emerald-600" size={28} />
            </div>
          </div>
          <div className="glass-card stat-card">
            <p className="stat-label">Pending</p>
            <div className="mt-3 flex items-center justify-between">
              <p className="stat-value text-amber-600">{pendingCount}</p>
              <Clock className="text-amber-600" size={28} />
            </div>
          </div>
          <div className="glass-card stat-card">
            <p className="stat-label">Progress</p>
            <div className="mt-3 flex items-center justify-between">
              <p className="stat-value text-indigo-600">{Math.round(progressPercentage)}%</p>
              <TrendingUp className="text-indigo-600" size={28} />
            </div>
          </div>
        </div>

        <div className="glass-card section-card mt-5">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-black text-slate-950">Overall Progress</h2>
            <p className="text-sm font-bold text-slate-500">
              {completedCount} of {tasks.length} tasks completed
            </p>
          </div>
          <div className="progress-track">
            <Motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="progress-fill"
            />
          </div>
        </div>

        <AnimatePresence>
          {allCompleted && (
            <Motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="mt-5 rounded-3xl border border-emerald-200 bg-emerald-50 p-5"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-xl font-black text-emerald-900">All tasks cleared</h3>
                  <p className="mt-1 font-semibold text-emerald-700">Your no-due certificate is ready.</p>
                </div>
                <button onClick={() => setShowCertificate(true)} className="btn-success flex items-center justify-center gap-2">
                  <Award size={18} />
                  Download Certificate
                </button>
              </div>
            </Motion.div>
          )}
        </AnimatePresence>

        <div className="glass-card section-card mt-5">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-950">Tasks</h2>
            <span className="badge badge-info">{tasks.length} total</span>
          </div>

          <div className="space-y-4">
            {tasks.map((task, index) => (
              <Motion.div
                key={task._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="data-row md:grid-cols-[minmax(0,1fr)_auto]"
              >
                <div className="min-w-0">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className={`badge ${task.completedByTeacher ? "badge-success" : task.requestSent ? "badge-warning" : "badge-info"}`}>
                      {task.completedByTeacher ? "Approved" : task.requestSent ? "Under Review" : "Open"}
                    </span>
                    {task.taskId?.proofRequired && !task.completedByTeacher && (
                      <span className="badge badge-warning">Proof Required</span>
                    )}
                  </div>
                  <h3 className="text-lg font-black text-slate-950">
                    {task.taskId?.title || "Untitled Task"}
                  </h3>
                  <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-slate-600">
                    {task.taskId?.description || "No description available"}
                  </p>

                  {!task.completedByTeacher && !task.requestSent && task.taskId?.proofRequired && (
                    <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
                      <label className="mb-2 block text-sm font-black text-slate-700">Upload Proof</label>
                      <input
                        type="file"
                        id={`file-${task._id}`}
                        accept="image/*"
                        className="w-full text-sm font-semibold text-slate-500 file:mr-4 file:rounded-xl file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-black file:text-indigo-700 hover:file:bg-indigo-100"
                      />
                    </div>
                  )}
                </div>

                <div className="flex min-w-[170px] justify-start md:justify-end">
                  {task.completedByTeacher ? (
                    <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 font-black text-emerald-700">
                      <CheckCircle size={17} />
                      Approved
                    </div>
                  ) : (
                    <button
                      onClick={() => handleRequest(task._id, task.taskId?.proofRequired)}
                      disabled={task.requestSent || uploadingTaskId === task._id}
                      className={`${task.requestSent ? "btn-secondary" : "btn-primary"} flex min-w-[160px] items-center justify-center gap-2`}
                    >
                      {uploadingTaskId === task._id ? (
                        <>
                          <div className="spinner h-4 w-4"></div>
                          Uploading
                        </>
                      ) : task.requestSent ? (
                        <>
                          <Clock size={17} />
                          Under Review
                        </>
                      ) : (
                        <>
                          <Upload size={17} />
                          {task.taskId?.proofRequired ? "Submit Proof" : "Mark Complete"}
                        </>
                      )}
                    </button>
                  )}
                </div>
              </Motion.div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;
