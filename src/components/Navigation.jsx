import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { LayoutDashboard, Receipt, TrendingUp, Target, FolderOpen, Wallet, Sparkles, User, Sun, Moon, LogOut } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { userAPI } from '../services/api';
import { logger } from '../utils/logger';
import './Navigation.css';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/expenses', label: 'Expenses', icon: Receipt },
  { path: '/income', label: 'Income', icon: TrendingUp },
  { path: '/budgets', label: 'Budgets', icon: Target },
  { path: '/categories', label: 'Categories', icon: FolderOpen },
  { path: '/accounts', label: 'Accounts', icon: Wallet },
  { path: '/analytics', label: 'Analytics', icon: Sparkles },
  { path: '/profile', label: 'Profile', icon: User },
];

function Navigation() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 1024);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const { user, logout, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!user?.full_name && !profileLoaded) {
        setProfileLoaded(true);
        try {
          const response = await userAPI.getProfile();
          login(response.data, localStorage.getItem('auth_token'));
        } catch (error) {
          logger.error('Failed to fetch user profile');
        }
      }
    };
    fetchUserProfile();
  }, []);

  const handleSignOut = () => {
    logout();
    navigate('/auth/signin');
  };

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const closeMobile = () => setIsMobileOpen(false);

  if (isMobile) {
    return (
      <>
        <button 
          className="nav-mobile-toggle"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          aria-label="Toggle menu"
        >
          <span className={`hamburger ${isMobileOpen ? 'open' : ''}`}>
            <span></span>
            <span></span>
          </span>
        </button>

        {isMobileOpen && (
          <motion.div
            className="nav-mobile-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeMobile}
          />
        )}

        <motion.nav
          className={`nav-mobile ${isMobileOpen ? 'open' : ''}`}
          initial={{ y: '100%' }}
          animate={{ y: isMobileOpen ? 0 : '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        >
          <div className="nav-mobile-header">
            <span className="nav-title">Menu</span>
            <button className="theme-toggle-btn" onClick={toggleTheme} title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
              {isDark ? <Sun size={18} strokeWidth={1.5} /> : <Moon size={18} strokeWidth={1.5} />}
            </button>
          </div>
          <div className="nav-items">
            {navItems.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={closeMobile}
              >
                <item.icon size={20} strokeWidth={1.5} />
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="nav-footer">
            <div className="nav-user">
              <div className="nav-user-avatar">
                {user?.full_name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="nav-user-info">
                <div className="nav-user-name">{user?.full_name || 'User'}</div>
                <div className="nav-user-email">{user?.email || ''}</div>
              </div>
            </div>
            <button className="nav-signout" onClick={handleSignOut} title="Sign Out">
              <LogOut size={18} strokeWidth={1.5} />
            </button>
          </div>
        </motion.nav>
      </>
    );
  }

  return (
    <nav className="nav-desktop">
      <div className="nav-header">
        <h1 className="nav-logo">Expense</h1>
        <button className="theme-toggle-btn" onClick={toggleTheme} title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
          {isDark ? <Sun size={18} strokeWidth={1.5} /> : <Moon size={18} strokeWidth={1.5} />}
        </button>
      </div>
      <div className="nav-items">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <item.icon size={20} strokeWidth={1.5} />
            {item.label}
          </NavLink>
        ))}
      </div>
      <div className="nav-footer">
        <div className="nav-user">
          <div className="nav-user-avatar">
            {user?.full_name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="nav-user-info">
            <div className="nav-user-name">{user?.full_name || 'User'}</div>
            <div className="nav-user-email">{user?.email || ''}</div>
          </div>
        </div>
        <button className="nav-signout" onClick={handleSignOut} title="Sign Out">
          <LogOut size={18} strokeWidth={1.5} />
        </button>
      </div>
    </nav>
  );
}

export default Navigation;
