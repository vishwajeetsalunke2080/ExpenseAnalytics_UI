import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import ThreeBackground from '../components/ThreeBackground';
import './Landing.css';

export default function Landing() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [chartIndex, setChartIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setChartIndex(prev => (prev + 1) % 6);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    { title: 'Minimal', desc: 'Typography-driven design with purposeful whitespace' },
    { title: 'Intelligent', desc: 'Natural language analytics for instant insights' },
    { title: 'Precise', desc: 'Real-time tracking with elegant visualizations' },
    { title: 'Intentional', desc: 'Every interaction crafted with care' }
  ];

  const charts = [
    {
      label: 'Spending by Category',
      value: 'This Month',
      type: 'bars',
      data: [
        { label: 'Food & Dining', amount: 850, percent: 32, color: '#3b82f6' },
        { label: 'Transportation', amount: 420, percent: 16, color: '#8b5cf6' },
        { label: 'Shopping', amount: 680, percent: 26, color: '#ec4899' },
        { label: 'Bills & Utilities', amount: 520, percent: 20, color: '#f59e0b' },
        { label: 'Entertainment', amount: 180, percent: 6, color: '#10b981' }
      ],
      total: '$2,650'
    },
    {
      label: 'Income vs Expenses',
      value: 'Last 6 Months',
      type: 'line'
    },
    {
      label: 'Monthly Trend',
      value: 'Last 6 Months',
      type: 'area'
    },
    {
      label: 'Expense Distribution',
      value: 'This Month',
      type: 'pie',
      data: [
        { label: 'Food', value: 32, color: '#3b82f6' },
        { label: 'Transport', value: 16, color: '#8b5cf6' },
        { label: 'Shopping', value: 26, color: '#ec4899' },
        { label: 'Bills', value: 20, color: '#f59e0b' },
        { label: 'Other', value: 6, color: '#10b981' }
      ]
    },
    {
      label: 'Budget Overview',
      value: 'Current Month',
      type: 'budget',
      data: [
        { label: 'Food', spent: 850, budget: 1000, color: '#10b981' },
        { label: 'Transport', spent: 420, budget: 500, color: '#f59e0b' },
        { label: 'Shopping', spent: 680, budget: 600, color: '#ef4444' },
        { label: 'Bills', spent: 380, budget: 500, color: '#8b5cf6' }
      ]
    },
    {
      label: 'Weekly Spending',
      value: 'This Week',
      type: 'verticalBars',
      data: [
        { day: 'Mon', amount: 125, color: '#3b82f6' },
        { day: 'Tue', amount: 85, color: '#8b5cf6' },
        { day: 'Wed', amount: 165, color: '#ec4899' },
        { day: 'Thu', amount: 95, color: '#f59e0b' },
        { day: 'Fri', amount: 145, color: '#10b981' },
        { day: 'Sat', amount: 105, color: '#06b6d4' },
        { day: 'Sun', amount: 115, color: '#6366f1' }
      ]
    }
  ];

  const currentChart = charts[chartIndex];

  return (
    <div className="landing">
      <ThreeBackground isDark={isDark} />
      <motion.div
        className="landing-hero"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <motion.h1
          className="landing-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          Expense Analytics
        </motion.h1>
        
        <motion.p
          className="landing-subtitle"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          Financial intelligence, refined
        </motion.p>

        <motion.div
          className="landing-actions"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <button className="landing-btn primary" onClick={() => navigate('/auth/signin')}>
            Sign In
          </button>
          <button className="landing-btn secondary" onClick={() => navigate('/auth/signup')}>
            Create Account
          </button>
        </motion.div>
      </motion.div>

      <motion.div
        className="landing-features"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.8 }}
      >
        {features.map((feature, index) => (
          <motion.div
            key={feature.title}
            className="feature-card"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 + index * 0.1, duration: 0.5 }}
          >
            <h3 className="feature-title">{feature.title}</h3>
            <p className="feature-desc">{feature.desc}</p>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        className="landing-visual"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.4, duration: 0.8 }}
      >
        <div className="visual-card">
          <div className="visual-header">
            <div className="visual-dot"></div>
            <div className="visual-dot"></div>
            <div className="visual-dot"></div>
          </div>
          <div className="visual-content">
            <AnimatePresence mode="wait">
              <motion.div
                key={chartIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
              >
                <div className="visual-metric">
                  <div className="visual-label">{currentChart.label}</div>
                  <div className="visual-value">{currentChart.value}</div>
                </div>
                
                {currentChart.type === 'bars' && (
                  <div className="visual-chart" style={{ padding: '10px 0' }}>
                    {currentChart.data.map((item, i) => (
                      <motion.div
                        key={item.label}
                        style={{ marginBottom: '14px', fontSize: '11px' }}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1, duration: 0.5 }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', opacity: 0.7 }}>
                          <span>{item.label}</span>
                          <span style={{ fontWeight: 500 }}>${item.amount}</span>
                        </div>
                        <div style={{ position: 'relative', height: '6px', background: 'rgba(0,0,0,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                          <motion.div
                            style={{ position: 'absolute', left: 0, top: 0, height: '100%', background: item.color, borderRadius: '3px' }}
                            initial={{ width: 0 }}
                            animate={{ width: `${item.percent}%` }}
                            transition={{ delay: 0.2 + i * 0.1, duration: 0.8, ease: 'easeOut' }}
                          />
                        </div>
                      </motion.div>
                    ))}
                    <motion.div
                      style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(0,0,0,0.06)', display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 500 }}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.6, duration: 0.5 }}
                    >
                      <span style={{ opacity: 0.6 }}>Total Expenses</span>
                      <span style={{ color: 'var(--accent)' }}>{currentChart.total}</span>
                    </motion.div>
                  </div>
                )}
                
                {currentChart.type === 'line' && (
                  <div className="visual-chart">
                    <svg viewBox="0 0 280 100" preserveAspectRatio="none" style={{ width: '100%', height: '120px' }}>
                      <motion.path
                        d="M 0 50 L 47 45 L 94 48 L 141 42 L 188 40 L 235 35 L 280 32"
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="2"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1, ease: 'easeInOut' }}
                      />
                      <motion.path
                        d="M 0 70 L 47 65 L 94 68 L 141 60 L 188 58 L 235 52 L 280 48"
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="2"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ delay: 0.2, duration: 1, ease: 'easeInOut' }}
                      />
                    </svg>
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', fontSize: '11px', marginTop: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '12px', height: '2px', background: '#10b981' }}></div>
                        <span style={{ opacity: 0.7 }}>Income</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '12px', height: '2px', background: 'var(--accent)' }}></div>
                        <span style={{ opacity: 0.7 }}>Expenses</span>
                      </div>
                    </div>
                  </div>
                )}
                
                {currentChart.type === 'area' && (
                  <div className="visual-chart">
                    <svg viewBox="0 0 280 100" preserveAspectRatio="none" style={{ width: '100%', height: '120px' }}>
                      <defs>
                        <linearGradient id="areaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor={isDark ? '#007aff' : '#3b82f6'} stopOpacity="0.3" />
                          <stop offset="100%" stopColor={isDark ? '#007aff' : '#3b82f6'} stopOpacity="0.05" />
                        </linearGradient>
                      </defs>
                      <motion.path
                        d="M 0 70 L 47 60 L 94 65 L 141 50 L 188 55 L 235 45 L 280 40 L 280 100 L 0 100 Z"
                        fill="url(#areaGrad)"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.8 }}
                      />
                      <motion.path
                        d="M 0 70 L 47 60 L 94 65 L 141 50 L 188 55 L 235 45 L 280 40"
                        fill="none"
                        stroke={isDark ? '#007aff' : '#3b82f6'}
                        strokeWidth="2"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.2, ease: 'easeInOut' }}
                      />
                    </svg>
                  </div>
                )}
                
                {currentChart.type === 'pie' && (
                  <div className="visual-chart" style={{ padding: '20px 0' }}>
                    <svg viewBox="0 0 200 140" style={{ width: '100%', height: '140px' }}>
                      {currentChart.data.map((item, i) => {
                        const total = currentChart.data.reduce((sum, d) => sum + d.value, 0);
                        let startAngle = currentChart.data.slice(0, i).reduce((sum, d) => sum + (d.value / total) * 360, 0);
                        const angle = (item.value / total) * 360;
                        const endAngle = startAngle + angle;
                        const largeArc = angle > 180 ? 1 : 0;
                        const x1 = 100 + 50 * Math.cos((startAngle - 90) * Math.PI / 180);
                        const y1 = 70 + 50 * Math.sin((startAngle - 90) * Math.PI / 180);
                        const x2 = 100 + 50 * Math.cos((endAngle - 90) * Math.PI / 180);
                        const y2 = 70 + 50 * Math.sin((endAngle - 90) * Math.PI / 180);
                        return (
                          <motion.path
                            key={i}
                            d={`M 100 70 L ${x1} ${y1} A 50 50 0 ${largeArc} 1 ${x2} ${y2} Z`}
                            fill={item.color}
                            opacity="0.8"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: i * 0.1, duration: 0.5, ease: 'easeOut' }}
                            style={{ transformOrigin: '100px 70px' }}
                          />
                        );
                      })}
                    </svg>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', fontSize: '10px' }}>
                      {currentChart.data.map((item, i) => (
                        <motion.div
                          key={i}
                          style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.5 + i * 0.1 }}
                        >
                          <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: item.color }}></div>
                          <span style={{ opacity: 0.7 }}>{item.label} {item.value}%</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
                
                {currentChart.type === 'verticalBars' && (
                  <div className="visual-chart" style={{ padding: '10px 0' }}>
                    <svg viewBox="0 0 280 120" style={{ width: '100%', height: '120px' }}>
                      {currentChart.data.map((item, i) => {
                        const maxHeight = 165;
                        const height = (item.amount / maxHeight) * 80;
                        return (
                          <g key={i}>
                            <motion.rect
                              x={i * 40 + 10}
                              y={100 - height}
                              width="30"
                              height={height}
                              fill={item.color}
                              opacity="0.85"
                              rx="4"
                              initial={{ height: 0, y: 100 }}
                              animate={{ height, y: 100 - height }}
                              whileHover={{ 
                                opacity: 1, 
                                y: 100 - height - 2,
                                filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))',
                                transition: { duration: 0.2 }
                              }}
                              transition={{ delay: i * 0.1, duration: 0.6, ease: 'easeOut' }}
                              style={{ cursor: 'pointer' }}
                            />
                            <motion.text
                              x={i * 40 + 25}
                              y={95 - height}
                              textAnchor="middle"
                              fontSize="10"
                              fill="currentColor"
                              opacity="0.7"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 0.7 }}
                              transition={{ delay: 0.3 + i * 0.1 }}
                            >
                              ${item.amount}
                            </motion.text>
                          </g>
                        );
                      })}
                    </svg>
                    <div style={{ display: 'flex', justifyContent: 'space-around', fontSize: '10px', opacity: 0.6, marginTop: '4px' }}>
                      {currentChart.data.map((item, i) => (
                        <motion.span 
                          key={i}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 0.6 }}
                          transition={{ delay: 0.5 + i * 0.05 }}
                        >
                          {item.day}
                        </motion.span>
                      ))}
                    </div>
                  </div>
                )}
                
                {currentChart.type === 'budget' && (
                  <div className="visual-chart" style={{ padding: '10px 0' }}>
                    {currentChart.data.map((item, i) => {
                      const percent = (item.spent / item.budget) * 100;
                      const isOver = item.spent > item.budget;
                      return (
                        <motion.div
                          key={item.label}
                          style={{ marginBottom: '16px', fontSize: '11px', cursor: 'pointer' }}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          whileHover={{ x: 4, transition: { duration: 0.2 } }}
                          transition={{ delay: i * 0.1, duration: 0.5 }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', opacity: 0.7 }}>
                            <span>{item.label}</span>
                            <span style={{ fontWeight: 500, color: isOver ? '#ef4444' : 'inherit' }}>
                              ${item.spent} / ${item.budget}
                            </span>
                          </div>
                          <div style={{ position: 'relative', height: '8px', background: 'rgba(0,0,0,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                            <motion.div
                              style={{ 
                                position: 'absolute', 
                                left: 0, 
                                top: 0, 
                                height: '100%', 
                                background: isOver ? '#ef4444' : item.color, 
                                borderRadius: '4px',
                                boxShadow: `0 0 8px ${isOver ? '#ef444440' : item.color + '40'}`
                              }}
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(percent, 100)}%` }}
                              whileHover={{ height: '100%', boxShadow: `0 0 12px ${isOver ? '#ef444460' : item.color + '60'}` }}
                              transition={{ delay: 0.2 + i * 0.1, duration: 0.8, ease: 'easeOut' }}
                            />
                          </div>
                          <motion.div
                            style={{ fontSize: '10px', marginTop: '2px', opacity: 0.5 }}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.5 }}
                            transition={{ delay: 0.4 + i * 0.1 }}
                          >
                            {percent.toFixed(0)}% used
                          </motion.div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
