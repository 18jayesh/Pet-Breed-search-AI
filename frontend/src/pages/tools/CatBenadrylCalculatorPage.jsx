import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Globe,
  HelpCircle,
  Info,
  Pill,
  Scale,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

const SEO_TITLE = 'Cat Benadryl Dosage Calculator & Dosage Chart (mg + mL)';
const SEO_DESCRIPTION =
  'Use our cat Benadryl dosage calculator to estimate a weight-based diphenhydramine dose in mg and mL, plus a dosage chart and safety checks for your vet.';

const HOW_TO_USE_STEPS = [
  {
    step: '01',
    title: 'Weigh your cat.',
    desc: 'Use a recent weight in pounds or kilograms. If your cat is overweight, ask your vet which weight to use.',
  },
  {
    step: '02',
    title: 'Choose the product form.',
    desc: 'Select tablet, capsule or liquid.',
  },
  {
    step: '03',
    title: 'Enter the strength from the label.',
    desc: 'For tablets this is the milligrams in each tablet, such as 25 mg. For liquid it is the milligrams per amount of liquid, such as 12.5 mg per 5 mL.',
  },
  {
    step: '04',
    title: 'Read your result.',
    desc: "You'll see the dose in mg, plus the matching amount of tablet or mL of liquid.",
  },
  {
    step: '05',
    title: 'Confirm with your vet.',
    desc: 'Share the number and the product label before giving anything.',
  },
];

const DOSAGE_CHART_ROWS = [
  { weight: '4 lb (1.8 kg)', dose: '4 mg', liquid: '1.6 mL', tablet: 'Too small to split accurately' },
  { weight: '6 lb (2.7 kg)', dose: '6 mg', liquid: '2.4 mL', tablet: 'About ¼ tablet' },
  { weight: '8 lb (3.6 kg)', dose: '8 mg', liquid: '3.2 mL', tablet: 'About ⅓ tablet' },
  { weight: '10 lb (4.5 kg)', dose: '10 mg', liquid: '4.0 mL', tablet: 'Under ½ tablet' },
  { weight: '12 lb (5.4 kg)', dose: '12 mg', liquid: '4.8 mL', tablet: 'About ½ tablet' },
  { weight: '14 lb (6.4 kg)', dose: '14 mg', liquid: '5.6 mL', tablet: 'Just over ½ tablet' },
  { weight: '16 lb (7.3 kg)', dose: '16 mg', liquid: '6.4 mL', tablet: 'About ⅔ tablet' },
];

const LABEL_CHECKS = [
  'Diphenhydramine is the only active ingredient. Avoid "Plus Congestion," "Cold & Flu," "Sinus" and "PM" products.',
  'There is no decongestant. Phenylephrine and pseudoephedrine are dangerous for cats.',
  'There is no pain reliever. Acetaminophen (paracetamol) is toxic to cats, even in small amounts.',
  'It is not extended-release. Slow-release capsules are hard to dose safely.',
  'The liquid is alcohol-free. Check the inactive ingredients too.',
  'It is not a skin cream or gel. Cats lick topical products off their fur.',
];

const COUNTRY_DIFFERENCES = [
  {
    country: 'USA, Canada',
    contains: 'Diphenhydramine, alone or mixed with decongestants',
    lookFor: '"Diphenhydramine HCl" as the only active ingredient',
  },
  {
    country: 'UK',
    contains: 'Usually acrivastine or cetirizine, not diphenhydramine',
    lookFor: "Don't use this calculator for UK Benadryl. Ask your vet",
  },
  {
    country: 'Australia',
    contains: 'Mostly cough liquids with mixed ingredients',
    lookFor: 'Avoid unless your vet names a specific product',
  },
  {
    country: 'Brazil, Mexico',
    contains: 'Cough syrups that can combine diphenhydramine with other ingredients',
    lookFor: 'Difenidramina (PT) or difenhidramina (ES) as the only active ingredient',
  },
  {
    country: 'Spain',
    contains: 'Brand names and products vary',
    lookFor: 'Difenhidramina as the only active ingredient; ask your vet or pharmacist',
  },
];

