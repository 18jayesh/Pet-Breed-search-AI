import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, CheckCircle2, ShieldCheck, Calculator, Dog, Cat, Sparkles } from 'lucide-react';
import { TOOLS_LIST, CAT_TOOLS_LIST, DOG_TOOLS_LIST } from '../data/toolsData';

export default function ToolsHubPage() {
  const [petFilter, setPetFilter] = useState('all'); // 'all' | 'dog' | 'cat'
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  // Dynamic categories depending on petFilter
  const categories = useMemo(() => {
    return ['All', 'Age & Life Stage', 'Nutrition & Health', 'Genetics & Breeds', 'Veterinary & Medication', 'Care & Finance'];
  }, []);

  const filteredTools = useMemo(() => {
    return TOOLS_LIST.filter((tool) => {
      const matchesPet = petFilter === 'all' || tool.petType === petFilter;
      const matchesCategory = activeCategory === 'All' || tool.category === activeCategory;
      const matchesSearch =
        tool.name.toLowerCase().includes(search.toLowerCase()) ||
        tool.shortDescription.toLowerCase().includes(search.toLowerCase()) ||
        tool.category.toLowerCase().includes(search.toLowerCase());
      return matchesPet && matchesCategory && matchesSearch;
    });
  }, [petFilter, activeCategory, search]);

  const dogCount = DOG_TOOLS_LIST.length;
  const catCount = CAT_TOOLS_LIST.length;
  const totalCount = TOOLS_LIST.length;

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-600/20 text-brand-300 text-xs font-bold uppercase tracking-wider mb-4 border border-brand-500/40">
            <Calculator className="w-3.5 h-3.5 text-brand-400" />
            <span>
              {petFilter === 'dog'
                ? 'Interactive Canine Clinical Suite'
                : petFilter === 'cat'
                ? 'Interactive Feline Clinical Suite'
                : 'All Dog & Cat Veterinary Tools'}
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-[1.1]">
            {petFilter === 'dog' ? (
              <>
                Dog Health & Breed{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-brand-400 to-orange-300">
                  Clinical Tools
                </span>
              </>
            ) : petFilter === 'cat' ? (
              <>
                Cat Health & Genetics{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-brand-400 to-indigo-300">
                  Clinical Tools
                </span>
              </>
            ) : (
              <>
                Pet Health & Genetics{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-brand-400 to-indigo-300">
                  Clinical Tools Hub
                </span>
              </>
            )}
          </h1>

          <p className="mt-4 text-base sm:text-lg text-purple-200/70 leading-relaxed">
            {petFilter === 'dog'
              ? 'Free, vet-calibrated canine calculators for weight-based age, WSAVA daily calories, coat color genetics, puppy growth prediction, safe Benadryl dosages, breed sizes, and lifetime budget planning.'
              : petFilter === 'cat'
              ? 'Free, vet-calibrated feline calculators for life stages, daily nutrition, Mendelian coat genetics, kitten milestones, safe drug dosages, and surgical estimations.'
              : 'Free, vet-calibrated clinical tools and calculators engineered for dog and cat parents, breeders, and veterinarians.'}
          </p>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mt-8 pt-6 border-t border-purple-900/40 text-center">
            <div>
              <span className="text-2xl sm:text-3xl font-black text-white block">
                {petFilter === 'dog' ? dogCount : petFilter === 'cat' ? catCount : totalCount}
              </span>
              <span className="text-[11px] text-purple-300/70 uppercase tracking-wider font-semibold">Specialized Tools</span>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-black text-brand-400 block">100%</span>
              <span className="text-[11px] text-purple-300/70 uppercase tracking-wider font-semibold">Free & Instant</span>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-black text-emerald-400 block">AVMA/WSAVA</span>
              <span className="text-[11px] text-purple-300/70 uppercase tracking-wider font-semibold">Clinical Standards</span>
            </div>
          </div>
        </div>

        {/* PRIMARY DOG / CAT TAB SWITCHER */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex p-1.5 rounded-2xl bg-themeDark-950/90 border border-purple-800/60 shadow-2xl backdrop-blur-md">
            <button
              type="button"
              onClick={() => {
                setPetFilter('dog');
                setActiveCategory('All');
              }}
              className={`flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-black transition-all duration-200 ${
                petFilter === 'dog'
                  ? 'bg-gradient-to-r from-amber-500 to-brand-600 text-white shadow-lg shadow-brand-500/30 scale-105'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/30'
              }`}
            >
              <Dog className="w-5 h-5" />
              <span>🐶 Dog Tools</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${petFilter === 'dog' ? 'bg-white/20 text-white' : 'bg-purple-900/60 text-purple-300'}`}>
                {dogCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPetFilter('cat');
                setActiveCategory('All');
              }}
              className={`flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-black transition-all duration-200 ${
                petFilter === 'cat'
                  ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30 scale-105'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/30'
              }`}
            >
              <Cat className="w-5 h-5" />
              <span>🐱 Cat Tools</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${petFilter === 'cat' ? 'bg-white/20 text-white' : 'bg-purple-900/60 text-purple-300'}`}>
                {catCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPetFilter('all');
                setActiveCategory('All');
              }}
              className={`hidden sm:flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all duration-200 ${
                petFilter === 'all'
                  ? 'bg-purple-800 text-white shadow-md'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/30'
              }`}
            >
              <span>🐾 All Tools</span>
              <span className="text-xs px-1.5 py-0.5 rounded-full bg-purple-950/80 text-purple-300">
                {totalCount}
              </span>
            </button>
          </div>
        </div>

        {/* Filter Bar (Categories & Search) */}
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
                      e.currentTarget.src = tool.petType === 'dog' ? '/tools/tool-dog-age.jpg' : '/tools/tool-cat-age.jpg';
                    }}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-themeDark-950/80 via-transparent to-transparent" />

                  {/* Pet Species Pill */}
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-themeDark-950/85 backdrop-blur-md text-white border border-purple-800/60 shadow flex items-center gap-1">
                    {tool.petType === 'dog' ? <Dog className="w-3 h-3 text-amber-400" /> : <Cat className="w-3 h-3 text-purple-400" />}
                    <span>{tool.petType === 'dog' ? 'Dog Tool' : 'Cat Tool'}</span>
                  </span>

                  <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-600/90 backdrop-blur-md text-white shadow">
                    {tool.badge}
                  </span>
                </div>

                {/* Content */}
                <div className="p-6 space-y-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-brand-300">
                    {tool.category}
                  </div>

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
            Every calculator in our pet suite is designed to align with published guidance from the American Animal Hospital Association (AAHA), American Association of Feline Practitioners (AAFP), American Veterinary Medical Association (AVMA), and World Small Animal Veterinary Association (WSAVA).
          </p>
        </div>
      </div>
    </div>
  );
}
