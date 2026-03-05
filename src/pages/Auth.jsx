import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { auth } from '../services/auth';
import { FormField, Input, Button } from '../components/Form';
import ThreeBackground from '../components/ThreeBackground';
import { useToast } from '../hooks/useToast';
import Toast from '../components/Toast';
import './Auth.css';

export default function Auth({ mode = 'signin' }) {
  const [searchParams] = useSearchParams();
  const [currentMode, setCurrentMode] = useState(mode);
  const [formData, setFormData] = useState({ email: '', password: '', name: '' });
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const { toasts, addToast, removeToast } = useToast();

  // Check for OAuth errors
  useState(() => {
    const errorParam = searchParams.get('error');
    if (errorParam) {
      addToast(errorParam === 'missing_tokens' ? 'Authentication failed. Please try again.' : 'OAuth error occurred', 'error');
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let response;
      if (currentMode === 'signin') {
        response = await auth.signIn(formData.email, formData.password);
      } else if (currentMode === 'signup') {
        response = await auth.signUp(formData.email, formData.password, formData.name);
      } else if (currentMode === 'forgot') {
        await auth.forgotPassword(formData.email);
        addToast('Password reset link sent to your email', 'success');
        setLoading(false);
        return;
      }

      // API returns { access_token, refresh_token, token_type, expires_in }
      const { access_token, refresh_token } = response.data;
      const userData = { email: formData.email };
      
      login(userData, access_token);
      localStorage.setItem('refresh_token', refresh_token);
      addToast('Welcome back!', 'success');
      setTimeout(() => navigate('/'), 500);
    } catch (err) {
      const errorMsg = err.message || err.response?.data?.detail || 'Authentication failed';
      setError(errorMsg);
      addToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = (provider) => {
    setOauthLoading(true);
    if (provider === 'google') {
      auth.googleAuth();
    } else if (provider === 'github') {
      auth.githubAuth();
    }
  };

  return (
    <div className="auth-page">
      <Toast toasts={toasts} removeToast={removeToast} />
      <ThreeBackground isDark={isDark} />
      {oauthLoading && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999
          }}
        >
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{
              background: 'var(--color-surface)',
              padding: '2rem',
              borderRadius: '16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1rem',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
            }}
          >
            <div style={{
              width: '48px',
              height: '48px',
              border: '3px solid var(--color-border)',
              borderTop: '3px solid var(--color-primary)',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite'
            }}></div>
            <p style={{ color: 'var(--color-text-primary)', fontSize: '14px', fontWeight: 500 }}>Redirecting...</p>
          </motion.div>
        </motion.div>
      )}
      <motion.div
        className="auth-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="auth-header">
          <h1 className="auth-title">Expense Analytics</h1>
          <AnimatePresence mode="wait">
            <motion.p
              key={currentMode}
              className="auth-subtitle"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              {currentMode === 'signin' && 'Welcome back'}
              {currentMode === 'signup' && 'Create your account'}
              {currentMode === 'forgot' && 'Reset your password'}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="auth-oauth">
          <button className="oauth-btn" onClick={() => handleOAuth('google')}>
            <svg width="20" height="20" viewBox="0 0 20 20">
              <path fill="#4285F4" d="M19.6 10.2c0-.7-.1-1.4-.2-2H10v3.8h5.4c-.2 1.2-1 2.2-2 2.9v2.5h3.2c1.9-1.7 3-4.3 3-7.2z"/>
              <path fill="#34A853" d="M10 20c2.7 0 4.9-.9 6.6-2.4l-3.2-2.5c-.9.6-2 .9-3.4.9-2.6 0-4.8-1.8-5.6-4.1H1.1v2.6C2.8 17.8 6.1 20 10 20z"/>
              <path fill="#FBBC05" d="M4.4 12c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V5.4H1.1C.4 6.8 0 8.4 0 10s.4 3.2 1.1 4.6l3.3-2.6z"/>
              <path fill="#EA4335" d="M10 4c1.5 0 2.8.5 3.8 1.5l2.9-2.9C15 1 12.7 0 10 0 6.1 0 2.8 2.2 1.1 5.4l3.3 2.6C5.2 5.8 7.4 4 10 4z"/>
            </svg>
            Continue with Google
          </button>
          <button className="oauth-btn" onClick={() => handleOAuth('github')}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 0C4.477 0 0 4.477 0 10c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0110 4.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C17.137 18.165 20 14.418 20 10c0-5.523-4.477-10-10-10z"/>
            </svg>
            Continue with GitHub
          </button>
        </div>

        <div className="auth-divider">
          <span>or</span>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentMode}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {currentMode === 'signup' && (
                <FormField label="Name">
                  <Input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Your name"
                    required
                  />
                </FormField>
              )}

              <FormField label="Email">
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="you@example.com"
                  required
                />
              </FormField>

              {currentMode !== 'forgot' && (
                <FormField label="Password">
                  <Input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="••••••••"
                    required
                  />
                </FormField>
              )}

              {error && (
                <motion.div
                  className={`auth-message ${currentMode === 'forgot' && !error.includes('failed') ? 'success' : 'error'}`}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {error}
                </motion.div>
              )}

              <Button type="submit" loading={loading} style={{ width: '100%' }}>
                {currentMode === 'signin' && 'Sign In'}
                {currentMode === 'signup' && 'Create Account'}
                {currentMode === 'forgot' && 'Send Reset Link'}
              </Button>
            </motion.div>
          </AnimatePresence>
        </form>

        <div className="auth-footer">
          {currentMode === 'signin' && (
            <>
              <button onClick={() => setCurrentMode('forgot')} className="auth-link">
                Forgot password?
              </button>
              <span className="auth-separator">•</span>
              <button onClick={() => setCurrentMode('signup')} className="auth-link">
                Create account
              </button>
            </>
          )}
          {currentMode === 'signup' && (
            <>
              <span>Already have an account?</span>
              <button onClick={() => setCurrentMode('signin')} className="auth-link">
                Sign in
              </button>
            </>
          )}
          {currentMode === 'forgot' && (
            <button onClick={() => setCurrentMode('signin')} className="auth-link">
              Back to sign in
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
