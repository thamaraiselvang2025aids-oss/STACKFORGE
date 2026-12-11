import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Wrench,
  GitBranch,
  Code2,
  Download,
  Eye,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/builder', label: 'Project Builder', icon: Wrench },
  { to: '/architecture', label: 'Architecture', icon: GitBranch },
  { to: '/app-preview', label: 'App Preview', icon: Eye },
  { to: '/preview', label: 'Code Preview', icon: Code2 },
  { to: '/export', label: 'Export ZIP', icon: Download },
];

export default function AppLayout({ children }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-slate-900 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden sticky top-0 z-40 h-14 px-4 flex items-center justify-between bg-amber-50/85 backdrop-blur-md border-b border-orange-200/80">
        <Link to="/dashboard" className="flex items-center gap-2 font-semibold text-base">
          <img src="/123.png" alt="StackForge" className="w-7 h-7 rounded-lg object-contain" />
          <span>StackForge</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg text-slate-700 hover:bg-orange-100/70 transition"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } md:flex md:sticky md:top-0 md:h-screen md:w-64 shrink-0 flex-col justify-between bg-gradient-to-b from-amber-50/90 via-orange-50/80 to-yellow-50/90 backdrop-blur-md border-b md:border-b-0 md:border-r border-orange-200/80 z-30`}
      >
        <div>
          <div className="hidden md:flex h-16 px-5 items-center border-b border-orange-200/70">
            <Link to="/dashboard" className="flex items-center gap-2.5 font-semibold text-base">
              <img src="/123.png" alt="StackForge" className="w-7 h-7 rounded-lg object-contain" />
              <span>StackForge</span>
            </Link>
          </div>

          <nav className="p-3 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    active
                      ? 'bg-gradient-to-r from-violet-500/15 to-sky-500/15 text-violet-700 border border-violet-300/80 shadow-[0_0_16px_-4px_rgba(139,92,246,0.35)]'
                      : 'text-slate-700 hover:bg-sky-50/70'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-orange-200/70 flex items-center justify-between gap-2">
          <div className="truncate">
            <p className="text-sm font-medium truncate text-slate-900">{user?.name || 'Developer'}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-slate-600 hover:text-red-600 hover:bg-orange-100/70 transition"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-6 md:p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
