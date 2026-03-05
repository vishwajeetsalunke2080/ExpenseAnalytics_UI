import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Wallet } from 'lucide-react';
import { accountsAPI } from '../services/api';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../hooks/useToast';
import { FormField, Input, Button } from '../components/Form';
import './Categories.css';
import '../pages/Expenses.css';

function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '' });
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const { toasts, addToast, removeToast } = useToast();
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const res = await accountsAPI.list();
      setAccounts(res.data);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await accountsAPI.update(editingId, formData);
        addToast('Account updated successfully', 'success');
      } else {
        await accountsAPI.create(formData);
        addToast('Account created successfully', 'success');
      }
      setIsModalOpen(false);
      setEditingId(null);
      setFormData({ name: '' });
      loadData();
    } catch (err) {
      setError(err.message);
      addToast(err.message, 'error');
    }
  };

  const handleEdit = (account) => {
    setEditingId(account.id);
    setFormData({ name: account.name });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    setDeleteConfirm({ open: true, id });
  };

  const confirmDelete = async () => {
    try {
      await accountsAPI.delete(deleteConfirm.id);
      addToast('Account deleted successfully', 'success');
      loadData();
    } catch (err) {
      setError(err.message);
      addToast(err.message, 'error');
    } finally {
      setDeleteConfirm({ open: false, id: null });
    }
  };

  const filteredAccounts = accounts.filter(acc => {
    if (!searchQuery) return true;
    return acc.name?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <motion.div className="page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Accounts</h1>
          <p className="page-subtitle">Manage your payment accounts</p>
        </div>
        <div className="header-actions">
          <div className="search-container">
            <svg className="search-icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M7 12C9.76142 12 12 9.76142 12 7C12 4.23858 9.76142 2 7 2C4.23858 2 2 4.23858 2 7C2 9.76142 4.23858 12 7 12Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M14 14L10.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder="Search accounts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="search-clear" onClick={() => setSearchQuery('')}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M10.5 3.5L3.5 10.5M3.5 3.5L10.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="categories-sections">
        <section>
          <h2 className="section-title">Payment Accounts</h2>
          {loading ? (
            <div className="categories-grid">
              {[...Array(6)].map((_, i) => <div key={i} className="category-card skeleton" />)}
            </div>
          ) : filteredAccounts.length > 0 ? (
            <div className="categories-grid">
              {filteredAccounts.map((account, index) => (
                <motion.div
                  key={account.id}
                  className="category-card"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.03, duration: 0.2 }}
                >
                  <div className="category-content">
                    <div className="category-icon" style={{ background: 'linear-gradient(135deg, #ff9500 0%, #34c759 100%)' }}>
                      <Wallet size={24} />
                    </div>
                    <h3 className="category-name">{account.name}</h3>
                  </div>
                  <div className="category-actions">
                    <button className="action-btn" onClick={() => handleEdit(account)} aria-label="Edit">
                      <Edit2 size={16} />
                    </button>
                    <button className="action-btn delete" onClick={() => handleDelete(account.id)} aria-label="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
              <motion.div
                className="category-card add-card"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: filteredAccounts.length * 0.03, duration: 0.2 }}
                onClick={() => { setFormData({ name: '' }); setEditingId(null); setIsModalOpen(true); }}
              >
                <div className="category-content">
                  <div className="category-icon add">
                    <Plus size={24} />
                  </div>
                  <h3 className="category-name">Add Account</h3>
                </div>
              </motion.div>
            </div>
          ) : (
            <p className="empty-state">No accounts found</p>
          )}
        </section>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingId(null); }} title={editingId ? "Edit Account" : "Add Account"}>
        <form onSubmit={handleSubmit}>
          <FormField label="Account Name" required>
            <Input
              type="text"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              placeholder="e.g., Cash, Credit Card, Bank Account"
              required
            />
          </FormField>
          <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
            <Button type="submit">{editingId ? 'Update' : 'Add'} Account</Button>
            <Button variant="secondary" onClick={() => { setIsModalOpen(false); setEditingId(null); }}>Cancel</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, id: null })}
        onConfirm={confirmDelete}
        title="Delete Account"
        message="Are you sure you want to delete this account? This action cannot be undone."
      />
      <Toast toasts={toasts} removeToast={removeToast} />
    </motion.div>
  );
}

export default Accounts;
