import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { categoriesAPI } from '../services/api';
import SlidePanel from '../components/SlidePanel';
import Toast from '../components/Toast';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../hooks/useToast';
import './Categories.css';
import '../pages/Expenses.css';

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', type: 'expense' });
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { toasts, addToast, removeToast } = useToast();
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const res = await categoriesAPI.list();
      setCategories(res.data);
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
        await categoriesAPI.update(editingId, { name: formData.name });
        addToast('Category updated successfully', 'success');
      } else {
        await categoriesAPI.create(formData);
        addToast('Category created successfully', 'success');
      }
      setIsPanelOpen(false);
      setIsModalOpen(false);
      setEditingId(null);
      setFormData({ name: '', type: 'expense' });
      loadData();
    } catch (err) {
      setError(err.message);
      addToast(err.message, 'error');
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat.id);
    setFormData({ name: cat.name, type: cat.type });
    setIsPanelOpen(true);
  };

  const handleDelete = async (id) => {
    setDeleteConfirm({ open: true, id });
  };

  const confirmDelete = async () => {
    try {
      await categoriesAPI.delete(deleteConfirm.id);
      addToast('Category deleted successfully', 'success');
      loadData();
    } catch (err) {
      setError(err.message);
      addToast(err.message, 'error');
    } finally {
      setDeleteConfirm({ open: false, id: null });
    }
  };

  const expenseCategories = categories.filter(c => c.type === 'expense');
  const incomeCategories = categories.filter(c => c.type === 'income');

  const filteredExpenseCategories = expenseCategories.filter(cat => {
    if (!searchQuery) return true;
    return cat.name?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const filteredIncomeCategories = incomeCategories.filter(cat => {
    if (!searchQuery) return true;
    return cat.name?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <motion.div className="page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Categories</h1>
          <p className="page-subtitle">Organize your transactions</p>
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
              placeholder="Search categories..."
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
          <h2 className="section-title">Expense Categories</h2>
          {loading ? (
            <div className="categories-grid">
              {[...Array(6)].map((_, i) => <div key={i} className="category-card skeleton" />)}
            </div>
          ) : filteredExpenseCategories.length > 0 ? (
            <div className="categories-grid">
              {filteredExpenseCategories.map((cat, index) => (
                <motion.div
                  key={cat.id}
                  className="category-card"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.03, duration: 0.2 }}
                >
                  <div className="category-content">
                    <div className="category-icon expense">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M12 2V22M17 5H9.5C8.57174 5 7.6815 5.36875 7.02513 6.02513C6.36875 6.6815 6 7.57174 6 8.5C6 9.42826 6.36875 10.3185 7.02513 10.9749C7.6815 11.6313 8.57174 12 9.5 12H14.5C15.4283 12 16.3185 12.3687 16.9749 13.0251C17.6313 13.6815 18 14.5717 18 15.5C18 16.4283 17.6313 17.3185 16.9749 17.9749C16.3185 18.6313 15.4283 19 14.5 19H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <h3 className="category-name">{cat.name}</h3>
                    {cat.is_default && <span className="default-badge">Default</span>}
                  </div>
                  <div className="category-actions">
                    <button className="action-btn" onClick={() => handleEdit(cat)} aria-label="Edit">
                      <Edit2 size={16} />
                    </button>
                    <button className="action-btn delete" onClick={() => handleDelete(cat.id)} aria-label="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
              <motion.div
                className="category-card add-card"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: filteredExpenseCategories.length * 0.03, duration: 0.2 }}
                onClick={() => { setFormData({ name: '', type: 'expense' }); setIsModalOpen(true); }}
              >
                <div className="category-content">
                  <div className="category-icon add">
                    <Plus size={24} />
                  </div>
                  <h3 className="category-name">Add Category</h3>
                </div>
              </motion.div>
            </div>
          ) : (
            <p className="empty-state">No expense categories found</p>
          )}
        </section>

        <section>
          <h2 className="section-title">Income Categories</h2>
          {loading ? (
            <div className="categories-grid">
              {[...Array(4)].map((_, i) => <div key={i} className="category-card skeleton" />)}
            </div>
          ) : filteredIncomeCategories.length > 0 ? (
            <div className="categories-grid">
              {filteredIncomeCategories.map((cat, index) => (
                <motion.div
                  key={cat.id}
                  className="category-card"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.03, duration: 0.2 }}
                >
                  <div className="category-content">
                    <div className="category-icon income">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M12 2V22M17 5H9.5C8.57174 5 7.6815 5.36875 7.02513 6.02513C6.36875 6.6815 6 7.57174 6 8.5C6 9.42826 6.36875 10.3185 7.02513 10.9749C7.6815 11.6313 8.57174 12 9.5 12H14.5C15.4283 12 16.3185 12.3687 16.9749 13.0251C17.6313 13.6815 18 14.5717 18 15.5C18 16.4283 17.6313 17.3185 16.9749 17.9749C16.3185 18.6313 15.4283 19 14.5 19H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <h3 className="category-name">{cat.name}</h3>
                    {cat.is_default && <span className="default-badge">Default</span>}
                  </div>
                  <div className="category-actions">
                    <button className="action-btn" onClick={() => handleEdit(cat)} aria-label="Edit">
                      <Edit2 size={16} />
                    </button>
                    <button className="action-btn delete" onClick={() => handleDelete(cat.id)} aria-label="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
              <motion.div
                className="category-card add-card"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: filteredIncomeCategories.length * 0.03, duration: 0.2 }}
                onClick={() => { setFormData({ name: '', type: 'income' }); setIsModalOpen(true); }}
              >
                <div className="category-content">
                  <div className="category-icon add">
                    <Plus size={24} />
                  </div>
                  <h3 className="category-name">Add Category</h3>
                </div>
              </motion.div>
            </div>
          ) : (
            <p className="empty-state">No income categories found</p>
          )}
        </section>
      </div>

      <SlidePanel isOpen={isPanelOpen} onClose={() => { setIsPanelOpen(false); setEditingId(null); }} title={editingId ? "Edit Category" : "Add Category"}>
        <form className="form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name <span style={{ color: '#ef4444' }}>*</span></label>
            <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Type <span style={{ color: '#ef4444' }}>*</span></label>
            <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} required disabled={editingId}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <button type="submit" className="btn-primary btn-full">{editingId ? 'Update' : 'Add'} Category</button>
        </form>
      </SlidePanel>

      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              className="modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setIsModalOpen(false); setFormData({ name: '', type: 'expense' }); }}
            />
            <motion.div
              className="modal-dialog"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              style={{ position: 'fixed', top: '50%', left: '50%', x: '-50%', y: '-50%' }}
            >
              <div className="modal-header">
                <h3 className="modal-title">{formData.type === 'expense' ? 'Add Expense Category' : 'Add Income Category'}</h3>
                <button className="modal-close" onClick={() => { setIsModalOpen(false); setFormData({ name: '', type: 'expense' }); }} aria-label="Close">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </button>
              </div>
              <form className="modal-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Category Name <span style={{ color: '#ef4444' }}>*</span></label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    placeholder="Enter category name"
                    autoFocus
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Type <span style={{ color: '#ef4444' }}>*</span></label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} required>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn-secondary" onClick={() => { setIsModalOpen(false); setFormData({ name: '', type: 'expense' }); }}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Add Category
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, id: null })}
        onConfirm={confirmDelete}
        title="Delete Category"
        message="Are you sure you want to delete this category? This action cannot be undone."
      />
      <Toast toasts={toasts} removeToast={removeToast} />
    </motion.div>
  );
}

export default Categories;
