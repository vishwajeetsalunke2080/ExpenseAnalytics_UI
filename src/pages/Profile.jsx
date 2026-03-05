import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Lock, Save, Edit2, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { userAPI } from '../services/api';
import './Profile.css';

function Profile() {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: ''
  });
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const response = await userAPI.getProfile();
      setFormData({
        full_name: response.data.full_name || '',
        email: response.data.email || ''
      });
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await userAPI.updateProfile(formData);
      login(response.data, localStorage.getItem('auth_token'));
      alert('Profile updated successfully');
      setIsEditingProfile(false);
    } catch (error) {
      alert(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.new_password !== passwordData.confirm_password) {
      alert('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await userAPI.changePassword({
        current_password: passwordData.current_password,
        new_password: passwordData.new_password
      });
      alert('Password changed successfully');
      setPasswordData({ current_password: '', new_password: '', confirm_password: '' });
      setIsChangingPassword(false);
    } catch (error) {
      alert(error.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      className="profile-page"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <div className="profile-header">
        <h1>Profile Settings</h1>
        <p>Manage your account information</p>
      </div>

      <div className="profile-content">
        <div className="profile-section">
          <div className="profile-card">
            <div className="profile-card-header">
              <User size={20} />
              <h2>Personal Information</h2>
              {!isEditingProfile && (
                <button 
                  type="button" 
                  className="btn-edit" 
                  onClick={() => setIsEditingProfile(true)}
                >
                  <Edit2 size={16} />
                  Edit
                </button>
              )}
            </div>
            <form onSubmit={handleProfileUpdate}>
              <div className="form-group">
                <label htmlFor="full_name">Full Name</label>
                <input
                  id="full_name"
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  disabled={!isEditingProfile}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={!isEditingProfile}
                  required
                />
              </div>
              {isEditingProfile && (
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button type="submit" className="btn-primary" disabled={loading}>
                    <Save size={18} />
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    onClick={() => {
                      setIsEditingProfile(false);
                      loadUserProfile();
                    }}
                  >
                    <X size={18} />
                    Cancel
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        <div className="profile-section">
          <div className="profile-card">
            <div className="profile-card-header">
              <Lock size={20} />
              <h2>Security</h2>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
              Manage your account security and password
            </p>
            <button 
              type="button" 
              className="btn-edit" 
              onClick={() => setIsChangingPassword(true)}
              style={{ marginTop: '0.5rem' }}
            >
              <Lock size={16} />
              Change Password
            </button>
          </div>

          {isChangingPassword && (
            <div className="profile-card">
              <div className="profile-card-header">
                <Lock size={20} />
                <h2>Change Password</h2>
              </div>
              <form onSubmit={handlePasswordChange}>
                <div className="form-group">
                  <label htmlFor="current_password">Current Password</label>
                  <input
                    id="current_password"
                    type="password"
                    value={passwordData.current_password}
                    onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="new_password">New Password</label>
                  <input
                    id="new_password"
                    type="password"
                    value={passwordData.new_password}
                    onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="confirm_password">Confirm New Password</label>
                  <input
                    id="confirm_password"
                    type="password"
                    value={passwordData.confirm_password}
                    onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
                    required
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button type="submit" className="btn-primary" disabled={loading}>
                    <Save size={18} />
                    {loading ? 'Updating...' : 'Update Password'}
                  </button>
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    onClick={() => {
                      setIsChangingPassword(false);
                      setPasswordData({ current_password: '', new_password: '', confirm_password: '' });
                    }}
                  >
                    <X size={18} />
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default Profile;
