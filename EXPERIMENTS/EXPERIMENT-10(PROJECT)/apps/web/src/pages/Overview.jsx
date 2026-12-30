import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  Upload, 
  ArrowRight, 
  FileSpreadsheet, 
  CheckCircle, 
  Lightbulb, 
  FileText,
  Search,
  TrendingUp,
  BarChart2,
  Bot,
  AlertTriangle,
  Layers,
  Play
} from 'lucide-react';
import StatCard from '../components/StatCard';
import QuickActionCard from '../components/QuickActionCard';
import RecentActivity from '../components/RecentActivity';
import TaskHistoryCard from '../components/TaskHistoryCard';
import api from '../services/api';
import { getTimeBasedGreeting, formatBytes, formatRelativeTime } from '../utils/formatters';
import { useDemo } from '../context/DemoContext';

export function Overview() {
  const navigate = useNavigate();
  const { startDemo, isSeeding } = useDemo();
  const [taskPrompt, setTaskPrompt] = useState('');
  const [stats, setStats] = useState({
    filesAnalyzed: 0,
    aiTasksCompleted: 0,
    insightsGenerated: 0,
    reportsCreated: 0,
  });
  const [activities, setActivities] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);
  const [latestDataset, setLatestDataset] = useState(null);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [statsRes, actRes, tasksRes, filesRes] = await Promise.allSettled([
          api.getDashboardStats(),
          api.getActivities(),
          api.getTasks(),
          api.getFiles()
        ]);

        if (statsRes.status === 'fulfilled' && statsRes.value?.data) {
          setStats(statsRes.value.data);
        }
        if (actRes.status === 'fulfilled' && actRes.value?.data) {
          setActivities(actRes.value.data);
        }
        if (tasksRes.status === 'fulfilled' && tasksRes.value?.data) {
          setRecentTasks(tasksRes.value.data);
        }
        if (filesRes.status === 'fulfilled' && filesRes.value?.data && filesRes.value.data.length > 0) {
          const firstFile = filesRes.value.data[0];
          // Eagerly fetch profile for first file
          api.getFileProfile(firstFile.id)
            .then(pRes => {
              if (pRes?.dataset) setLatestDataset(pRes.dataset);
            })
            .catch(() => {
              setLatestDataset({ file: firstFile });
            });
        }
      } catch (err) {
        console.warn('Dashboard data fetch fallback:', err);
      }
    }

    fetchDashboardData();
  }, []);

  const handleRunTask = (e) => {
    e.preventDefault();
    if (!taskPrompt.trim()) {
      navigate('/agent');
      return;
    }
    navigate(`/agent?task=${encodeURIComponent(taskPrompt.trim())}`);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hackathon Platform Mission & Value Proposition */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-950/60 via-slate-900/80 to-indigo-950/60 border border-purple-500/20 backdrop-blur-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Autonomous Intelligence
            </span>
            <span className="text-xs text-slate-400 font-mono">v1.0 Ready</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-white tracking-tight">
            ASTRAM AI — Intelligent Data & Work Automation Agent
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
            ASTRAM is an AI-assisted data intelligence and work automation platform that helps users upload datasets, analyze data, identify statistical anomalies, explore relationships, generate insights and create professional reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={() => navigate('/data-analyzer')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-glow-sm hover:shadow-glow-md transition-all"
          >
            <BarChart2 className="w-4 h-4" />
            <span>Analyze Dataset</span>
          </button>
          <button
            onClick={startDemo}
            disabled={isSeeding}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-purple-300 hover:text-white bg-slate-900/80 hover:bg-slate-800 border border-purple-500/30 transition-colors disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{isSeeding ? 'Seeding Demo...' : 'Launch Demo'}</span>
          </button>
        </div>
      </div>

      {/* Hero / Header Greeting */}
      <div>
        <h3 className="font-display font-bold text-xl sm:text-2xl text-white tracking-tight">
          {getTimeBasedGreeting('Shreyansh')}
        </h3>
        <p className="text-slate-400 text-sm mt-1 font-sans">
          Give ASTRAM a goal. Let AI do the work.
        </p>
      </div>

      {/* Large AI Command Box */}
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600/40 via-indigo-600/40 to-cyan-500/30 rounded-3xl blur-md opacity-50 group-hover:opacity-100 transition duration-500" />
        
        <form 
          onSubmit={handleRunTask} 
          className="relative glass-card rounded-2xl p-3.5 sm:p-4 border border-slate-700/80 bg-[#0d121f]/90 flex flex-col gap-3"
        >
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0 mt-1">
              <Sparkles className="w-4 h-4" />
            </div>
            <textarea
              rows={2}
              value={taskPrompt}
              onChange={(e) => setTaskPrompt(e.target.value)}
              placeholder="Ask ASTRAM to analyze data, find insights, create a report..."
              className="w-full bg-transparent border-0 text-slate-100 placeholder-slate-500 text-sm sm:text-base resize-none focus:outline-none focus:ring-0 leading-relaxed font-sans"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleRunTask(e);
                }
              }}
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                ASTRAM Engine v4.0
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/data-analyzer')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 hover:text-white transition-all"
              >
                <Upload className="w-3.5 h-3.5 text-slate-400" />
                <span>Upload File</span>
              </button>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-glow-sm hover:shadow-glow-md transition-all group/btn"
              >
                <span>Run Task</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Latest Dataset Telemetry Card */}
      {latestDataset ? (
        <div className="glass-card rounded-2xl p-5 border border-purple-500/30 bg-gradient-to-r from-purple-950/20 via-slate-900/60 to-indigo-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400">
                  Latest Dataset
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                  {latestDataset.file?.extension || 'CSV'}
                </span>
              </div>
              <h4 className="text-sm font-semibold text-slate-100 truncate mt-0.5" title={latestDataset.file?.originalName || latestDataset.file?.name}>
                {latestDataset.file?.originalName || latestDataset.file?.name}
              </h4>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 font-mono mt-1">
                <span>{latestDataset.overview?.rowCount?.toLocaleString() || latestDataset.file?.rowCount || 0} rows</span>
                <span>•</span>
                <span>{latestDataset.overview?.columnCount || latestDataset.file?.columnCount || 0} columns</span>
                <span>•</span>
                <span>{latestDataset.outliers?.length || 0} outlier column(s)</span>
                <span>•</span>
                <span>{latestDataset.dataQuality?.missingPercentage || 0}% missing</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => navigate(`/analytics?fileId=${latestDataset.file?.id}`)}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all"
            >
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>Open Analytics</span>
            </button>
            <button
              onClick={() => navigate(`/reports?dataset=${latestDataset.file?.id}`)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-glow-sm hover:shadow-glow-md transition-all"
            >
              <FileText className="w-4 h-4" />
              <span>Create Report</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="glass-card rounded-2xl p-5 border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-200">No datasets uploaded yet</h4>
              <p className="text-xs text-slate-400 mt-0.5">Upload your first CSV or XLSX dataset to unlock real-time visual analytics.</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/data-analyzer')}
            className="px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 rounded-xl shadow-glow-sm transition-all shrink-0"
          >
            Upload First Dataset
          </button>
        </div>
      )}

      {/* Quick Actions (4 Cards) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-base text-slate-200">
            Quick Actions
          </h3>
          <span className="text-xs text-slate-500 font-mono">Automate work with one click</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickActionCard
            title="Analyze Dataset"
            description="Upload CSV/Excel data and discover insights."
            icon={BarChart2}
            path="/data-analyzer"
            tag="DATA INGESTION"
            gradient="from-purple-500/10 to-indigo-500/5"
          />

          <QuickActionCard
            title="Find Anomalies"
            description="Detect unusual patterns in your data."
            icon={Search}
            path="/agent?goal=anomalies"
            tag="AI PATTERN SCAN"
            gradient="from-cyan-500/10 to-blue-500/5"
          />

          <QuickActionCard
            title="Generate Analytics"
            description="Create useful charts and statistics."
            icon={TrendingUp}
            path="/analytics"
            tag="VISUALIZATIONS"
            gradient="from-indigo-500/10 to-purple-500/5"
          />

          <QuickActionCard
            title="Create Report"
            description="Turn your analysis into a professional report."
            icon={FileText}
            path="/reports"
            tag="EXECUTIVE SUMMARY"
            gradient="from-emerald-500/10 to-cyan-500/5"
          />
        </div>
      </div>

      {/* Dashboard Statistics (4 KPI Cards) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-base text-slate-200">
            Dashboard Statistics
          </h3>
          <span className="text-xs text-slate-500 font-mono">Real-time metrics</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Files Analyzed"
            value={stats.filesAnalyzed}
            icon={FileSpreadsheet}
            changeText="Ready for analysis"
            color="purple"
          />
          <StatCard
            title="AI Tasks Completed"
            value={stats.aiTasksCompleted}
            icon={CheckCircle}
            changeText="Automations"
            color="cyan"
          />
          <StatCard
            title="Insights Generated"
            value={stats.insightsGenerated}
            icon={Lightbulb}
            changeText="Key takeaways"
            color="indigo"
          />
          <StatCard
            title="Reports Created"
            value={stats.reportsCreated}
            icon={FileText}
            changeText="Exported summaries"
            color="emerald"
          />
        </div>
      </div>

      {/* Recent AI Tasks Section */}
      {recentTasks.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-purple-400" />
              <h3 className="font-display font-semibold text-base text-slate-200">
                Recent AI Tasks
              </h3>
            </div>
            <span className="text-xs text-slate-500 font-mono">
              {recentTasks.length} {recentTasks.length === 1 ? 'task' : 'tasks'} recorded
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {recentTasks.slice(0, 4).map((task) => (
              <TaskHistoryCard key={task.id} task={task} />
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity Stream */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-base text-slate-200">
            Recent Activity
          </h3>
          <span className="text-xs text-slate-500 font-mono">Live execution log</span>
        </div>

        <RecentActivity activities={activities} />
      </div>
    </div>
  );
}

export default Overview;
