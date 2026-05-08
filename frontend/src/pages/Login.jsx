import { useState, useContext } from "react";
import { AuthContext } from "../context/auth-context";
import { useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { AlertCircle, Eye, EyeOff } from "lucide-react";

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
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
            <h2>Clear your dues,<br />keep moving forward</h2>
            <div className="auth-art-dots">
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>

        <div className="auth-theme-form">
          <h1>Log in</h1>
          <p className="mt-5 text-sm">
            Don't have an account?{" "}
            <button onClick={() => navigate("/register")} className="auth-theme-link">
              Create account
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
            <input
              type="email"
              required
              className="auth-theme-field"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />

            <div className="auth-theme-password">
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

            <button type="submit" disabled={loading} className="auth-theme-submit !mt-8">
              {loading ? "Signing in..." : "Log in"}
            </button>
          </form>
        </div>
      </Motion.div>
    </div>
  );
};

export default Login;
