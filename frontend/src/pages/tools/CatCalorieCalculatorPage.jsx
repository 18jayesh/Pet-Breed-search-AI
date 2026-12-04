import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Flame,
  HelpCircle,
  Scale,
  ShieldCheck,
  Utensils,
} from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

const SEO_TITLE = 'Cat Calorie Calculator: How Much to Feed Your Cat Daily';
const SEO_DESCRIPTION =
  'Use our free cat calorie counter to find how many calories your cat needs each day. See how much to feed a 10lb cat in cups, cans and grams. Works in lb or kg.';

const PROFILES = [
  { id: 'neutered-adult', name: 'Neutered or spayed adult', factor: 1.2, desc: 'Average indoor desexed cat' },
  { id: 'intact-adult', name: 'Intact (not neutered) adult', factor: 1.4, desc: 'Unaltered adult male or female' },
  { id: 'inactive', name: 'Inactive or weight-gain-prone adult', factor: 1.0, desc: 'Mostly sleeping / low activity' },
  { id: 'weight-loss', name: 'Weight loss (based on ideal weight)', factor: 0.8, desc: 'Safe veterinary weight reduction' },
  { id: 'kitten-young', name: 'Kitten, up to 4 months', factor: 3.0, desc: 'Rapid bone and muscle growth' },
  { id: 'kitten-older', name: 'Kitten, 4-12 months', factor: 2.5, desc: 'Active adolescent growth' },
  { id: 'active', name: 'Very active / outdoor explorer', factor: 1.6, desc: 'High energy or outdoor access' },
  { id: 'senior', name: 'Senior (11+ years)', factor: 1.1, desc: 'Aging feline metabolism' },
  { id: 'weight-gain', name: 'Weight gain plan', factor: 1.4, desc: 'Underweight or recovering cat' },
  { id: 'pregnant', name: 'Pregnant / lactating queen', factor: 2.5, desc: 'Nursing or gestation phase' },
];

const DAILY_QUICK_GUIDE = [
  { weight: '8 lb (3.6 kg) cat', calories: 'about 180-240 calories a day' },
  { weight: '10 lb (4.5 kg) cat', calories: 'about 220-300 calories a day' },
  { weight: '12 lb (5.4 kg) cat', calories: 'about 250-340 calories a day' },
];

const HOW_TO_USE_STEPS = [
  {
    step: '01',
    title: "Enter your cat's weight.",
    desc: "Pick lb or kg. If you don't have a pet scale, weigh yourself, then weigh yourself holding your cat, and take away the first number.",
  },
  {
    step: '02',
    title: 'Choose a life stage.',
    desc: 'Kitten, adult or senior.',
  },
  {
    step: '03',
    title: 'Select neutered/spayed or intact.',
    desc: 'Neutered cats burn fewer calories.',
  },
  {
    step: '04',
    title: 'Pick an activity level.',
    desc: 'Mostly sleeping, normal indoor play, or very active/outdoor.',
  },
  {
    step: '05',
    title: 'Add body condition (optional).',
    desc: 'Is your cat thin, ideal or overweight?',
  },
  {
    step: '06',
    title: "Enter your food's calories (optional).",
    desc: 'Copy the kcal per cup, per can or per kg from the food bag or can.',
  },
  {
    step: '07',
    title: 'Get your result.',
    desc: "You'll see daily calories and a daily portion of your food.",
  },
];

const MULTIPLIER_ROWS = [
  { type: 'Kitten, up to 4 months', multiplier: '3.0' },
  { type: 'Kitten, 4-12 months', multiplier: '2.5' },
  { type: 'Intact (not neutered) adult', multiplier: '1.4' },
  { type: 'Neutered or spayed adult', multiplier: '1.2' },
  { type: 'Inactive or weight-gain-prone adult', multiplier: '1.0' },
  { type: 'Weight loss (based on ideal weight)', multiplier: '0.8' },
];

