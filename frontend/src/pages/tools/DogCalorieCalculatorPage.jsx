import React, { useState, useMemo } from 'react';
import { Flame, Utensils, Scale, ShieldCheck } from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

export default function DogCalorieCalculatorPage() {
  const [unit, setUnit] = useState('lbs'); // 'lbs' | 'kg'
  const [weight, setWeight] = useState(45); // 45 lbs default (medium dog)
  const [activityProfile, setActivityProfile] = useState('neutered-adult');
  const [bcs, setBcs] = useState(5); // 1-9 scale
  const [dietMode, setDietMode] = useState('dry'); // 'dry' | 'wet' | 'combo'
  const [dryKcalPerCup, setDryKcalPerCup] = useState(375);
  const [wetKcalPerCan, setWetKcalPerCan] = useState(350);

  const PROFILES = [
    { id: 'neutered-adult', name: 'Neutered Adult', factor: 1.6, desc: 'Average active desexed companion dog' },
    { id: 'intact-adult', name: 'Intact Adult', factor: 1.8, desc: 'Unaltered adult male or female' },
    { id: 'inactive', name: 'Inactive / Couch Potato', factor: 1.2, desc: 'Prone to weight gain or low mobility' },
    { id: 'weight-loss', name: 'Weight Loss Program', factor: 1.0, desc: 'Safe clinical weight reduction' },
    { id: 'light-work', name: 'Light Work / Daily 1-Hr Walks', factor: 2.0, desc: 'Active daily play and long walks' },
    { id: 'sporting', name: 'Moderate Sporting / Agility / Hunting', factor: 3.0, desc: 'High stamina canine athlete' },
    { id: 'heavy-working', name: 'Heavy Working / Sled Dog', factor: 4.5, desc: 'Extreme working conditions' },
    { id: 'puppy-young', name: 'Puppy (< 4 Months)', factor: 3.0, desc: 'Rapid bone, muscle & cognitive development' },
    { id: 'puppy-older', name: 'Puppy (4 - 12 Months)', factor: 2.0, desc: 'Adolescent growth phase' },
    { id: 'senior', name: 'Senior Dog', factor: 1.4, desc: 'Aging canine metabolism' },
    { id: 'lactating', name: 'Lactating Mother Dog', factor: 4.0, desc: 'Nursing a litter of puppies' },
  ];

  const currentProfile = PROFILES.find((p) => p.id === activityProfile) || PROFILES[0];

  // Canine Calculation
  const calculation = useMemo(() => {
    const weightInKg = unit === 'lbs' ? weight * 0.453592 : weight;
    if (weightInKg <= 0) return { rer: 0, mer: 0, dryCups: 0, wetCans: 0 };

    // Canine WSAVA formula: RER = 70 * (weight_kg ^ 0.75)
    const rer = 70 * Math.pow(weightInKg, 0.75);
    const mer = rer * currentProfile.factor;

    let dryCups = 0;
    let wetCans = 0;

    if (dietMode === 'dry') {
      dryCups = mer / (dryKcalPerCup || 375);
    } else if (dietMode === 'wet') {
      wetCans = mer / (wetKcalPerCan || 350);
    } else {
      dryCups = (mer * 0.5) / (dryKcalPerCup || 375);
      wetCans = (mer * 0.5) / (wetKcalPerCan || 350);
    }

    return {
      rer: Math.round(rer),
      mer: Math.round(mer),
      dryCups: dryCups.toFixed(2),
      wetCans: wetCans.toFixed(1),
    };
  }, [unit, weight, currentProfile, dietMode, dryKcalPerCup, wetKcalPerCan]);

  const bcsDetails = useMemo(() => {
    if (bcs <= 3) {
      return {
        label: 'Underweight',
        color: 'text-amber-400',
        advice: 'Ribs, lumbar vertebrae, and pelvic bones easily visible. No palpable body fat.',
      };
    } else if (bcs <= 5) {
      return {
        label: 'Ideal Body Condition',
        color: 'text-emerald-400',
        advice: 'Ribs easily palpable with minimal fat cover. Waist easily noted behind ribs viewed from above.',
      };
    } else if (bcs <= 7) {
      return {
        label: 'Overweight',
        color: 'text-orange-400',
        advice: 'Ribs palpable with difficulty under heavy fat cover. Fat deposits over lumbar area and tail base.',
      };
    } else {
      return {
        label: 'Obese (High Health Risk)',
        color: 'text-rose-400',
        advice: 'Massive fat deposits over thorax, spine, and neck. Distended abdomen. High risk of arthritis & heart disease.',
      };
    }
  }, [bcs]);

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/dog-calorie-calculator"
          title="Dog Calorie & Daily Portion Calculator"
          category="Nutrition & Health"
          badge="WSAVA Canine Formula"
          description="Calculate your dog’s exact Resting Energy (RER) & Maintenance Energy (MER) daily kcal requirements and precise meal portions."
        />

        {/* Workstation Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* Controls Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-amber-400" />
                <span>Dog Weight & Activity</span>
              </h2>

              {/* Unit Toggle */}
              <div className="flex items-center bg-themeDark-950 p-1 rounded-xl border border-purple-800/60">
                <button
                  type="button"
                  onClick={() => {
                    if (unit !== 'lbs') {
                      setUnit('lbs');
                      setWeight(Math.round(weight * 2.20462));
                    }
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    unit === 'lbs' ? 'bg-amber-500 text-slate-950' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  lbs
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (unit !== 'kg') {
                      setUnit('kg');
                      setWeight(Math.round(weight * 0.453592 * 10) / 10);
                    }
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    unit === 'kg' ? 'bg-amber-500 text-slate-950' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  kg
                </button>
              </div>
            </div>

            {/* Weight Slider & Input */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <label htmlFor="dog-weight-input">Current Dog Weight</label>
                <div className="flex items-center gap-2">
                  <input
                    id="dog-weight-input"
                    type="number"
                    step="0.5"
                    min="2"
                    max="220"
                    value={weight}
                    onChange={(e) => setWeight(Math.max(1, parseFloat(e.target.value) || 0))}
                    className="w-20 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                  />
                  <span className="text-xs text-purple-300">{unit}</span>
                </div>
              </div>
              <input
                id="dog-weight-slider"
                aria-label="Dog Weight Slider"
                type="range"
                min={unit === 'lbs' ? 4 : 2}
                max={unit === 'lbs' ? 180 : 80}
                step="1"
                value={weight}
                onChange={(e) => setWeight(parseFloat(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
              <div className="flex justify-between text-[11px] text-purple-400/60">
                <span>{unit === 'lbs' ? '5 lbs (Toy)' : '2.5 kg'}</span>
                <span>{unit === 'lbs' ? '45 lbs (Medium)' : '20 kg'}</span>
                <span>{unit === 'lbs' ? '90+ lbs (Giant)' : '40+ kg'}</span>
              </div>
            </div>

            {/* Life Stage Profile Dropdown */}
            <div className="space-y-2">
              <label htmlFor="dog-activity-select" className="text-sm font-semibold text-purple-200 block">Activity Level & Reproductive Status</label>
              <select
                id="dog-activity-select"
                value={activityProfile}
                onChange={(e) => setActivityProfile(e.target.value)}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                {PROFILES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.factor}x RER) — {p.desc}
                  </option>
                ))}
              </select>
            </div>

            {/* BCS Slider */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-purple-200">Body Condition Score (BCS)</span>
                <span className={`font-bold ${bcsDetails.color}`}>
                  {bcs}/9 — {bcsDetails.label}
                </span>
              </div>
              <input
                id="dog-bcs-slider"
                aria-label="Dog Body Condition Score Slider"
                type="range"
                min="1"
                max="9"
                value={bcs}
                onChange={(e) => setBcs(parseInt(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
              <p className="text-[11px] text-purple-300/70">{bcsDetails.advice}</p>
            </div>

            {/* Feeding Mode & Calorie Settings */}
            <div className="pt-4 border-t border-purple-900/40 space-y-3">
              <label className="text-sm font-semibold text-white block">Feeding Type & Caloric Density</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'dry', label: '100% Dry Kibble' },
                  { id: 'wet', label: '100% Wet Canned' },
                  { id: 'combo', label: '50% Dry + 50% Wet' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setDietMode(m.id)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition ${
                      dietMode === m.id
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-themeDark-950 text-purple-300 border-purple-900 hover:border-purple-700'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label htmlFor="dog-kibble-kcal" className="text-[11px] text-purple-300/80 block mb-1">Kibble (kcal / standard 8oz cup)</label>
                  <input
                    id="dog-kibble-kcal"
                    type="number"
                    value={dryKcalPerCup}
                    onChange={(e) => setDryKcalPerCup(parseInt(e.target.value) || 375)}
                    className="w-full bg-themeDark-950 border border-purple-850 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label htmlFor="dog-canned-kcal" className="text-[11px] text-purple-300/80 block mb-1">Canned Food (kcal / 13oz can)</label>
                  <input
                    id="dog-canned-kcal"
                    type="number"
                    value={wetKcalPerCan}
                    onChange={(e) => setWetKcalPerCan(parseInt(e.target.value) || 350)}
                    className="w-full bg-themeDark-950 border border-purple-850 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-6 space-y-6">
            {/* Total Daily Calories */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-amber-500/40 shadow-2xl">
              <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/20 blur-3xl rounded-full pointer-events-none" />

              <span className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-400" />
                Target Daily Calorie Intake (MER)
              </span>

              <div className="flex items-baseline gap-3 my-4">
                <span className="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-orange-300 to-yellow-200">
                  {calculation.mer}
                </span>
                <span className="text-2xl font-bold text-amber-200">kcal / day</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-purple-900/40 text-xs">
                <div>
                  <span className="text-purple-400 block font-bold">Base RER (Resting):</span>
                  <span className="text-white text-base font-bold">{calculation.rer} kcal/day</span>
                </div>
                <div>
                  <span className="text-purple-400 block font-bold">Activity Multiplier:</span>
                  <span className="text-white text-base font-bold">{currentProfile.factor}x</span>
                </div>
              </div>
            </div>

            {/* Feeding Portions */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Utensils className="w-4 h-4 text-amber-400" />
                <span>Recommended Daily Feeding Portions</span>
              </h3>

              {dietMode === 'dry' && (
                <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-amber-300 font-bold block">100% Dry Food</span>
                    <span className="text-xs text-purple-400">Based on {dryKcalPerCup} kcal/cup</span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-amber-400">{calculation.dryCups}</span>
                    <span className="text-xs text-purple-200 ml-1 font-bold">cups / day</span>
                  </div>
                </div>
              )}

              {dietMode === 'wet' && (
                <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-amber-300 font-bold block">100% Canned Food</span>
                    <span className="text-xs text-purple-400">Based on {wetKcalPerCan} kcal/can</span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-amber-400">{calculation.wetCans}</span>
                    <span className="text-xs text-purple-200 ml-1 font-bold">cans / day</span>
                  </div>
                </div>
              )}

              {dietMode === 'combo' && (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-amber-300 font-bold block">Dry Kibble (50% Calories)</span>
                      <span className="text-xs text-purple-400">Provides {Math.round(calculation.mer * 0.5)} kcal</span>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-amber-400">{calculation.dryCups}</span>
                      <span className="text-xs text-purple-200 ml-1 font-bold">cups / day</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-amber-300 font-bold block">Wet Canned (50% Calories)</span>
                      <span className="text-xs text-purple-400">Provides {Math.round(calculation.mer * 0.5)} kcal</span>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-amber-400">{calculation.wetCans}</span>
                      <span className="text-xs text-purple-200 ml-1 font-bold">cans / day</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-800/40 text-xs text-purple-200/80 space-y-2">
                <span className="font-bold text-white block flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Canine Feeding Best Practices:
                </span>
                <ul className="space-y-1">
                  <li>• Feed adult dogs <strong>twice daily</strong> (morning and evening) rather than one massive meal to reduce risk of life-threatening Gastric Dilatation-Volvulus (Bloat).</li>
                  <li>• Avoid intense aerobic exercise immediately before or after feeding.</li>
                  <li>• Re-weigh every month to adjust kibble amount if your dog gains or loses weight.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
