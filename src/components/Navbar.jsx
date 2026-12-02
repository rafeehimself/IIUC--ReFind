import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Menu, X, LogOut, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar({ darkMode, setDarkMode }) {
  const { user, profile, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    toast.success('Successfully logged out');
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Lost & Found', path: '/items' },
    { name: 'Report Item', path: '/report' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-iiuc-green/15 dark:border-slate-800 shadow-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-iiuc-green flex items-center justify-center text-white font-bold shadow-sm">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-extrabold text-iiuc-dark dark:text-white tracking-tight">
                IIUC <span className="text-iiuc-green dark:text-emerald-400">ReFind</span>
              </span>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 -mt-1 font-medium">
                Campus Lost & Found Portal
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-semibold transition-colors ${
                  isActive(link.path)
                    ? 'text-iiuc-green dark:text-emerald-400 border-b-2 border-iiuc-green dark:border-emerald-400 py-1'
                    : 'text-slate-600 dark:text-slate-300 hover:text-iiuc-green dark:hover:text-emerald-400'
                }`}
              >
                {link.name}
              </Link>
            ))}

            {/* Text-Only Dark / Light Mode Button */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:border-iiuc-green dark:hover:border-emerald-400 transition-colors cursor-pointer"
            >
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </button>

            {user ? (
              <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-700">
                <Link
                  to="/dashboard"
                  className="flex items-center gap-1.5 text-sm font-semibold text-iiuc-dark dark:text-white hover:text-iiuc-green bg-iiuc-sand dark:bg-slate-800 px-3 py-1.5 rounded-lg"
                >
                  <User className="w-4 h-4 text-iiuc-green dark:text-emerald-400" />
                  <span>{profile?.full_name?.split(' ')[0] || 'Dashboard'}</span>
                </Link>
                {profile?.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="p-2 text-iiuc-gold hover:bg-amber-50 dark:hover:bg-slate-800 rounded-lg"
                    title="Admin Panel"
                  >
                    <ShieldCheck className="w-5 h-5" />
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-500 dark:text-slate-400 hover:text-red-600 rounded-lg transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-700">
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-iiuc-green dark:hover:text-emerald-400 px-3 py-1.5"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-semibold bg-iiuc-green hover:bg-iiuc-dark text-white px-4 py-2 rounded-lg shadow-xs transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
            >
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 px-4 pt-3 pb-5 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-iiuc-sand dark:hover:bg-slate-800 hover:text-iiuc-green"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-lg bg-iiuc-sand dark:bg-slate-800 text-iiuc-dark dark:text-white font-semibold"
                >
                  My Dashboard
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileOpen(false);
                  }}
                  className="px-3 py-2 rounded-lg text-left text-red-600 font-semibold"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 text-center rounded-lg border border-slate-200 dark:border-slate-700 dark:text-white font-semibold"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 text-center rounded-lg bg-iiuc-green text-white font-semibold"
                >
                  Student Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}