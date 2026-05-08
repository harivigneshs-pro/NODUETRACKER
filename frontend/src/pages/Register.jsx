import { useState, useContext } from "react";
import { AuthContext } from "../context/auth-context";
import { useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { AlertCircle, Briefcase, Eye, EyeOff, GraduationCap, Shield, Users } from "lucide-react";

const Register = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    batch: "",
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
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

  const roleOptions = [
    { value: "student", label: "Student", icon: GraduationCap },
    { value: "teacher", label: "Teacher", icon: Users },
    { value: "advisor", label: "Advisor", icon: Shield },
    { value: "admin", label: "Admin", icon: Briefcase }
  ];

  return (
    <div className="auth-theme-page">
      <Motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="auth-theme-shell"
      >
        <div className="auth-theme-art">
          <div className="auth-brand">NDT</div>
          <div className="auth-art-copy">
            <h2>Capturing progress,<br />creating clearance</h2>
            <div className="auth-art-dots">
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>

        <div className="auth-theme-form">
          <h1>Create an account</h1>
          <p className="mt-5 text-sm">
            Already have an account?{" "}
            <button onClick={() => navigate("/login")} className="auth-theme-link">
              Log in
            </button>
          </p>

          {error && (
            <Motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="auth-theme-error mt-8 flex items-start gap-3"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span className="text-sm font-semibold">{error}</span>
            </Motion.div>
          )}

          <form onSubmit={handleSubmit} className="mt-10 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                className="auth-theme-field sm:col-span-2"
                placeholder="Full name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />

              <input
                type="email"
                required
                className="auth-theme-field sm:col-span-2"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />

              <div className="auth-theme-password sm:col-span-2">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  className="auth-theme-field"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="auth-theme-eye"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {roleOptions.map((option) => {
                const Icon = option.icon;
                const active = formData.role === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, role: option.value })}
                    className={`auth-theme-role ${active ? "active" : ""}`}
                  >
                    <Icon size={17} />
                    {option.label}
                  </button>
                );
              })}
            </div>

            {formData.role === "student" && (
              <Motion.input
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 42 }}
                transition={{ duration: 0.2 }}
                type="text"
                required
                className="auth-theme-field"
                placeholder="Batch (e.g., 2024-A)"
                value={formData.batch}
                onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
              />
            )}

            <button type="submit" disabled={loading} className="auth-theme-submit !mt-8">
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>
        </div>
      </Motion.div>
    </div>
  );
};

export default Register;
