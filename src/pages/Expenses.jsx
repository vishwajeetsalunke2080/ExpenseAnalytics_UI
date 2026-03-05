import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Pencil, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import SlidePanel from '../components/SlidePanel';
import Chart from '../components/Chart';
import { FormField, Input, Select, TextArea, Button } from '../components/Form';
import { expensesAPI, categoriesAPI, accountsAPI } from '../services/api';
import { formatCurrency, formatDate, pageTransition } from '../utils/helpers';
import { useIsDesktop } from '../hooks/useMediaQuery';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import ConfirmDialog from '../components/ConfirmDialog';
import './Expenses.css';

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [panelOpen, setPanelOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    amount: '',
    category: '',
    account: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [filterLoading, setFilterLoading] = useState(false);
  const [chartData, setChartData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth() + 1);
  const [tempYear, setTempYear] = useState(new Date().getFullYear());
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalAmount, setTotalAmount] = useState(0);
  const isDesktop = useIsDesktop();
  const { toasts, addToast, removeToast } = useToast();
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });

  useEffect(() => {
    setCurrentPage(1);
    loadData();
  }, [selectedMonth, selectedYear, pageSize, sortConfig]);

  useEffect(() => {
    loadData();
  }, [currentPage]);

  const loadData = async () => {
    setDataLoading(true);
    try {
      const startDate = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`;
      const lastDay = new Date(selectedYear, selectedMonth, 0).getDate();
      const endDate = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${lastDay}`;
      
      const [expensesRes, allExpensesRes, categoriesRes, accountsRes] = await Promise.all([
        expensesAPI.list({ 
          start_date: startDate, 
          end_date: endDate, 
          page: currentPage, 
          page_size: pageSize,
          sort_by: sortConfig.key,
          sort_order: sortConfig.direction
        }),
        expensesAPI.list({ start_date: startDate, end_date: endDate, page: 1, page_size: 1 }),
        categoriesAPI.list('expense'),
        accountsAPI.list()
      ]);
      
      const expensesList = expensesRes.data.expenses || expensesRes.data.items || expensesRes.data || [];
      const total = expensesRes.data.total || allExpensesRes.data.total || expensesList.length;
      const allExpenses = allExpensesRes.data.expenses || allExpensesRes.data.items || [];
      
      // Calculate total from all expenses metadata or make additional call
      let totalSpent = 0;
      if (allExpensesRes.data.total > 0) {
        // Fetch all to calculate total
        const fullRes = await expensesAPI.list({ start_date: startDate, end_date: endDate, page: 1, page_size: 100 });
        const fullList = fullRes.data.expenses || fullRes.data.items || [];
        totalSpent = fullList.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
      }
      
      setTotalPages(Math.ceil(total / pageSize));
      setExpenses(expensesList);
      setTotalAmount(totalSpent);
      setCategories(categoriesRes.data);
      setAccounts(accountsRes.data);

      // Process chart data
      const dateMap = {};
      expensesList.forEach(exp => {
        const date = exp.date;
        if (!dateMap[date]) {
          dateMap[date] = { date, amount: 0 };
        }
        dateMap[date].amount += parseFloat(exp.amount);
        dateMap[date][exp.category] = (dateMap[date][exp.category] || 0) + parseFloat(exp.amount);
      });
      const sorted = Object.values(dateMap).sort((a, b) => new Date(a.date) - new Date(b.date));
      setChartData(sorted);

      // Process category data
      const categoryMap = {};
      expensesList.forEach(exp => {
        categoryMap[exp.category] = (categoryMap[exp.category] || 0) + parseFloat(exp.amount);
      });
      setCategoryData(Object.entries(categoryMap).map(([name, value]) => ({ name, value })));
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setDataLoading(false);
      setFilterLoading(false);
    }
  };

  const applyFilters = async () => {
    setFilterLoading(true);
    setSelectedMonth(tempMonth);
    setSelectedYear(tempYear);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingExpense) {
        await expensesAPI.update(editingExpense.id, formData);
      } else {
        await expensesAPI.create(formData);
      }
      
      await loadData();
      setPanelOpen(false);
      resetForm();
      addToast(editingExpense ? 'Expense updated successfully' : 'Expense created successfully', 'success');
    } catch (error) {
      console.error('Failed to save expense:', error);
      addToast(error.message || 'Failed to save expense', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (expense) => {
    setEditingExpense(expense);
    setFormData({
      date: expense.date,
      amount: String(expense.amount),
      category: expense.category,
      account: expense.account,
      notes: expense.notes || ''
    });
    setPanelOpen(true);
  };

  const handleDelete = async (id) => {
    setDeleteConfirm({ open: true, id });
  };

  const confirmDelete = async () => {
    try {
      await expensesAPI.delete(deleteConfirm.id);
      await loadData();
      addToast('Expense deleted successfully', 'success');
    } catch (error) {
      console.error('Failed to delete expense:', error);
      addToast(error.message || 'Failed to delete expense', 'error');
    } finally {
      setDeleteConfirm({ open: false, id: null });
    }
  };

  const resetForm = () => {
    setEditingExpense(null);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      amount: '',
      category: '',
      account: '',
      notes: ''
    });
  };

  const filteredExpenses = expenses.filter(expense => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      expense.category?.toLowerCase().includes(query) ||
      expense.account?.toLowerCase().includes(query) ||
      expense.notes?.toLowerCase().includes(query) ||
      expense.amount?.toString().includes(query)
    );
  });

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  return (
    <motion.div className="page" {...pageTransition}>
      {filterLoading && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.3)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ fontSize: '16px', color: 'white', fontWeight: 600 }}>Loading...</div>
        </div>
      )}
      <header className="page-header">
        <div>
          <h1 className="page-title">Expenses</h1>
          <p className="page-subtitle">{expenses.length} transactions</p>
        </div>
        <div style={{ background: 'var(--color-surface)', padding: '16px 24px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginBottom: '4px' }}>Total Expenses</div>
          {dataLoading ? (
            <div style={{ height: '24px', width: '120px', background: 'var(--color-border)', borderRadius: '4px', animation: 'pulse 1.5s ease-in-out infinite' }} />
          ) : (
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#ef4444' }}>
              {formatCurrency(totalAmount)}
            </div>
          )}
        </div>
      </header>

      <div className="dashboard-content" style={{ marginBottom: '32px' }}>
        <div className="dashboard-section">
          <Chart type="area" data={chartData} dataKey="amount" color="#ef4444" loading={dataLoading}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 className="section-title" style={{ margin: 0 }}>Spending Trend</h2>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <select value={tempMonth} onChange={(e) => setTempMonth(Number(e.target.value))} className="budget-filter-select">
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
                <select value={tempYear} onChange={(e) => setTempYear(Number(e.target.value))} className="budget-filter-select">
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
            <div style={{ height: '1px', background: 'var(--color-border)', marginBottom: '16px' }} />
          </Chart>
        </div>
        <div className="dashboard-section">
          <Chart type="pie" data={categoryData} loading={dataLoading}>
            <div style={{ marginBottom: '16px' }}>
              <h2 className="section-title" style={{ margin: 0 }}>By Category</h2>
            </div>
            <div style={{ height: '1px', background: 'var(--color-border)', marginBottom: '16px' }} />
          </Chart>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <motion.div 
          className="search-container"
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 'auto', opacity: 1 }}
          transition={{ duration: 0.3 }}
          style={{ flex: 1 }}
        >
          <svg className="search-icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M7 12C9.76142 12 12 9.76142 12 7C12 4.23858 9.76142 2 7 2C4.23858 2 2 4.23858 2 7C2 9.76142 4.23858 12 7 12Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M14 14L10.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search expenses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%' }}
          />
          {searchQuery && (
            <button className="search-clear" onClick={() => setSearchQuery('')}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M10.5 3.5L3.5 10.5M3.5 3.5L10.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
          )}
        </motion.div>
        <Button onClick={() => { resetForm(); setPanelOpen(true); }}>
          Add Expense
        </Button>
      </div>

      {dataLoading ? (
        <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
          Loading...
        </div>
      ) : filteredExpenses.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
          No expenses found
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('date')} style={{ cursor: 'pointer' }}>
                  Date {sortConfig.key === 'date' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th onClick={() => handleSort('category')} style={{ cursor: 'pointer' }}>
                  Category {sortConfig.key === 'category' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th onClick={() => handleSort('account')} style={{ cursor: 'pointer' }}>
                  Account {sortConfig.key === 'account' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th onClick={() => handleSort('amount')} style={{ cursor: 'pointer' }}>
                  Amount {sortConfig.key === 'amount' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.map((expense, index) => (
                <motion.tr
                  key={expense.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                >
                  <td>{formatDate(expense.date)}</td>
                  <td>{expense.category}</td>
                  <td className="text-secondary">{expense.account}</td>
                  <td className="amount">{formatCurrency(expense.amount)}</td>
                  <td className="text-secondary">{expense.notes || '—'}</td>
                  <td>
                    <div className="table-actions">
                      <button onClick={() => handleEdit(expense)} className="action-btn">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => handleDelete(expense.id)} className="action-btn delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!dataLoading && filteredExpenses.length > 0 && totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginTop: '24px' }}>
          <button 
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))} 
            disabled={currentPage === 1}
            className="budget-filter-select"
            style={{ cursor: currentPage === 1 ? 'not-allowed' : 'pointer', opacity: currentPage === 1 ? 0.5 : 1 }}
          >
            Previous
          </button>
          <span style={{ color: 'var(--color-text-primary)' }}>Page {currentPage} of {totalPages}</span>
          <button 
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} 
            disabled={currentPage === totalPages}
            className="budget-filter-select"
            style={{ cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', opacity: currentPage === totalPages ? 0.5 : 1 }}
          >
            Next
          </button>
          <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))} className="budget-filter-select">
            <option value={20}>20 per page</option>
            <option value={50}>50 per page</option>
            <option value={100}>100 per page</option>
          </select>
        </div>
      )}

      {isDesktop ? (
        <Modal
          isOpen={panelOpen}
          onClose={() => setPanelOpen(false)}
          title={editingExpense ? 'Edit Expense' : 'New Expense'}
        >
          <form onSubmit={handleSubmit}>
            <FormField label="Date" required>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                required
              />
            </FormField>

            <FormField label="Amount" required>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
                placeholder="0.00"
                required
              />
            </FormField>

            <FormField label="Category" required>
              <Select
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                required
              >
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </Select>
            </FormField>

            <FormField label="Account" required>
              <Select
                value={formData.account}
                onChange={(e) => setFormData({...formData, account: e.target.value})}
                required
              >
                <option value="">Select account</option>
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.name}>{acc.name}</option>
                ))}
              </Select>
            </FormField>

            <FormField label="Notes">
              <TextArea
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                placeholder="Optional notes"
              />
            </FormField>

            <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
              <Button type="submit" loading={loading}>
                {editingExpense ? 'Update' : 'Create'}
              </Button>
              <Button variant="secondary" onClick={() => setPanelOpen(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Modal>
      ) : (
        <SlidePanel
          isOpen={panelOpen}
          onClose={() => setPanelOpen(false)}
          title={editingExpense ? 'Edit Expense' : 'New Expense'}
        >
          <form onSubmit={handleSubmit}>
            <FormField label="Date" required>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                required
              />
            </FormField>

            <FormField label="Amount" required>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
                placeholder="0.00"
                required
              />
            </FormField>

            <FormField label="Category" required>
              <Select
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                required
              >
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </Select>
            </FormField>

            <FormField label="Account" required>
              <Select
                value={formData.account}
                onChange={(e) => setFormData({...formData, account: e.target.value})}
                required
              >
                <option value="">Select account</option>
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.name}>{acc.name}</option>
                ))}
              </Select>
            </FormField>

            <FormField label="Notes">
              <TextArea
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                placeholder="Optional notes"
              />
            </FormField>

            <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
              <Button type="submit" loading={loading}>
                {editingExpense ? 'Update' : 'Create'}
              </Button>
              <Button variant="secondary" onClick={() => setPanelOpen(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </SlidePanel>
      )}
      <ConfirmDialog
        isOpen={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, id: null })}
        onConfirm={confirmDelete}
        title="Delete Expense"
        message="Are you sure you want to delete this expense? This action cannot be undone."
      />
      <Toast toasts={toasts} removeToast={removeToast} />
    </motion.div>
  );
}
