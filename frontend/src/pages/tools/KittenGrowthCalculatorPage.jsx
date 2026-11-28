import React, { useState, useMemo } from 'react';
import { Sparkles, Calendar, Award } from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

export default function KittenGrowthCalculatorPage() {
  const [ageWeeks, setAgeWeeks] = useState(8);
  const [weightUnit, setWeightUnit] = useState('lbs'); // 'lbs' | 'oz' | 'grams'
  const [weightVal, setWeightVal] = useState(2.0); // e.g. 2 lbs at 8 weeks
  const [breedFrame, setBreedFrame] = useState('medium'); // 'small' | 'medium' | 'large'

  // Standard benchmark: At 8 weeks (2 months), typical kitten is ~2 lbs (~900g).
  // Standard rule of thumb: ~1 lb per month of age up to 6 months.
  const calculations = useMemo(() => {
    // Normalize current weight into grams
    let currentGrams = 0;
    if (weightUnit === 'lbs') currentGrams = weightVal * 453.592;
    else if (weightUnit === 'oz') currentGrams = weightVal * 28.3495;
    else currentGrams = weightVal;

    const currentLbs = currentGrams / 453.592;

    // Expected benchmark grams at current week
    // Week 1: ~150g, Week 2: ~250g, Week 3: ~350g, Week 4: ~450g ... Week 8: ~900g (~2 lbs) ... Week 16: ~1800g (~4 lbs)
    const expectedGrams = Math.max(100, ageWeeks * 115);
    const expectedLbs = expectedGrams / 453.592;

    // Growth velocity ratio
    const ratio = currentGrams / expectedGrams;

    // Predict adult weight based on breed frame and current growth ratio
    let baseAdultLbs = 10; // Medium domestic
    if (breedFrame === 'small') baseAdultLbs = 7;
    if (breedFrame === 'large') baseAdultLbs = 17;

    const projectedAdultLbs = Math.max(4, Math.min(26, baseAdultLbs * Math.pow(ratio, 0.75))).toFixed(1);
    const projectedAdultKg = (projectedAdultLbs * 0.453592).toFixed(1);

    // Development milestones and feeding phase
    let phase = {
      title: 'Weaning & Solid Food Introduction',
      feeding: 'Kitten canned pate mixed with warm KMR slurry 4 to 5 times daily.',
      vaccine: 'First FVRCP 3-in-1 core shot + fecal deworming.',
      behavior: 'Running, playing with littermates, mastering the litter box.',
    };

    if (ageWeeks <= 4) {
      phase = {
        title: 'Neonatal & Nursing Phase',
        feeding: 'Exclusively mother\'s milk or Kitten Milk Replacer (KMR) every 2 to 3 hours.',
        vaccine: 'Too young for vaccines; maternal antibodies from colostrum protect the kitten.',
        behavior: 'Eyes open around day 8-12; ears unfurl; learns to crawl and purr.',
      };
    } else if (ageWeeks <= 8) {
      phase = {
        title: 'Active Weaning & Socialization',
        feeding: 'High-calorie kitten wet food & softened kibble free-choice or 4 meals/day.',
        vaccine: '6-8 Weeks: Initial FVRCP core vaccination (distemper) and broad-spectrum deworming.',
        behavior: 'High curiosity, learning bite inhibition from queen and siblings.',
      };
    } else if (ageWeeks <= 16) {
      phase = {
        title: 'Rapid Juvenile Growth',
        feeding: 'Specially formulated growth kitten kibble and wet food (DHA enriched).',
        vaccine: 'Booster FVRCP shots every 3-4 weeks + Rabies vaccine at 12-16 weeks.',
        behavior: 'High energy zoomies, boundless curiosity, baby teeth begin falling out.',
      };
    } else {
      phase = {
        title: 'Adolescent Maturity',
        feeding: '3 meals/day until 6 months, then transition to 2 meals/day.',
        vaccine: 'Spay or Neuter surgery evaluation (typically around 4 to 6 months).',
        behavior: 'Adult coat develops, sexual maturity onset if unsterilized.',
      };
    }

    let status = 'Ideal Healthy Growth';
    let statusColor = 'text-emerald-400';
    if (ratio < 0.85) {
      status = 'Below Expected Benchmark (Slow Gain)';
      statusColor = 'text-amber-400';
    } else if (ratio > 1.25) {
      status = 'Above Average Benchmark (Rapid Gain / Large Frame)';
      statusColor = 'text-blue-400';
    }

    return {
      currentLbs: currentLbs.toFixed(2),
      currentKg: (currentLbs * 0.453592).toFixed(2),
      expectedLbs: expectedLbs.toFixed(1),
      projectedAdultLbs,
      projectedAdultKg,
      phase,
      status,
      statusColor,
      dailyGainAvg: '10 - 15 grams / day (~3.5 oz / week)',
    };
  }, [ageWeeks, weightUnit, weightVal, breedFrame]);

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/kitten-growth-calculator"
          title="Kitten Growth & Milestone Tracker"
          category="Age & Life Stage"
          badge="Growth Chart"
          description="Track week-by-week kitten weight progress, project estimated adult weight, and view vaccination timelines."
        />

        {/* Workstation Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* Controls Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-brand-400" />
                <span>Kitten Age & Weight</span>
              </h2>

              {/* Weight Unit Switcher */}
              <div className="flex items-center bg-themeDark-950 p-1 rounded-xl border border-purple-800/60">
                {['lbs', 'oz', 'grams'].map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => {
                      if (weightUnit !== u) {
                        setWeightUnit(u);
                        if (u === 'lbs') setWeightVal(2.0);
                        if (u === 'oz') setWeightVal(32);
                        if (u === 'grams') setWeightVal(900);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                      weightUnit === u ? 'bg-brand-600 text-white' : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            {/* Age in Weeks Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <label htmlFor="kitten-age-input">Kitten Age (Weeks)</label>
                <div className="flex items-center gap-2">
                  <input
                    id="kitten-age-input"
                    type="number"
                    min="1"
                    max="26"
                    value={ageWeeks}
                    onChange={(e) => setAgeWeeks(Math.max(1, Math.min(26, parseInt(e.target.value) || 1)))}
                    className="w-16 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                  />
                  <span className="text-xs text-purple-300">weeks ({Math.round((ageWeeks / 4.33) * 10) / 10} mos)</span>
                </div>
              </div>
              <input
                id="kitten-age-slider"
                aria-label="Kitten Age Slider in Weeks"
                type="range"
                min="1"
                max="24"
                value={ageWeeks}
                onChange={(e) => setAgeWeeks(parseInt(e.target.value))}
                className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
              <div className="flex justify-between text-[11px] text-purple-400/60">
                <span>1 Wk (Newborn)</span>
                <span>8 Wks (2 lbs)</span>
                <span>16 Wks (4 lbs)</span>
                <span>24 Wks (6 mos)</span>
              </div>
            </div>

            {/* Weight Input */}
            <div className="space-y-2">
              <label htmlFor="kitten-weight-input" className="text-sm font-semibold text-purple-200 block">
                Current Kitten Weight ({weightUnit})
              </label>
              <input
                id="kitten-weight-input"
                type="number"
                step="0.1"
                min="0.1"
                value={weightVal}
                onChange={(e) => setWeightVal(Math.max(0.1, parseFloat(e.target.value) || 0))}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-sm text-white font-bold focus:outline-none focus:border-brand-500"
              />
              <p className="text-[11px] text-purple-300/60">
                Normal healthy standard: approx 100g (3.5 oz / ~0.25 lb) of weight gain per week of age.
              </p>
            </div>

            {/* Expected Breed Size Profile */}
            <div className="space-y-2 pt-2">
              <label className="text-sm font-semibold text-purple-200 block">Anticipated Adult Breed Size</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'small', label: 'Petite Breed', desc: 'Siamese, Singapura' },
                  { id: 'medium', label: 'Medium (Average)', desc: 'Domestic Shorthair' },
                  { id: 'large', label: 'Giant Breed', desc: 'Maine Coon, Ragdoll' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBreedFrame(item.id)}
                    className={`p-3 rounded-2xl border text-left transition ${
                      breedFrame === item.id
                        ? 'bg-brand-600/30 border-brand-500 text-white'
                        : 'bg-themeDark-950/60 border-purple-900/40 text-purple-300 hover:border-purple-700'
                    }`}
                  >
                    <p className="text-xs font-bold">{item.label}</p>
                    <p className="text-[10px] text-purple-300/60 mt-0.5">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Display */}
          <div className="lg:col-span-6 space-y-6">
            {/* Projected Adult Weight Box */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-brand-500/40 shadow-2xl">
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/20 blur-3xl rounded-full pointer-events-none" />

              <span className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-brand-400" />
                Projected Healthy Adult Weight
              </span>

              <div className="flex items-baseline gap-3 my-4">
                <span className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-brand-300 to-indigo-200">
                  {calculations.projectedAdultLbs}
                </span>
                <span className="text-2xl font-bold text-purple-200">lbs ({calculations.projectedAdultKg} kg)</span>
              </div>

              <div className="pt-3 border-t border-purple-900/40 flex justify-between items-center text-xs">
                <span className="text-purple-300">Growth Assessment:</span>
                <span className={`font-bold ${calculations.statusColor}`}>{calculations.status}</span>
              </div>
            </div>

            {/* Development Phase & Care Guide */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-brand-400" />
                <span>Current Stage: {calculations.phase.title}</span>
              </h3>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-brand-300 font-bold block mb-1">🍼 Feeding & Weaning Protocol</span>
                  <span className="text-purple-100">{calculations.phase.feeding}</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-brand-300 font-bold block mb-1">💉 Vaccine & Veterinary Care</span>
                  <span className="text-purple-100">{calculations.phase.vaccine}</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-brand-300 font-bold block mb-1">🐾 Social & Physical Milestones</span>
                  <span className="text-purple-100">{calculations.phase.behavior}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Kitten Week by Week Benchmark Matrix */}
        <div className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-16">
          <div className="mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              WEEK-BY-WEEK MILESTONE TIMELINE
            </span>
            <h3 className="text-2xl font-black text-white">Normal Kitten Growth & Weight Timeline</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Kitten Age</th>
                  <th className="py-3 px-4">Average Weight</th>
                  <th className="py-3 px-4">Diet & Feeding Needs</th>
                  <th className="py-3 px-4">Developmental Milestones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {[
                  { age: '1 Week', wt: '150 - 250 g (5 - 8 oz)', diet: 'Queen\'s milk every 2 hrs', milestone: 'Umbilical cord falls off, eyes closed' },
                  { age: '2 Weeks', wt: '250 - 350 g (9 - 12 oz)', diet: 'Nursing every 2-3 hrs', milestone: 'Eyes open (all blue), ears unfold' },
                  { age: '3 Weeks', wt: '350 - 450 g (12 - 16 oz)', diet: 'Nursing, sensory awareness', milestone: 'Starts walking wobblingly, baby teeth bud' },
                  { age: '4 Weeks', wt: '450 - 550 g (1 - 1.2 lbs)', diet: 'Introduction of KMR gruel', milestone: 'Grooming, exploratory play with siblings' },
                  { age: '6 Weeks', wt: '650 - 750 g (1.4 - 1.7 lbs)', diet: 'Wet food pate + softened kibble', milestone: 'Full vision, running, litter box mastery' },
                  { age: '8 Weeks', wt: '850 - 1000 g (~2.0 lbs)', diet: 'Weaned completely onto kitten food', milestone: 'First FVRCP vaccine & deworming' },
                  { age: '12 Weeks', wt: '1.3 - 1.6 kg (~3.0 - 3.5 lbs)', diet: 'High protein kitten diet (3-4 meals)', milestone: 'Second core booster shot' },
                  { age: '16 Weeks', wt: '1.8 - 2.2 kg (~4.0 - 5.0 lbs)', diet: 'Growth food, fresh water fountain', milestone: 'Rabies shot, permanent teeth erupt' },
                  { age: '6 Months', wt: '2.5 - 3.5 kg (~6.0 - 8.0 lbs)', diet: '2 meals daily', milestone: 'Spay / neuter surgery, adolescent phase' },
                ].map((row, idx) => (
                  <tr key={idx} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-bold text-white">{row.age}</td>
                    <td className="py-3 px-4 font-semibold text-brand-300">{row.wt}</td>
                    <td className="py-3 px-4">{row.diet}</td>
                    <td className="py-3 px-4 text-purple-300/80">{row.milestone}</td>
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