const TABLET_VS_LIQUID_ROWS = [
  {
    aspect: 'Accuracy for small cats',
    tablet: 'Low, because you need small fractions',
    liquid: 'High, because you can measure in 0.1 mL steps',
  },
  {
    aspect: 'Ease of giving',
    tablet: 'Can be hidden in a pill pocket',
    liquid: 'Bitter taste, so many cats resist',
  },
  {
    aspect: 'What to watch',
    tablet: 'Only split scored tablets',
    liquid: 'Use an oral syringe, not a kitchen spoon',
  },
  {
    aspect: 'Often better for',
    tablet: 'Larger cats',
    liquid: 'Cats under about 12 lb',
  },
];

const VET_INDICATIONS = [
  { title: 'Insect bites and stings', desc: 'to reduce swelling and itching' },
  { title: 'Mild allergic reactions', desc: 'such as hives or facial swelling' },
  { title: 'Vaccine reactions', desc: 'sometimes given before or after a shot' },
  { title: 'Motion sickness', desc: 'for some cats on car trips' },
];

const DO_NOT_GIVE_CONDITIONS = [
  'Is a kitten, pregnant or nursing',
  'Is a senior cat',
  'Has glaucoma, heart disease or high blood pressure',
  'Has hyperthyroidism or asthma',
  'Has urinary problems or trouble passing urine',
  'Takes other medicines that cause drowsiness',
];

const COMMON_SIDE_EFFECTS = [
  'Sleepiness or low energy',
  'Dry mouth or drooling',
  'Vomiting, diarrhoea or poor appetite',
  'Trouble passing urine',
];

const OVERDOSE_SIGNS = [
  'Restlessness or unusual excitement',
  'Fast heartbeat or fast breathing',
  'Tremors or seizures',
  'Extreme sleepiness or collapse',
];

const FAQ_ITEMS = [
  {
    question: '1. How much Benadryl can I give my cat?',
    answer:
      'A general guideline is 1 milligram of diphenhydramine per pound of body weight; therefore, a 10-pound cat would receive approximately 10 milligrams. Veterinary references suggest 2–4 milligrams per kilogram. Your veterinarian should confirm the specific dosage for your cat.',
  },
  {
    question: '2. How often can a cat take Benadryl?',
    answer:
      'Veterinarians typically prescribe it every 8 to 12 hours. Do not administer two doses close together to "make up" for a missed dose. If your cat requires it for longer than a few days, consult your veterinarian to determine the underlying cause.',
  },
  {
    question: "3. Can I use children's liquid Benadryl for my cat?",
    answer:
      'Often, yes—provided that diphenhydramine is the sole active ingredient and the product contains no alcohol. At a concentration of 12.5 milligrams per 5 mL, there are 2.5 milligrams in every 1 mL. Measure the dose using an oral syringe.',
  },
  {
    question: '4. How long does Benadryl remain effective in cats?',
    answer:
      'It generally begins to take effect within one to two hours. Its duration is short-term, and its effects typically wear off within a day. Cats with liver or kidney disease may eliminate the drug more slowly.',
  },
  {
    question: '5. Can I give my cat Benadryl to calm her down for travel?',
    answer:
      'It is not a reliable sedative for cats. Some cats may become excited or agitated instead of sleepy. Ask your veterinarian about safe alternatives designed for travel-related stress.',
  },
  {
    question: '6. I am in the UK. Can I use Benadryl from a UK pharmacy?',
    answer:
      'Benadryl allergy products in the UK typically contain acrivastine or cetirizine, not diphenhydramine; therefore, the results from this calculator do not apply to them. Do not substitute one antihistamine for another without consulting your veterinarian.',
  },
  {
    question: '7. What should I do if my cat gets too much Benadryl?',
    answer:
      'Contact your veterinarian, an emergency clinic, or an animal poison helpline immediately. Have the product packaging on hand so they can check the strength and ingredients. Do not attempt to induce vomiting in your cat at home.',
  },
];

