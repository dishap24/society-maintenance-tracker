import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  FilePlus,
  ClipboardList,
  Megaphone,
  LogOut,
  Menu,
  X,
  User as UserIcon,
  Shield,
  Settings,
  PlusSquare
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!user) return <>{children}</>;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const residentNavItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Raise Complaint', path: '/raise-complaint', icon: FilePlus },
    { label: 'My Complaints', path: '/my-complaints', icon: ClipboardList },
    { label: 'Notice Board', path: '/notice-board', icon: Megaphone },
  ];

  const adminNavItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Manage Complaints', path: '/admin/complaints', icon: Settings },
    { label: 'Manage Notices', path: '/admin/notices', icon: PlusSquare },
    { label: 'Notice Board', path: '/notice-board', icon: Megaphone },
  ];

  const navItems = user.role === 'admin' ? adminNavItems : residentNavItems;

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Top Navbar */}
      <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 md:hidden w-full sticky top-0 z-40">
        <div className="flex items-center space-x-2">
          <div className="bg-brand-600 text-white p-2 rounded-lg">
            <Shield className="w-5 h-5" />
          </div>
          <span className="font-bold text-slate-800 text-lg">Society Maintenance</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="text-slate-600 p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar - Desktop and Mobile overlay */}
      <aside
        className={`bg-slate-900 text-white w-64 flex flex-col fixed inset-y-0 left-0 transform md:relative md:translate-x-0 transition-transform duration-300 ease-in-out z-50 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:flex'
        }`}
      >
        {/* Sidebar Header */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800 justify-between md:justify-start space-x-3 bg-slate-950">
          <div className="bg-brand-500 text-white p-2 rounded-lg">
            <Shield className="w-6 h-6" />
          </div>
          <span className="font-bold text-lg tracking-wide text-white">Disha Society</span>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden text-slate-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* User Card */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center space-x-3">
            <div className="bg-slate-800 p-2.5 rounded-full text-slate-300 ring-2 ring-brand-500/20">
              <UserIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-100 truncate">{user.name}</p>
              <p className="text-xs text-slate-400 truncate">{user.unit || 'Society Admin'}</p>
            </div>
          </div>
          <div className="mt-2.5">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider ${
                user.role === 'admin'
                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              }`}
            >
              {user.role}
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.label}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer Logout */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-950/20 hover:text-rose-300 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* Desktop Header */}
        <header className="hidden md:flex h-16 bg-white border-b border-slate-200 items-center justify-between px-8 sticky top-0 z-35">
          <h1 className="text-xl font-bold text-slate-800">
            {location.pathname === '/' ? 'Dashboard' : 'Society Maintenance Tracker'}
          </h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-slate-500">
              Welcome back, <span className="font-semibold text-slate-700">{user.name}</span>
            </span>
            <span className="h-5 w-px bg-slate-200"></span>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1 text-sm text-slate-600 hover:text-rose-600 font-medium transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Content Container */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Sidebar overlay backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
        ></div>
      )}
    </div>
  );
};
