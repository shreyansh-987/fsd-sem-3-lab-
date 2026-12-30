import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import ChartContainer from './ChartContainer';
import api from '../../services/api';
import { Loader2, Info } from 'lucide-react';

export function ScatterChartCard({ fileId, numericColumns = [] }) {
  const [colX, setColX] = useState(numericColumns[0] || '');
  const [colY, setColY] = useState(numericColumns[1] || numericColumns[0] || '');
  const [chartData, setChartData] = useState([]);
  const [correlation, setCorrelation] = useState(null);
  const [strength, setStrength] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (numericColumns.length >= 2) {
      if (!colX) setColX(numericColumns[0]);
      if (!colY) setColY(numericColumns[1]);
    } else if (numericColumns.length === 1) {
      if (!colX) setColX(numericColumns[0]);
      if (!colY) setColY(numericColumns[0]);
    }
  }, [numericColumns]);

  useEffect(() => {
    if (!fileId || !colX || !colY) return;

    let isMounted = true;
    setLoading(true);

    api.getChartData(fileId, {
      type: 'scatter',
      x: colX,
      y: colY
    })
    .then(res => {
      if (isMounted && res.chart) {
        setChartData(res.chart.data || []);
        setCorrelation(res.chart.correlation);
        setStrength(res.chart.strength);
      }
    })
    .catch(err => {
      console.warn('Scatter data fetch error:', err);
    })
    .finally(() => {
      if (isMounted) setLoading(false);
    });

    return () => { isMounted = false; };
  }, [fileId, colX, colY]);

  if (numericColumns.length < 2) {
    return (
      <ChartContainer
        title="Relationship Analysis"
        subtitle="Bivariate scatter plot"
        badge="SCATTER"
        emptyMessage="Requires at least 2 numeric columns in the dataset."
      />
    );
  }

  const controls = (
    <>
      <select
        value={colX}
        onChange={(e) => setColX(e.target.value)}
        className="px-2.5 py-1 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
        aria-label="Select X Axis"
      >
        {numericColumns.map(col => (
          <option key={col} value={col}>X: {col}</option>
        ))}
      </select>

      <select
        value={colY}
        onChange={(e) => setColY(e.target.value)}
        className="px-2.5 py-1 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
        aria-label="Select Y Axis"
      >
        {numericColumns.map(col => (
          <option key={col} value={col}>Y: {col}</option>
        ))}
      </select>
    </>
  );

  return (
    <ChartContainer
      title="Relationship Analysis (Bivariate)"
      subtitle={correlation !== null ? `Pearson r = ${correlation > 0 ? `+${correlation}` : correlation} (${strength || 'Calculated'})` : `Cross-feature scatter for ${colX} vs ${colY}`}
      badge="SCATTER"
      controls={controls}
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center p-8">
          <Loader2 className="w-6 h-6 text-indigo-400 animate-spin mb-2" />
          <span className="text-xs text-slate-400 font-mono">Mapping scatter coordinates...</span>
        </div>
      ) : chartData.length === 0 ? (
        <span className="text-xs text-slate-500 font-mono">No paired observation coordinates found.</span>
      ) : (
        <div className="w-full space-y-2">
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis 
                  dataKey="x" 
                  name={colX} 
                  stroke="#64748b" 
                  fontSize={10} 
                  tickLine={false}
                  fontFamily="JetBrains Mono, monospace"
                  tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                />
                <YAxis 
                  dataKey="y" 
                  name={colY} 
                  stroke="#64748b" 
                  fontSize={10} 
                  tickLine={false}
                  fontFamily="JetBrains Mono, monospace"
                  tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                />
                <Tooltip 
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{ 
                    backgroundColor: '#0d121f', 
                    borderColor: 'rgba(99, 102, 241, 0.4)',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    color: '#f8fafc',
                    fontFamily: 'JetBrains Mono, monospace'
                  }}
                  formatter={(val, name) => [val, name]}
                />
                <Scatter 
                  name={`${colX} vs ${colY}`} 
                  data={chartData} 
                  fill="#818cf8" 
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-sans px-1">
            <Info className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>Correlation indicates statistical association, not causation.</span>
          </div>
        </div>
      )}
    </ChartContainer>
  );
}

export default ScatterChartCard;
