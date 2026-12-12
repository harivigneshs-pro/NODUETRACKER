import { useState, useContext } from "react";
import { AuthContext } from "../context/auth-context";
import { useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { AlertCircle, Briefcase, Eye, EyeOff, GraduationCap, Shield, Users } from "lucide-react";

const Register = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "student", batch: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const roleOptions = [
    { value: "student", label: "Student", icon: GraduationCap },
    { value: "teacher", label: "Teacher", icon: Users },
    { value: "advisor", label: "Advisor", icon: Shield },
    { value: "admin", label: "Admin", icon: Briefcase }
  ];

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const user = await register(formData.name, formData.email, formData.password, formData.role, formData.batch);
      if (user.role === "teacher") navigate("/teacher/dashboard");
      else if (user.role === "advisor") navigate("/advisor/dashboard");
      else if (user.role === "admin") navigate("/admin/dashboard");
      else navigate("/student/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="auth-page">
      <section className="auth-visual">
        <div className="auth-visual-content">
          <span className="eyebrow" style={{ color: "#bce0cf" }}>One account. Every role.</span>
          <h1>Build a clearer<br />path to clearance.</h1>
          <p>Join your institution workspace and manage tasks, approvals, or institutional oversight.</p>
        </div>
      </section>
      <main className="auth-panel">
        <Motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="auth-card">
          <div className="auth-card-logo"><GraduationCap size={24} /></div>
          <h2>Create account</h2>
          <p className="auth-subtitle">Set up your NoDue workspace profile.</p>
          {error && <div className="auth-error" style={{ marginBottom: 14 }}><AlertCircle size={16} style={{ verticalAlign: "middle", marginRight: 7 }} />{error}</div>}
          <form onSubmit={handleSubmit} className="auth-form">
            <label className="auth-label">Full name<input type="text" required className="field" placeholder="Your name" value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} /></label>
            <label className="auth-label">Email address<input type="email" required className="field" placeholder="name@college.edu" value={formData.email} onChange={(event) => setFormData({ ...formData, email: event.target.value })} /></label>
            <label className="auth-label">Password<span className="password-wrap"><input type={showPassword ? "text" : "password"} required className="field" placeholder="Create a password" value={formData.password} onChange={(event) => setFormData({ ...formData, password: event.target.value })} /><button type="button" onClick={() => setShowPassword(!showPassword)} className="password-toggle">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>
            <div className="role-grid">
              {roleOptions.map((option) => {
                const Icon = option.icon;
                return <button key={option.value} type="button" onClick={() => setFormData({ ...formData, role: option.value })} className={`role-option ${formData.role === option.value ? "role-option-active" : ""}`}><Icon size={16} />{option.label}</button>;
              })}
            </div>
            {formData.role === "student" && <label className="auth-label">Batch<input type="text" required className="field" placeholder="e.g., 2024-A" value={formData.batch} onChange={(event) => setFormData({ ...formData, batch: event.target.value })} /></label>}
            <button type="submit" disabled={loading} className="primary-button" style={{ width: "100%", marginTop: 4 }}>{loading ? "Creating account..." : "Create account"}</button>
          </form>
          <p className="auth-footer">Already registered? <button onClick={() => navigate("/login")}>Sign in</button></p>
        </Motion.div>
      </main>
    </div>
  );
};

export default Register;
