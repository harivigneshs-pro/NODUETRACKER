import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import {
  LogOut,
  LayoutDashboard,
  User,
  Menu,
  X,
  GraduationCap
} from "lucide-react";
import { motion as Motion, AnimatePresence } from "framer-motion";

const DashboardLayout = ({ children, role }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("name");
    localStorage.removeItem("id");
    localStorage.removeItem("batch");
    navigate("/login");
  };

  const navItems = [
    { label: "Dashboard", path: `/${role}/dashboard`, icon: LayoutDashboard },
    { label: "Profile", path: `/${role}/profile`, icon: User, disabled: true },
  ];

  return (
    <div className="app-shell min-h-screen lg:flex">
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 h-11 w-11 grid place-items-center rounded-xl bg-white border border-slate-200 shadow-soft text-slate-800"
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
            className="fixed inset-0 z-40 bg-slate-950/12 backdrop-blur-[2px] lg:hidden"
          />
        )}
      </AnimatePresence>

      <Motion.aside
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className={`fixed inset-y-0 left-0 z-40 w-[268px] shrink-0 border-r border-slate-200/70 bg-w/72 backdrop-blueur-xl transition-transform duration-300 lg:sticky lg:top-0 lg:translate-x-0 lg:bg-white/86 black ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col p-5">
          <div className="mb-8 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-600 text-white shadow-soft">
              <GraduationCap size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-black leading-none text-slate-950">NoDue</h1>
              <p className="text-xs font-black uppercase text-cyan-700">Tracker</p>
            </div>
          </div>

          <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-black uppercase text-slate-500">Signed in as</p>
            <p className="mt-1 text-xl font-black capitalize text-slate-950">{role}</p>
          </div>

          <nav className="flex-1 space-y-2">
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
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left font-black transition ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-soft"
                      : "text-slate-600 hover:bg-slate-100 hover:text-indigo-700"
                  } ${item.disabled ? "cursor-not-allowed opacity-45" : ""}`}
                >
                  <item.icon size={19} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            onClick={handleLogout}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 font-black text-rose-700 transition hover:bg-rose-100"
          >
            <LogOut size={19} />
            Sign Out
          </button>
        </div>
      </Motion.aside>

      <main className="min-w-0 flex-1 overflow-y-auto pt-16 lg:h-screen lg:pt-0">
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
