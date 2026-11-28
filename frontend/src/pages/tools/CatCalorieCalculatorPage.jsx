import React, { useState, useMemo } from 'react';
import { Flame, Utensils, Scale, ShieldCheck } from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

export default function CatCalorieCalculatorPage() {
  const [unit, setUnit] = useState('lbs'); // 'lbs' | 'kg'
  const [weight, setWeight] = useState(10); // 10 lbs or ~4.5 kg
  const [activityProfile, setActivityProfile] = useState('neutered-adult');
  const [bcs, setBcs] = useState(5); // 1-9 BCS scale
  const [dietMode, setDietMode] = useState('combo'); // 'dry' | 'wet' | 'combo'
  const [dryKcalPerCup, setDryKcalPerCup] = useState(380);
  const [wetKcalPerCan, setWetKcalPerCan] = useState(85);

  // Activity profile multipliers relative to RER
  const PROFILES = [
    { id: 'neutered-adult', name: 'Neutered Adult', factor: 1.2, desc: 'Average indoor desexed cat' },
    { id: 'intact-adult', name: 'Intact Adult', factor: 1.4, desc: 'Unaltered adult male or female' },
    { id: 'inactive', name: 'Inactive / Prone to Weight Gain', factor: 1.0, desc: 'Couch potato / low activity' },
    { id: 'weight-loss', name: 'Weight Loss Program', factor: 0.8, desc: 'Safe veterinary weight reduction' },
    { id: 'weight-gain', name: 'Weight Gain Plan', factor: 1.4, desc: 'Underweight or recovering cat' },
    { id: 'kitten-young', name: 'Kitten (< 4 Months)', factor: 2.5, desc: 'Rapid bone and muscle growth' },
    { id: 'kitten-older', name: 'Kitten (4 - 12 Months)', factor: 2.0, desc: 'Active adolescent growth' },
    { id: 'active', name: 'Active / Explorer', factor: 1.6, desc: 'High energy or outdoor access' },
    { id: 'senior', name: 'Senior (11+ Years)', factor: 1.1, desc: 'Aging feline metabolism' },
    { id: 'pregnant', name: 'Pregnant / Lactating Queen', factor: 2.5, desc: 'Nursing or gestation phase' },
  ];

  const currentProfile = PROFILES.find((p) => p.id === activityProfile) || PROFILES[0];

  // Calculation logic
  const calculation = useMemo(() => {
    const weightInKg = unit === 'lbs' ? weight * 0.453592 : weight;
    if (weightInKg <= 0) return { rer: 0, mer: 0, dryCups: 0, wetCans: 0 };

    // Standard WSAVA Feline Resting Energy Requirement formula:
    // RER = 70 * (weight_kg ^ 0.75)
    const rer = 70 * Math.pow(weightInKg, 0.75);

    // MER (Maintenance Energy Requirement)
    const mer = rer * currentProfile.factor;

    // Portion computations
    let dryCups = 0;
    let wetCans = 0;

    if (dietMode === 'dry') {
      dryCups = mer / (dryKcalPerCup || 380);
    } else if (dietMode === 'wet') {
      wetCans = mer / (wetKcalPerCan || 85);
    } else {
      // 50% Dry + 50% Wet combo
      dryCups = (mer * 0.5) / (dryKcalPerCup || 380);
      wetCans = (mer * 0.5) / (wetKcalPerCan || 85);
    }

    return {
      weightKg: weightInKg.toFixed(2),
      rer: Math.round(rer),
      mer: Math.round(mer),
      dryCups: dryCups.toFixed(2),
      wetCans: wetCans.toFixed(1),
    };
  }, [unit, weight, currentProfile, dietMode, dryKcalPerCup, wetKcalPerCan]);

  // BCS interpretation
  const bcsDetails = useMemo(() => {
    if (bcs <= 3) {
      return {
        label: 'Underweight',
        statusColor: 'text-amber-400',
        barColor: 'bg-amber-400',
        advice: 'Ribs easily visible, no palpable fat pad, marked abdominal tuck. Consult a vet to increase calorie density.',
      };
    } else if (bcs <= 5) {
      return {
        label: 'Ideal Body Condition',
        statusColor: 'text-emerald-400',
        barColor: 'bg-emerald-400',
        advice: 'Well-proportioned, slight waist observed behind ribs, ribs easily felt under a thin layer of fat pad.',
      };
    } else if (bcs <= 7) {
      return {
        label: 'Overweight',
        statusColor: 'text-orange-400',
        barColor: 'bg-orange-400',
        advice: 'Ribs difficult to palpate beneath heavy fat cover, rounding waistline. Consider switching to light/weight control.',
      };
    } else {
      return {
        label: 'Obese (High Health Risk)',
        statusColor: 'text-rose-400',
        barColor: 'bg-rose-400',
        advice: 'Massive fat deposits over lumbar area and face, protruding distended abdomen. Risk of diabetes, fatty liver, and arthritis.',
      };
    }
  }, [bcs]);

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/cat-calorie-calculator"
          title="Cat Calorie & Daily Portion Calculator"
          category="Nutrition & Health"
          badge="WSAVA Standard"
          description="Calculate your cat’s exact Resting Energy (RER) & Maintenance Energy (MER) daily kcal requirements and precise meal portions."
        />

        {/* Workstation Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* Inputs Section */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-brand-400" />
                <span>Pet Details & Weight</span>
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
                    unit === 'lbs' ? 'bg-brand-600 text-white' : 'text-purple-300 hover:text-white'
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
                    unit === 'kg' ? 'bg-brand-600 text-white' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  kg
                </button>
              </div>
            </div>

            {/* Weight Slider & Input */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <label htmlFor="cat-weight-input">Current Cat Weight</label>
                <div className="flex items-center gap-2">
                  <input
                    id="cat-weight-input"
                    type="number"
                    step="0.5"
                    min="1"
                    max="40"
                    value={weight}
                    onChange={(e) => setWeight(Math.max(0.5, parseFloat(e.target.value) || 0))}
                    className="w-20 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                  />
                  <span className="text-xs text-purple-300">{unit}</span>
                </div>
              </div>
              <input
                id="cat-weight-slider"
                aria-label="Cat Weight Slider"
                type="range"
                min={unit === 'lbs' ? 2 : 1}
                max={unit === 'lbs' ? 30 : 14}
                step="0.5"
                value={weight}
                onChange={(e) => setWeight(parseFloat(e.target.value))}
                className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
              <div className="flex justify-between text-[11px] text-purple-400/60">
                <span>{unit === 'lbs' ? '2 lbs (Kitten)' : '1 kg'}</span>
                <span>{unit === 'lbs' ? '10 lbs (Avg Cat)' : '4.5 kg'}</span>
                <span>{unit === 'lbs' ? '20+ lbs (Giant)' : '10+ kg'}</span>
              </div>
            </div>

            {/* Life Stage / Activity Profile */}
            <div className="space-y-2">
              <label htmlFor="activity-profile-select" className="text-sm font-semibold text-purple-200 block">Life Stage & Metabolic Status</label>
              <select
                id="activity-profile-select"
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

            {/* Body Condition Score (BCS 1-9) */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-purple-200">Body Condition Score (BCS)</span>
                <span className={`font-bold ${bcsDetails.statusColor}`}>
                  {bcs}/9 — {bcsDetails.label}
                </span>
              </div>
              <input
                id="bcs-score-slider"
                aria-label="Body Condition Score Slider"
                type="range"
                min="1"
                max="9"
                value={bcs}
                onChange={(e) => setBcs(parseInt(e.target.value))}
                className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
              <p className="text-[11px] text-purple-300/70">{bcsDetails.advice}</p>
            </div>

            {/* Food Portion Settings */}
            <div className="pt-4 border-t border-purple-900/40 space-y-3">
              <label className="text-sm font-semibold text-white block">Feeding Type & Caloric Density</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'combo', label: '50% Dry + 50% Wet' },
                  { id: 'dry', label: '100% Dry Kibble' },
                  { id: 'wet', label: '100% Wet Canned' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setDietMode(m.id)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition ${
                      dietMode === m.id
                        ? 'bg-brand-600 text-white border-brand-500'
                        : 'bg-themeDark-950 text-purple-300 border-purple-900 hover:border-purple-700'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Advanced Calorie inputs */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label htmlFor="kibble-kcal-input" className="text-[11px] text-purple-300/80 block mb-1">Kibble (kcal / standard 8oz cup)</label>
                  <input
                    id="kibble-kcal-input"
                    type="number"
                    value={dryKcalPerCup}
                    onChange={(e) => setDryKcalPerCup(parseInt(e.target.value) || 380)}
                    className="w-full bg-themeDark-950 border border-purple-850 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label htmlFor="canned-kcal-input" className="text-[11px] text-purple-300/80 block mb-1">Canned Food (kcal / 3oz can)</label>
                  <input
                    id="canned-kcal-input"
                    type="number"
                    value={wetKcalPerCan}
                    onChange={(e) => setWetKcalPerCan(parseInt(e.target.value) || 85)}
                    className="w-full bg-themeDark-950 border border-purple-850 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-6 space-y-6">
            {/* Total Daily Calorie Box */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-brand-500/40 shadow-2xl">
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/20 blur-3xl rounded-full pointer-events-none" />

              <span className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-400" />
                Target Daily Calorie Intake (MER)
              </span>

              <div className="flex items-baseline gap-3 my-4">
                <span className="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-orange-300 to-rose-300">
                  {calculation.mer}
                </span>
                <span className="text-2xl font-bold text-purple-200">kcal / day</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-purple-900/40 text-xs">
                <div>
                  <span className="text-purple-400 block font-bold">Base RER (At Rest):</span>
                  <span className="text-white text-base font-bold">{calculation.rer} kcal/day</span>
                </div>
                <div>
                  <span className="text-purple-400 block font-bold">Metabolic Multiplier:</span>
                  <span className="text-white text-base font-bold">{currentProfile.factor}x</span>
                </div>
              </div>
            </div>

            {/* Meal Portions Output Card */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Utensils className="w-4 h-4 text-brand-400" />
                <span>Recommended Daily Feeding Portions</span>
              </h3>

              {dietMode === 'dry' && (
                <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-purple-300 font-bold block">100% Dry Food</span>
                    <span className="text-xs text-purple-400">Based on {dryKcalPerCup} kcal/cup</span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-brand-300">{calculation.dryCups}</span>
                    <span className="text-xs text-purple-200 ml-1 font-bold">cups / day</span>
                  </div>
                </div>
              )}

              {dietMode === 'wet' && (
                <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-purple-300 font-bold block">100% Wet Canned Food</span>
                    <span className="text-xs text-purple-400">Based on {wetKcalPerCan} kcal / 3oz can</span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-brand-300">{calculation.wetCans}</span>
                    <span className="text-xs text-purple-200 ml-1 font-bold">cans / day</span>
                  </div>
                </div>
              )}

              {dietMode === 'combo' && (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-purple-300 font-bold block">Dry Kibble (50% Calories)</span>
                      <span className="text-xs text-purple-400">Provides {Math.round(calculation.mer * 0.5)} kcal</span>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-brand-300">{calculation.dryCups}</span>
                      <span className="text-xs text-purple-200 ml-1 font-bold">cups / day</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-purple-300 font-bold block">Wet Canned (50% Calories)</span>
                      <span className="text-xs text-purple-400">Provides {Math.round(calculation.mer * 0.5)} kcal</span>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-brand-300">{calculation.wetCans}</span>
                      <span className="text-xs text-purple-200 ml-1 font-bold">cans / day</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Feeding schedule recommendations */}
              <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-800/40 text-xs text-purple-200/80 space-y-2">
                <span className="font-bold text-white block flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Clinical Veterinary Feeding Tips:
                </span>
                <ul className="space-y-1">
                  <li>• Divide daily total into <strong>2 to 3 smaller meals</strong> to mimic natural feline hunting cycles.</li>
                  <li>• Wet food helps prevent urinary crystals and chronic kidney disease by boosting hydration.</li>
                  <li>• Re-weigh your cat every 2-4 weeks to fine-tune kcal portions as weight stabilizes.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Educational Guide Section */}
        <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              VETERINARY NUTRITION GUIDE
            </span>
            <h3 className="text-2xl font-black text-white">How Are Feline Caloric Requirements Calculated?</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm text-purple-200/80">
            <div className="p-4 rounded-2xl bg-themeDark-950/60 border border-purple-900/40 space-y-2">
              <h4 className="font-bold text-white text-base">1. Resting Energy (RER)</h4>
              <p className="leading-relaxed">
                RER is the baseline energy needed for vital organs (heart, respiration, cellular repair) at complete rest in a thermo-neutral room. Calculated as 70 × (Body Weight in kg)<sup>0.75</sup>.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-themeDark-950/60 border border-purple-900/40 space-y-2">
              <h4 className="font-bold text-white text-base">2. Maintenance Energy (MER)</h4>
              <p className="leading-relaxed">
                MER incorporates activity, age, desexing status, and thermoregulation. Neutering removes reproductive hormones, reducing feline energy expenditure by approx 20-25%.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-themeDark-950/60 border border-purple-900/40 space-y-2">
              <h4 className="font-bold text-white text-base">3. Safe Weight Loss</h4>
              <p className="leading-relaxed">
                Cats should never be starved or crash-dieted. Rapid weight reduction triggers Feline Hepatic Lipidosis (fatal fatty liver). Safe loss is limited to 1% to 2% of body weight per week.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
