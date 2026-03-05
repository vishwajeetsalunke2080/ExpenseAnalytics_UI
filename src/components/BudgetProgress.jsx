import { motion } from 'framer-motion';
import { formatCurrency } from '../utils/helpers';
import './BudgetProgress.css';

function BudgetProgress({ category, spent, limit, loading = false }) {
  const percentage = Math.min((spent / limit) * 100, 100);
  const isNearLimit = percentage >= 80 && percentage < 100;
  const isOverLimit = percentage >= 100;

  const status = isOverLimit ? 'over' : isNearLimit ? 'warning' : 'normal';

  if (loading) {
    return (
      <div className="budget-progress skeleton">
        <div className="skeleton-header"></div>
        <div className="skeleton-bar"></div>
      </div>
    );
  }

  return (
    <motion.div
      className={`budget-progress ${status}`}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="budget-header">
        <span className="budget-category">{category}</span>
        <span className="budget-amounts">
          <span className="budget-spent">{formatCurrency(spent)}</span>
          <span className="budget-separator">/</span>
          <span className="budget-limit">{formatCurrency(limit)}</span>
        </span>
      </div>
      
      <div className="budget-bar-container">
        <motion.div
          className="budget-bar-fill"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
        />
      </div>
      
      <div className="budget-footer">
        <span className="budget-percentage">{percentage.toFixed(0)}% used</span>
        {isOverLimit && (
          <span className="budget-status-text">Over budget</span>
        )}
        {isNearLimit && !isOverLimit && (
          <span className="budget-status-text">Approaching limit</span>
        )}
      </div>
    </motion.div>
  );
}

export default BudgetProgress;
