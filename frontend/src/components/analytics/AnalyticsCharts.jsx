import React from 'react';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

// Custom Tooltip untuk Line & Bar Charts
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg shadow-lg p-3">
        <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
          {label}
        </p>
        {payload.map((entry, index) => (
          <p key={index} className="text-xs text-slate-600 dark:text-slate-300">
            <span style={{ color: entry.color }}>●</span> {entry.name}: {entry.value}
            {entry.dataKey === 'rate' && '%'}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// Custom Tooltip untuk Pie Chart
const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg shadow-lg p-3">
        <p className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
          {data.name}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Total: {data.value}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {data.payload.percent ? `${(data.payload.percent * 100).toFixed(1)}%` : ''}
        </p>
      </div>
    );
  }
  return null;
};

// ===== MONTHLY DEPOSITS CHART =====
export const MonthlyDepositsChart = ({ data }) => (
  <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 sm:p-6 transition-colors">
    <h3 className="text-base sm:text-lg font-bold text-slate-800 dark:text-white mb-4">
      Leads Baru per Bulan
    </h3>
    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" />
        <XAxis 
          dataKey="month" 
          tick={{ fill: '#64748b', fontSize: 12 }} 
          className="dark:fill-slate-400"
        />
        <YAxis 
          tick={{ fill: '#64748b', fontSize: 12 }} 
          className="dark:fill-slate-400"
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ color: '#64748b' }} />
        <Line 
          type="monotone" 
          dataKey="amount" 
          stroke="#3b82f6" 
          strokeWidth={2} 
          name="Jumlah Leads"
          dot={{ fill: '#3b82f6', r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

// ===== CONVERSION RATE CHART =====
export const ConversionRateChart = ({ data }) => (
  <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 sm:p-6 transition-colors">
    <h3 className="text-base sm:text-lg font-bold text-slate-800 dark:text-white mb-4">
      Conversion Rate per Bulan (%)
    </h3>
    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" />
        <XAxis 
          dataKey="month" 
          tick={{ fill: '#64748b', fontSize: 12 }}
          className="dark:fill-slate-400"
        />
        <YAxis 
          tick={{ fill: '#64748b', fontSize: 12 }}
          className="dark:fill-slate-400"
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ color: '#64748b' }} />
        <Line 
          type="monotone" 
          dataKey="rate" 
          stroke="#10b981" 
          strokeWidth={2} 
          name="Rate (%)"
          dot={{ fill: '#10b981', r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

// ===== PROFESSION CHART =====
export const ProfessionChart = ({ data }) => (
  <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 sm:p-6 transition-colors">
    <h3 className="text-base sm:text-lg font-bold text-slate-800 dark:text-white mb-4">
      Top 5 Profesi
    </h3>
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" />
        <XAxis 
          type="number" 
          tick={{ fill: '#64748b', fontSize: 12 }}
          className="dark:fill-slate-400"
        />
        <YAxis 
          type="category" 
          dataKey="profession" 
          width={100} 
          tick={{ fill: '#64748b', fontSize: 11 }}
          className="dark:fill-slate-400"
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="count" fill="#8b5cf6" name="Jumlah" radius={[0, 8, 8, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

// ===== INTEREST PIE CHART =====
export const RejectionChart = ({ data }) => {
  // Hitung total untuk persentase
  const total = data.reduce((sum, item) => sum + item.value, 0);
  
  // Custom label dengan dark mode support
  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        className="text-xs font-semibold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 sm:p-6 transition-colors">
      <h3 className="text-base sm:text-lg font-bold text-slate-800 dark:text-white mb-4">
        Distribusi Ketertarikan
      </h3>
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={renderCustomLabel}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomPieTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      
      {/* Legend Custom dengan Dark Mode */}
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {data.map((entry, index) => (
          <div key={index} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {entry.name}: {entry.value} leads
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};