const TEN_LB_CAT_ROWS = [
  { type: 'Inactive or weight-gain-prone', calories: '~218 kcal' },
  { type: 'Neutered indoor adult', calories: '~261 kcal' },
  { type: 'Intact (not neutered) adult', calories: '~305 kcal' },
];

const TEN_LB_FOOD_EXAMPLES = [
  { label: 'Dry food only (400 kcal per cup)', detail: 'about ⅔ cup a day' },
  { label: 'Wet food only (85 kcal per 3 oz can)', detail: 'about 3 cans a day' },
  {
    label: 'Mixed feeding',
    detail: '1 can of wet food (85 kcal) plus a little under ½ cup of dry food (about 175 kcal)',
  },
  { label: 'Treats', detail: 'keep them under about 26 kcal a day (10% of the total)' },
];

const PORTION_CONVERSION_STEPS = [
  {
    title: 'Find the calorie number on your food.',
    desc: 'US and Canadian labels usually show kcal per cup and per can. UK, EU, Australian and Latin American labels often show kcal per 100 g or per kg.',
  },
  {
    title: 'Divide daily calories by the calories per unit.',
    desc: 'For example, 260 ÷ 400 kcal per cup = 0.65 cup.',
  },
  {
    title: 'Split by the number of meals.',
    desc: 'Two meals means half the daily amount at each meal.',
  },
  {
    title: 'Take treats out first.',
    desc: 'If treats add 25 kcal, take 25 kcal off the main food.',
  },
];

const CALORIE_FACTORS = [
  {
    title: 'Age',
    desc: "Kittens need far more energy per pound because they're growing. Seniors often need less, though some very old cats lose weight and need more.",
  },
  {
    title: 'Neutering',
    desc: 'Spaying or neutering lowers energy needs, so portions often need trimming after surgery.',
  },
  {
    title: 'Activity',
    desc: 'An indoor cat that naps all day burns less than one that hunts outdoors or plays a lot.',
  },
  {
    title: 'Body condition',
    desc: 'Thin cats may need more food. Overweight cats should be fed for their ideal weight, not their current weight.',
  },
  {
    title: 'Food type',
    desc: 'Wet food holds more water and fewer calories per bite, so the portion looks bigger.',
  },
  {
    title: 'Health',
    desc: 'Thyroid, kidney or diabetes issues can change needs. Your vet should guide feeding in these cases.',
  },
];

const ADJUSTMENT_SIGNS = [
  { over: 'Ribs are hard to feel', under: 'Ribs, spine or hips stick out' },
  { over: 'No clear waist from above', under: 'Weight keeps dropping' },
  { over: 'Belly sags or swings', under: 'Always begging and finishes food instantly' },
  { over: 'Weight creeping up', under: 'Low energy or dull coat' },
];

const FEEDING_MISTAKES = [
  {
    title: "Feeding by the bag's chart alone.",
    desc: 'Bag charts are broad ranges, and many cats need less.',
  },
  {
    title: 'Free-feeding dry food.',
    desc: 'An always-full bowl makes it easy to overeat.',
  },
  {
    title: 'Forgetting treats.',
    desc: 'Treats, cat milk and table scraps add up fast.',
  },
  {
    title: 'Using a coffee mug as a "cup."',
    desc: 'Use a real measuring cup or, better, a scale.',
  },
  {
    title: 'Cutting food too fast for weight loss.',
    desc: 'Losing weight too quickly can cause a serious liver problem in cats, called hepatic lipidosis. Slow and steady is safer.',
  },
  {
    title: 'Never re-checking.',
    desc: 'Needs change with age, season and activity.',
  },
];

const WHY_USE_POINTS = [
  {
    title: 'Feeding charts give a range.',
    desc: 'This tool gives a number for your cat.',
  },
  {
    title: 'Works in lb or kg.',
    desc: "It's useful in the USA and Canada as well as the UK, Spain, Mexico, Brazil and Australia.",
  },
  {
    title: 'Calories and portions together.',
    desc: 'You get a real amount of your own food, not just a kcal number.',
  },
  {
    title: 'Covers more than one cat type.',
    desc: 'It handles kittens, adults, seniors, neutered and intact cats.',
  },
  {
    title: 'Free and simple.',
    desc: "There's no sign-up, and the steps are clear.",
  },
];

