import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import MetricCard from '../components/MetricCard';
import BudgetProgress from '../components/BudgetProgress';
import Chart from '../components/Chart';
import { expensesAPI, incomeAPI, budgetsAPI } from '../services/api';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import './Dashboard.css';

function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [filterLoading, setFilterLoading] = useState(false);
  const [metrics, setMetrics] = useState({ expenses: 0, income: 0, balance: 0 });
  const [budgets, setBudgets] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [activeLines, setActiveLines] = useState({ income: true, expense: true });
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [tempMonth, setTempMonth] = useState(new Date().getMonth() + 1);
  const [tempYear, setTempYear] = useState(new Date().getFullYear());
  const navigate = useNavigate();
  const { toasts, addToast, removeToast } = useToast();

  useEffect(() => {
    loadDashboardData();
  }, [selectedMonth, selectedYear]);

  const applyFilters = async () => {
    setFilterLoading(true);
    setSelectedMonth(tempMonth);
    setSelectedYear(tempYear);
  };

  const loadDashboardData = async () => {
    try {
      const month = selectedMonth;
      const year = selectedYear;
      
      const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
      const lastDay = new Date(year, month, 0).getDate();
      const endDate = `${year}-${String(month).padStart(2, '0')}-${lastDay}`;

      const [expensesRes, incomeRes, budgetsRes] = await Promise.all([
        expensesAPI.list({ start_date: startDate, end_date: endDate, page_size: 100 }),
        incomeAPI.list({ start_date: startDate, end_date: endDate, page_size: 100 }),
        budgetsAPI.list({ month, year })
      ]);

      const expenses = expensesRes.data.expenses || expensesRes.data.items || [];
      const incomes = incomeRes.data.income || incomeRes.data.items || [];

      const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);
      const totalIncome = incomes.reduce((sum, inc) => sum + parseFloat(inc.amount), 0);

      setMetrics({
        expenses: totalExpenses,
        income: totalIncome,
        balance: totalIncome - totalExpenses
      });

      // Calculate spending per category
      const categorySpending = {};
      expenses.forEach(exp => {
        categorySpending[exp.category] = (categorySpending[exp.category] || 0) + parseFloat(exp.amount);
      });

      // Merge budgets with actual spending and sort by usage percentage
      const budgetsData = Array.isArray(budgetsRes.data) ? budgetsRes.data : [];
      const budgetsWithSpending = budgetsData
        .map(budget => {
          const spent = categorySpending[budget.category] || 0;
          const limit = parseFloat(budget.amount_limit);
          return {
            ...budget,
            spent,
            percentage: limit > 0 ? (spent / limit) * 100 : 0
          };
        })
        .sort((a, b) => b.percentage - a.percentage);

      setBudgets(budgetsWithSpending.slice(0, 6));

      // Create time-based chart data
      const dateMap = {};
      expenses.forEach(exp => {
        const date = exp.date;
        if (!dateMap[date]) dateMap[date] = { date, income: 0, expense: 0 };
        dateMap[date].expense += parseFloat(exp.amount);
      });
      incomes.forEach(inc => {
        const date = inc.date;
        if (!dateMap[date]) dateMap[date] = { date, income: 0, expense: 0 };
        dateMap[date].income += parseFloat(inc.amount);
      });

      const sortedData = Object.values(dateMap).sort((a, b) => new Date(a.date) - new Date(b.date));
      setChartData(sortedData);

      // Create category data
      setCategoryData(
        Object.entries(categorySpending).map(([name, value]) => ({ name, value }))
      );

      setLoading(false);
      setFilterLoading(false);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
      addToast(error.message || 'Failed to load dashboard data', 'error');
      setLoading(false);
      setFilterLoading(false);
    }
  };

  return (
    <motion.div
      className="page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {filterLoading && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.3)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ fontSize: '16px', color: 'white', fontWeight: 600 }}>Loading...</div>
        </div>
      )}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Financial overview for {new Date(selectedYear, selectedMonth - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
        </div>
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

      <div className="metrics-grid">
        <MetricCard label="Total Expenses" value={metrics.expenses} status="negative" loading={loading} onClick={() => navigate('/expenses')} icon={<TrendingDown size={20} />} />
        <MetricCard label="Total Income" value={metrics.income} status="positive" loading={loading} onClick={() => navigate('/income')} icon={<TrendingUp size={20} />} />
        <MetricCard label="Net Balance" value={metrics.balance} status={metrics.balance >= 0 ? 'positive' : 'negative'} loading={loading} icon={<Wallet size={20} />} />
      </div>

      <div className="dashboard-content">
        <div className="dashboard-section">
          <Chart type="cashflow" data={chartData} activeLines={activeLines} loading={loading}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 className="section-title" style={{ margin: 0 }}>Cash Flow</h2>
              <div className="chart-legend">
                <button 
                  className={`legend-item ${activeLines.income ? 'active' : ''}`}
                  onClick={() => setActiveLines(prev => ({ ...prev, income: !prev.income }))}
                >
                  <span className="legend-dot" style={{ background: '#10b981' }}></span>
                  Income
                </button>
                <button 
                  className={`legend-item ${activeLines.expense ? 'active' : ''}`}
                  onClick={() => setActiveLines(prev => ({ ...prev, expense: !prev.expense }))}
                >
                  <span className="legend-dot" style={{ background: '#ef4444' }}></span>
                  Expense
                </button>
              </div>
            </div>
            <div style={{ height: '1px', background: 'var(--color-border)', marginBottom: '16px' }} />
          </Chart>
        </div>

        <div className="dashboard-section">
          <Chart 
            type="pie" 
            data={categoryData} 
            loading={loading} 
            selectedCategory={selectedCategory}
            onCategoryClick={setSelectedCategory}
          >
            <div style={{ marginBottom: '16px' }}>
              <h2 className="section-title" style={{ margin: 0 }}>Spending by Category</h2>
            </div>
            <div style={{ height: '1px', background: 'var(--color-border)', marginBottom: '16px' }} />
          </Chart>
        </div>
      </div>

      <div className="dashboard-full">
        <div className="chart-container" style={{ transform: 'none' }}>
          <h2 className="section-title" style={{ marginBottom: '24px' }}>Budget Overview</h2>
          <div className="budgets-grid">
            {loading ? (
              <>
                <BudgetProgress loading />
                <BudgetProgress loading />
                <BudgetProgress loading />
                <BudgetProgress loading />
              </>
            ) : budgets.length > 0 ? (
              budgets.map(budget => (
                <BudgetProgress
                  key={budget.id}
                  category={budget.category}
                  spent={parseFloat(budget.spent || 0)}
                  limit={parseFloat(budget.amount_limit)}
                />
              ))
            ) : (
              <p className="empty-state">No budgets configured</p>
            )}
          </div>
        </div>
      </div>
      <Toast toasts={toasts} removeToast={removeToast} />
    </motion.div>
  );
}

export default Dashboard;
