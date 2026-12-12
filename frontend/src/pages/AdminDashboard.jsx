import { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import axios from "axios";
import { motion as Motion } from "framer-motion";
import { BarChart3, Database, Plus, ShieldCheck, UserPlus, Users, X } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [batchStats, setBatchStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", role: "teacher", batch: "" });

  const fetchData = async () => {
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };
    const [usersRes, statsRes] = await Promise.all([
      axios.get(`${API_URL}/admin/users`, { headers }),
      axios.get(`${API_URL}/admin/batch-status`, { headers })
    ]);
    setUsers(usersRes.data);
    setBatchStats(statsRes.data);
  };

  useEffect(() => {
    const load = async () => {
      try {
        await fetchData();
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const createUser = async (event) => {
    event.preventDefault();
    const token = localStorage.getItem("token");
    await axios.post(`${API_URL}/auth/register`, newUser, { headers: { Authorization: `Bearer ${token}` } });
    setShowAddUser(false);
    setNewUser({ name: "", email: "", password: "", role: "teacher", batch: "" });
    await fetchData();
  };

  if (loading) return <DashboardLayout role="admin"><div className="loading-state"><div><div className="spinner" style={{ margin: "0 auto 12px" }} /><p>Loading system data...</p></div></div></DashboardLayout>;

  const batches = batchStats ? Object.entries(batchStats) : [];

  return (
    <DashboardLayout role="admin">
      {showAddUser && <Motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="modal-backdrop"><form onSubmit={createUser} className="modal"><div className="modal-head"><h2>Create new user</h2><button type="button" className="modal-close" onClick={() => setShowAddUser(false)}><X size={18} /></button></div><div className="modal-body" style={{ display: "grid", gap: 14 }}><label className="auth-label">Full name<input required className="field" value={newUser.name} onChange={(event) => setNewUser({ ...newUser, name: event.target.value })} /></label><label className="auth-label">Email address<input type="email" required className="field" value={newUser.email} onChange={(event) => setNewUser({ ...newUser, email: event.target.value })} /></label><label className="auth-label">Password<input type="password" required className="field" value={newUser.password} onChange={(event) => setNewUser({ ...newUser, password: event.target.value })} /></label><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}><label className="auth-label">Role<select className="field" value={newUser.role} onChange={(event) => setNewUser({ ...newUser, role: event.target.value })}><option value="student">Student</option><option value="teacher">Teacher</option><option value="advisor">Advisor</option><option value="admin">Admin</option></select></label>{newUser.role === "student" && <label className="auth-label">Batch<input required className="field" placeholder="2024-A" value={newUser.batch} onChange={(event) => setNewUser({ ...newUser, batch: event.target.value })} /></label>}</div><button type="submit" className="primary-button">Create account</button></div></form></Motion.div>}
      <div className="page-container">
        <header className="page-heading"><div><span className="eyebrow">System administration</span><h1>Administration overview</h1><p>Manage accounts and monitor batch clearance.</p></div><button className="primary-button" onClick={() => setShowAddUser(true)}><UserPlus size={18} /> Add user</button></header>
        <section className="stats-grid">
          <div className="stat-card"><div className="stat-card-head"><small>Total users</small><span className="stat-icon"><Users size={19} /></span></div><strong>{users.length}</strong><span className="trend">All registered accounts</span></div>
          <div className="stat-card"><div className="stat-card-head"><small>Students</small><span className="stat-icon"><ShieldCheck size={19} /></span></div><strong>{users.filter((user) => user.role === "student").length}</strong><span className="trend">Student accounts</span></div>
          <div className="stat-card"><div className="stat-card-head"><small>Tracked batches</small><span className="stat-icon"><Database size={19} /></span></div><strong>{batches.length}</strong><span className="trend">Batch summaries</span></div>
        </section>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <section className="panel"><div className="panel-header"><h2>Batch status</h2><BarChart3 size={19} color="#68736f" /></div><div className="panel-body">{batches.length ? <div className="task-list">{batches.map(([batch, stats]) => { const percent = stats.totalTasks ? Math.round((stats.completed / stats.totalTasks) * 100) : 0; return <div key={batch} className="task-row"><div className="task-status-icon"><Database size={18} /></div><div><h3>{batch}</h3><p>{stats.completed} cleared · {stats.pending} pending</p><div className="progress-track" style={{ marginTop: 9 }}><div className="progress-fill" style={{ width: `${percent}%` }} /></div></div><strong>{percent}%</strong></div>; })}</div> : <p style={{ color: "var(--muted)" }}>No batch data available.</p>}</div></section>
          <section className="panel"><div className="panel-header"><h2>Recent users</h2><span className="badge badge-info">{users.length} accounts</span></div><div className="panel-body"><div className="task-list">{users.slice(0, 8).map((user) => <div key={user._id} className="task-row"><div className="task-status-icon"><Users size={18} /></div><div><h3>{user.name}</h3><p>{user.email}</p></div><span className="badge badge-info" style={{ textTransform: "capitalize" }}>{user.role}</span></div>)}</div></div></section>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