const FAQ_ITEMS = [
  {
    question: '1. Are calorie counters for cats accurate?',
    answer:
      "They provide a good initial estimate, not an exact figure. Two cats of the same weight can burn very different amounts of energy. Use the results as a guide for a few weeks, monitor your cat's weight, and make adjustments accordingly.",
  },
  {
    question: '2. How much should a 10-pound cat eat daily?',
    answer:
      'Most healthy, neutered/spayed adult cats weighing 10 pounds require approximately 220-260 calories per day. This typically equates to about ⅔ cup of standard dry food or roughly three 3-ounce cans of wet food. Always check the food label, as calorie content varies by brand.',
  },
  {
    question: "3. Should I use my cat's current weight or their ideal weight?",
    answer:
      'If your cat is at a healthy weight, use their current weight. If your cat is overweight, use the ideal weight recommended by your veterinarian. Feeding based on their current (excess) weight will cause them to maintain those extra pounds.',
  },
  {
    question: '4. How many calories should come from treats?',
    answer:
      'Limit treats to approximately 10% of the daily calorie intake. For a cat consuming 250 kcal per day, this means about 25 kcal should come from treats. Subtract this amount from their main meal allowance.',
  },
  {
    question: '5. How do I calculate calories if I mix wet and dry food?',
    answer:
      'Determine how many calories should come from each type of food. For example, use one can of wet food, then make up the remainder with dry food. Calculate the values for each portion based on its specific label, and add them together to reach the daily target.',
  },
  {
    question: '6. Do indoor cats require fewer calories than outdoor cats?',
    answer:
      'Generally, yes. Indoor cats are often less active, so they require fewer calories. Select a "low" activity level in the calculator for an indoor cat that spends most of its time sleeping.',
  },
  {
    question: '7. How quickly should an overweight cat lose weight?',
    answer:
      "Gradually. Under the guidance of your veterinarian, aim for a weight loss of approximately 0.5-2% of the cat's body weight per week. Rapid weight loss or skipping meals can lead to fatty liver disease in cats, which is a dangerous condition.",
  },
];

