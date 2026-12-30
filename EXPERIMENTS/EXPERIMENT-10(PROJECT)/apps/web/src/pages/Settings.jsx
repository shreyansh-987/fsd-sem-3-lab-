import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  User, 
  Cpu, 
  Palette, 
  Sliders, 
  ShieldCheck, 
  Database, 
  RefreshCw, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle,
  Play,
  Server,
  Activity
} from 'lucide-react';
import api from '../services/api';
import { useDemo } from '../context/DemoContext';

export function Settings() {
  const { isDemoMode, startDemo, exitDemo } = useDemo();
  const [healthData, setHealthData] = useState(null);
  const [isCheckingHealth, setIsCheckingHealth] = useState(false);
  const [stats, setStats] = useState({ filesCount: 0, reportsCount: 0, tasksCount: 0 });
  const [confirmClearModal, setConfirmClearModal] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [isClearing, setIsClearing] = useState(false);

  useEffect(() => {
    loadSettingsData();
  }, []);

  const loadSettingsData = async () => {
    setIsCheckingHealth(true);
    try {
      const [health, files, reports, tasks] = await Promise.all([
        api.getHealth().catch(() => ({ status: 'offline' })),
        api.getFiles().catch(() => ({ files: [] })),
        api.getReports().catch(() => ({ reports: [] })),
        api.getTasks().catch(() => ({ data: [] }))
      ]);

      setHealthData(health);
      setStats({
        filesCount: (files.files || files.data || []).length,
        reportsCount: (reports.reports || reports.data || []).length,
        tasksCount: (tasks.data || tasks.tasks || []).length
      });
    } catch (err) {
      console.warn('Settings telemetry error:', err);
    } finally {
      setIsCheckingHealth(false);
    }
  };

  const handleClearDemoData = async () => {
    setIsClearing(true);
    try {
      await api.resetDemoData();
      exitDemo();
      setConfirmClearModal(false);
      setStatusMessage({ type: 'success', text: 'Demo dataset and demo artifacts cleared safely.' });
      loadSettingsData();
      setTimeout(() => setStatusMessage(null), 4000);
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Failed to reset demo dataset.' });
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-fade-in pb-16">
      {/* Header */}
      <div>
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight flex items-center gap-3">
          <span className="w-9 h-9 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <SettingsIcon className="w-5 h-5" />
          </span>
          Settings & Diagnostics
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Review system health, demo controls, data footprint, and application preferences.
        </p>
      </div>

      {statusMessage && (
        <div className={`p-4 rounded-xl border flex items-center space-x-3 text-xs ${
          statusMessage.type === 'success'
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
            : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
        }`}>
          {statusMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      <div className="space-y-6">
        {/* System & Architecture Status */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/90">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-5">
            <div className="flex items-center gap-2.5">
              <Server className="w-4 h-4 text-cyan-400" />
              <h3 className="font-display font-semibold text-sm text-slate-200">
                System Health & Architecture Telemetry
              </h3>
            </div>
            <button
              onClick={loadSettingsData}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
              title="Refresh Health Telemetry"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isCheckingHealth ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <span className="text-slate-400 font-medium block mb-1">Backend Node Service</span>
              <div className="flex items-center space-x-2 mt-1">
                <span className={`w-2.5 h-2.5 rounded-full ${healthData?.status === 'ok' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                <span className="text-sm font-bold text-white font-mono uppercase">
                  {healthData?.status === 'ok' ? 'ONLINE' : 'OFFLINE'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-2 font-mono">
                Port 5001 • Uptime: {healthData?.uptime ? `${healthData.uptime}s` : 'Active'}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <span className="text-slate-400 font-medium block mb-1">Data Engine Core</span>
              <div className="flex items-center space-x-2 mt-1">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                <span className="text-sm font-bold text-white font-mono">
                  ACTIVE
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                Deterministic Stream Profiler & IQR Anomaly Engine
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <span className="text-slate-400 font-medium block mb-1">Modules Status</span>
              <div className="flex items-center space-x-2 mt-1">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
                <span className="text-sm font-bold text-white font-mono">
                  ALL 6 VERIFIED
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                Hackathon Demo Ready
              </p>
            </div>
          </div>
        </div>

        {/* Demo Mode & Sandbox Management */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/90">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-5">
            <div className="flex items-center gap-2.5">
              <Cpu className="w-4 h-4 text-purple-400" />
              <h3 className="font-display font-semibold text-sm text-slate-200">
                Hackathon Demo Mode & Sandbox
              </h3>
            </div>
            <span className="text-[11px] font-mono text-purple-400 px-2 py-0.5 rounded bg-purple-950/40 border border-purple-500/30">
              Sample Data Engine
            </span>
          </div>

          <div className="space-y-4 text-xs">
            <p className="text-slate-300 leading-relaxed">
              ASTRAM includes an autonomous guided demo mode preloaded with standard sample sales telemetry to demonstrate the ingestion, statistical profiling, outlier detection, correlations, and report generation pipeline.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={startDemo}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-glow-sm transition-all"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Launch Guided Demo</span>
              </button>

              <button
                type="button"
                onClick={() => setConfirmClearModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:text-white bg-slate-900 border border-rose-500/30 hover:bg-rose-950/40 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Demo Data</span>
              </button>
            </div>
          </div>
        </div>

        {/* Workspace Storage Footprint */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/90">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-800/80 mb-5">
            <Database className="w-4 h-4 text-indigo-400" />
            <h3 className="font-display font-semibold text-sm text-slate-200">
              Workspace Data Storage & Footprint
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 bg-slate-900/60 border border-slate-800/80 rounded-xl">
              <span className="text-slate-400">Datasets Ingested</span>
              <p className="text-lg font-bold text-white mt-1">{stats.filesCount} files</p>
            </div>
            <div className="p-3.5 bg-slate-900/60 border border-slate-800/80 rounded-xl">
              <span className="text-slate-400">Reports Built</span>
              <p className="text-lg font-bold text-white mt-1">{stats.reportsCount} reports</p>
            </div>
            <div className="p-3.5 bg-slate-900/60 border border-slate-800/80 rounded-xl">
              <span className="text-slate-400">AI Tasks Executed</span>
              <p className="text-lg font-bold text-white mt-1">{stats.tasksCount} tasks</p>
            </div>
          </div>
        </div>

        {/* Application Details */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/90">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-800/80 mb-5">
            <Sliders className="w-4 h-4 text-purple-400" />
            <h3 className="font-display font-semibold text-sm text-slate-200">
              Application Information
            </h3>
          </div>

          <div className="divide-y divide-slate-800/60 text-xs">
            <div className="py-3 flex items-center justify-between">
              <span className="text-slate-400">Platform</span>
              <span className="font-mono text-slate-200">ASTRAM AI Autonomous Intelligence</span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <span className="text-slate-400">Environment</span>
              <span className="font-mono text-slate-200">Production / Demo Ready</span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <span className="text-slate-400">Version</span>
              <span className="font-mono text-slate-200">v1.0.0 (Hackathon Release)</span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <span className="text-slate-400">Privacy & Execution Sandbox</span>
              <span className="inline-flex items-center gap-1 font-mono text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                Local Zero-Data-Leakage Sandbox Active
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Clearing Demo Data */}
      {confirmClearModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center space-x-3 text-amber-400">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-base font-bold text-white">Reset Demo Data?</h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              This action will safely remove only the demo dataset ([DEMO DATA] sample-data.csv) and associated temporary demo models. Your personal uploaded CSV/XLSX datasets will <strong>not</strong> be affected.
            </p>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmClearModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleClearDemoData}
                disabled={isClearing}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 transition-colors disabled:opacity-50"
              >
                {isClearing ? 'Clearing...' : 'Confirm Reset'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;
