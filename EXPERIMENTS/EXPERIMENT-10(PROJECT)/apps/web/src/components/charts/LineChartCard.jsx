import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import ChartContainer from './ChartContainer';
import api from '../../services/api';
import { Loader2 } from 'lucide-react';

export function LineChartCard({ fileId, dateColumns = [], numericColumns = [] }) {
  const [selectedDateCol, setSelectedDateCol] = useState(dateColumns[0] || '');
  const [selectedMetric, setSelectedMetric] = useState(numericColumns[0] || '');
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (dateColumns.length > 0 && !selectedDateCol) {
      setSelectedDateCol(dateColumns[0]);
    }
    if (numericColumns.length > 0 && !selectedMetric) {
      setSelectedMetric(numericColumns[0]);
    }
  }, [dateColumns, numericColumns]);

  useEffect(() => {
    if (!fileId || !selectedDateCol) return;

    let isMounted = true;
    setLoading(true);

    api.getChartData(fileId, {
      type: 'timeseries',
      dateColumn: selectedDateCol,
      metric: selectedMetric
    })
    .then(res => {
      if (isMounted && res.chart?.data) {
        setChartData(res.chart.data);
      }
    })
    .catch(err => {
      console.warn('Line chart data fetch error:', err);
    })
    .finally(() => {
      if (isMounted) setLoading(false);
    });

    return () => { isMounted = false; };
  }, [fileId, selectedDateCol, selectedMetric]);

  if (dateColumns.length === 0) {
    return (
      <ChartContainer
        title="Trend Over Time"
        subtitle="Chronological sequence aggregation"
        badge="TIME-SERIES"
        emptyMessage="No date column available in this dataset for time-series analysis."
      />
    );
  }

  const controls = (
    <>
      <select
        value={selectedDateCol}
        onChange={(e) => setSelectedDateCol(e.target.value)}
        className="px-2.5 py-1 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-purple-500 font-mono"
        aria-label="Select Date Column"
      >
        {dateColumns.map(col => (
          <option key={col} value={col}>Date: {col}</option>
        ))}
      </select>

      {numericColumns.length > 0 && (
        <select
          value={selectedMetric}
          onChange={(e) => setSelectedMetric(e.target.value)}
          className="px-2.5 py-1 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-purple-500 font-mono"
          aria-label="Select Metric"
        >
          {numericColumns.map(col => (
            <option key={col} value={col}>Metric: {col}</option>
          ))}
        </select>
      )}
    </>
  );

  return (
    <ChartContainer
      title="Trend Over Time"
      subtitle={`Chronological progression of ${selectedMetric || 'records'} by ${selectedDateCol}`}
      badge="TIME-SERIES"
      controls={controls}
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center p-8">
          <Loader2 className="w-6 h-6 text-purple-400 animate-spin mb-2" />
          <span className="text-xs text-slate-400 font-mono">Aggregating temporal sequence...</span>
        </div>
      ) : chartData.length === 0 ? (
        <span className="text-xs text-slate-500 font-mono">No valid chronological entries found.</span>
      ) : (
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis 
                dataKey="date" 
                stroke="#64748b" 
                fontSize={10} 
                tickLine={false} 
                fontFamily="JetBrains Mono, monospace" 
              />
              <YAxis 
                stroke="#64748b" 
                fontSize={10} 
                tickLine={false}
                fontFamily="JetBrains Mono, monospace"
                tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#0d121f', 
                  borderColor: 'rgba(139, 92, 246, 0.4)',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: '#f8fafc',
                  fontFamily: 'Inter, sans-serif'
                }}
                itemStyle={{ color: '#c084fc' }}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                name={selectedMetric || 'Count'} 
                stroke="#a855f7" 
                strokeWidth={2.5} 
                dot={{ fill: '#8b5cf6', stroke: '#090d16', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#06b6d4', stroke: '#fff', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartContainer>
  );
}

export default LineChartCard;
