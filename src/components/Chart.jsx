import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, ScatterChart, Scatter, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion } from 'framer-motion';
import './Chart.css';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#6366f1', '#f43f5e'];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <motion.div
      className="chart-tooltip"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {label && <div className="tooltip-label">{label}</div>}
      {payload.map((entry, index) => (
        <div key={index} className="tooltip-value">
          <span className="tooltip-name">{entry.name || entry.payload?.name}:</span>
          <span className="tooltip-amount">₹{(entry.value || entry.payload?.value)?.toFixed(2)}</span>
        </div>
      ))}
    </motion.div>
  );
}

function Chart({ type = 'line', data, title, loading = false, activeLines = { income: true, expense: true }, selectedCategory = null, onCategoryClick = () => {}, dataKey = 'value', color = '#3b82f6', children }) {
  if (loading) {
    return (
      <div className="chart-container skeleton">
        <div className="skeleton-title"></div>
        <div className="skeleton-chart"></div>
      </div>
    );
  }

  return (
    <motion.div
      className="chart-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {title && <h3 className="chart-title">{title}</h3>}
      {children && <div style={{ marginBottom: '16px' }}>{children}</div>}
      
      <ResponsiveContainer width="100%" height={300}>
        {type === 'cashflow' && (
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="date" 
              stroke="var(--color-text-tertiary)"
              style={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="var(--color-text-tertiary)"
              style={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--color-border)', strokeWidth: 1 }} />
            {activeLines.income && (
              <Area 
                type="monotone" 
                dataKey="income" 
                stroke="#10b981" 
                strokeWidth={2}
                fill="url(#colorIncome)"
                animationDuration={800}
              />
            )}
            {activeLines.expense && (
              <Area 
                type="monotone" 
                dataKey="expense" 
                stroke="#ef4444" 
                strokeWidth={2}
                fill="url(#colorExpense)"
                animationDuration={800}
              />
            )}
          </AreaChart>
        )}

        {type === 'radar' && (
          <RadarChart data={data}>
            <defs>
              <linearGradient id="radarGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.3}/>
              </linearGradient>
            </defs>
            <PolarGrid stroke="var(--color-border)" />
            <PolarAngleAxis 
              dataKey="name" 
              stroke="var(--color-text-secondary)"
              style={{ fontSize: 12, fontWeight: 500 }}
            />
            <PolarRadiusAxis 
              stroke="var(--color-text-tertiary)"
              style={{ fontSize: 11 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Radar 
              dataKey="value" 
              stroke="#3b82f6" 
              fill="url(#radarGradient)" 
              fillOpacity={0.6}
              strokeWidth={2}
              animationDuration={800}
              dot={(props) => {
                const { cx, cy, payload } = props;
                const isSelected = payload.name === selectedCategory;
                return (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 6 : 4}
                    fill="#3b82f6"
                    stroke="#fff"
                    strokeWidth={2}
                    style={{
                      filter: isSelected ? 'drop-shadow(0 4px 12px rgba(59,130,246,0.5))' : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onClick={() => onCategoryClick(payload.name === selectedCategory ? null : payload.name)}
                  />
                );
              }}
            />
          </RadarChart>
        )}

        {type === 'scatter' && (
          <ScatterChart>
            <defs>
              <linearGradient id="scatterGradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="50%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>
            <XAxis 
              type="category"
              dataKey="name" 
              stroke="var(--color-text-tertiary)"
              style={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              type="number"
              dataKey="value"
              stroke="var(--color-text-tertiary)"
              style={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <ZAxis range={[400, 1000]} />
            <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
            <Scatter 
              data={data} 
              fill="url(#scatterGradient)"
              animationDuration={800}
              onClick={(entry) => onCategoryClick(entry.name === selectedCategory ? null : entry.name)}
              shape={(props) => {
                const { cx, cy, fill } = props;
                const isSelected = props.payload.name === selectedCategory;
                return (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 12 : 8}
                    fill={fill}
                    style={{
                      filter: isSelected ? 'drop-shadow(0 4px 12px rgba(0,0,0,0.3))' : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      opacity: isSelected ? 1 : 0.8
                    }}
                  />
                );
              }}
            />
          </ScatterChart>
        )}

        {type === 'pie' && (
          <PieChart>
            <defs>
              {COLORS.map((color, i) => (
                <linearGradient key={`gradient-${i}`} id={`pieGradient${i}`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={1}/>
                  <stop offset="100%" stopColor={color} stopOpacity={0.7}/>
                </linearGradient>
              ))}
            </defs>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ payload, percent }) => `${payload.name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={110}
              innerRadius={70}
              paddingAngle={3}
              dataKey="value"
              nameKey="name"
              animationDuration={1000}
              animationBegin={0}
              onClick={(entry) => onCategoryClick(entry.payload?.name === selectedCategory ? null : entry.payload?.name)}
              onMouseEnter={(_, index) => {
                const element = document.querySelector(`[name="pie-${index}"]`);
                if (element) {
                  element.style.transform = 'scale(1.05)';
                  element.style.transition = 'all 0.3s ease';
                }
              }}
              onMouseLeave={(_, index) => {
                const element = document.querySelector(`[name="pie-${index}"]`);
                if (element) {
                  element.style.transform = 'scale(1)';
                }
              }}
            >
              {data.map((entry, index) => {
                const isSelected = entry.name === selectedCategory;
                return (
                  <Cell 
                    key={`cell-${index}`}
                    fill={`url(#pieGradient${index % COLORS.length})`}
                    style={{
                      filter: isSelected 
                        ? 'drop-shadow(0 8px 16px rgba(0,0,0,0.3)) brightness(1.1)' 
                        : 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
                      cursor: 'pointer',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      transformOrigin: 'center',
                      opacity: selectedCategory && !isSelected ? 0.4 : 1
                    }}
                  />
                );
              })}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        )}

        {type === 'area' && (
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`color${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={color} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="date" 
              stroke="var(--color-text-tertiary)"
              style={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="var(--color-text-tertiary)"
              style={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--color-border)', strokeWidth: 1 }} />
            <Area 
              type="monotone" 
              dataKey={dataKey} 
              stroke={color} 
              strokeWidth={2}
              fill={`url(#color${dataKey})`}
              animationDuration={800}
            />
          </AreaChart>
        )}

        {type === 'line' && (
          <LineChart data={data}>
            <XAxis 
              dataKey="name" 
              stroke="var(--color-text-tertiary)"
              style={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="var(--color-text-tertiary)"
              style={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--color-border)', strokeWidth: 1 }} />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke="var(--color-text-primary)" 
              strokeWidth={2}
              dot={{ fill: 'var(--color-text-primary)', r: 4 }}
              activeDot={{ r: 6 }}
              animationDuration={800}
            />
          </LineChart>
        )}

        {type === 'bar' && (
          <BarChart data={data}>
            <XAxis 
              dataKey="name" 
              stroke="var(--color-text-tertiary)"
              style={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="var(--color-text-tertiary)"
              style={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
            {data.map((entry, index) => (
              <Bar 
                key={`bar-${index}`}
                dataKey="value" 
                fill={COLORS[index % COLORS.length]}
                radius={[8, 8, 0, 0]}
                animationDuration={800}
              />
            ))}
          </BarChart>
        )}
      </ResponsiveContainer>
    </motion.div>
  );
}

export default Chart;
