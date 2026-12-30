import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Bell, Menu, Sparkles, RefreshCw, AlertCircle, Play } from 'lucide-react';
import api from '../services/api';
import { useDemo } from '../context/DemoContext';

const ROUTE_TITLES = {
  '/': 'Overview',
  '/agent': 'AI Agent',
  '/data-analyzer': 'Data Analyzer',
  '/files': 'Files',
  '/analytics': 'Analytics',
  '/reports': 'Reports',
  '/settings': 'Settings'
};

export function Navbar({ onOpenMobileSidebar }) {
  const location = useLocation();
  const pageTitle = ROUTE_TITLES[location.pathname] || 'Dashboard';
  const { isDemoMode, startDemo, isSeeding } = useDemo();

  const [isOnline, setIsOnline] = useState(true);
  const [checkingHealth, setCheckingHealth] = useState(false);

  const checkStatus = async () => {
    setCheckingHealth(true);
    try {
      const res = await api.getHealth();
      setIsOnline(res && (res.status === 'ok' || res.success));
    } catch (err) {
      setIsOnline(false);
    } finally {
      setCheckingHealth(false);
    }
  };

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 20000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#090d16]/80 backdrop-blur-xl border-b border-slate-800/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/80 transition-colors"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2.5">
          <h1 className="font-display font-semibold text-lg text-slate-100">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Middle: Search */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search datasets, tasks, reports... (Press /)"
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-900/80 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/30 transition-all"
          />
        </div>
      </div>

      {/* Right: Demo Button, AI Status & Notifications */}
      <div className="flex items-center gap-3">
        {/* Launch Demo CTA button */}
        {!isDemoMode && (
          <button
            type="button"
            onClick={startDemo}
            disabled={isSeeding}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-glow-sm transition-all disabled:opacity-50"
            title="Launch Guided Hackathon Demo"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>{isSeeding ? 'Seeding...' : 'Launch Demo'}</span>
          </button>
        )}

        {/* AI System Online / Offline Status Badge */}
        {isOnline ? (
          <div 
            onClick={checkStatus}
            className="cursor-pointer flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-xs font-semibold tracking-wide shadow-[0_0_12px_rgba(16,185,129,0.15)] hover:bg-emerald-900/30 transition-colors"
            title="Click to check server health"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-mono text-[11px] tracking-wider uppercase">
              AI SYSTEM ONLINE
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={checkStatus}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-950/40 border border-rose-500/40 text-rose-400 text-xs font-semibold tracking-wide shadow-[0_0_12px_rgba(244,63,94,0.15)] hover:bg-rose-900/40 transition-colors"
            title="Backend unreachable. Click to retry."
          >
            <span className="relative flex h-2 w-2">
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
            </span>
            <span className="font-mono text-[11px] tracking-wider uppercase">
              BACKEND OFFLINE
            </span>
            <RefreshCw className={`w-3 h-3 ${checkingHealth ? 'animate-spin' : ''}`} />
          </button>
        )}

        {/* Notifications Icon */}
        <button 
          className="relative p-2 text-slate-400 hover:text-slate-200 rounded-xl hover:bg-slate-800/60 transition-colors hidden sm:block"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-purple-500 ring-2 ring-[#090d16]" />
        </button>
      </div>
    </header>
  );
}

export default Navbar;
