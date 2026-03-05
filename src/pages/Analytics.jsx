import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { analyticsAPI } from '../services/api';
import { formatCurrency } from '../utils/helpers';
import './Analytics.css';

function Analytics() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversation, setConversation] = useState([]);
  const [error, setError] = useState('');
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);

  const rollingPrompts = [
    'Insights about expenses',
    'Insights about income',
    'Spending patterns',
    'Budget analysis'
  ];

  useEffect(() => {
    if (conversation.length === 0) {
      const interval = setInterval(() => {
        setCurrentPromptIndex((prev) => (prev + 1) % rollingPrompts.length);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [conversation.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (query.length < 5) return;

    const userMessage = {
      type: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };

    setConversation(prev => [...prev, userMessage]);
    setQuery('');
    setLoading(true);
    setError('');

    try {
      const res = await analyticsAPI.query(query);
      const aiMessage = {
        type: 'ai',
        data: res.data,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      };
      setConversation(prev => [...prev, aiMessage]);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const suggestions = [
    'Show my spending by category this month',
    'What are my top 5 expenses?',
    'Compare income vs expenses',
    'Show spending trends over time'
  ];

  return (
    <motion.div className="page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Ask questions about your finances</p>
        </div>
      </div>

      <div className="analytics-container">
        <div className="conversation-container">
          {conversation.map((message, index) => (
              <motion.div
                key={index}
                className={`message-bubble ${message.type}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="message-avatar">
                  {message.type === 'user' ? 'You' : 'AI'}
                </div>
                <div className="message-content">
                  {message.type === 'user' ? (
                    <div className="message-text">{message.text}</div>
                  ) : (
                    <div className="message-text">
                      {message.data.summary && (
                        <div className="result-summary">{message.data.summary}</div>
                      )}

                      {message.data.data && (
                        <div className="analytics-result">
                          {(message.data.data.total_expenses > 0 || message.data.data.total_income > 0) && (
                            <div className="data-metrics">
                              {message.data.data.total_expenses > 0 && (
                                <div className="data-metric">
                                  <span className="data-label">Expenses</span>
                                  <span className="data-value expense">{formatCurrency(message.data.data.total_expenses)}</span>
                                </div>
                              )}
                              {message.data.data.total_income > 0 && (
                                <div className="data-metric">
                                  <span className="data-label">Income</span>
                                  <span className="data-value income">{formatCurrency(message.data.data.total_income)}</span>
                                </div>
                              )}
                              {message.data.data.total_expenses > 0 && message.data.data.total_income > 0 && (
                                <div className="data-metric">
                                  <span className="data-label">Balance</span>
                                  <span className={`data-value ${message.data.data.total_income - message.data.data.total_expenses >= 0 ? 'income' : 'expense'}`}>
                                    {formatCurrency(message.data.data.total_income - message.data.data.total_expenses)}
                                  </span>
                                </div>
                              )}
                            </div>
                          )}

                          {message.data.data.daily_summary && (
                            <div className="daily-summary">
                              <div className="breakdown-subtitle">Day-to-Day Summary</div>
                              <div className="daily-items">
                                {Object.entries(message.data.data.daily_summary)
                                  .sort(([a], [b]) => new Date(b) - new Date(a))
                                  .slice(0, 7)
                                  .map(([date, data]) => (
                                    <div key={date} className="daily-item">
                                      <div className="daily-date">{new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                                      <div className="daily-amounts">
                                        {data.expenses > 0 && <span className="daily-expense">-{formatCurrency(data.expenses)}</span>}
                                        {data.income > 0 && <span className="daily-income">+{formatCurrency(data.income)}</span>}
                                      </div>
                                      <div className="daily-net" style={{ color: (data.income - data.expenses) >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                                        {formatCurrency(data.income - data.expenses)}
                                      </div>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          )}

                          {message.data.data.top_transactions && (
                            <div style={{ marginTop: '16px' }}>
                              <div className="breakdown-subtitle">Top Transactions</div>
                              <div className="breakdown-items">
                                {message.data.data.top_transactions.slice(0, 5).map((txn, idx) => (
                                  <div key={idx} className="breakdown-item">
                                    <div className="breakdown-item-header">
                                      <span className="breakdown-category">{txn.category || txn.description}</span>
                                      <span className="breakdown-amount">{formatCurrency(txn.amount)}</span>
                                    </div>
                                    {txn.date && (
                                      <span className="breakdown-percentage">{new Date(txn.date).toLocaleDateString()}</span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {message.data.data.expenses && Object.keys(message.data.data.expenses).length > 0 && (
                            <div>
                              <div className="breakdown-subtitle">Expenses by Category</div>
                              <div className="breakdown-items">
                                {Object.entries(message.data.data.expenses)
                                  .sort(([, a], [, b]) => b - a)
                                  .slice(0, 5)
                                  .map(([category, amount]) => {
                                    const percentage = message.data.data.total_expenses > 0 
                                      ? (amount / message.data.data.total_expenses * 100).toFixed(1) 
                                      : 0;
                                    return (
                                      <div key={category} className="breakdown-item">
                                        <div className="breakdown-item-header">
                                          <span className="breakdown-category">{category}</span>
                                          <span className="breakdown-amount">{formatCurrency(amount)}</span>
                                        </div>
                                        <div className="breakdown-bar">
                                          <div className="breakdown-bar-fill" style={{ width: `${percentage}%` }}></div>
                                        </div>
                                        <span className="breakdown-percentage">{percentage}%</span>
                                      </div>
                                    );
                                  })}
                              </div>
                            </div>
                          )}

                          {message.data.data.income && Object.keys(message.data.data.income).length > 0 && (
                            <div style={{ marginTop: '16px' }}>
                              <div className="breakdown-subtitle">Income by Category</div>
                              <div className="breakdown-items">
                                {Object.entries(message.data.data.income)
                                  .sort(([, a], [, b]) => b - a)
                                  .slice(0, 5)
                                  .map(([category, amount]) => {
                                    const percentage = message.data.data.total_income > 0 
                                      ? (amount / message.data.data.total_income * 100).toFixed(1) 
                                      : 0;
                                    return (
                                      <div key={category} className="breakdown-item">
                                        <div className="breakdown-item-header">
                                          <span className="breakdown-category">{category}</span>
                                          <span className="breakdown-amount">{formatCurrency(amount)}</span>
                                        </div>
                                        <div className="breakdown-bar">
                                          <div className="breakdown-bar-fill income" style={{ width: `${percentage}%` }}></div>
                                        </div>
                                        <span className="breakdown-percentage">{percentage}%</span>
                                      </div>
                                    );
                                  })}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  <div className="message-time">{message.timestamp}</div>
                </div>
              </motion.div>
          ))}

          {loading && (
            <motion.div
              className="message-bubble ai"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="message-avatar">AI</div>
              <div className="message-content">
                <div className="message-text">Analyzing your data...</div>
              </div>
            </motion.div>
          )}
        </div>

        <div className="analytics-query">
          {conversation.length === 0 && (
            <div className="rolling-prompt-header">
              <span className="prompt-prefix">Ask me about</span>
              <motion.span
                key={currentPromptIndex}
                className="prompt-text"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                {rollingPrompts[currentPromptIndex]}
              </motion.span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="query-form">
            <input
              type="text"
              className="query-input"
              placeholder="Ask about your spending..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              disabled={loading}
            />
            <button type="submit" className="query-submit" disabled={loading || query.length < 5}>
              {loading ? 'Sending...' : (
                <>
                  <Send size={16} />
                  Send
                </>
              )}
            </button>
          </form>

          {conversation.length === 0 && (
            <div className="query-suggestions">
              <span className="suggestions-label">Try asking:</span>
              {suggestions.map((suggestion, i) => (
                <button
                  key={i}
                  className="suggestion-chip"
                  onClick={() => setQuery(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
    </motion.div>
  );
}

export default Analytics;
