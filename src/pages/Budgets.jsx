import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, TrendingUp, DollarSign, PieChart } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { budgetsAPI, categoriesAPI, expensesAPI } from '../services/api';
import BudgetProgress from '../components/BudgetProgress';
import Chart from '../components/Chart';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../hooks/useToast';
import { formatCurrency } from '../utils/helpers';
import '../pages/Expenses.css';
import './Budgets.css';

function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterLoading, setFilterLoading] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ category: '', amount_limit: '' });
  const [error, setError] = useState('');
  const [chartData, setChartData] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth() + 1);
  const [tempYear, setTempYear] = useState(new Date().getFullYear());
  const { toasts, addToast, removeToast } = useToast();
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });

  useEffect(() => {
    loadData();
  }, [selectedMonth, selectedYear]);

  const applyFilters = async () => {
    setFilterLoading(true);
    setSelectedMonth(tempMonth);
    setSelectedYear(tempYear);
  };

  const loadData = async () => {
    try {
      const month = selectedMonth;
      const year = selectedYear;
      
      const [budRes, catRes, expRes] = await Promise.all([
        budgetsAPI.list({ month, year }),
        categoriesAPI.list('expense'),
        expensesAPI.list({ page_size: 100 })
      ]);
      
      const expenses = expRes.data.expenses || expRes.data.items || [];
      const allCategories = catRes.data || [];
      
      // Calculate spending per category for current month
      const categorySpending = {};
      expenses.forEach(exp => {
        const expDate = new Date(exp.date);
        if (expDate.getMonth() + 1 === month && expDate.getFullYear() === year) {
          categorySpending[exp.category] = (categorySpending[exp.category] || 0) + parseFloat(exp.amount);
        }
      });
      
      // Get existing budgets
      const budgetsData = Array.isArray(budRes.data) ? budRes.data : [];
      const budgetMap = {};
      budgetsData.forEach(b => {
        budgetMap[b.category] = b;
      });
      
      // Create budget entries for all categories
      const allBudgets = allCategories.map(cat => {
        const existingBudget = budgetMap[cat.name];
        return {
          id: existingBudget?.id || null,
          category: cat.name,
          amount_limit: existingBudget?.amount_limit || '0',
          spent: categorySpending[cat.name] || 0,
          hasLimit: !!existingBudget
        };
      });
      
      // Sort: budgets with limits first (by usage %), then no-limit budgets by name
      allBudgets.sort((a, b) => {
        if (a.hasLimit && !b.hasLimit) return -1;
        if (!a.hasLimit && b.hasLimit) return 1;
        if (a.hasLimit && b.hasLimit) {
          const aUsage = (a.spent / parseFloat(a.amount_limit)) * 100;
          const bUsage = (b.spent / parseFloat(b.amount_limit)) * 100;
          return bUsage - aUsage; // Highest usage first
        }
        return a.category.localeCompare(b.category);
      });
      
      setBudgets(allBudgets);
      
      // Prepare chart data (only categories with budgets)
      const budgetChartData = allBudgets
        .filter(b => b.hasLimit)
        .map(b => ({
          name: b.category,
          spent: parseFloat(b.spent || 0),
          limit: parseFloat(b.amount_limit || 0),
          remaining: parseFloat(b.amount_limit || 0) - parseFloat(b.spent || 0)
        }));
      setChartData(budgetChartData);
      setCategories(allCategories);
      setLoading(false);
      setFilterLoading(false);
    } catch (err) {
      console.error('Budget load error:', err);
      setError(err.message);
      setLoading(false);
      setFilterLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await budgetsAPI.update(editingId, formData);
        addToast('Budget updated successfully', 'success');
      } else {
        await budgetsAPI.create(formData);
        addToast('Budget created successfully', 'success');
      }
      setIsPanelOpen(false);
      setEditingId(null);
      setFormData({ category: '', amount_limit: '' });
      loadData();
    } catch (err) {
      setError(err.message);
      addToast(err.message, 'error');
    }
  };

  const handleEdit = (budget) => {
    setEditingId(budget.id);
    setFormData({ 
      category: budget.category, 
      amount_limit: budget.hasLimit ? budget.amount_limit : '' 
    });
    setIsPanelOpen(true);
  };

  const handleDelete = async (id) => {
    setDeleteConfirm({ open: true, id });
  };

  const confirmDelete = async () => {
    try {
      await budgetsAPI.delete(deleteConfirm.id);
      addToast('Budget deleted successfully', 'success');
      loadData();
    } catch (err) {
      setError(err.message);
      addToast(err.message, 'error');
    } finally {
      setDeleteConfirm({ open: false, id: null });
    }
  };

  return (
    <motion.div className="page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      {filterLoading && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.3)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ fontSize: '16px', color: 'white', fontWeight: 600 }}>Loading...</div>
        </div>
      )}
      <div className="page-header">
        <div>
          <h1 className="page-title">Budgets</h1>
          <p className="page-subtitle">Set and track spending limits</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {budgets.filter(b => b.hasLimit).length > 0 && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 className="section-title" style={{ margin: 0 }}>Budget Overview</h2>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <select 
                value={tempMonth} 
                onChange={(e) => setTempMonth(Number(e.target.value))}
                className="budget-filter-select"
              >
                <option value={1}>Jan</option>
                <option value={2}>Feb</option>
                <option value={3}>Mar</option>
                <option value={4}>Apr</option>
                <option value={5}>May</option>
                <option value={6}>Jun</option>
                <option value={7}>Jul</option>
                <option value={8}>Aug</option>
                <option value={9}>Sep</option>
                <option value={10}>Oct</option>
                <option value={11}>Nov</option>
                <option value={12}>Dec</option>
              </select>
              <select 
                value={tempYear} 
                onChange={(e) => setTempYear(Number(e.target.value))}
                className="budget-filter-select"
              >
                {[...Array(5)].map((_, i) => {
                  const year = new Date().getFullYear() - 2 + i;
                  return <option key={year} value={year}>{year}</option>;
                })}
              </select>
              <button onClick={applyFilters} className="budget-filter-select" style={{ cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                  <path d="M7 12C9.76142 12 12 9.76142 12 7C12 4.23858 9.76142 2 7 2C4.23858 2 2 4.23858 2 7C2 9.76142 4.23858 12 7 12Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M14 14L10.5 10.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Filter
              </button>
            </div>
          </div>
          <div className="budget-summary">
            <div className="summary-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <DollarSign size={16} style={{ color: 'var(--color-text-secondary)' }} />
                <div className="summary-label">Total Budget</div>
              </div>
              <div className="summary-value">
                {formatCurrency(chartData.reduce((sum, d) => sum + d.limit, 0))}
              </div>
            </div>
            <div className="summary-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <TrendingUp size={16} style={{ color: '#ef4444' }} />
                <div className="summary-label">Total Spent</div>
              </div>
              <div className="summary-value spent">
                {formatCurrency(chartData.reduce((sum, d) => sum + d.spent, 0))}
              </div>
            </div>
            <div className="summary-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <PieChart size={16} style={{ color: chartData.reduce((sum, d) => sum + d.remaining, 0) < 0 ? '#ef4444' : '#10b981' }} />
                <div className="summary-label">Remaining</div>
              </div>
              <div className={`summary-value ${chartData.reduce((sum, d) => sum + d.remaining, 0) < 0 ? 'spent' : 'remaining'}`}>
                {formatCurrency(chartData.reduce((sum, d) => sum + d.remaining, 0))}
              </div>
            </div>
          </div>

          <div className="dashboard-content" style={{ marginBottom: '32px' }}>
            <div className="dashboard-section">
              <Chart type="pie" data={chartData.map(d => ({ name: d.name, value: parseFloat(d.spent) }))} loading={loading}>
                <div style={{ marginBottom: '16px' }}>
                  <h2 className="section-title" style={{ margin: 0 }}>Spending Distribution</h2>
                </div>
                <div style={{ height: '1px', background: 'var(--color-border)', marginBottom: '16px' }} />
              </Chart>
            </div>
            <div className="budget-vs-spending-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ marginBottom: '16px' }}>
                <h2 className="section-title" style={{ margin: 0 }}>Budget vs Spending</h2>
              </div>
              <div style={{ height: '1px', background: 'var(--color-border)', marginBottom: '20px' }} />
              <div className="budget-scroll" style={{ flex: 1, overflowY: 'auto', paddingRight: '8px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {chartData.map((d, i) => {
                  const percentage = (d.spent / d.limit) * 100;
                  const isOver = d.spent > d.limit;
                  
                  return (
                    <div key={i} style={{ 
                      padding: '20px 24px',
                      background: 'var(--color-surface)',
                      borderRadius: '14px',
                      border: '1px solid var(--color-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '24px',
                      transition: 'all 0.2s ease',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.08)';
                      e.currentTarget.style.transform = 'translateX(4px)';
                      e.currentTarget.style.borderColor = isOver ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.03)';
                      e.currentTarget.style.transform = 'translateX(0)';
                      e.currentTarget.style.borderColor = 'var(--color-border)';
                    }}>
                      <div style={{ flex: '0 0 auto', minWidth: '140px' }}>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          {d.name}
                        </div>
                        <div style={{ fontSize: '20px', fontWeight: 700, color: isOver ? '#ef4444' : 'var(--color-text-primary)', fontVariantNumeric: 'tabular-nums' }}>
                          {formatCurrency(d.spent)}
                        </div>
                      </div>
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', fontWeight: 500 }}>
                          <span style={{ color: 'var(--color-text-tertiary)' }}>Budget: {formatCurrency(d.limit)}</span>
                          <span style={{ color: isOver ? '#ef4444' : '#10b981', fontWeight: 700 }}>{percentage.toFixed(0)}%</span>
                        </div>
                        <div style={{ position: 'relative', height: '10px', background: 'rgba(0, 0, 0, 0.05)', borderRadius: '5px', overflow: 'hidden' }}>
                          <div style={{ 
                            height: '100%',
                            width: `${Math.min(percentage, 100)}%`,
                            background: isOver ? 'linear-gradient(90deg, #ef4444, #dc2626)' : 'linear-gradient(90deg, #10b981, #059669)',
                            borderRadius: '5px',
                            transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)',
                            boxShadow: isOver ? '0 2px 8px rgba(239, 68, 68, 0.3)' : '0 2px 8px rgba(16, 185, 129, 0.3)'
                          }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="budgets-list">
        {loading ? (
          <>
            <div className="budget-item skeleton" />
            <div className="budget-item skeleton" />
            <div className="budget-item skeleton" />
          </>
        ) : budgets.length > 0 ? (
          <>
            {budgets.filter(b => b.hasLimit).map((budget, index) => {
              const spent = parseFloat(budget.spent || 0);
              const limit = parseFloat(budget.amount_limit || 0);
              const percentage = limit > 0 ? (spent / limit) * 100 : 0;
              const isOver = limit > 0 && spent > limit;
              const isWarning = limit > 0 && percentage >= 80 && !isOver;
              const hasLimit = budget.hasLimit;
              
              return (
                <motion.div
                  key={budget.category}
                  className={`budget-item ${!hasLimit ? 'no-limit' : ''}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div className="budget-header">
                    <div className="budget-info">
                      <h3 className="budget-category">{budget.category}</h3>
                      <p className="budget-amounts">
                        <span className={`spent ${isOver ? 'over' : isWarning ? 'warning' : ''}`}>
                          {formatCurrency(spent)}
                        </span>
                        {hasLimit && (
                          <>
                            <span className="separator">/</span>
                            <span className="limit">{formatCurrency(limit)}</span>
                          </>
                        )}
                        {!hasLimit && <span className="no-limit-text">No limit set</span>}
                      </p>
                    </div>
                    <div className="budget-actions-inline">
                      {hasLimit ? (
                        <>
                          <button className="action-btn" onClick={() => handleEdit(budget)}>
                            <Edit2 size={16} />
                          </button>
                          <button className="action-btn delete" onClick={() => handleDelete(budget.id)}>
                            <Trash2 size={16} />
                          </button>
                        </>
                      ) : (
                        <button className="action-btn primary" onClick={() => handleEdit(budget)}>
                          <Plus size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                  {hasLimit && (
                    <>
                      <div className="budget-progress-bar">
                        <motion.div
                          className={`budget-progress-fill ${isOver ? 'over' : isWarning ? 'warning' : ''}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(percentage, 100)}%` }}
                          transition={{ delay: 0.2 + index * 0.05, duration: 0.8, ease: 'easeOut' }}
                        />
                      </div>
                      <div className="budget-footer">
                        <span className="budget-percentage">{percentage.toFixed(0)}% used</span>
                        <span className="budget-remaining">
                          {formatCurrency(Math.max(limit - spent, 0))} remaining
                        </span>
                      </div>
                    </>
                  )}
                </motion.div>
              );
            })}
            <motion.div
              className="budget-item add-budget-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: budgets.filter(b => b.hasLimit).length * 0.05 }}
              onClick={() => { setFormData({ category: '', amount_limit: '' }); setEditingId(null); setIsPanelOpen(true); }}
            >
              <div className="budget-header">
                <div className="budget-info">
                  <div className="add-icon">
                    <Plus size={24} />
                  </div>
                  <h3 className="budget-category">Add Budget</h3>
                </div>
              </div>
            </motion.div>
          </>
        ) : (
          <p className="empty-state">No budgets configured</p>
        )}
      </div>

      <Modal isOpen={isPanelOpen} onClose={() => { setIsPanelOpen(false); setEditingId(null); }} title={editingId ? "Edit Budget" : "Create Budget"}>
        <form className="form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Category <span style={{ color: '#ef4444' }}>*</span> {editingId && <span style={{ color: 'var(--color-text-tertiary)', fontSize: '12px', fontWeight: 400 }}>(cannot be changed)</span>}</label>
            <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required disabled={editingId} style={{ border: '1px solid var(--color-border)', borderRadius: '8px', padding: '10px 12px' }}>
              <option value="">Select category</option>
              {categories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Monthly Limit <span style={{ color: '#ef4444' }}>*</span></label>
            <input type="number" step="0.01" min="0.01" value={formData.amount_limit} onChange={e => setFormData({...formData, amount_limit: e.target.value})} required style={{ border: '1px solid var(--color-border)', borderRadius: '8px', padding: '10px 12px' }} />
          </div>
          <button type="submit" className="btn-primary btn-full">{editingId ? 'Update' : 'Create'} Budget</button>
        </form>
      </Modal>
      <ConfirmDialog
        isOpen={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, id: null })}
        onConfirm={confirmDelete}
        title="Delete Budget"
        message="Are you sure you want to delete this budget? This action cannot be undone."
      />
      <Toast toasts={toasts} removeToast={removeToast} />
    </motion.div>
  );
}

export default Budgets;
