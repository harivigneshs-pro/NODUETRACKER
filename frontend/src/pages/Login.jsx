import { useState, useContext } from "react";
import { AuthContext } from "../context/auth-context";
import { useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { AlertCircle, Eye, EyeOff, GraduationCap } from "lucide-react";

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const user = await login(formData.email, formData.password);
      if (user.role === "teacher") navigate("/teacher/dashboard");
      else if (user.role === "advisor") navigate("/advisor/dashboard");
      else if (user.role === "admin") navigate("/admin/dashboard");
      else navigate("/student/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-visual">
        <div className="auth-visual-content">
          <span className="eyebrow" style={{ color: "#bce0cf" }}>Academic clearance, simplified</span>
          <h1>Clear every step.<br />Stay on track.</h1>
          <p>NoDue Tracker gives students and faculty one clear view of assignments, approvals, and graduation readiness.</p>
        </div>
      </section>
      <main className="auth-panel">
        <Motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="auth-card">
          <div className="auth-card-logo"><GraduationCap size={24} /></div>
          <h2>Welcome back</h2>
          <p className="auth-subtitle">Sign in to continue to your workspace.</p>
          {error && <div className="auth-error" style={{ marginBottom: 14 }}><AlertCircle size={16} style={{ verticalAlign: "middle", marginRight: 7 }} />{error}</div>}
          <form onSubmit={handleSubmit} className="auth-form">
            <label className="auth-label">Email address<input type="email" required className="field" placeholder="name@college.edu" value={formData.email} onChange={(event) => setFormData({ ...formData, email: event.target.value })} /></label>
            <label className="auth-label">Password<span className="password-wrap"><input type={showPassword ? "text" : "password"} required className="field" placeholder="Enter your password" value={formData.password} onChange={(event) => setFormData({ ...formData, password: event.target.value })} /><button type="button" onClick={() => setShowPassword(!showPassword)} className="password-toggle" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>
            <button type="submit" disabled={loading} className="primary-button" style={{ width: "100%", marginTop: 4 }}>{loading ? "Signing in..." : "Sign in"}</button>
          </form>
          <p className="auth-footer">New to NoDue? <button onClick={() => navigate("/register")}>Create an account</button></p>
        </Motion.div>
      </main>
    </div>
  );
};

export default Login;
