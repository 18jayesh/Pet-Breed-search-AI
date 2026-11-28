import React, { useState, useMemo } from 'react';
import { Shield, Clock, Award, Activity, Sparkles, CheckCircle2 } from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';
import { Link } from 'react-router-dom';

export default function CatAgeCalculatorPage() {
  const [years, setYears] = useState(3);
  const [months, setMonths] = useState(0);
  const [lifestyle, setLifestyle] = useState('indoor'); // 'indoor' | 'outdoor' | 'hybrid'

  // Calculate feline age to human age equivalent
  const { humanAge, stage, stageData } = useMemo(() => {
    const totalMonths = years * 12 + months;
    let computedHumanAge = 0;

    if (totalMonths <= 0) {
      computedHumanAge = 0;
    } else if (totalMonths === 1) {
      computedHumanAge = 1;
    } else if (totalMonths === 2) {
      computedHumanAge = 2;
    } else if (totalMonths === 3) {
      computedHumanAge = 4;
    } else if (totalMonths <= 6) {
      computedHumanAge = 10;
    } else if (totalMonths < 12) {
      // Interpolate 10 to 15
      computedHumanAge = Math.round(10 + ((totalMonths - 6) / 6) * 5);
    } else if (totalMonths === 12) {
      computedHumanAge = 15;
    } else if (totalMonths < 24) {
      // 1 to 2 years: 15 to 24 (9 human years across 12 months)
      computedHumanAge = Math.round(15 + ((totalMonths - 12) / 12) * 9);
    } else {
      // 2 years is 24, each subsequent year adds ~4 human years
      const yearsAbove2 = (totalMonths - 24) / 12;
      computedHumanAge = Math.round(24 + yearsAbove2 * 4);
    }

    // Determine Life Stage according to AAHA/AAFP Feline Life Stage Guidelines
    let stageKey = 'Prime';
    let stageInfo = {
      name: 'Prime Adult',
      color: 'from-emerald-500 to-teal-500',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      description: 'Your cat is in the peak physical prime of life. High agility, established personality, and stable metabolism.',
      vetVisits: 'Annual comprehensive wellness exam + dental assessment',
      sleepHours: '12 - 16 hours daily',
      nutrition: 'High-protein adult maintenance food with moisture support',
      keyCare: ['Monitor dental tartar & periodontal health', 'Annual core vaccines / titers', 'Daily interactive play & weight management'],
    };

    if (totalMonths <= 6) {
      stageKey = 'Kitten';
      stageInfo = {
        name: 'Kitten (0 - 6 Months)',
        color: 'from-pink-500 to-purple-500',
        badgeBg: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
        description: 'Rapid physical skeletal growth, sensory development, social bonding, and high energy exploration.',
        vetVisits: 'Every 3-4 weeks for kitten vaccine series (FVRCP, Rabies, FeLV) & deworming',
        sleepHours: '18 - 20 hours daily (sleep releases growth hormone)',
        nutrition: 'Calorie-dense kitten food rich in DHA for brain & eye development',
        keyCare: ['Complete core vaccine booster series', 'Spay/neuter consultation (around 4-6 months)', 'Early litter box & carrier acclimation'],
      };
    } else if (totalMonths <= 24) {
      stageKey = 'Junior';
      stageInfo = {
        name: 'Junior (7 Months - 2 Years)',
        color: 'from-blue-500 to-indigo-500',
        badgeBg: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        description: 'Reaching sexual and skeletal maturity, exploratory hunting instinct, transitioning into adulthood.',
        vetVisits: 'Annual physical examination + booster vaccinations',
        sleepHours: '14 - 16 hours daily',
        nutrition: 'Transition from kitten to adult complete maintenance food at 12 months',
        keyCare: ['Transition off calorie-dense kitten chow to avoid early obesity', 'Microchipping verification', 'Scratching posts & vertical climbing cat trees'],
      };
    } else if (totalMonths <= 72) {
      // 3 - 6 years: Prime (already set)
    } else if (totalMonths <= 120) {
      // 7 - 10 years: Mature
      stageKey = 'Mature';
      stageInfo = {
        name: 'Mature Adult (7 - 10 Years)',
        color: 'from-amber-500 to-orange-500',
        badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        description: 'Mid-life period equivalent to human 40s and 50s. Metabolism begins slowing down; monitor kidney values.',
        vetVisits: 'Annual wellness check with baseline senior blood panel and urinalysis',
        sleepHours: '14 - 17 hours daily',
        nutrition: 'Moderate calorie, easily digestible protein with joint glucosamine/chondroitin',
        keyCare: ['Monitor water consumption and urination patterns', 'Watch for subtle changes in jumping height', 'Routine blood pressure & kidney screenings'],
      };
    } else if (totalMonths <= 168) {
      // 11 - 14 years: Senior
      stageKey = 'Senior';
      stageInfo = {
        name: 'Senior (11 - 14 Years)',
        color: 'from-orange-500 to-red-500',
        badgeBg: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
        description: 'Golden years equivalent to human 60s and 70s. Increased risk of chronic kidney disease (CKD), arthritis, and thyroid issues.',
        vetVisits: 'Bi-annual (every 6 months) senior geriatric wellness exams',
        sleepHours: '16 - 18 hours daily',
        nutrition: 'Senior formula with controlled phosphorus, omega-3 fatty acids, and moisture',
        keyCare: ['Low-entry litter boxes for stiff joints', 'Heated cat beds and gentle ramps', 'Semi-annual blood chemistry & SDMA kidney screening'],
      };
    } else {
      // 15+ years: Super Senior / Geriatric
      stageKey = 'Geriatric';
      stageInfo = {
        name: 'Super Senior / Geriatric (15+ Years)',
        color: 'from-purple-500 to-rose-500',
        badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        description: 'Venerable wisdom years equivalent to human 75+. Gentle palliative care, comfortable routines, and loving comfort.',
        vetVisits: 'Every 3-6 months for chronic condition management and pain evaluation',
        sleepHours: '18 - 20 hours daily',
        nutrition: 'Aromatic warm wet food to stimulate diminished smell and taste receptors',
        keyCare: ['Gentle grooming assistance for hard-to-reach areas', 'Keep food, water, and litter on the same floor', 'Pain management for feline osteoarthritis'],
      };
    }

    return { humanAge: computedHumanAge, stage: stageKey, stageData: stageInfo };
  }, [years, months]);

  // Comparison milestones chart data
  const MILESTONES = [
    { cat: '1 Month', human: '1 Year', milestone: 'Baby kitten, eyes open, taking first steps' },
    { cat: '3 Months', human: '4 Years', milestone: 'Playful weaning phase, high curiosity' },
    { cat: '6 Months', human: '10 Years', milestone: 'Sexual maturity approaching, spay/neuter window' },
    { cat: '1 Year', human: '15 Years', milestone: 'Teenager to young adult transition' },
    { cat: '2 Years', human: '24 Years', milestone: 'Full physical & social adult maturity' },
    { cat: '5 Years', human: '36 Years', milestone: 'Peak prime athletic condition' },
    { cat: '8 Years', human: '48 Years', milestone: 'Mature adulthood, routine baseline bloodwork' },
    { cat: '11 Years', human: '60 Years', milestone: 'Official senior status, semi-annual vet exams' },
    { cat: '15 Years', human: '76 Years', milestone: 'Geriatric phase, arthritis & kidney care' },
    { cat: '20 Years', human: '96 Years', milestone: 'Exceptional centenarian feline milestone!' },
  ];

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/cat-age-calculator"
          title="Cat Age to Human Years Calculator"
          category="Age & Life Stage"
          badge="Veterinary Standard"
          description="Accurately compute your feline companion's true biological age in human years using the AAHA / AAFP clinical curve."
        />

        {/* Main Calculator Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* Controls Column */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-brand-400" />
                <span>Enter Cat's Age</span>
              </h2>
              <span className="text-xs text-purple-300/80 bg-purple-950/60 px-3 py-1 rounded-full border border-purple-800/40">
                Feline Curve
              </span>
            </div>

            {/* Years Slider & Input */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <label htmlFor="years-range">Years</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    max="28"
                    value={years}
                    onChange={(e) => setYears(Math.max(0, Math.min(28, parseInt(e.target.value) || 0)))}
                    className="w-16 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                  />
                  <span className="text-xs text-purple-300">yrs</span>
                </div>
              </div>
              <input
                id="years-range"
                type="range"
                min="0"
                max="25"
                value={years}
                onChange={(e) => setYears(parseInt(e.target.value))}
                className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
              <div className="flex justify-between text-[11px] text-purple-400/60">
                <span>0 yrs (Kitten)</span>
                <span>5 yrs</span>
                <span>10 yrs (Senior)</span>
                <span>15 yrs</span>
                <span>20+ yrs</span>
              </div>
            </div>

            {/* Months Slider & Input */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <label htmlFor="months-range">Additional Months</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    max="11"
                    value={months}
                    onChange={(e) => setMonths(Math.max(0, Math.min(11, parseInt(e.target.value) || 0)))}
                    className="w-16 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                  />
                  <span className="text-xs text-purple-300">mos</span>
                </div>
              </div>
              <input
                id="months-range"
                type="range"
                min="0"
                max="11"
                value={months}
                onChange={(e) => setMonths(parseInt(e.target.value))}
                className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
            </div>

            {/* Lifestyle Selector */}
            <div className="space-y-2 pt-2">
              <label className="text-sm font-semibold text-purple-200 block">
                Cat Lifestyle & Living Environment
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'indoor', label: 'Strict Indoor', desc: 'Avg lifespan 14-19 yrs' },
                  { id: 'hybrid', label: 'Indoor/Outdoor', desc: 'Supervised garden' },
                  { id: 'outdoor', label: 'Outdoor/Feral', desc: 'Higher risk factor' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLifestyle(item.id)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      lifestyle === item.id
                        ? 'bg-brand-600/30 border-brand-500 text-white shadow-lg'
                        : 'bg-themeDark-950/60 border-purple-900/40 text-purple-300 hover:border-purple-700'
                    }`}
                  >
                    <p className="text-xs font-bold">{item.label}</p>
                    <p className="text-[10px] text-purple-300/60 mt-0.5">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Age Presets */}
            <div className="pt-2">
              <p className="text-xs font-bold text-purple-300/70 mb-2">Popular Quick Presets:</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: '6 Mo Kitten', y: 0, m: 6 },
                  { label: '1 Yr Teen', y: 1, m: 0 },
                  { label: '2 Yr Adult', y: 2, m: 0 },
                  { label: '4 Yr Prime', y: 4, m: 0 },
                  { label: '8 Yr Mature', y: 8, m: 0 },
                  { label: '12 Yr Senior', y: 12, m: 0 },
                  { label: '16 Yr Geriatric', y: 16, m: 0 },
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setYears(preset.y);
                      setMonths(preset.m);
                    }}
                    className="px-3 py-1 text-xs rounded-lg bg-themeDark-950 border border-purple-800/60 text-purple-300 hover:text-white hover:border-brand-500 transition"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Display Column */}
          <div className="lg:col-span-6 space-y-6">
            {/* Glowing Big Result Box */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-brand-500/40 shadow-2xl">
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/20 blur-3xl rounded-full pointer-events-none" />

              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  Equivalent Biological Human Age
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase border ${stageData.badgeBg}`}>
                  {stage}
                </span>
              </div>

              <div className="flex items-baseline gap-3 my-4">
                <span className="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-brand-300 to-indigo-200">
                  {humanAge}
                </span>
                <span className="text-xl sm:text-2xl font-bold text-purple-200">Human Years Old</span>
              </div>

              <p className="text-xs sm:text-sm text-purple-100/80 leading-relaxed border-t border-purple-900/40 pt-4">
                For a cat aged <strong>{years} years {months > 0 ? `and ${months} months` : ''}</strong>, their biological maturity and organ system wear matches that of an average {humanAge}-year-old human.
              </p>
            </div>

            {/* Life Stage Breakdown Card */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-brand-400" />
                <span>Life Stage Profile: {stageData.name}</span>
              </h3>
              <p className="text-xs text-purple-200/80 leading-relaxed">{stageData.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-brand-300 font-bold block mb-1 flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5" /> Vet Checkup Frequency
                  </span>
                  <span className="text-white font-medium">{stageData.vetVisits}</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-brand-300 font-bold block mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Average Sleep Need
                  </span>
                  <span className="text-white font-medium">{stageData.sleepHours}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-800/40 space-y-2">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" /> Recommended Feline Care Focus:
                </h4>
                <ul className="space-y-1.5 text-xs text-purple-200/80">
                  {stageData.keyCare.map((care, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-brand-400 flex-shrink-0 mt-0.5" />
                      <span>{care}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Milestone Reference Table */}
        <div className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-16">
          <div className="max-w-2xl mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              CLINICAL REFERENCE GUIDE
            </span>
            <h3 className="text-2xl font-black text-white">Cat Years to Human Years Conversion Chart</h3>
            <p className="text-xs sm:text-sm text-purple-200/70 mt-1">
              Cats develop exponentially in year 1 (~15 human yrs), complete adult development in year 2 (+9 human yrs = 24), then age gracefully at approx 4 human years per calendar year.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Cat Calendar Age</th>
                  <th className="py-3 px-4">Equivalent Human Age</th>
                  <th className="py-3 px-4">Biological Stage & Milestones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {MILESTONES.map((row, idx) => (
                  <tr key={idx} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-brand-400" />
                      {row.cat}
                    </td>
                    <td className="py-3 px-4 font-extrabold text-brand-300">{row.human}</td>
                    <td className="py-3 px-4 text-purple-200/80">{row.milestone}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Related Tools Callout */}
        <div className="p-8 rounded-3xl glass-purple-card text-center space-y-4">
          <h3 className="text-2xl font-bold text-white">Explore More Feline Health Tools</h3>
          <p className="text-sm text-purple-200/70 max-w-xl mx-auto">
            Now that you know your cat's exact biological life stage, check their daily calorie requirement or explore kitten growth milestones.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/tools/cat-calorie-calculator"
              className="px-6 py-3 rounded-full text-xs font-bold bg-brand-600 text-white hover:bg-brand-700 transition shadow-lg"
            >
              Cat Calorie Calculator →
            </Link>
            <Link
              to="/tools/kitten-growth-calculator"
              className="px-6 py-3 rounded-full text-xs font-bold bg-purple-900/40 text-purple-200 hover:text-white border border-purple-700/50 transition"
            >
              Kitten Growth Calculator →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
