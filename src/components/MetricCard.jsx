import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency } from '../utils/helpers';
import './MetricCard.css';

function AnimatedNumber({ value, duration = 800 }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const start = displayValue;
    const end = value;
    const startTime = Date.now();

    const animate = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(start + (end - start) * eased);

      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [value]);

  return displayValue.toFixed(2);
}

function MetricCard({ label, value, trend, status = 'neutral', loading = false, onClick, icon }) {
  const statusColors = {
    positive: 'var(--color-success)',
    negative: 'var(--color-danger)',
    warning: 'var(--color-warning)',
    neutral: 'var(--color-text-primary)'
  };

  if (loading) {
    return (
      <motion.div 
        className="metric-card skeleton"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="skeleton-label"></div>
        <div className="skeleton-value"></div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="metric-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div className="metric-label">{label}</div>
        {icon && <div style={{ color: statusColors[status], opacity: 0.6 }}>{icon}</div>}
      </div>
      <div className="metric-value" style={{ color: statusColors[status] }}>
        {formatCurrency(value)}
      </div>
      {trend && (
        <motion.div 
          className={`metric-trend ${trend > 0 ? 'up' : 'down'}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {trend > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {trend > 0 ? '+' : ''}{trend.toFixed(1)}% from last month
        </motion.div>
      )}
    </motion.div>
  );
}

export default MetricCard;
