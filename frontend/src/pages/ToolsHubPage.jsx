import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, CheckCircle2, ShieldCheck, Calculator } from 'lucide-react';
import { TOOLS_LIST } from '../data/toolsData';

export default function ToolsHubPage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const categories = ['All', 'Age & Life Stage', 'Nutrition & Health', 'Genetics & Breeds', 'Veterinary & Medication'];

  const filteredTools = TOOLS_LIST.filter((tool) => {
    const matchesCategory = activeCategory === 'All' || tool.category === activeCategory;
    const matchesSearch =
      tool.name.toLowerCase().includes(search.toLowerCase()) ||
      tool.shortDescription.toLowerCase().includes(search.toLowerCase()) ||
      tool.category.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-600/20 text-brand-300 text-xs font-bold uppercase tracking-wider mb-4 border border-brand-500/40">
            <Calculator className="w-3.5 h-3.5 text-brand-400" />
            <span>Interactive Feline Veterinary Suite</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-[1.1]">
            Cat Health & Genetics{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-brand-400 to-indigo-300">
              Clinical Tools
            </span>
          </h1>

          <p className="mt-4 text-base sm:text-lg text-purple-200/70 leading-relaxed">
            Free, vet-calibrated calculators for feline life stages, daily nutrition, Mendelian coat genetics, kitten milestones, safe drug dosages, and surgical estimations.
          </p>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mt-8 pt-6 border-t border-purple-900/40 text-center">
            <div>
              <span className="text-2xl sm:text-3xl font-black text-white block">7</span>
              <span className="text-[11px] text-purple-300/70 uppercase tracking-wider font-semibold">Specialized Tools</span>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-black text-brand-400 block">100%</span>
              <span className="text-[11px] text-purple-300/70 uppercase tracking-wider font-semibold">Free & Instant</span>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-black text-emerald-400 block">AAHA/WSAVA</span>
              <span className="text-[11px] text-purple-300/70 uppercase tracking-wider font-semibold">Clinical Standards</span>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10 p-2 rounded-2xl glass-purple-card">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  activeCategory === cat
                    ? 'bg-brand-600 text-white shadow-md'
                    : 'text-purple-300 hover:text-white hover:bg-purple-900/30'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search tools by name, topic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-xs text-white placeholder-purple-400/50 focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>

        {/* Tools Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {filteredTools.map((tool) => (
            <div
              key={tool.id}
              onClick={() => navigate(tool.path)}
              className="glass-purple-card rounded-3xl overflow-hidden cursor-pointer group hover:scale-[1.02] hover:border-brand-500/70 transition-all duration-300 flex flex-col justify-between shadow-xl"
            >
              <div>
                {/* Image Header with Badge */}
                <div className="relative aspect-video w-full overflow-hidden bg-themeDark-950">
                  <img
                    src={tool.image}
                    alt={tool.name}
                    onError={(e) => {
                      e.currentTarget.src = '/tools/tool-cat-age.jpg';
                    }}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-themeDark-950/80 via-transparent to-transparent" />

                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-themeDark-950/80 backdrop-blur-md text-brand-300 border border-purple-800/60 shadow">
                    {tool.category}
                  </span>

                  <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-600/80 backdrop-blur-md text-white shadow">
                    {tool.badge}
                  </span>
                </div>

                {/* Content */}
                <div className="p-6 space-y-3">
                  <h3 className="text-xl font-bold text-white group-hover:text-brand-300 transition-colors">
                    {tool.name}
                  </h3>

                  <p className="text-xs text-purple-200/70 leading-relaxed line-clamp-2">
                    {tool.shortDescription}
                  </p>

                  {/* Bullet Highlights */}
                  <div className="space-y-1.5 pt-2 border-t border-purple-900/40">
                    {tool.features.slice(0, 2).map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-[11px] text-purple-300/80">
                        <CheckCircle2 className="w-3.5 h-3.5 text-brand-400 flex-shrink-0" />
                        <span className="truncate">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Button Footer */}
              <div className="p-6 pt-0">
                <Link
                  to={tool.path}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-500 shadow-md shadow-purple-600/30 group-hover:shadow-purple-600/50 transition-all duration-200"
                >
                  <span>Launch {tool.name}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Informational Bottom Callout */}
        <div className="glass-purple-card rounded-3xl p-8 sm:p-12 text-center space-y-4 max-w-4xl mx-auto">
          <ShieldCheck className="w-10 h-10 text-emerald-400 mx-auto" />
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Clinical Precision Backed by Veterinary Standards
          </h2>
          <p className="text-xs sm:text-sm text-purple-200/70 max-w-2xl mx-auto leading-relaxed">
            Every calculator in our feline suite is designed to align with published guidance from the American Animal Hospital Association (AAHA), American Association of Feline Practitioners (AAFP), and World Small Animal Veterinary Association (WSAVA).
          </p>
        </div>
      </div>
    </div>
  );
}
