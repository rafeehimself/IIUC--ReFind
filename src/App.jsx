import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Items from './pages/Items';
import ReportItem from './pages/ReportItem';
import ItemDetails from './pages/ItemDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/admin/AdminDashboard';
import Dashboard from './pages/Dashboard';

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('iiuc-theme') === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('iiuc-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('iiuc-theme', 'light');
    }
  }, [darkMode]);

  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <div className="min-h-screen flex flex-col relative">
          {/* Global Fixed Campus Video Background */}
          <div className="fixed inset-0 -z-10 overflow-hidden bg-slate-950">
            <video
              autoPlay
              loop
              muted
              playsInline
              poster="/images/iiuc-campus-poster.jpg"
              className="w-full h-full object-cover opacity-80 dark:opacity-55 transition-opacity duration-300"
            >
              <source src="/videos/iiuc-campus.mp4" type="video/mp4" />
            </video>
            {/* Light Mode: Soft Cream Tint | Dark Mode: Sleek Dark Slate Tint */}
            <div className="absolute inset-0 bg-iiuc-cream/75 dark:bg-slate-950/75 backdrop-blur-[2px] transition-colors duration-300" />
          </div>

          <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/items" element={<Items />} />
              <Route path="/items/:id" element={<ItemDetails />} />
              <Route path="/report" element={<ReportItem />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}