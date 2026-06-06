import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { LayoutDashboard, LogOut, FolderKanban, Moon, Sun, Users, SettingsIcon } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export default function Layout({ children }) {
  const { logout } = useAuth();
  const location = useLocation();
  const [darkMode, setDarkMode] = useState(localStorage.getItem('theme') === 'dark');

  // Toggle Theme Logic
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="wrapper">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '30px', fontWeight: '800', fontSize: '1.5rem' }}>
            <div style={{ background: 'var(--primary)', padding: '8px', borderRadius: '8px', color: 'white', display: 'flex' }}><FolderKanban size={20} /></div>
            Orbit
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '5px', flex: 1 }}>
            <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
              <LayoutDashboard size={20} /> My Projects
            </Link>
            <Link to="/community" className={`nav-item ${location.pathname === '/community' ? 'active' : ''}`}>
              <Users size={20} /> Community
            </Link>
            <Link to="/settings" className={`nav-item ${location.pathname === '/settings' ? 'active' : ''}`}>
              <SettingsIcon size={20} /> Edit Profile
            </Link>
          </nav>
        </div>

        <div className="wrapper">
          <button onClick={() => setDarkMode(!darkMode)} className="nav-item" style={{ marginBottom: '10px' }}>
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            {darkMode ? "Light Mode" : "Dark Mode"}
          </button>

          <button onClick={logout} className="nav-item" style={{ color: '#EF4444' }}>
            <LogOut size={20} /> Logout
          </button>
        </div>
      </aside>
      <main className="main-area">{children}</main>
    </div>
  );
}
