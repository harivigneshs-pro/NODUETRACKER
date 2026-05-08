import { useState, useEffect, useContext, useRef } from "react";
import { fetchStudents, fetchTasksForStudent, approveStudentTask, createTaskForAllStudents as createTask } from "../api/taskApi";
import DashboardLayout from "../components/DashboardLayout";
import { AuthContext } from "../context/auth-context";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Plus,
  Image as ImageIcon,
  FileText,
  GraduationCap,
  Mail,
  ArrowRight
} from "lucide-react";

const TeacherDashboard = () => {
  const { user } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentTasks, setStudentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("students");
  const [allPendingRequests, setAllPendingRequests] = useState([]);
  const [viewingImage, setViewingImage] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [studentStatsData, setStudentStatsData] = useState({});
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskProof, setNewTaskProof] = useState(false);
  const studentDetailRef = useRef(null);
  const createSectionRef = useRef(null);

  const loadStudents = async () => {
    try {
      const data = await fetchStudents();
      setStudents(data);
      setLoading(false);
      fetchAllPendingRequests(data);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const fetchAllPendingRequests = async (studentList) => {
    let requests = [];
    const statsObj = {};

    for (const student of studentList) {
      try {
        const tasks = await fetchTasksForStudent(student._id);
        const pending = tasks.filter(t => t.requestSent && !t.completedByTeacher);
        const pendingWithInfo = pending.map(task => ({
          ...task,
          studentName: student.name,
          studentBatch: student.batch,
          studentEmail: student.email,
          sid: student._id
        }));

        requests = [...requests, ...pendingWithInfo];
        statsObj[student._id] = {
          total: tasks.length,
          completed: tasks.filter(t => t.completedByTeacher).length,
          pending: tasks.filter(t => t.requestSent && !t.completedByTeacher).length
        };
      } catch (err) {
        console.error("Skipping student", student._id);
        console.error(err);
      }
    }

    setAllPendingRequests(requests);
    setStudentStatsData(statsObj);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadStudents();
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (activeTab === "create" && createSectionRef.current) {
      createSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === "students" && selectedStudent && studentDetailRef.current) {
      studentDetailRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selectedStudent, activeTab]);

  const selectStudent = async (studentId) => {
    setSelectedStudent(studentId);
    try {
      const tasks = await fetchTasksForStudent(studentId);
      setStudentTasks(tasks);
    } catch (err) {
      console.error(err);
    }
  };

  const handleApprove = async (taskId, isBulkView = false) => {
    try {
      await approveStudentTask(taskId);
      if (isBulkView) {
        setAllPendingRequests(prev => prev.filter(t => t._id !== taskId));
      } else {
        const tasks = await fetchTasksForStudent(selectedStudent);
        setStudentTasks(tasks);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to approve task");
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await createTask({
        title: newTaskTitle,
        description: newTaskDesc,
        proofRequired: newTaskProof
      });
      setNewTaskTitle("");
      setNewTaskDesc("");
      setNewTaskProof(false);
      alert("Task created successfully for all students!");
      loadStudents();
    } catch (err) {
      console.error(err);
      alert("Failed to create task");
    }
  };

  const getStudentStats = (studentId) => {
    return studentStatsData[studentId] || { total: 0, completed: 0, pending: 0 };
  };

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.batch && s.batch.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (s.email && s.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const selectedStudentInfo = students.find(s => s._id === selectedStudent);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="spinner h-8 w-8"></div>
          <p className="font-bold text-slate-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout role={user?.role || "teacher"}>
      <AnimatePresence>
        {viewingImage && (
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 p-4"
            onClick={() => setViewingImage(null)}
          >
            <Motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="relative max-h-full max-w-5xl overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <button className="absolute right-0 top-0 rounded-xl bg-white/90 p-2 text-slate-900" onClick={() => setViewingImage(null)}>
                <XCircle size={24} />
              </button>
              <img src={viewingImage} alt="Proof" className="max-h-[85vh] rounded-2xl object-contain shadow-2xl" />
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>

      <div className="page-wrap">
        <div className="page-header">
          <div>
            <h1 className="page-title">Teacher Dashboard</h1>
            <p className="page-subtitle">Review students, approvals, and new clearance tasks.</p>
          </div>
          <div className="flex rounded-2xl border border-slate-200 bg-white/80 p-1 shadow-soft">
            {[
              ["students", "Students"],
              ["pending", "Reviews"],
              ["create", "Create"]
            ].map(([value, label]) => (
              <button
                key={value}
                onClick={() => setActiveTab(value)}
                className={`rounded-xl px-4 py-2 text-sm font-black transition ${
                  activeTab === value ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="glass-card stat-card">
            <p className="stat-label">Students</p>
            <div className="mt-3 flex items-center justify-between">
              <p className="stat-value">{students.length}</p>
              <Users className="text-indigo-600" size={28} />
            </div>
          </div>
          <div className="glass-card stat-card">
            <p className="stat-label">Pending Reviews</p>
            <div className="mt-3 flex items-center justify-between">
              <p className="stat-value text-amber-600">{allPendingRequests.length}</p>
              <Clock className="text-amber-600" size={28} />
            </div>
          </div>
          <div className="glass-card stat-card">
            <p className="stat-label">Completed Tasks</p>
            <div className="mt-3 flex items-center justify-between">
              <p className="stat-value text-emerald-600">
                {Object.values(studentStatsData).reduce((sum, stats) => sum + stats.completed, 0)}
              </p>
              <CheckCircle className="text-emerald-600" size={28} />
            </div>
          </div>
        </div>

        {activeTab === "students" && (
          <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
            <div className="glass-card section-card">
              <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="text-xl font-black text-slate-950">Student Directory</h2>
                  <p className="mt-1 text-sm font-semibold text-slate-500">Select a student to view tasks.</p>
                </div>
                <div className="w-full lg:max-w-sm">
                  <input
                    type="text"
                    placeholder="Search name, batch, or email"
                    className="glass-input px-4 py-3"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-3">
                {filteredStudents.map((student, index) => {
                  const stats = getStudentStats(student._id);
                  const progressPercentage = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
                  const isSelected = selectedStudent === student._id;

                  return (
                    <Motion.button
                      key={student._id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      onClick={() => selectStudent(student._id)}
                      className={`data-row w-full text-left md:grid-cols-[auto_minmax(0,1fr)_180px_auto] ${
                        isSelected ? "border-indigo-300 bg-indigo-50/80" : "hover:border-cyan-300"
                      }`}
                    >
                      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white font-black text-indigo-700 shadow-soft">
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-black text-slate-950">{student.name}</h3>
                        <p className="mt-1 truncate text-sm font-semibold text-slate-500">{student.email}</p>
                      </div>
                      <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-600">
                          <GraduationCap size={15} />
                          {student.batch || "No batch"}
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${progressPercentage}%` }} />
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3 md:justify-end">
                        <span className="badge badge-info">{progressPercentage}%</span>
                        <ArrowRight size={18} className="text-slate-400" />
                      </div>
                    </Motion.button>
                  );
                })}
              </div>

              {filteredStudents.length === 0 && (
                <div className="py-12 text-center">
                  <Users size={44} className="mx-auto mb-4 text-slate-300" />
                  <h3 className="text-lg font-black text-slate-900">No students found</h3>
                  <p className="mt-1 font-semibold text-slate-500">Try a different search term.</p>
                </div>
              )}
            </div>

            <div ref={studentDetailRef} className="glass-card section-card h-fit xl:sticky xl:top-6">
              {selectedStudent ? (
                <>
                  <div className="mb-5">
                    <h2 className="text-xl font-black text-slate-950">{selectedStudentInfo?.name || "Selected Student"}</h2>
                    <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-500">
                      <Mail size={15} />
                      {selectedStudentInfo?.email || "No email available"}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {studentTasks.length === 0 ? (
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
                        <FileText size={36} className="mx-auto mb-3 text-slate-300" />
                        <p className="font-bold text-slate-500">No tasks assigned yet.</p>
                      </div>
                    ) : (
                      studentTasks.map(task => (
                        <div key={task._id} className="rounded-2xl border border-slate-200 bg-white/78 p-4">
                          <div className="mb-2 flex flex-wrap items-center gap-2">
                            <span className={`badge ${task.completedByTeacher ? "badge-success" : task.requestSent ? "badge-warning" : "badge-info"}`}>
                              {task.completedByTeacher ? "Approved" : task.requestSent ? "Review" : "Open"}
                            </span>
                          </div>
                          <h3 className="font-black text-slate-950">{task.taskId?.title || "Untitled Task"}</h3>
                          <p className="mt-1 text-sm font-semibold leading-6 text-slate-500">{task.taskId?.description || "No description available"}</p>
                          <div className="mt-4 flex flex-wrap gap-2">
                            {task.proofImage && (
                              <button onClick={() => setViewingImage(task.proofImage)} className="btn-secondary flex items-center gap-2 px-3 py-2">
                                <ImageIcon size={16} />
                                Proof
                              </button>
                            )}
                            {!task.completedByTeacher && task.requestSent && (
                              <button onClick={() => handleApprove(task._id)} className="btn-success flex items-center gap-2 px-3 py-2">
                                <CheckCircle size={16} />
                                Approve
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              ) : (
                <div className="py-12 text-center">
                  <Users size={44} className="mx-auto mb-4 text-slate-300" />
                  <h2 className="text-xl font-black text-slate-950">Select a student</h2>
                  <p className="mt-2 font-semibold text-slate-500">Student tasks will appear here.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "pending" && (
          <div className="glass-card section-card mt-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-950">Pending Reviews</h2>
                <p className="mt-1 text-sm font-semibold text-slate-500">Approve submitted student requests.</p>
              </div>
              <span className="badge badge-warning">{allPendingRequests.length} pending</span>
            </div>

            {allPendingRequests.length === 0 ? (
              <div className="py-12 text-center">
                <CheckCircle size={48} className="mx-auto mb-4 text-emerald-500" />
                <h3 className="text-xl font-black text-slate-950">All caught up</h3>
                <p className="mt-1 font-semibold text-slate-500">No pending requests to review.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {allPendingRequests.map((req, index) => (
                  <Motion.div
                    key={req._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className="data-row md:grid-cols-[minmax(0,1fr)_auto]"
                  >
                    <div className="min-w-0">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="font-black text-slate-950">{req.studentName}</span>
                        {req.studentBatch && <span className="badge badge-info">{req.studentBatch}</span>}
                      </div>
                      <p className="truncate text-sm font-semibold text-slate-500">{req.studentEmail}</p>
                      <h3 className="mt-3 font-black text-slate-950">{req.taskId?.title || "Untitled Task"}</h3>
                      <p className="mt-1 text-sm font-semibold leading-6 text-slate-600">{req.taskId?.description || "No description available"}</p>
                    </div>
                    <div className="flex flex-wrap justify-start gap-2 md:justify-end">
                      {req.taskId?.proofRequired && req.proofImage ? (
                        <button onClick={() => setViewingImage(req.proofImage)} className="btn-secondary flex items-center gap-2">
                          <ImageIcon size={16} />
                          View Proof
                        </button>
                      ) : req.taskId?.proofRequired ? (
                        <span className="badge badge-danger">No Proof</span>
                      ) : null}
                      <button onClick={() => handleApprove(req._id, true)} className="btn-success flex items-center gap-2">
                        <CheckCircle size={16} />
                        Approve
                      </button>
                    </div>
                  </Motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "create" && (
          <div ref={createSectionRef} className="glass-card section-card mx-auto mt-5 max-w-2xl">
            <h2 className="text-2xl font-black text-slate-950">Create New Task</h2>
            <p className="mt-1 font-semibold text-slate-500">This task will be assigned to all students.</p>

            <form onSubmit={handleCreateTask} className="mt-7 space-y-5">
              <div>
                <label htmlFor="title" className="mb-2 block text-sm font-black text-slate-700">Task Title</label>
                <input
                  id="title"
                  type="text"
                  required
                  className="glass-input px-4 py-3.5"
                  placeholder="e.g., Submit Library Clearance"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="description" className="mb-2 block text-sm font-black text-slate-700">Description</label>
                <textarea
                  id="description"
                  required
                  rows={4}
                  className="glass-input px-4 py-3.5"
                  placeholder="Provide clear task instructions"
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                />
              </div>
              <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 font-bold text-slate-700">
                <input
                  type="checkbox"
                  className="h-5 w-5 rounded text-indigo-600"
                  checked={newTaskProof}
                  onChange={(e) => setNewTaskProof(e.target.checked)}
                />
                Require proof upload
              </label>
              <button type="submit" className="btn-primary flex items-center justify-center gap-2">
                <Plus size={18} />
                Create Task
              </button>
            </form>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TeacherDashboard;