export default function CatCalorieCalculatorPage() {
  const [unit, setUnit] = useState('lbs'); // 'lbs' | 'kg'
  const [weight, setWeight] = useState(10); // 10 lbs or ~4.5 kg
  const [activityProfile, setActivityProfile] = useState('neutered-adult');
  const [bcs, setBcs] = useState(5); // 1-9 BCS scale
  const [dietMode, setDietMode] = useState('combo'); // 'dry' | 'wet' | 'combo'
  const [dryKcalPerCup, setDryKcalPerCup] = useState(400);
  const [dryKcalPerKg, setDryKcalPerKg] = useState(3800);
  const [wetKcalPerCan, setWetKcalPerCan] = useState(85);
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

  const currentProfile = PROFILES.find((p) => p.id === activityProfile) || PROFILES[0];

  const calculation = useMemo(() => {
    const weightInKg = unit === 'lbs' ? weight * 0.453592 : weight;
    if (weightInKg <= 0) {
      return {
        weightKg: '0.00',
        rer: 0,
        mer: 0,
        dryCups: '0.00',
        dryGrams: 0,
        wetCans: '0.0',
        wetGrams: 0,
        treatMaxKcal: 0,
      };
    }

    const rer = 70 * Math.pow(weightInKg, 0.75);
    const mer = rer * currentProfile.factor;

    const safeDryCup = dryKcalPerCup > 0 ? dryKcalPerCup : 400;
    const safeDryKg = dryKcalPerKg > 0 ? dryKcalPerKg : 3800;
    const safeWetCan = wetKcalPerCan > 0 ? wetKcalPerCan : 85;

    let dryKcalTarget = 0;
    let wetKcalTarget = 0;

    if (dietMode === 'dry') {
      dryKcalTarget = mer;
    } else if (dietMode === 'wet') {
      wetKcalTarget = mer;
    } else {
      dryKcalTarget = mer * 0.5;
      wetKcalTarget = mer * 0.5;
    }

    const dryCups = dryKcalTarget / safeDryCup;
    const dryGrams = Math.round((dryKcalTarget / safeDryKg) * 1000);
    const wetCans = wetKcalTarget / safeWetCan;
    // Standard 3 oz can ≈ 85 g
    const wetGrams = Math.round(wetCans * 85);

    return {
      weightKg: weightInKg.toFixed(2),
      rer: Math.round(rer),
      mer: Math.round(mer),
      dryCups: dryCups.toFixed(2),
      dryGrams,
      wetCans: wetCans.toFixed(1),
      wetGrams,
      treatMaxKcal: Math.round(mer * 0.1),
    };
  }, [unit, weight, currentProfile, dietMode, dryKcalPerCup, dryKcalPerKg, wetKcalPerCan]);

  const bcsDetails = useMemo(() => {
    if (bcs <= 3) {
      return {
        label: 'Thin / Underweight',
        statusColor: 'text-amber-400',
        advice: 'Ribs easily visible, no palpable fat pad, marked abdominal tuck. Consult a vet to increase calorie density.',
      };
    } else if (bcs <= 5) {
      return {
        label: 'Ideal Body Condition',
        statusColor: 'text-emerald-400',
        advice: 'Well-proportioned, slight waist observed behind ribs, ribs easily felt under a thin layer of fat pad.',
      };
    } else if (bcs <= 7) {
      return {
        label: 'Overweight',
        statusColor: 'text-orange-400',
        advice: 'Ribs difficult to feel under heavy fat cover, rounding waistline. Feed based on ideal weight advised by your vet.',
      };
    } else {
      return {
        label: 'Obese (High Health Risk)',
        statusColor: 'text-rose-400',
        advice: 'Heavy fat deposits over chest/spine and protruding belly. Ask your vet for a gradual weight-loss plan.',
      };
    }
  }, [bcs]);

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
          currentToolId="/tools/cat-calorie-calculator"
          title="Cat Calorie Calculator: Find How Much to Feed Your Cat Each Day"
          category="Nutrition & Health"
          badge="WSAVA Standard • lb & kg"
          description="Not sure exactly how much food your cat needs? This free cat calorie calculator provides a daily calorie target based on your cat's weight, age, neutering status, and activity level. It then converts that figure into actual portion sizes—whether for dry food, wet food, or a combination of both. It supports both pounds and kilograms, making it accessible to pet owners in the USA, UK, Canada, Australia, Spain, Mexico, and Brazil."
        />

        {/* Workstation Grid */}
        <div
          id="cat-calorie-calculator-workstation"
          ref={calculatorRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-8 scroll-mt-24"
        >
          {/* Inputs Section */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-brand-400" />
                <span>Pet Details &amp; Weight</span>
              </h2>

              {/* Unit Toggle */}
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
                <label htmlFor="cat-weight-input">Cat Weight (current or ideal)</label>
                <div className="flex items-center gap-2">
                  <input
                    id="cat-weight-input"
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="40"
                    value={weight}
                    onChange={(e) => setWeight(Math.max(0.5, parseFloat(e.target.value) || 0))}
                    className="w-20 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                  />
                  <span className="text-xs text-purple-300">{unit === 'lbs' ? 'lb' : 'kg'}</span>
                </div>
              </div>
              <input
                id="cat-weight-slider"
                aria-label="Cat Weight Slider"
                type="range"
                min={unit === 'lbs' ? 2 : 1}
                max={unit === 'lbs' ? 30 : 14}
                step="0.5"
                value={Math.min(unit === 'lbs' ? 30 : 14, weight)}
                onChange={(e) => setWeight(parseFloat(e.target.value))}
                className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
              <div className="flex justify-between text-[11px] text-purple-400/60">
                <span>{unit === 'lbs' ? '2 lb (Kitten)' : '1 kg'}</span>
                <span>{unit === 'lbs' ? '10 lb (Avg Cat)' : '4.5 kg'}</span>
                <span>{unit === 'lbs' ? '20+ lb (Large)' : '10+ kg'}</span>
              </div>
            </div>

            {/* Life Stage / Activity Profile */}
            <div className="space-y-2">
              <label htmlFor="activity-profile-select" className="text-sm font-semibold text-purple-200 block">
                Life Stage, Neutering &amp; Activity Level
              </label>
              <select
                id="activity-profile-select"
                value={activityProfile}
                onChange={(e) => setActivityProfile(e.target.value)}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                {PROFILES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.factor.toFixed(1)}x RER) — {p.desc}
                  </option>
                ))}
              </select>
            </div>

            {/* Body Condition Score (BCS 1-9) */}
            <div className="space-y-2 pt-1">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-purple-200">Body Condition Score (Optional, 1–9)</span>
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
                onChange={(e) => setBcs(parseInt(e.target.value, 10))}
                className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
              <p className="text-[11px] text-purple-300/70">{bcsDetails.advice}</p>
            </div>

            {/* Food Portion Settings */}
            <div className="pt-4 border-t border-purple-900/40 space-y-3">
              <label className="text-sm font-semibold text-white block">Feeding Type &amp; Food Calories (Optional)</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'combo', label: 'Dry + Wet Mix' },
                  { id: 'dry', label: '100% Dry Food' },
                  { id: 'wet', label: '100% Wet Food' },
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label htmlFor="kibble-kcal-input" className="text-[11px] text-purple-300/80 block mb-1">
                    Dry (kcal / cup)
                  </label>
                  <input
                    id="kibble-kcal-input"
                    type="number"
                    min="100"
                    value={dryKcalPerCup}
                    onChange={(e) => setDryKcalPerCup(parseInt(e.target.value, 10) || 400)}
                    className="w-full bg-themeDark-950 border border-purple-800 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label htmlFor="kibble-kg-input" className="text-[11px] text-purple-300/80 block mb-1">
                    Dry (kcal / kg)
                  </label>
                  <input
                    id="kibble-kg-input"
                    type="number"
                    min="500"
                    value={dryKcalPerKg}
                    onChange={(e) => setDryKcalPerKg(parseInt(e.target.value, 10) || 3800)}
                    className="w-full bg-themeDark-950 border border-purple-800 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label htmlFor="canned-kcal-input" className="text-[11px] text-purple-300/80 block mb-1">
                    Wet (kcal / 3oz can)
                  </label>
                  <input
                    id="canned-kcal-input"
                    type="number"
                    min="20"
                    value={wetKcalPerCan}
                    onChange={(e) => setWetKcalPerCan(parseInt(e.target.value, 10) || 85)}
                    className="w-full bg-themeDark-950 border border-purple-800 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCalculateClick}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Calculate My Cat&apos;s Calories</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Results Column */}
          <div ref={resultRef} className="lg:col-span-6 space-y-6">
            {/* Total Daily Calorie Box */}
            <div
              className={`glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border transition-all duration-300 shadow-2xl ${
                highlightResult ? 'border-brand-300 ring-2 ring-brand-400/50' : 'border-brand-500/40'
              }`}
            >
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

              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-purple-900/40 text-xs">
                <div>
                  <span className="text-purple-400 block font-bold">Base RER:</span>
                  <span className="text-white text-sm sm:text-base font-bold">{calculation.rer} kcal/day</span>
                </div>
                <div>
                  <span className="text-purple-400 block font-bold">Multiplier:</span>
                  <span className="text-white text-sm sm:text-base font-bold">{currentProfile.factor.toFixed(1)}x</span>
                </div>
                <div>
                  <span className="text-purple-400 block font-bold">Max Treats (10%):</span>
                  <span className="text-amber-300 text-sm sm:text-base font-bold">≤ {calculation.treatMaxKcal} kcal</span>
                </div>
              </div>
            </div>

            {/* Meal Portions Output Card */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Utensils className="w-4 h-4 text-brand-400" />
                <span>Recommended Daily Feeding Portions (Cups, Cans &amp; Grams)</span>
              </h3>

              {dietMode === 'dry' && (
                <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-xs text-purple-300 font-bold block">100% Dry Food</span>
                    <span className="text-xs text-purple-400">
                      {dryKcalPerCup} kcal/cup • {dryKcalPerKg} kcal/kg
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-brand-300">{calculation.dryCups}</span>
                    <span className="text-xs text-purple-200 ml-1 font-bold">cups / day</span>
                    <span className="block text-xs text-emerald-300 font-semibold">≈ {calculation.dryGrams} g / day</span>
                  </div>
                </div>
              )}

              {dietMode === 'wet' && (
                <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-xs text-purple-300 font-bold block">100% Wet Canned Food</span>
                    <span className="text-xs text-purple-400">Based on {wetKcalPerCan} kcal / 3oz can</span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-brand-300">{calculation.wetCans}</span>
                    <span className="text-xs text-purple-200 ml-1 font-bold">cans / day</span>
                    <span className="block text-xs text-emerald-300 font-semibold">≈ {calculation.wetGrams} g / day</span>
                  </div>
                </div>
              )}

              {dietMode === 'combo' && (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-xs text-purple-300 font-bold block">Dry Kibble (50% Calories)</span>
                      <span className="text-xs text-purple-400">Provides {Math.round(calculation.mer * 0.5)} kcal</span>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-brand-300">{calculation.dryCups}</span>
                      <span className="text-xs text-purple-200 ml-1 font-bold">cups / day</span>
                      <span className="block text-xs text-emerald-300 font-semibold">
                        ≈ {calculation.dryGrams} g / day
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-xs text-purple-300 font-bold block">Wet Canned (50% Calories)</span>
                      <span className="text-xs text-purple-400">Provides {Math.round(calculation.mer * 0.5)} kcal</span>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-brand-300">{calculation.wetCans}</span>
                      <span className="text-xs text-purple-200 ml-1 font-bold">cans / day</span>
                      <span className="block text-xs text-emerald-300 font-semibold">
                        ≈ {calculation.wetGrams} g / day
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-800/40 text-xs text-purple-200/80 space-y-2">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Clinical Veterinary Feeding Tips:
                </span>
                <ul className="space-y-1">
                  <li>
                    • Divide daily total into <strong>2 to 3 smaller meals</strong> to mimic natural feline feeding
                    habits.
                  </li>
                  <li>• Subtract treats (keep under ~10%, or {calculation.treatMaxKcal} kcal) from main meals.</li>
                  <li>• Check your cat&apos;s weight after 2–3 weeks and adjust by ~10% if needed.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* TOOL DISCLAIMER */}
        <div className="glass-purple-card rounded-2xl p-4 sm:p-5 mb-14 border border-amber-500/30 flex items-start gap-3 text-xs sm:text-sm text-amber-100/90">
          <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <p>
            This tool gives an estimate to start from. It is not a vet exam. If your cat is ill, pregnant, a young
            kitten or needs to lose a lot of weight, ask your vet.
          </p>
        </div>

        {/* HOW MANY CALORIES DOES A CAT NEED PER DAY? */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">Daily Baseline</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">How Many Calories Does a Cat Need per Day?</h2>
          <p className="text-sm sm:text-base text-purple-200/85 leading-relaxed">
            Most healthy adult indoor cats need about 20 to 30 calories per pound of body weight each day. That is about
            45 to 65 calories per kilogram. A calm, neutered house cat sits at the low end. A young, active or
            unneutered cat sits higher.
          </p>
          <p className="text-sm font-bold text-white">Quick guide for adult cats at a healthy weight:</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {DAILY_QUICK_GUIDE.map((item) => (
              <div
                key={item.weight}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1"
              >
                <p className="text-sm font-bold text-brand-300">{item.weight}:</p>
                <p className="text-xs sm:text-sm text-purple-100">{item.calories}</p>
              </div>
            ))}
          </div>
          <p className="text-xs sm:text-sm text-purple-300/80">
            A &ldquo;calorie&rdquo; on pet food labels means a kilocalorie (kcal). Both words mean the same thing on
            this page.
          </p>
        </section>

        {/* HOW TO USE THE CAT CALORIE COUNTER */}
        <section className="mb-14">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Step-by-Step
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">How to Use the Cat Calorie Counter</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {HOW_TO_USE_STEPS.map((item) => (
              <div key={item.step} className="glass-purple-card rounded-2xl p-5 space-y-2.5">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-brand-600/20 border border-brand-500/40 text-brand-300 font-black text-xs">
                  {item.step}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-white">{item.title}</h3>
                <p className="text-xs text-purple-200/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* HOW THE CALCULATOR WORKS OUT YOUR CAT'S CALORIES */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">
              Veterinary Formula
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              How the Calculator Works Out Your Cat&apos;s Calories
            </h2>
            <p className="text-sm text-purple-200/80 leading-relaxed">
              The calculator uses the same two-step method vets commonly use. First, it finds the energy your cat needs
              at rest. Then it adjusts that number for your cat&apos;s lifestyle.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-2">
              <h3 className="text-sm font-bold text-brand-300">Step 1: Resting Energy Requirement (RER)</h3>
              <p className="text-base sm:text-lg font-black text-white">RER = 70 × (body weight in kg)^0.75</p>
            </div>
            <div className="p-5 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-2">
              <h3 className="text-sm font-bold text-brand-300">Step 2: Daily Energy Requirement</h3>
              <p className="text-base sm:text-lg font-black text-white">Daily calories = RER × life-stage multiplier</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Cat type</th>
                  <th className="py-3 px-4">Common multiplier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {MULTIPLIER_ROWS.map((row) => (
                  <tr key={row.type} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-semibold text-white">{row.type}</td>
                    <td className="py-3 px-4 font-extrabold text-brand-300">{row.multiplier}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs sm:text-sm text-purple-200/80">
            These multipliers are starting points. Every cat is different, so check your cat&apos;s weight after a few
            weeks and adjust.
          </p>
        </section>

        {/* HOW MUCH TO FEED A 10LB CAT */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">
              Practical Example
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">How Much to Feed a 10lb Cat</h2>
            <p className="text-sm sm:text-base text-purple-200/85 leading-relaxed">
              <strong className="text-white">Short answer:</strong> A healthy, neutered 10lb (4.5 kg) adult cat usually
              needs about 220 to 260 calories a day. A very active or unneutered cat may need up to about 300.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">10lb cat type</th>
                  <th className="py-3 px-4">Estimated calories per day</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {TEN_LB_CAT_ROWS.map((row) => (
                  <tr key={row.type} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-semibold text-white">{row.type}</td>
                    <td className="py-3 px-4 font-extrabold text-brand-300">{row.calories}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-bold text-white">What that looks like in food (for ~260 kcal a day):</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TEN_LB_FOOD_EXAMPLES.map((ex) => (
                <div
                  key={ex.label}
                  className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 text-xs sm:text-sm"
                >
                  <strong className="text-brand-300">{ex.label}:</strong>{' '}
                  <span className="text-purple-100">{ex.detail}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2 text-xs sm:text-sm text-purple-200/80">
            <p>
              Check the label on your own food. Calories vary a lot between brands, so the same cup can hold 300 or 500
              calories.
            </p>
            <p>
              One more thing: if your 10lb cat is overweight, don&apos;t feed for 10 lb. Feed for the healthy weight
              your vet suggests.
            </p>
          </div>
        </section>

        {/* TURNING CALORIES INTO CUPS, CANS AND GRAMS + CALLOUT */}
        <section className="mb-14 space-y-8">
          <div className="glass-purple-card rounded-3xl p-7 sm:p-10 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">
                Measuring Portions
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                Turning Calories Into Cups, Cans and Grams
              </h2>
              <p className="text-sm text-purple-200/80">
                Calories only help once you turn them into food. Here&apos;s how:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PORTION_CONVERSION_STEPS.map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1.5"
                >
                  <h3 className="text-sm font-bold text-brand-300">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs sm:text-sm text-emerald-200">
              <strong>Tip:</strong> A kitchen scale is more accurate than a measuring cup. Weigh dry food in grams,
              especially if you use metric labels.
            </div>
          </div>

          <div className="glass-purple-card rounded-3xl p-7 sm:p-8 text-center space-y-4 border border-brand-500/35">
            <h3 className="text-xl sm:text-2xl font-black text-white">Ready to find your cat&apos;s number?</h3>
            <p className="text-xs sm:text-sm text-purple-200/80 max-w-xl mx-auto">
              Enter your cat&apos;s weight and food details in the calculator above to get a daily portion in seconds.
            </p>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/30 transition"
            >
              <span>Calculate My Cat&apos;s Calories</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* WHAT CHANGES YOUR CAT'S CALORIE NEEDS? */}
        <section className="mb-14 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Key Factors
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              What Changes Your Cat&apos;s Calorie Needs?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CALORIE_FACTORS.map((item) => (
              <div key={item.title} className="glass-purple-card rounded-2xl p-6 space-y-2">
                <h3 className="text-base font-bold text-brand-300">{item.title}:</h3>
                <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SIGNS YOU NEED TO ADJUST THE AMOUNT */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Weight Check-In
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Signs You Need to Adjust the Amount</h2>
            <p className="text-sm text-purple-200/80 mt-2">
              Use the calculator result for 2-3 weeks, then check your cat.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 font-bold">
                  <th className="py-3 px-4 text-orange-300">Possibly overfeeding</th>
                  <th className="py-3 px-4 text-amber-300">Possibly underfeeding</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {ADJUSTMENT_SIGNS.map((row, idx) => (
                  <tr key={idx} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4">{row.over}</td>
                    <td className="py-3 px-4">{row.under}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs sm:text-sm text-purple-200/80">
            If you see changes, adjust by about 10% and check again. Ask your vet if weight changes quickly.
          </p>
        </section>

        {/* COMMON CAT FEEDING MISTAKES TO AVOID & WHY USE THIS CALCULATOR */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-7 glass-purple-card rounded-3xl p-7 space-y-5">
            <h2 className="text-xl sm:text-2xl font-black text-white">Common Cat Feeding Mistakes to Avoid</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {FEEDING_MISTAKES.map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1"
                >
                  <h3 className="text-xs sm:text-sm font-bold text-rose-300">{item.title}</h3>
                  <p className="text-xs text-purple-200/80 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-xl sm:text-2xl font-black text-white">Why Use This Cat Calorie Calculator?</h2>
            <ul className="space-y-3 text-xs sm:text-sm text-purple-100">
              {WHY_USE_POINTS.map((point) => (
                <li key={point.title} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">{point.title}</strong> {point.desc}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <section className="mb-14 max-w-4xl mx-auto">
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

        {/* FINAL CTA */}
        <section className="glass-purple-card rounded-3xl p-8 sm:p-12 text-center space-y-5 max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-4xl font-black text-white">Start With the Right Portion Today</h2>
          <p className="text-sm sm:text-base text-purple-200/80 max-w-xl mx-auto leading-relaxed">
            A few numbers are all it takes to stop guessing. Enter your cat&apos;s details above, get a daily calorie
            target, and feed with confidence.
          </p>
          <div>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Use the Cat Calorie Calculator</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
