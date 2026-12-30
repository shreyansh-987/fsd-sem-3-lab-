import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Cell 
} from 'recharts';
import ChartContainer from './ChartContainer';
import api from '../../services/api';
import { Loader2 } from 'lucide-react';

const COLORS = ['#8b5cf6', '#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#64748b'];

export function BarChartCard({ fileId, categoricalColumns = [], numericColumns = [] }) {
  const [selectedCatCol, setSelectedCatCol] = useState(categoricalColumns[0] || '');
  const [selectedMetric, setSelectedMetric] = useState('');
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (categoricalColumns.length > 0 && !selectedCatCol) {
      setSelectedCatCol(categoricalColumns[0]);
    }
  }, [categoricalColumns]);

  useEffect(() => {
    if (!fileId || !selectedCatCol) return;

    let isMounted = true;
    setLoading(true);

    api.getChartData(fileId, {
      type: 'category',
      column: selectedCatCol,
      metric: selectedMetric
    })
    .then(res => {
      if (isMounted && res.chart?.data) {
        setChartData(res.chart.data);
      }
    })
    .catch(err => {
      console.warn('Bar chart data fetch error:', err);
    })
    .finally(() => {
      if (isMounted) setLoading(false);
    });

    return () => { isMounted = false; };
  }, [fileId, selectedCatCol, selectedMetric]);

  if (categoricalColumns.length === 0) {
    return (
      <ChartContainer
        title="Category Analysis"
        subtitle="Distribution across segmented dimensions"
        badge="CATEGORICAL"
        emptyMessage="No categorical columns available in this dataset for category grouping."
      />
    );
  }

  const controls = (
    <>
      <select
        value={selectedCatCol}
        onChange={(e) => setSelectedCatCol(e.target.value)}
        className="px-2.5 py-1 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-purple-500 font-mono"
        aria-label="Select Category Column"
      >
        {categoricalColumns.map(col => (
          <option key={col} value={col}>Group: {col}</option>
        ))}
      </select>

      <select
        value={selectedMetric}
        onChange={(e) => setSelectedMetric(e.target.value)}
        className="px-2.5 py-1 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-purple-500 font-mono"
        aria-label="Select Aggregation Metric"
      >
        <option value="">Metric: Record Count</option>
        {numericColumns.map(col => (
          <option key={col} value={col}>Metric: Sum of {col}</option>
        ))}
      </select>
    </>
  );

  return (
    <ChartContainer
      title="Top Categories Breakdown"
      subtitle={`Segment analysis for ${selectedCatCol} (${selectedMetric ? `Sum of ${selectedMetric}` : 'Frequency'})`}
      badge="CATEGORICAL"
      controls={controls}
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center p-8">
          <Loader2 className="w-6 h-6 text-purple-400 animate-spin mb-2" />
          <span className="text-xs text-slate-400 font-mono">Aggregating category clusters...</span>
        </div>
      ) : chartData.length === 0 ? (
        <span className="text-xs text-slate-500 font-mono">No category observations found.</span>
      ) : (
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis 
                dataKey="category" 
                stroke="#64748b" 
                fontSize={10} 
                tickLine={false} 
                fontFamily="Inter, sans-serif"
                interval={0}
                angle={-20}
                textAnchor="end"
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
                  borderColor: 'rgba(99, 102, 241, 0.4)',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: '#f8fafc',
                  fontFamily: 'Inter, sans-serif'
                }}
              />
              <Bar dataKey="value" name={selectedMetric ? `Sum of ${selectedMetric}` : 'Record Count'} radius={[6, 6, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartContainer>
  );
}

export default BarChartCard;
