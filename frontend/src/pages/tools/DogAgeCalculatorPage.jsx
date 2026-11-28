import React, { useState, useMemo } from 'react';
import { Clock, Shield, Award, Activity, Sparkles, CheckCircle2 } from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';
import { Link } from 'react-router-dom';

export default function DogAgeCalculatorPage() {
  const [years, setYears] = useState(4);
  const [months, setMonths] = useState(0);
  const [sizeClass, setSizeClass] = useState('medium'); // 'small' | 'medium' | 'large' | 'giant'

  const SIZES = [
    { id: 'small', label: 'Small Breed', range: 'Under 20 lbs (9 kg)', desc: 'Chihuahua, Pomeranian, Yorkie', factorY3: 4 },
    { id: 'medium', label: 'Medium Breed', range: '21 - 50 lbs (10 - 23 kg)', desc: 'Beagle, Frenchie, Corgi, Spaniel', factorY3: 5 },
    { id: 'large', label: 'Large Breed', range: '51 - 90 lbs (24 - 41 kg)', desc: 'Lab, Golden, German Shepherd, Husky', factorY3: 6.5 },
    { id: 'giant', label: 'Giant Breed', range: 'Over 90 lbs (41+ kg)', desc: 'Great Dane, Mastiff, Saint Bernard', factorY3: 8 },
  ];

  const currentSize = SIZES.find((s) => s.id === sizeClass) || SIZES[1];

  // Calculate canine biological age based on weight class curve
  const { humanAge, stage, stageData } = useMemo(() => {
    const totalMonths = years * 12 + months;
    let computedHumanAge = 0;

    // Year 1: Small/Med/Large ~15 human years, Giant ~12
    const yr1 = sizeClass === 'giant' ? 12 : 15;
    // Year 2: Small/Med/Large ~24 human years (+9), Giant ~22 (+10)
    const yr2 = sizeClass === 'giant' ? 22 : 24;

    if (totalMonths <= 0) {
      computedHumanAge = 0;
    } else if (totalMonths <= 12) {
      computedHumanAge = Math.round((totalMonths / 12) * yr1);
    } else if (totalMonths <= 24) {
      const addedMonths = totalMonths - 12;
      computedHumanAge = Math.round(yr1 + (addedMonths / 12) * (yr2 - yr1));
    } else {
      const yearsAbove2 = (totalMonths - 24) / 12;
      computedHumanAge = Math.round(yr2 + yearsAbove2 * currentSize.factorY3);
    }

    // Determine Life Stage based on size class and human age
    let stageKey = 'Adult';
    let stageInfo = {
      name: 'Prime Adult Dog',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      description: 'Your dog is in prime physical condition. Peak agility, robust stamina, established temperament, and active metabolism.',
      vetVisits: 'Annual comprehensive physical exam, dental check & heartworm/flea screening',
      sleepHours: '12 - 14 hours daily',
      nutrition: 'High-protein complete adult maintenance food tailored to breed size',
      keyCare: ['Daily aerobic exercise & mental enrichment fetch games', 'Annual core DHPP & Rabies booster titers', 'Year-round heartworm and tick preventative'],
    };

    if (totalMonths <= 12) {
      stageKey = 'Puppy';
      stageInfo = {
        name: 'Puppy & Adolescent Stage',
        badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        description: 'Rapid skeletal lengthening, permanent teeth eruption, high curiosity, and essential socialization.',
        vetVisits: 'Every 3-4 weeks for puppy vaccine series (DHPP, Rabies, Bordetella) & deworming',
        sleepHours: '16 - 18 hours daily (growing puppies need deep restorative sleep)',
        nutrition: 'Calorie-dense puppy formula with optimal calcium/phosphorus ratio for joints',
        keyCare: ['Positive reinforcement obedience & bite inhibition training', 'Spay/neuter window consultation with vet', 'Microchipping and socialization with novel environments'],
      };
    } else if (computedHumanAge >= 60) {
      stageKey = 'Senior';
      stageInfo = {
        name: 'Senior Golden Years',
        badgeBg: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
        description: 'Muzzle greying, metabolic slowing, joint stiffness. Early screening preserves organ vitality and mobility.',
        vetVisits: 'Semi-annual (every 6 months) senior wellness checks + baseline blood/urine panel',
        sleepHours: '14 - 16 hours daily',
        nutrition: 'Senior formula with Glucosamine, Chondroitin, and Omega-3 fatty acids for joint mobility',
        keyCare: ['Orthopedic memory foam dog bed to ease joint pain', 'Low-impact walking and swimming exercise', 'Regular monitoring for arthritis and Canine Cognitive Dysfunction'],
      };
    }

    return { humanAge: computedHumanAge, stage: stageKey, stageData: stageInfo };
  }, [years, months, sizeClass, currentSize]);

  // Comparison matrix by size
  const SIZE_COMPARISONS = [
    { dogAge: '1 Year', small: '15', medium: '15', large: '15', giant: '12' },
    { dogAge: '3 Years', small: '28', medium: '29', large: '31', giant: '30' },
    { dogAge: '5 Years', small: '36', medium: '39', large: '44', giant: '46' },
    { dogAge: '7 Years (Senior Start for Large)', small: '44', medium: '49', large: '57', giant: '62' },
    { dogAge: '10 Years', small: '56', medium: '64', large: '76', giant: '86' },
    { dogAge: '12 Years', small: '64', medium: '74', large: '89', giant: '102' },
    { dogAge: '15 Years', small: '76', medium: '89', large: '109', giant: '—' },
  ];

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/dog-age-calculator"
          title="Dog Age to Human Years Calculator"
          category="Age & Life Stage"
          badge="AVMA Weight Class Standard"
          description="Convert your dog's calendar age into human years using AVMA weight class curves (Small, Medium, Large, Giant)."
        />

        {/* Calculator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* Controls Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-400" />
                <span>Dog Age & Size Class</span>
              </h2>
              <span className="text-xs text-amber-300/80 bg-amber-950/60 px-3 py-1 rounded-full border border-amber-800/40">
                Weight-Based
              </span>
            </div>

            {/* Breed Size Tier Buttons */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-purple-200 block">Dog Size & Weight Class</label>
              <div className="grid grid-cols-2 gap-2">
                {SIZES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSizeClass(s.id)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      sizeClass === s.id
                        ? 'bg-amber-500/25 border-amber-500 text-white shadow-lg'
                        : 'bg-themeDark-950/60 border-purple-900/40 text-purple-300 hover:border-purple-700'
                    }`}
                  >
                    <p className="text-xs font-bold text-white">{s.label}</p>
                    <p className="text-[10px] text-amber-300/80 mt-0.5">{s.range}</p>
                    <p className="text-[10px] text-purple-300/60 truncate">{s.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Years Slider & Input */}
            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <label htmlFor="dog-years-input">Age in Years</label>
                <div className="flex items-center gap-2">
                  <input
                    id="dog-years-input"
                    type="number"
                    min="0"
                    max="22"
                    value={years}
                    onChange={(e) => setYears(Math.max(0, Math.min(22, parseInt(e.target.value) || 0)))}
                    className="w-16 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                  />
                  <span className="text-xs text-purple-300">yrs</span>
                </div>
              </div>
              <input
                id="dog-years-slider"
                aria-label="Dog Age in Years Slider"
                type="range"
                min="0"
                max="20"
                value={years}
                onChange={(e) => setYears(parseInt(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
            </div>

            {/* Months Slider & Input */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <label htmlFor="dog-months-input">Additional Months</label>
                <div className="flex items-center gap-2">
                  <input
                    id="dog-months-input"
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
                id="dog-months-slider"
                aria-label="Dog Additional Months Slider"
                type="range"
                min="0"
                max="11"
                value={months}
                onChange={(e) => setMonths(parseInt(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-6 space-y-6">
            {/* Glowing Result Box */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-amber-500/40 shadow-2xl">
              <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/20 blur-3xl rounded-full pointer-events-none" />

              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Equivalent Biological Human Age
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase border ${stageData.badgeBg}`}>
                  {stage}
                </span>
              </div>

              <div className="flex items-baseline gap-3 my-4">
                <span className="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-orange-300 to-yellow-200">
                  {humanAge}
                </span>
                <span className="text-xl sm:text-2xl font-bold text-amber-200">Human Years Old</span>
              </div>

              <p className="text-xs sm:text-sm text-purple-100/80 leading-relaxed border-t border-purple-900/40 pt-4">
                For a <strong>{currentSize.label.toLowerCase()}</strong> aged <strong>{years} years {months > 0 ? `and ${months} months` : ''}</strong>, cellular and cardiovascular aging matches that of a {humanAge}-year-old human.
              </p>
            </div>

            {/* Life Stage Profile Card */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Life Stage Profile: {stageData.name}</span>
              </h3>
              <p className="text-xs text-purple-200/80 leading-relaxed">{stageData.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-amber-300 font-bold block mb-1 flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5" /> Vet Checkup Frequency
                  </span>
                  <span className="text-white font-medium">{stageData.vetVisits}</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-amber-300 font-bold block mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Average Sleep Need
                  </span>
                  <span className="text-white font-medium">{stageData.sleepHours}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-800/40 space-y-2">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" /> Recommended Canine Health Focus:
                </h4>
                <ul className="space-y-1.5 text-xs text-purple-200/80">
                  {stageData.keyCare.map((care, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                      <span>{care}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Weight Class Comparison Matrix */}
        <div className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-16">
          <div className="mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block mb-1">
              WEIGHT CLASS LIFE-STAGE MATRIX
            </span>
            <h3 className="text-2xl font-black text-white">Why Do Small Dogs Live Longer Than Giant Breeds?</h3>
            <p className="text-xs text-purple-200/70 mt-1">
              While small dogs mature faster during their first two years, giant breeds (Great Danes, Mastiffs) age significantly faster physiologically due to rapid early cell division and telomere shortening.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Dog Calendar Age</th>
                  <th className="py-3 px-4">Small Dogs (&lt;20 lbs)</th>
                  <th className="py-3 px-4">Medium Dogs (21-50 lbs)</th>
                  <th className="py-3 px-4">Large Dogs (51-90 lbs)</th>
                  <th className="py-3 px-4">Giant Dogs (&gt;90 lbs)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {SIZE_COMPARISONS.map((row, idx) => (
                  <tr key={idx} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-400" />
                      {row.dogAge}
                    </td>
                    <td className="py-3 px-4 font-semibold text-emerald-300">{row.small} yrs</td>
                    <td className="py-3 px-4 font-semibold text-amber-300">{row.medium} yrs</td>
                    <td className="py-3 px-4 font-semibold text-orange-300">{row.large} yrs</td>
                    <td className="py-3 px-4 font-semibold text-rose-300">{row.giant} {row.giant !== '—' ? 'yrs' : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
