import { useNavigate, useLocation } from "react-router-dom";
import { useContext, useState } from "react";
import {
  LogOut,
  LayoutDashboard,
  User,
  Menu,
  X,
  GraduationCap,
  ChevronRight
} from "lucide-react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { AuthContext } from "../context/auth-context";

const DashboardLayout = ({ children, role }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout: contextLogout } = useContext(AuthContext);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = () => {
    contextLogout();
    navigate("/login");
  };

  const navItems = [
    { label: "Dashboard", path: `/${role}/dashboard`, icon: LayoutDashboard },
    { label: "Profile", path: `/${role}/profile`, icon: User, disabled: true },
  ];

  const roleLabel = role === "admin" ? "Administrator" : role;

  return (
    <div className="app-shell min-h-screen">
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="mobile-menu-button"
        aria-label="Toggle navigation"
      >
        {isSidebarOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      <AnimatePresence>
        {isSidebarOpen && (
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="sidebar-backdrop"
          />
        )}
      </AnimatePresence>

      <Motion.aside
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className={`sidebar ${isSidebarOpen ? "sidebar-open" : ""}`}
      >
        <div className="sidebar-inner">
          <button className="brand" onClick={() => navigate(`/${role}/dashboard`)}>
            <span className="brand-mark">
              <GraduationCap size={26} />
            </span>
            <span>
              <strong>NoDue</strong>
              <small>TRACKER</small>
            </span>
          </button>

          <div className="signed-in-card">
            <span className="signed-in-avatar">{roleLabel.charAt(0).toUpperCase()}</span>
            <span>
              <small>Signed in as</small>
              <strong>{roleLabel}</strong>
            </span>
          </div>

          <nav className="sidebar-nav">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.label}
                  disabled={item.disabled}
                  onClick={() => {
                    if (!item.disabled) navigate(item.path);
                    setIsSidebarOpen(false);
                  }}
                  className={`nav-item ${isActive ? "nav-item-active" : ""} ${item.disabled ? "nav-item-disabled" : ""}`}
                >
                  <item.icon size={19} />
                  <span>{item.label}</span>
                  {isActive && <ChevronRight className="nav-chevron" size={16} />}
                </button>
              );
            })}
          </nav>

          <button
            onClick={handleLogout}
            className="logout-button"
          >
            <LogOut size={19} />
            Sign Out
          </button>
        </div>
      </Motion.aside>

      <main className="dashboard-main">
        <Motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          {children}
        </Motion.div>
      </main>
    </div>
  );
};

export default DashboardLayout;
