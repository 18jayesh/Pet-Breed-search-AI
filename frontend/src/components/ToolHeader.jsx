import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, ArrowLeft, Sparkles } from 'lucide-react';
import { TOOLS_LIST } from '../data/toolsData';

export default function ToolHeader({ currentToolId, title, category, badge, description }) {
  const navigate = useNavigate();

  return (
    <div className="mb-8">
      {/* Breadcrumb & Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-purple-900/30">
        <div className="flex items-center gap-2 text-xs font-semibold text-purple-300/80">
          <Link to="/" className="hover:text-white transition">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 text-purple-500" />
          <Link to="/tools" className="hover:text-white transition">Cat Tools</Link>
          <ChevronRight className="w-3.5 h-3.5 text-purple-500" />
          <span className="text-white font-bold truncate max-w-[200px] sm:max-w-none">{title}</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Quick tool switcher */}
          <div className="relative inline-block">
            <select
              value={currentToolId}
              onChange={(e) => navigate(e.target.value)}
              className="text-xs bg-themeDark-950 border border-purple-800/60 rounded-xl px-3 py-1.5 text-purple-200 focus:outline-none focus:border-brand-500 cursor-pointer"
            >
              <option disabled value="">Switch to Another Tool...</option>
              {TOOLS_LIST.map((t) => (
                <option key={t.id} value={t.path}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <Link
            to="/tools"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-900/40 hover:bg-purple-800/60 border border-purple-700/50 text-xs font-bold text-purple-200 hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">All Tools</span>
          </Link>
        </div>
      </div>

      {/* Tool Hero Header */}
      <div className="mt-6 text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-600/20 border border-brand-500/40 text-brand-300 text-xs font-black uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{category} • {badge}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
          {title}
        </h1>

        <p className="text-sm sm:text-base text-purple-200/70 leading-relaxed max-w-2xl mx-auto">
          {description}
        </p>
      </div>
    </div>
  );
}
