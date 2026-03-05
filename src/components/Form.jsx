import { motion } from 'framer-motion';
import './Form.css';

export function FormField({ label, error, children, required }) {
  return (
    <div className="form-field">
      <label className="form-label">
        {label}
        {required && <span style={{ color: '#ef4444', marginLeft: '4px' }}>*</span>}
      </label>
      {children}
      {error && (
        <motion.div
          className="form-error"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M8 4V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="8" cy="11" r="0.5" fill="currentColor"/>
          </svg>
          {error}
        </motion.div>
      )}
    </div>
  );
}

export function Input({ ...props }) {
  return <input className="form-input" {...props} />;
}

export function Select({ children, ...props }) {
  return (
    <select className="form-select" {...props}>
      {children}
    </select>
  );
}

export function TextArea({ ...props }) {
  return <textarea className="form-textarea" {...props} />;
}

export function Button({ variant = 'primary', loading, children, ...props }) {
  return (
    <button
      className={`form-button ${variant}`}
      disabled={loading}
      {...props}
    >
      {loading ? 'Loading...' : children}
    </button>
  );
}
