import React, { useState, useMemo } from 'react';
import { ShieldAlert, AlertTriangle, Scale, Pill, Clock } from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

export default function CatBenadrylCalculatorPage() {
  const [unit, setUnit] = useState('lbs'); // 'lbs' | 'kg'
  const [weight, setWeight] = useState(10); // 10 lbs default
  const [formulation, setFormulation] = useState('liquid'); // 'liquid' | 'tablet'

  // Standard veterinary calculation: 1 mg per pound (or ~2.0 mg/kg)
  const dosage = useMemo(() => {
    const weightLbs = unit === 'lbs' ? weight : weight * 2.20462;
    const weightKg = unit === 'kg' ? weight : weight * 0.453592;

    // Dose in mg (1 mg per lb)
    const doseMg = Math.round(weightLbs * 1.0 * 10) / 10;

    // Liquid formulation: Children's liquid 12.5 mg per 5 mL (= 2.5 mg/mL)
    const liquidMl = (doseMg / 2.5).toFixed(2);

    // Tablet formulation: 25 mg adult/regular tablet
    let tabletFraction = '';
    const fractionVal = doseMg / 25;
    if (fractionVal <= 0.35) tabletFraction = '1/4 tablet (approx 6.25 mg)';
    else if (fractionVal <= 0.65) tabletFraction = '1/2 tablet (approx 12.5 mg)';
    else if (fractionVal <= 0.85) tabletFraction = '3/4 tablet (approx 18.75 mg)';
    else tabletFraction = '1 full tablet (25 mg)';

    return {
      weightLbs: weightLbs.toFixed(1),
      weightKg: weightKg.toFixed(1),
      doseMg,
      liquidMl,
      tabletFraction,
    };
  }, [unit, weight]);

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/cat-benadryl-dosage-calculator"
          title="Cat Benadryl (Diphenhydramine) Dosage Calculator"
          category="Veterinary & Medication"
          badge="Clinical Dosage Standard"
          description="Calculate safe veterinary dosages of Diphenhydramine for feline allergies, bug stings, and travel anxiety."
        />

        {/* Prominent Emergency Disclaimer Alert */}
        <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm space-y-1">
            <strong className="block text-amber-300 font-black">CRITICAL VETERINARY SAFETY WARNING:</strong>
            <p>
              Always consult your veterinarian before administering any over-the-counter medication. <strong>ONLY USE PLAIN DIPHENHYDRAMINE.</strong> Never use products containing decongestants (Pseudoephedrine/Phenylephrine), pain relievers (Acetaminophen/Tylenol is lethal to cats!), or artificial sweeteners like <strong>Xylitol</strong>.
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
                <span>Pet Weight & Formulation</span>
              </h2>

              {/* Unit Switcher */}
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
                <label htmlFor="benadryl-weight-input">Cat's Exact Weight</label>
                <div className="flex items-center gap-2">
                  <input
                    id="benadryl-weight-input"
                    type="number"
                    step="0.5"
                    min="2"
                    max="35"
                    value={weight}
                    onChange={(e) => setWeight(Math.max(1, parseFloat(e.target.value) || 0))}
                    className="w-20 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                  />
                  <span className="text-xs text-purple-300">{unit}</span>
                </div>
              </div>
              <input
                id="benadryl-weight-slider"
                aria-label="Cat Weight Slider for Benadryl Dosage"
                type="range"
                min={unit === 'lbs' ? 3 : 1.5}
                max={unit === 'lbs' ? 25 : 12}
                step="0.5"
                value={weight}
                onChange={(e) => setWeight(parseFloat(e.target.value))}
                className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
              <div className="flex justify-between text-[11px] text-purple-400/60">
                <span>{unit === 'lbs' ? '5 lbs' : '2.3 kg'}</span>
                <span>{unit === 'lbs' ? '10 lbs (Standard)' : '4.5 kg'}</span>
                <span>{unit === 'lbs' ? '20 lbs' : '9 kg'}</span>
              </div>
            </div>

            {/* Formulation Option */}
            <div className="space-y-2 pt-2">
              <label className="text-sm font-semibold text-purple-200 block">Medication Formulation</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormulation('liquid')}
                  className={`p-3.5 rounded-2xl border text-left transition ${
                    formulation === 'liquid'
                      ? 'bg-brand-600/30 border-brand-500 text-white'
                      : 'bg-themeDark-950/60 border-purple-900/40 text-purple-300 hover:border-purple-700'
                  }`}
                >
                  <p className="text-xs font-bold">Children's Liquid</p>
                  <p className="text-[10px] text-purple-300/70 mt-0.5">12.5 mg / 5 mL (Alcohol & Xylitol-Free)</p>
                </button>
                <button
                  type="button"
                  onClick={() => setFormulation('tablet')}
                  className={`p-3.5 rounded-2xl border text-left transition ${
                    formulation === 'tablet'
                      ? 'bg-brand-600/30 border-brand-500 text-white'
                      : 'bg-themeDark-950/60 border-purple-900/40 text-purple-300 hover:border-purple-700'
                  }`}
                >
                  <p className="text-xs font-bold">25 mg Plain Tablet</p>
                  <p className="text-[10px] text-purple-300/70 mt-0.5">Requires pill cutter / pocket</p>
                </button>
              </div>
            </div>

            {/* Indications Guide */}
            <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-800/40 text-xs text-purple-200/80 space-y-2">
              <span className="font-bold text-white block">Common Feline Indications:</span>
              <ul className="space-y-1 list-disc list-inside text-[11px]">
                <li>Acute insect stings (wasp/bee stings) with mild localized swelling</li>
                <li>Pre-treatment before vaccines in cats with past allergic reactions</li>
                <li>Feline pruritus / allergic skin itching (short-term management)</li>
                <li>Motion sickness during travel or carrier transport</li>
              </ul>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-6 space-y-6">
            {/* Main Dosage Display */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-brand-500/40 shadow-2xl">
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/20 blur-3xl rounded-full pointer-events-none" />

              <span className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <Pill className="w-4 h-4 text-brand-400" />
                Target Single Dose (Diphenhydramine)
              </span>

              <div className="flex items-baseline gap-3 my-4">
                <span className="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-brand-300 to-indigo-200">
                  {dosage.doseMg}
                </span>
                <span className="text-2xl font-bold text-purple-200">mg</span>
              </div>

              {/* Formulated Volume / Fraction */}
              <div className="pt-4 border-t border-purple-900/40 space-y-3">
                {formulation === 'liquid' ? (
                  <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-800/60 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-purple-400 block font-bold">Liquid Syringe Volume (Oral):</span>
                      <span className="text-xs text-purple-300">Using 12.5mg/5mL Children's Liquid</span>
                    </div>
                    <span className="text-3xl font-black text-brand-300">{dosage.liquidMl} mL</span>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-800/60 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-purple-400 block font-bold">Tablet Portion:</span>
                      <span className="text-xs text-purple-300">From standard 25 mg tablet</span>
                    </div>
                    <span className="text-lg font-black text-brand-300">{dosage.tabletFraction}</span>
                  </div>
                )}

                <div className="flex items-center gap-2 text-xs text-purple-200">
                  <Clock className="w-4 h-4 text-brand-400 flex-shrink-0" />
                  <span><strong>Frequency:</strong> Administer every 8 to 12 hours (maximum 2-3 doses per 24 hours).</span>
                </div>
              </div>
            </div>

            {/* Feline Salivation & Pill Warning */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <span>Important Administration Advice</span>
              </h3>
              <p className="text-xs text-purple-200/80 leading-relaxed">
                Diphenhydramine tastes notoriously bitter to felines. Liquid Benadryl or broken pills that touch the cat’s tongue frequently induce <strong>profuse foaming and drooling</strong>.
              </p>
              <div className="p-3.5 rounded-2xl bg-purple-950/40 border border-purple-800/40 text-xs text-purple-200 space-y-1">
                <p><strong>Vet Recommended Trick:</strong> Place the cut tablet inside an empty gelatin capsule or roll it into a soft treats pill pocket so your cat swallows it without tasting the bitter active ingredient.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contraindications & Overdose Guide */}
        <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-rose-400 block mb-1">
              SAFETY CONTRAINDICATIONS
            </span>
            <h3 className="text-2xl font-black text-white">When You MUST NOT Give Benadryl to a Cat</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm text-purple-200/80">
            <div className="p-4 rounded-2xl bg-themeDark-950/60 border border-purple-900/40 space-y-2">
              <h4 className="font-bold text-rose-300 text-base">Underlying Medical Conditions</h4>
              <p className="leading-relaxed">
                Never give to cats with closed-angle glaucoma, severe cardiac disease, high blood pressure (hypertension), urinary obstruction, or hyperthyroidism without strict veterinary supervision.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-themeDark-950/60 border border-purple-900/40 space-y-2">
              <h4 className="font-bold text-rose-300 text-base">Paradoxical Excitation</h4>
              <p className="leading-relaxed">
                While dogs usually become drowsy, some cats experience paradoxical central nervous system stimulation: extreme pacing, vocalizing, dilated pupils, and agitation instead of sedation.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-themeDark-950/60 border border-purple-900/40 space-y-2">
              <h4 className="font-bold text-rose-300 text-base">Anaphylaxis Emergency</h4>
              <p className="leading-relaxed">
                Oral Benadryl takes 30-60 minutes to absorb. If your cat is experiencing acute throat swelling, gasping for breath, pale or blue gums, or sudden collapse, do NOT wait — rush to an emergency animal hospital immediately.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
