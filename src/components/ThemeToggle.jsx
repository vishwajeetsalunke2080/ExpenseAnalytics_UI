import { motion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import './ThemeToggle.css';

export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
      <motion.div
        className="theme-toggle-track"
        animate={{ backgroundColor: isDark ? '#1c1c1e' : '#e5e5ea' }}
      >
        <motion.div
          className="theme-toggle-thumb"
          animate={{ x: isDark ? 20 : 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        >
          {isDark ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M13 7.5a6 6 0 11-7-5.9 4.5 4.5 0 007 5.9z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1v1M7 12v1M13 7h-1M2 7H1M11.5 2.5l-.7.7M3.2 10.8l-.7.7M11.5 11.5l-.7-.7M3.2 3.2l-.7-.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="7" cy="7" r="3" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
          )}
        </motion.div>
      </motion.div>
    </button>
  );
}
