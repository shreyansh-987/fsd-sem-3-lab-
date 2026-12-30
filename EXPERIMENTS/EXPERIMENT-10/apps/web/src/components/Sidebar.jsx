import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Home, 
  Bot, 
  BarChart3, 
  FolderOpen, 
  TrendingUp, 
  FileText, 
  Settings, 
  Sparkles,
  X
} from 'lucide-react';

const NAV_ITEMS = [
  { name: 'Overview', path: '/', icon: Home },
  { name: 'AI Agent', path: '/agent', icon: Bot },
  { name: 'Data Analyzer', path: '/data-analyzer', icon: BarChart3 },
  { name: 'Files', path: '/files', icon: FolderOpen },
  { name: 'Analytics', path: '/analytics', icon: TrendingUp },
  { name: 'Reports', path: '/reports', icon: FileText },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`fixed top-0 left-0 bottom-0 z-50 w-64 bg-[#0d121f]/95 border-r border-slate-800/80 backdrop-blur-xl flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div>
          <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800/80">
            <NavLink to="/" className="flex items-center gap-2.5 group" onClick={onClose}>
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white shadow-glow-sm group-hover:scale-105 transition-transform duration-300">
                <Sparkles className="w-4 h-4 fill-white/20" />
              </div>
              <div className="flex flex-col">
                <span className="font-display font-bold text-lg tracking-wider text-white flex items-center gap-1.5">
                  ✦ ASTRAM
                </span>
                <span className="text-[10px] text-purple-400 font-mono tracking-widest uppercase -mt-0.5">
                  AI WORK AUTOMATION
                </span>
              </div>
            </NavLink>
            
            {/* Close button on mobile */}
            <button 
              onClick={onClose} 
              className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 font-mono">
              Main Menu
            </div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                      isActive
                        ? 'bg-gradient-to-r from-purple-600/20 to-indigo-600/10 text-purple-300 border border-purple-500/30 shadow-glow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className={`w-4 h-4 transition-colors ${
                        isActive ? 'text-purple-400' : 'text-slate-400 group-hover:text-slate-200'
                      }`} />
                      <span>{item.name}</span>
                      {isActive && (
                        <div className="absolute right-2.5 w-1.5 h-1.5 rounded-full bg-purple-400 shadow-[0_0_8px_#a855f7]" />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User Profile Footer */}
        <div className="p-4 border-t border-slate-800/80">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition-colors">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white text-xs ring-2 ring-purple-500/30">
              S
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-sm font-semibold text-slate-200 truncate">
                Shreyansh
              </span>
              <span className="text-xs text-purple-400/90 font-medium truncate">
                AI Builder
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