export default function CatBenadrylCalculatorPage() {
  const [unit, setUnit] = useState('lbs'); // 'lbs' | 'kg'
  const [weight, setWeight] = useState(10); // 10 lbs default
  const [formulation, setFormulation] = useState('liquid'); // 'liquid' | 'tablet' | 'capsule'
  const [tabletStrengthMg, setTabletStrengthMg] = useState(25);
  const [liquidMg, setLiquidMg] = useState(12.5);
  const [liquidPerMl, setLiquidPerMl] = useState(5);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [highlightResult, setHighlightResult] = useState(false);

  const calculatorRef = useRef(null);
  const resultRef = useRef(null);

  useEffect(() => {
    const previousTitle = document.title;
    const metaDescEl = document.querySelector('meta[name="description"]');
    const previousDesc = metaDescEl?.getAttribute('content') || '';
    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    const previousOgTitle = ogTitleEl?.getAttribute('content') || '';
    const ogDescEl = document.querySelector('meta[property="og:description"]');
    const previousOgDesc = ogDescEl?.getAttribute('content') || '';

    document.title = SEO_TITLE;
    if (metaDescEl) metaDescEl.setAttribute('content', SEO_DESCRIPTION);
    if (ogTitleEl) ogTitleEl.setAttribute('content', SEO_TITLE);
    if (ogDescEl) ogDescEl.setAttribute('content', SEO_DESCRIPTION);

    return () => {
      document.title = previousTitle;
      if (metaDescEl) metaDescEl.setAttribute('content', previousDesc);
      if (ogTitleEl) ogTitleEl.setAttribute('content', previousOgTitle);
      if (ogDescEl) ogDescEl.setAttribute('content', previousOgDesc);
    };
  }, []);

  const dosage = useMemo(() => {
    const weightLbs = unit === 'lbs' ? weight : weight * 2.20462;
    const weightKg = unit === 'kg' ? weight : weight * 0.453592;

    // 1 mg per lb guide
    const doseMg = Math.round(weightLbs * 1.0 * 10) / 10;
    const vetRangeMinMg = Math.round(weightKg * 2 * 10) / 10;
    const vetRangeMaxMg = Math.round(weightKg * 4 * 10) / 10;

    // Liquid concentration (mg per mL)
    const safeLiquidPerMl = liquidPerMl > 0 ? liquidPerMl : 5;
    const safeLiquidMg = liquidMg > 0 ? liquidMg : 12.5;
    const mgPerMl = safeLiquidMg / safeLiquidPerMl;
    const liquidMl = (doseMg / mgPerMl).toFixed(1);

    // Tablet/capsule fraction
    const safeTabStrength = tabletStrengthMg > 0 ? tabletStrengthMg : 25;
    const exactTablets = doseMg / safeTabStrength;
    let tabletLabel = `${exactTablets.toFixed(2)} ${formulation}`;
    if (exactTablets < 0.2) {
      tabletLabel = `Too small to split accurately (${exactTablets.toFixed(2)} of ${safeTabStrength} mg)`;
    } else if (exactTablets <= 0.3) {
      tabletLabel = `About ¼ ${formulation} (${(safeTabStrength * 0.25).toFixed(1)} mg)`;
    } else if (exactTablets <= 0.42) {
      tabletLabel = `About ⅓ ${formulation} (${(safeTabStrength / 3).toFixed(1)} mg)`;
    } else if (exactTablets <= 0.6) {
      tabletLabel = `About ½ ${formulation} (${(safeTabStrength * 0.5).toFixed(1)} mg)`;
    } else if (exactTablets <= 0.8) {
      tabletLabel = `About ⅔ to ¾ ${formulation}`;
    } else {
      tabletLabel = `${exactTablets.toFixed(2)} ${formulation}s (${safeTabStrength} mg each)`;
    }

    return {
      weightLbs: weightLbs.toFixed(1),
      weightKg: weightKg.toFixed(1),
      doseMg,
      vetRangeMinMg,
      vetRangeMaxMg,
      mgPerMl: mgPerMl.toFixed(2),
      liquidMl,
      tabletLabel,
      safeTabStrength,
    };
  }, [unit, weight, formulation, tabletStrengthMg, liquidMg, liquidPerMl]);

  const scrollToCalculator = () => {
    calculatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCalculateClick = () => {
    setHighlightResult(true);
    resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(() => setHighlightResult(false), 900);
  };

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/cat-benadryl-dosage-calculator"
          title="Cat Benadryl Dosage Calculator: How Much Benadryl Can I Give My Cat?"
          category="Veterinary & Medication"
          badge="mg + mL Guide"
          description="Our Benadryl dosage calculator for cats converts your cat's weight into an estimated dose of diphenhydramine—the active ingredient found in Benadryl in the US and Canada. It displays the dosage in milligrams and converts this into the equivalent amount in tablets or milliliters of liquid. Use this tool to help prepare for a discussion with your veterinarian; it is not a substitute for professional veterinary advice."
        />

        {/* Quick Answer Callout */}
        <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-brand-600/15 border border-brand-500/40 text-purple-100 flex items-start gap-3">
          <Info className="w-5 h-5 text-brand-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm leading-relaxed">
            <strong className="text-white">Quick answer:</strong> A commonly cited guide is about 1 mg of
            diphenhydramine per pound of body weight (about 2 mg per kg), usually given every 8–12 hours. Veterinary
            references list a range of 2–4 mg/kg. Your vet decides where your cat falls in that range, and whether
            Benadryl is right for your cat at all.
          </p>
        </div>

        {/* Workstation Grid */}
        <div
          id="cat-benadryl-calculator-workstation"
          ref={calculatorRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16 scroll-mt-24"
        >
          {/* Controls Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-brand-400" />
                <span>Cat Weight &amp; Product Label</span>
              </h2>

              {/* Unit Switcher */}
              <div className="flex items-center bg-themeDark-950 p-1 rounded-xl border border-purple-800/60">
                <button
                  type="button"
                  onClick={() => {
                    if (unit !== 'lbs') {
                      setUnit('lbs');
                      setWeight(Math.max(1, Math.round(weight * 2.20462 * 10) / 10));
                    }
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    unit === 'lbs' ? 'bg-brand-600 text-white' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  lb
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (unit !== 'kg') {
                      setUnit('kg');
                      setWeight(Math.max(0.5, Math.round(weight * 0.453592 * 10) / 10));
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
                <label htmlFor="benadryl-weight-input">Cat&apos;s Weight</label>
                <div className="flex items-center gap-2">
                  <input
                    id="benadryl-weight-input"
                    type="number"
                    step="0.5"
                    min="1"
                    max="35"
                    value={weight}
                    onChange={(e) => setWeight(Math.max(1, parseFloat(e.target.value) || 1))}
                    className="w-20 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                  />
                  <span className="text-xs text-purple-300">{unit === 'lbs' ? 'lb' : 'kg'}</span>
                </div>
              </div>
              <input
                id="benadryl-weight-slider"
                aria-label="Cat Weight Slider for Benadryl Dosage"
                type="range"
                min={unit === 'lbs' ? 3 : 1.5}
                max={unit === 'lbs' ? 25 : 12}
                step="0.5"
                value={Math.min(unit === 'lbs' ? 25 : 12, weight)}
                onChange={(e) => setWeight(parseFloat(e.target.value))}
                className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
              <div className="flex justify-between text-[11px] text-purple-400/60">
                <span>{unit === 'lbs' ? '4 lb (1.8 kg)' : '1.8 kg'}</span>
                <span>{unit === 'lbs' ? '10 lb (4.5 kg)' : '4.5 kg'}</span>
                <span>{unit === 'lbs' ? '16+ lb (7.3 kg)' : '7.3+ kg'}</span>
              </div>
            </div>

            {/* Product Form Option: Tablet | Capsule | Liquid */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-purple-200 block">Product Form</label>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'liquid', label: 'Liquid', desc: 'Oral syringe' },
                  { id: 'tablet', label: 'Tablet', desc: 'Scored pill' },
                  { id: 'capsule', label: 'Capsule', desc: 'Standard cap' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFormulation(opt.id)}
                    className={`p-3 rounded-2xl border text-left transition ${
                      formulation === opt.id
                        ? 'bg-brand-600/30 border-brand-500 text-white'
                        : 'bg-themeDark-950/60 border-purple-900/40 text-purple-300 hover:border-purple-700'
                    }`}
                  >
                    <p className="text-xs font-bold">{opt.label}</p>
                    <p className="text-[10px] text-purple-300/65 mt-0.5">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Label Strength Inputs */}
            {formulation === 'liquid' ? (
              <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-themeDark-950/70 border border-purple-900/50">
                <div>
                  <label htmlFor="liquid-mg-input" className="text-[11px] text-purple-300/80 block mb-1">
                    Strength (mg)
                  </label>
                  <input
                    id="liquid-mg-input"
                    type="number"
                    step="0.5"
                    min="1"
                    value={liquidMg}
                    onChange={(e) => setLiquidMg(Math.max(1, parseFloat(e.target.value) || 12.5))}
                    className="w-full bg-themeDark-900 border border-purple-800 rounded-lg px-3 py-1.5 text-xs text-white font-bold"
                  />
                </div>
                <div>
                  <label htmlFor="liquid-ml-input" className="text-[11px] text-purple-300/80 block mb-1">
                    Per Volume (mL)
                  </label>
                  <input
                    id="liquid-ml-input"
                    type="number"
                    step="0.5"
                    min="1"
                    value={liquidPerMl}
                    onChange={(e) => setLiquidPerMl(Math.max(1, parseFloat(e.target.value) || 5))}
                    className="w-full bg-themeDark-900 border border-purple-800 rounded-lg px-3 py-1.5 text-xs text-white font-bold"
                  />
                </div>
                <p className="col-span-2 text-[11px] text-purple-300/70">
                  Standard children&apos;s liquid is <strong>12.5 mg per 5 mL</strong> ({dosage.mgPerMl} mg/mL). Check
                  that it is alcohol-free and plain diphenhydramine only.
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-themeDark-950/70 border border-purple-900/50 space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="tablet-strength-input" className="text-xs font-semibold text-purple-200">
                    Strength per {formulation} (mg)
                  </label>
                  <div className="flex gap-1.5">
                    {[12.5, 25, 50].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setTabletStrengthMg(preset)}
                        className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                          tabletStrengthMg === preset
                            ? 'bg-brand-600 text-white border-brand-500'
                            : 'bg-themeDark-900 text-purple-300 border-purple-800'
                        }`}
                      >
                        {preset} mg
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id="tablet-strength-input"
                  type="number"
                  step="0.5"
                  min="1"
                  value={tabletStrengthMg}
                  onChange={(e) => setTabletStrengthMg(Math.max(1, parseFloat(e.target.value) || 25))}
                  className="w-full bg-themeDark-900 border border-purple-800 rounded-lg px-3 py-1.5 text-xs text-white font-bold"
                />
              </div>
            )}

            <button
              type="button"
              onClick={handleCalculateClick}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Calculate Cat Benadryl Dose</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Results Column */}
          <div ref={resultRef} className="lg:col-span-6 space-y-6">
            {/* Main Dosage Display */}
            <div
              className={`glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border transition-all duration-300 shadow-2xl ${
                highlightResult ? 'border-brand-300 ring-2 ring-brand-400/50' : 'border-brand-500/40'
              }`}
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/20 blur-3xl rounded-full pointer-events-none" />

              <span className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <Pill className="w-4 h-4 text-brand-400" />
                Estimated Single Dose (Plain Diphenhydramine)
              </span>

              <div className="flex items-baseline gap-3 my-4">
                <span className="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-brand-300 to-indigo-200">
                  {dosage.doseMg}
                </span>
                <span className="text-2xl font-bold text-purple-200">mg</span>
              </div>

              <div className="pt-4 border-t border-purple-900/40 space-y-3">
                {formulation === 'liquid' ? (
                  <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-800/60 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-xs text-purple-400 block font-bold">Liquid Amount (Oral Syringe):</span>
                      <span className="text-xs text-purple-300">
                        Using {liquidMg} mg / {liquidPerMl} mL ({dosage.mgPerMl} mg/mL)
                      </span>
                    </div>
                    <span className="text-3xl font-black text-brand-300">{dosage.liquidMl} mL</span>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-800/60 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-xs text-purple-400 block font-bold">
                        {formulation === 'tablet' ? 'Tablet Portion:' : 'Capsule Portion:'}
                      </span>
                      <span className="text-xs text-purple-300">From {dosage.safeTabStrength} mg strength</span>
                    </div>
                    <span className="text-base sm:text-lg font-black text-brand-300 text-right">
                      {dosage.tabletLabel}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-purple-200">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-brand-400 flex-shrink-0" />
                    <span>
                      <strong>Frequency:</strong> Every 8–12 hours (if approved by vet)
                    </span>
                  </span>
                  <span className="text-purple-300/80">
                    2–4 mg/kg ref: <strong>{dosage.vetRangeMinMg}–{dosage.vetRangeMaxMg} mg</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Bitter Taste & Vet Confirm Advice */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <span>Important Administration &amp; Safety Tip</span>
              </h3>
              <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
                Always verify the active ingredient label and confirm this dose with your veterinarian before giving the
                first dose. Diphenhydramine tastes bitter to cats and can trigger drooling or foaming if liquid or split
                tablets sit on the tongue—use an oral syringe for liquid or hide scored tablets in a pill pocket if your
                vet approves.
              </p>
            </div>
          </div>
        </div>

        {/* HOW TO USE THE CAT BENADRYL DOSAGE CALCULATOR */}
        <section className="mb-14 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Step-by-Step
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              How to Use the Cat Benadryl Dosage Calculator
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {HOW_TO_USE_STEPS.map((item) => (
              <div key={item.step} className="glass-purple-card rounded-2xl p-5 space-y-2.5">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-brand-600/20 border border-brand-500/40 text-brand-300 font-black text-xs">
                  {item.step}
                </span>
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="text-xs text-purple-200/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* BENADRYL DOSAGE FOR CATS: HOW THE CALCULATION WORKS */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">Formula</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Benadryl Dosage for Cats: How the Calculation Works
          </h2>
          <p className="text-sm sm:text-base text-purple-200/85 leading-relaxed">
            The calculator uses simple weight-based math. Because cats are small, a few milligrams can make a real
            difference, so exact weight matters.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-themeDark-950/75 border border-purple-900/40">
              <p className="text-xs font-bold text-brand-300 mb-1">Step 1: Weight-Based Dose</p>
              <p className="text-base font-black text-white">Dose (mg) = cat&apos;s weight (lb) × 1 mg</p>
            </div>
            <div className="p-5 rounded-2xl bg-themeDark-950/75 border border-purple-900/40">
              <p className="text-xs font-bold text-brand-300 mb-1">Step 2: Liquid Volume</p>
              <p className="text-base font-black text-white">
                Liquid amount (mL) = dose (mg) ÷ liquid strength (mg per mL)
              </p>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-brand-600/15 border border-brand-500/35 text-xs sm:text-sm text-purple-100">
            <strong>Example:</strong> a 10 lb cat needs about 10 mg. Children&apos;s liquid at 12.5 mg/5 mL contains 2.5
            mg per mL, so 10 mg ÷ 2.5 = 4 mL.
          </div>
        </section>

        {/* BENADRYL FOR CATS DOSAGE CHART */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Quick Reference Chart
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Benadryl for Cats Dosage Chart (Tablets and Liquid)
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/75 mt-1">
              This reference chart uses 1 mg per pound and plain diphenhydramine only.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Cat weight</th>
                  <th className="py-3 px-4">Approx. dose</th>
                  <th className="py-3 px-4">Liquid (12.5 mg/5 mL)</th>
                  <th className="py-3 px-4">25 mg tablet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {DOSAGE_CHART_ROWS.map((row) => (
                  <tr key={row.weight} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-bold text-white whitespace-nowrap">{row.weight}</td>
                    <td className="py-3 px-4 font-extrabold text-brand-300 whitespace-nowrap">{row.dose}</td>
                    <td className="py-3 px-4 font-semibold text-emerald-300 whitespace-nowrap">{row.liquid}</td>
                    <td className="py-3 px-4 text-purple-100">{row.tablet}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-purple-300/80 leading-relaxed">
            Use this chart as a starting point for a vet conversation, not as a final dose. Kittens, older cats and
            cats with health problems may need a different plan or a different medicine.
          </p>
        </section>

        {/* CHECK THE LABEL BEFORE YOU CALCULATE */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5 border border-rose-500/35">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            <h2 className="text-2xl sm:text-3xl font-black text-white">Check the Label Before You Calculate</h2>
          </div>
          <p className="text-sm text-purple-200/80">
            The wrong product is a bigger risk than a small maths error. Before using any result, check that:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {LABEL_CHECKS.map((check) => (
              <div
                key={check}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-rose-900/40 flex items-start gap-2.5 text-xs sm:text-sm text-purple-100"
              >
                <CheckCircle2 className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span>{check}</span>
              </div>
            ))}
          </div>
        </section>

        {/* BENADRYL IS NOT THE SAME MEDICINE IN EVERY COUNTRY */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-400 mb-1">
              <Globe className="w-3.5 h-3.5" />
              <span>International Warning</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Benadryl Is Not the Same Medicine in Every Country
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/75 mt-1">
              The name &ldquo;Benadryl&rdquo; doesn&apos;t always mean diphenhydramine. Always read the active
              ingredient, not the brand name.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Country</th>
                  <th className="py-3 px-4">What &ldquo;Benadryl&rdquo; products may contain</th>
                  <th className="py-3 px-4">What to look for</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {COUNTRY_DIFFERENCES.map((row) => (
                  <tr key={row.country} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-bold text-white whitespace-nowrap">{row.country}</td>
                    <td className="py-3 px-4 text-purple-100">{row.contains}</td>
                    <td className="py-3 px-4 text-brand-300 font-medium">{row.lookFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* TABLET OR LIQUID BENADRYL: WHICH IS EASIER TO DOSE? */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Tablet or Liquid Benadryl: Which Is Easier to Dose?
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Comparison</th>
                  <th className="py-3 px-4">Tablets (25 mg)</th>
                  <th className="py-3 px-4">Children&apos;s liquid (12.5 mg/5 mL)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {TABLET_VS_LIQUID_ROWS.map((row) => (
                  <tr key={row.aspect} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-bold text-white whitespace-nowrap">{row.aspect}</td>
                    <td className="py-3 px-4">{row.tablet}</td>
                    <td className="py-3 px-4 text-emerald-300">{row.liquid}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* WHY VETS USE BENADRYL & WHEN NOT TO GIVE IT */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4">
            <div className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-brand-400" />
              <h2 className="text-xl sm:text-2xl font-black text-white">Why Vets Use Benadryl for Cats</h2>
            </div>
            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
              Diphenhydramine is an antihistamine. It blocks histamine, a chemical that drives allergy symptoms. Vets
              may use it for:
            </p>
            <div className="space-y-2.5">
              {VET_INDICATIONS.map((item) => (
                <div
                  key={item.title}
                  className="p-3.5 rounded-xl bg-themeDark-950/75 border border-purple-900/40 text-xs sm:text-sm"
                >
                  <strong className="text-brand-300">{item.title}:</strong>{' '}
                  <span className="text-purple-100">{item.desc}</span>
                </div>
              ))}
            </div>
            <p className="text-xs sm:text-sm text-amber-200/90 pt-1">
              Benadryl does not reliably calm cats. Some cats become hyper instead of sleepy, so it is a poor choice for
              travel anxiety.
            </p>
          </div>

          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4 border border-amber-500/30">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              <h2 className="text-xl sm:text-2xl font-black text-white">When Not to Give Your Cat Benadryl</h2>
            </div>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Speak with your vet first, and expect a &ldquo;no,&rdquo; if your cat:
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-purple-100">
              {DO_NOT_GIVE_CONDITIONS.map((cond) => (
                <li key={cond} className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <span>{cond}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-purple-200/80 pt-2 border-t border-purple-900/40">
              For long-term itching, ask your vet about other antihistamines or treatments. Benadryl is mainly a
              short-term option.
            </p>
          </div>
        </section>

        {/* SIDE EFFECTS AND OVERDOSE SIGNS */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Side Effects and Overdose Signs to Watch For</h2>
            <p className="text-sm text-purple-200/80 mt-1">
              Watch your cat for a few hours after the first dose.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-3">
              <h3 className="text-base font-bold text-amber-300">Common side effects:</h3>
              <ul className="space-y-2 text-xs sm:text-sm text-purple-100 list-disc list-inside">
                {COMMON_SIDE_EFFECTS.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-rose-950/30 border border-rose-500/40 space-y-3">
              <h3 className="text-base font-bold text-rose-300">Signs of too much Benadryl:</h3>
              <ul className="space-y-2 text-xs sm:text-sm text-rose-100 list-disc list-inside">
                {OVERDOSE_SIGNS.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-xs sm:text-sm text-rose-100 font-semibold">
            If you see any overdose sign, call your vet, an emergency vet clinic or an animal poison helpline straight
            away. Don&apos;t give another dose.
          </div>
        </section>

        {/* READY TO CHECK CALLOUT */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 text-center space-y-4 border border-brand-500/35">
          <h2 className="text-xl sm:text-2xl font-black text-white">Ready to check your cat&apos;s dose?</h2>
          <p className="text-xs sm:text-sm text-purple-200/85 max-w-2xl mx-auto leading-relaxed">
            Enter your cat&apos;s weight and product strength above. Then take the result and the label to your vet for
            a final OK.
          </p>
          <p className="text-xs sm:text-sm text-purple-200/80 max-w-2xl mx-auto">
            Got your number? Save it, double-check the active ingredient, and confirm it with your vet before giving
            the first dose.
          </p>
          <button
            type="button"
            onClick={scrollToCalculator}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/30 transition"
          >
            <span>Check Your Cat&apos;s Dose Above</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <section className="mb-8 max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-400 mb-1">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>FAQ</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.question} className="glass-purple-card rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="text-sm sm:text-base font-bold text-white">{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-brand-300 flex-shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-xs sm:text-sm text-purple-200/80 leading-relaxed border-t border-purple-900/30 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
