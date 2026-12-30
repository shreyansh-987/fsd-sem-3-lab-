import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import ChartContainer from './ChartContainer';
import api from '../../services/api';
import { Loader2 } from 'lucide-react';

export function HistogramCard({ fileId, numericColumns = [] }) {
  const [selectedNumCol, setSelectedNumCol] = useState(numericColumns[0] || '');
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (numericColumns.length > 0 && !selectedNumCol) {
      setSelectedNumCol(numericColumns[0]);
    }
  }, [numericColumns]);

  useEffect(() => {
    if (!fileId || !selectedNumCol) return;

    let isMounted = true;
    setLoading(true);

    api.getChartData(fileId, {
      type: 'distribution',
      column: selectedNumCol
    })
    .then(res => {
      if (isMounted && res.chart?.data) {
        setChartData(res.chart.data);
      }
    })
    .catch(err => {
      console.warn('Histogram data fetch error:', err);
    })
    .finally(() => {
      if (isMounted) setLoading(false);
    });

    return () => { isMounted = false; };
  }, [fileId, selectedNumCol]);

  if (numericColumns.length === 0) {
    return (
      <ChartContainer
        title="Numeric Distribution"
        subtitle="Histogram bucket density"
        badge="DISTRIBUTION"
        emptyMessage="No numeric columns available in this dataset for distribution charting."
      />
    );
  }

  const controls = (
    <select
      value={selectedNumCol}
      onChange={(e) => setSelectedNumCol(e.target.value)}
      className="px-2.5 py-1 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
      aria-label="Select Numeric Column"
    >
      {numericColumns.map(col => (
        <option key={col} value={col}>Column: {col}</option>
      ))}
    </select>
  );

  return (
    <ChartContainer
      title="Value Distribution & Density"
      subtitle={`Histogram frequency bins for ${selectedNumCol}`}
      badge="DISTRIBUTION"
      controls={controls}
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center p-8">
          <Loader2 className="w-6 h-6 text-cyan-400 animate-spin mb-2" />
          <span className="text-xs text-slate-400 font-mono">Calculating histogram bins...</span>
        </div>
      ) : chartData.length === 0 ? (
        <span className="text-xs text-slate-500 font-mono">No numeric entries found.</span>
      ) : (
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis 
                dataKey="binRange" 
                stroke="#64748b" 
                fontSize={10} 
                tickLine={false} 
                fontFamily="JetBrains Mono, monospace"
                angle={-20}
                textAnchor="end"
              />
              <YAxis 
                stroke="#64748b" 
                fontSize={10} 
                tickLine={false}
                fontFamily="JetBrains Mono, monospace"
                allowDecimals={false}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#0d121f', 
                  borderColor: 'rgba(6, 182, 212, 0.4)',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: '#f8fafc',
                  fontFamily: 'Inter, sans-serif'
                }}
                formatter={(val, name, props) => [`${val} rows (${props.payload.percentage}%)`, 'Observations']}
              />
              <Bar 
                dataKey="count" 
                name="Observations" 
                fill="#06b6d4" 
                radius={[6, 6, 0, 0]} 
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartContainer>
  );
}

export default HistogramCard;
