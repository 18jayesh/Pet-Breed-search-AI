import React, { useState, useMemo } from 'react';
import { ShieldAlert, AlertTriangle, Scale, Pill, Clock, HeartPulse, CheckCircle2 } from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

export default function DogBenadrylCalculatorPage() {
  const [unit, setUnit] = useState('lbs'); // 'lbs' | 'kg'
  const [weight, setWeight] = useState(25); // 25 lbs default medium dog
  const [frequency, setFrequency] = useState('8-12'); // hours
  const [indication, setIndication] = useState('allergies'); // 'allergies' | 'bee_sting' | 'motion_sickness' | 'travel_anxiety'

  // Standard veterinary canine dosage: 1 mg per pound (2.2 mg/kg)
  const dosage = useMemo(() => {
    const weightLbs = unit === 'lbs' ? weight : weight * 2.20462;
    const weightKg = unit === 'kg' ? weight : weight * 0.453592;

    // Standard Dose (1 mg / lb)
    const doseMg = Math.round(weightLbs * 1.0 * 10) / 10;
    // Dose range: 0.9 - 1.5 mg / lb for acute vs mild
    const minDoseMg = Math.round(weightLbs * 0.9 * 10) / 10;
    const maxDoseMg = Math.round(weightLbs * 1.5 * 10) / 10;

    // 25 mg tablet calculation
    const tablets25 = (doseMg / 25).toFixed(1);
    let tabletRecommendation = '';
    const fractionVal = doseMg / 25;
    if (fractionVal < 0.4) tabletRecommendation = '1/4 to 1/2 tablet (25mg tablet)';
    else if (fractionVal < 0.75) tabletRecommendation = '1/2 tablet (12.5 mg)';
    else if (fractionVal < 1.25) tabletRecommendation = '1 tablet (25 mg)';
    else if (fractionVal < 1.75) tabletRecommendation = '1.5 tablets (37.5 mg)';
    else if (fractionVal < 2.25) tabletRecommendation = '2 tablets (50 mg)';
    else if (fractionVal < 3.25) tabletRecommendation = '3 tablets (75 mg)';
    else {
      const whole = Math.round(fractionVal);
      tabletRecommendation = `${whole} tablets (${whole * 25} mg)`;
    }

    // 50 mg caplet calculation (for larger dogs > 40 lbs)
    const caplets50 = doseMg >= 40 ? `${(doseMg / 50).toFixed(1)} caplets (50mg each)` : 'Not recommended (use 25mg tablets or liquid)';

    // Liquid Children's Diphenhydramine (12.5 mg per 5 mL = 2.5 mg/mL)
    const liquidMl = (doseMg / 2.5).toFixed(1);
    const liquidTsp = (parseFloat(liquidMl) / 5.0).toFixed(1);

    return {
      weightLbs: weightLbs.toFixed(1),
      weightKg: weightKg.toFixed(1),
      doseMg,
      minDoseMg,
      maxDoseMg,
      tablets25,
      tabletRecommendation,
      caplets50,
      liquidMl,
      liquidTsp,
    };
  }, [unit, weight]);

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/dog-benadryl-dosage-calculator"
          title="Dog Benadryl (Diphenhydramine) Dosage Calculator"
          category="Veterinary & Medication"
          badge="Canine Clinical Dosage Standard"
          description="Calculate safe veterinary Diphenhydramine dosage for canine allergic reactions, insect bites, itching, and motion sickness based on body weight."
        />

        {/* Emergency Medical Disclaimer Alert */}
        <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm space-y-1">
            <strong className="block text-amber-300 font-black">CRITICAL CANINE SAFETY WARNING:</strong>
            <p>
              Always consult your veterinarian before administering any medication. <strong>ONLY USE PLAIN DIPHENHYDRAMINE HCL.</strong> NEVER give combination cold/flu products containing <strong>Pseudoephedrine</strong> or <strong>Acetaminophen</strong>. Check liquid formulas carefully to ensure they are <strong>100% ALCOHOL-FREE & XYLITOL-FREE</strong> (Xylitol / Birch Sugar causes fatal liver failure and hypoglycemia in dogs).
            </p>
          </div>
        </div>

        {/* Workstation Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* Controls Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-brand-400" />
                <span>Dog Weight & Indication</span>
              </h2>

              {/* Unit Switcher */}
              <div className="flex items-center bg-themeDark-800 p-1 rounded-xl border border-purple-900/50">
                <button
                  type="button"
                  onClick={() => {
                    if (unit === 'kg') {
                      setWeight(Math.round(weight * 2.20462));
                      setUnit('lbs');
                    }
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    unit === 'lbs'
                      ? 'bg-brand-600 text-white shadow-md'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  lbs (Pounds)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (unit === 'lbs') {
                      setWeight(Math.round((weight / 2.20462) * 2) / 2);
                      setUnit('kg');
                    }
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    unit === 'kg'
                      ? 'bg-brand-600 text-white shadow-md'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  kg (Kilograms)
                </button>
              </div>
            </div>

            {/* Weight Slider & Input */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <span>Dog Body Weight</span>
                <span className="text-2xl font-black text-brand-400">
                  {weight} {unit}
                  <span className="text-xs text-purple-400 font-normal ml-2">
                    ({unit === 'lbs' ? `${dosage.weightKg} kg` : `${dosage.weightLbs} lbs`})
                  </span>
                </span>
              </div>
              <input
                type="range"
                min={unit === 'lbs' ? 2 : 1}
                max={unit === 'lbs' ? 180 : 80}
                step={unit === 'lbs' ? 1 : 0.5}
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full accent-brand-500 h-2 bg-themeDark-700 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-purple-400">
                <span>Toy Dog ({unit === 'lbs' ? '5 lbs' : '2.3 kg'})</span>
                <span>Medium ({unit === 'lbs' ? '40 lbs' : '18 kg'})</span>
                <span>Giant ({unit === 'lbs' ? '120+ lbs' : '55+ kg'})</span>
              </div>
            </div>

            {/* Quick Weight Presets */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-purple-300 uppercase tracking-wider">Common Dog Weight Presets</label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: 'Chihuahua / Toy', lbs: 6, kg: 2.7 },
                  { label: 'Frenchie / Pug', lbs: 22, kg: 10 },
                  { label: 'Golden / Lab', lbs: 65, kg: 29.5 },
                  { label: 'Great Dane / Mastiff', lbs: 130, kg: 59 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setWeight(unit === 'lbs' ? preset.lbs : preset.kg)}
                    className="p-2 text-center rounded-xl bg-themeDark-800/80 hover:bg-brand-600/30 border border-purple-900/40 text-xs text-purple-200 hover:text-white transition-all"
                  >
                    <div className="font-bold">{unit === 'lbs' ? `${preset.lbs} lbs` : `${preset.kg} kg`}</div>
                    <div className="text-[10px] text-purple-400 truncate">{preset.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Indication / Reason */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-purple-300 uppercase tracking-wider">Condition / Reason</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'allergies', label: 'Environmental Allergies / Itch', desc: 'Seasonal itching, grass allergy' },
                  { id: 'bee_sting', label: 'Bee Sting / Insect Bite', desc: 'Rapid swelling reduction' },
                  { id: 'motion_sickness', label: 'Car Sickness / Vomiting', desc: 'Give 30-60 min before travel' },
                  { id: 'travel_anxiety', label: 'Mild Sedation / Fireworks', desc: 'Mild calming effect' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIndication(item.id)}
                    className={`p-3 rounded-2xl text-left border transition-all ${
                      indication === item.id
                        ? 'bg-brand-600/30 border-brand-500 text-white'
                        : 'bg-themeDark-800/60 border-purple-900/40 text-purple-300 hover:border-purple-700'
                    }`}
                  >
                    <div className="text-xs font-bold text-white">{item.label}</div>
                    <div className="text-[10px] text-purple-400 mt-0.5">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Frequency Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-brand-400" />
                Dosing Frequency
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFrequency('8-12')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    frequency === '8-12'
                      ? 'bg-brand-600/30 border-brand-500 text-white'
                      : 'bg-themeDark-800/60 border-purple-900/40 text-purple-300'
                  }`}
                >
                  <div className="font-semibold text-sm">Every 8 to 12 Hours</div>
                  <div className="text-xs text-purple-400">2 - 3 times daily (Standard)</div>
                </button>
                <button
                  type="button"
                  onClick={() => setFrequency('single')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    frequency === 'single'
                      ? 'bg-brand-600/30 border-brand-500 text-white'
                      : 'bg-themeDark-800/60 border-purple-900/40 text-purple-300'
                  }`}
                >
                  <div className="font-semibold text-sm">Single Pre-Travel Dose</div>
                  <div className="text-xs text-purple-400">30 - 60 min before car ride</div>
                </button>
              </div>
            </div>
          </div>

          {/* Results Summary Card */}
          <div className="lg:col-span-6 space-y-6">
            {/* Primary Dosage Card */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 border border-brand-500/30 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
                <span className="text-xs font-black uppercase tracking-wider text-purple-300">Recommended Canine Dose</span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  Standard 1 mg / lb
                </span>
              </div>

              {/* Huge Dose Value */}
              <div className="py-6 text-center">
                <div className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-white to-purple-200">
                  {dosage.doseMg} <span className="text-2xl font-bold text-brand-400">mg</span>
                </div>
                <p className="text-xs sm:text-sm text-purple-300 mt-2">
                  Diphenhydramine Active Ingredient (Range: {dosage.minDoseMg} - {dosage.maxDoseMg} mg)
                </p>
              </div>

              {/* Formulation Options Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-purple-900/40">
                {/* 25mg Tablet Card */}
                <div className="p-4 rounded-2xl bg-themeDark-800/80 border border-purple-800/50 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-brand-300">
                    <Pill className="w-4 h-4 text-brand-400" />
                    <span>25 mg Regular Tablet</span>
                  </div>
                  <div className="text-lg font-black text-white">{dosage.tabletRecommendation}</div>
                  <div className="text-[11px] text-purple-400">
                    Exact: {dosage.tablets25} tablet(s) of 25 mg
                  </div>
                </div>

                {/* Liquid Formulation */}
                <div className="p-4 rounded-2xl bg-themeDark-800/80 border border-purple-800/50 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <HeartPulse className="w-4 h-4 text-amber-400" />
                    <span>Children's Liquid (12.5mg/5mL)</span>
                  </div>
                  <div className="text-lg font-black text-white">{dosage.liquidMl} mL</div>
                  <div className="text-[11px] text-purple-400">
                    Approx. {dosage.liquidTsp} teaspoon(s) (Alcohol/Xylitol-free)
                  </div>
                </div>
              </div>

              {/* 50mg Caplets Note for Big Dogs */}
              {dosage.weightLbs >= 45 && (
                <div className="mt-4 p-3 rounded-xl bg-purple-900/30 border border-purple-800/40 text-xs text-purple-200 flex items-center justify-between">
                  <span><strong>50 mg Adult Caplets:</strong> {dosage.caplets50}</span>
                  <span className="text-emerald-400 font-semibold">Suitable for large dog</span>
                </div>
              )}
            </div>

            {/* Administration & Timing Protocols */}
            <div className="glass-purple-card rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Administration Guidelines</span>
              </h3>
              <ul className="text-xs text-purple-300 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-brand-400 font-bold">•</span>
                  <span><strong>With Food:</strong> Wrap tablets in a small spoonful of plain peanut butter (verify Xylitol-free!), cream cheese, or meat to prevent gastrointestinal upset.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-400 font-bold">•</span>
                  <span><strong>Onset Time:</strong> Takes approximately 30 to 60 minutes to take full effect and lasts approximately 8 to 12 hours.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-400 font-bold">•</span>
                  <span><strong>Side Effects:</strong> Common side effects include mild drowsiness, dry mouth, or mild sluggishness. Rarely, some dogs experience paradoxical excitation/hyperactivity.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-400 font-bold">•</span>
                  <span><strong>When to Go to Emergency:</strong> If your dog has facial swelling closing the throat, wheezing, pale gums, or collapse, rush to emergency veterinary care immediately.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Detailed Veterinary Reference Guide */}
        <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-brand-400" />
            <span>Comprehensive Canine Benadryl Dosage Reference Table</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-purple-200">
              <thead className="bg-themeDark-800 text-purple-300 uppercase text-[11px] font-bold">
                <tr>
                  <th className="py-3 px-4 rounded-l-xl">Dog Weight (lbs)</th>
                  <th className="py-3 px-4">Dog Weight (kg)</th>
                  <th className="py-3 px-4">Standard Dose (mg)</th>
                  <th className="py-3 px-4">25 mg Tablets</th>
                  <th className="py-3 px-4 rounded-r-xl">Liquid (12.5mg/5mL)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/40">
                {[
                  { lbs: '5 lbs', kg: '2.3 kg', mg: '5 mg', tab: 'Use liquid or 1/4 tab', ml: '2.0 mL' },
                  { lbs: '10 lbs', kg: '4.5 kg', mg: '10 mg', tab: '1/2 tablet (approx)', ml: '4.0 mL' },
                  { lbs: '15 lbs', kg: '6.8 kg', mg: '15 mg', tab: '1/2 to 3/4 tablet', ml: '6.0 mL' },
                  { lbs: '25 lbs', kg: '11.3 kg', mg: '25 mg', tab: '1 tablet (25 mg)', ml: '10.0 mL' },
                  { lbs: '35 lbs', kg: '15.9 kg', mg: '35 mg', tab: '1.5 tablets', ml: '14.0 mL' },
                  { lbs: '50 lbs', kg: '22.7 kg', mg: '50 mg', tab: '2 tablets (or 1 caplet)', ml: '20.0 mL' },
                  { lbs: '75 lbs', kg: '34.0 kg', mg: '75 mg', tab: '3 tablets', ml: '30.0 mL' },
                  { lbs: '100 lbs', kg: '45.4 kg', mg: '100 mg', tab: '4 tablets (or 2 caplets)', ml: '40.0 mL' },
                ].map((row, idx) => (
                  <tr key={idx} className="hover:bg-themeDark-800/40 transition-colors">
                    <td className="py-3 px-4 font-semibold text-white">{row.lbs}</td>
                    <td className="py-3 px-4">{row.kg}</td>
                    <td className="py-3 px-4 font-bold text-brand-300">{row.mg}</td>
                    <td className="py-3 px-4">{row.tab}</td>
                    <td className="py-3 px-4 font-mono text-amber-300">{row.ml}</td>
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
