import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { motion } from 'framer-motion';
import { logger } from '../utils/logger';

export default function OAuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('Processing authentication...');

  useEffect(() => {
    const handleOAuthCallback = async () => {
      logger.log('=== OAuth Callback Started ===');
      logger.log('Full URL:', window.location.href);
      logger.log('Search params:', Object.fromEntries(searchParams));
      
      const errorParam = searchParams.get('error');
      const messageParam = searchParams.get('message');

      if (errorParam) {
        const decodedMessage = messageParam ? decodeURIComponent(messageParam) : errorParam;
        const displayMessage = errorParam === 'internal_error' 
          ? 'Backend configuration error. Please contact support.'
          : decodedMessage === 'unauthorized' || errorParam === 'unauthorized'
          ? 'OAuth authentication failed. Please check backend OAuth settings.'
          : decodedMessage;
        setError('Authentication failed');
        setStatus(displayMessage);
        logger.error('OAuth error:', errorParam, decodedMessage);
        setTimeout(() => navigate('/auth/signin'), 5000);
        return;
      }

      const access_token = searchParams.get('access_token');
      const refresh_token = searchParams.get('refresh_token');
      
      logger.log('Tokens received:', { 
        hasAccessToken: !!access_token,
        hasRefreshToken: !!refresh_token
      });

      if (access_token && refresh_token) {
        try {
          setStatus('Storing credentials...');
          localStorage.setItem('auth_token', access_token);
          localStorage.setItem('refresh_token', refresh_token);
          logger.log('Tokens stored in localStorage');
          
          setStatus('Fetching profile...');
          logger.log('Calling /users/me with new token...');
          // Pass token directly in headers, bypassing interceptor
          const response = await api.get('/users/me', {
            headers: { Authorization: `Bearer ${access_token}` },
            skipAuthRefresh: true
          });
          logger.log('Profile response:', response);
          logger.log('Profile data:', response.data);
          
          if (response.data) {
            logger.log('Calling login with user data:', response.data);
            login(response.data, access_token);
            setStatus('Success! Redirecting...');
            logger.log('Login successful, redirecting to /');
            setTimeout(() => navigate('/'), 500);
          } else {
            throw new Error('No user data received');
          }
        } catch (err) {
          logger.error('=== OAuth Error ===');
          logger.error('Error message:', err.message);
          setError(`Failed: ${err.message || err.response?.data?.detail || 'Unknown error'}`);
          setStatus('Check console for details');
          setTimeout(() => navigate('/auth/signin'), 5000);
        }
      } else {
        logger.error('Missing tokens in URL');
        setError('Missing authentication tokens');
        setStatus('Redirecting to sign in...');
        setTimeout(() => navigate('/auth/signin?error=missing_tokens'), 2000);
      }
    };

    handleOAuthCallback();
  }, [searchParams, navigate, login]);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      gap: '1.5rem',
      background: 'var(--background)'
    }}>
      {error ? (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={{ textAlign: 'center' }}
        >
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: '#fee',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem'
          }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="15" y1="9" x2="9" y2="15"/>
              <line x1="9" y1="9" x2="15" y2="15"/>
            </svg>
          </div>
          <p style={{ color: '#ef4444', fontSize: '1.125rem', fontWeight: 500, marginBottom: '0.5rem' }}>{error}</p>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{status}</p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={{ textAlign: 'center' }}
        >
          <div style={{
            width: '60px',
            height: '60px',
            border: '3px solid var(--border)',
            borderTop: '3px solid var(--primary)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }}></div>
          <p style={{ fontSize: '1.125rem', fontWeight: 500, color: 'var(--text)' }}>{status}</p>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Please wait...</p>
        </motion.div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
