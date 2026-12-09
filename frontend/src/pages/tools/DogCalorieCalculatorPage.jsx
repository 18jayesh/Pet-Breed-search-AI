import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Cookie,
  Flame,
  HelpCircle,
  Scale,
  ShieldCheck,
  Utensils,
} from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

const SEO_TITLE = 'Dog Calorie Calculator: Daily Calories & Food Portions';
const SEO_DESCRIPTION =
  'Use this free dog calorie calculator to see how many calories your dog needs per day. Get a daily target, a treat budget and portions in cups or grams.';

const LIFE_STAGES = [
  { id: 'adult', label: 'Adult (average activity)', neuteredFactor: 1.6, intactFactor: 1.8, desc: 'Typical companion dog' },
  { id: 'less-active', label: 'Less active or weight-prone adult', neuteredFactor: 1.3, intactFactor: 1.3, desc: 'Low daily exercise' },
  { id: 'active', label: 'Active or working adult', neuteredFactor: 2.0, intactFactor: 2.0, desc: 'Long walks, running, agility' },
  { id: 'weight-loss', label: 'Weight loss (using ideal weight)', neuteredFactor: 1.0, intactFactor: 1.0, desc: 'Safe calorie target' },
  { id: 'puppy-young', label: 'Puppy under 4 months', neuteredFactor: 3.0, intactFactor: 3.0, desc: 'Rapid early growth' },
  { id: 'puppy-older', label: 'Puppy 4–12 months', neuteredFactor: 2.0, intactFactor: 2.0, desc: 'Adolescent growth' },
];

const QUICK_ANSWER_POINTS = [
  { title: "It's a starting point.", desc: "Every dog's metabolism is a little different." },
  { title: 'Weigh and adjust.', desc: "Check your dog's weight every few weeks and change portions slowly." },
  { title: 'Ask your vet', desc: 'before starting a weight-loss plan or if your dog has a health condition.' },
];

const HOW_TO_USE_STEPS = [
  {
    step: '01',
    title: "Enter your dog's weight.",
    desc: "Use pounds or kilograms. For weight loss, enter your dog's ideal weight, if your vet has given you one.",
  },
  {
    step: '02',
    title: 'Choose a life stage or goal.',
    desc: 'Pick puppy, adult, less active, active or working, or weight loss.',
  },
  {
    step: '03',
    title: 'Say whether your dog is spayed or neutered.',
    desc: 'Neutered dogs usually burn fewer calories.',
  },
  {
    step: '04',
    title: "Add your food's calories (optional).",
    desc: 'Copy the kcal figure from the bag or tin. The calculator then shows how much to feed in cups or grams.',
  },
];

const MULTIPLIER_ROWS = [
  { group: 'Spayed or neutered adult', multiplier: '1.6' },
  { group: 'Intact (not neutered) adult', multiplier: '1.8' },
  { group: 'Less active or weight-prone adult', multiplier: '1.3' },
  { group: 'Active or working adult', multiplier: '2.0 or more' },
  { group: 'Weight loss (using ideal weight)', multiplier: '1.0' },
  { group: 'Puppy under 4 months', multiplier: '3.0' },
  { group: 'Puppy 4–12 months', multiplier: '2.0' },
];

const DAILY_CALORIE_CHART = [
  { weight: '5 lb (2.3 kg)', rer: '129', neutered: '207', intact: '233' },
  { weight: '10 lb (4.5 kg)', rer: '218', neutered: '348', intact: '392' },
  { weight: '20 lb (9.1 kg)', rer: '366', neutered: '585', intact: '659' },
  { weight: '30 lb (13.6 kg)', rer: '496', neutered: '794', intact: '893' },
  { weight: '50 lb (22.7 kg)', rer: '727', neutered: '1,164', intact: '1,309' },
  { weight: '70 lb (31.8 kg)', rer: '936', neutered: '1,498', intact: '1,685' },
  { weight: '90 lb (40.8 kg)', rer: '1,131', neutered: '1,809', intact: '2,035' },
];

const CALORIE_FACTORS = [
  { title: 'Size', desc: 'Bigger dogs need more calories overall, but fewer per pound than small dogs.' },
  { title: 'Age', desc: 'Puppies need far more energy for growing. Many older dogs need less as they slow down.' },
  {
    title: 'Activity',
    desc: 'A dog who gets a lot of exercise may need twice as many calories—maybe even more—in comparison to what they would need if they were less active.',
  },
  { title: 'Spay or neuter status', desc: 'Neutered dogs often burn fewer calories than intact dogs.' },
  { title: 'Body condition', desc: 'An overweight dog needs fewer calories than the scale suggests.' },
  {
    title: 'Health',
    desc: "Conditions like thyroid problems or diabetes can change your dog's needs. Your vet should guide feeding in these cases.",
  },
];

const HEALTHY_WEIGHT_CHECKS = [
  { label: 'Ribs', desc: 'You can feel them easily under a thin layer of fat' },
  { label: 'Waist', desc: 'You can see a waist when you look down from above' },
  { label: 'Tummy', desc: 'It tucks up when you look from the side' },
];

const CONVERSION_STEPS = [
  {
    title: 'Find the calories on your food label.',
    desc: 'US bags usually list kcal per cup and per kg. UK, EU and Australian packs often list kcal per 100 g or per kg.',
  },
  {
    title: 'Take 10% off for treats if you give them.',
    desc: 'Keeping treats within 10% protects main meal nutrition.',
  },
  {
    title: 'Divide the food calories by the calories in your food.',
    desc: 'The general formula is food calories ÷ kcal/kg × 1,000 = grams per day.',
  },
  {
    title: 'Split the total into meals.',
    desc: 'Most adult dogs do well on two meals a day.',
  },
];

const TREAT_CALORIES_TABLE = [
  { extra: '1 medium dental chew', kcal: '~85–95 kcal' },
  { extra: '1 tablespoon peanut butter', kcal: '~95 kcal' },
  { extra: '1 oz (28 g) cheddar cheese', kcal: '~115 kcal' },
  { extra: 'A heaping scoop instead of a level one', kcal: '+50 to +150 kcal' },
];

const SMART_FEEDING_HABITS = [
  { title: 'Weigh food with a kitchen scale.', desc: 'Scoops are easy to overfill.' },
  { title: 'Skip free feeding.', desc: "A bowl that's always full makes portions hard to control." },
  { title: 'Count every extra.', desc: 'Table scraps and training treats all add up.' },
  { title: 'Weigh your dog every 2–4 weeks.', desc: 'Change portions by small amounts, not all at once.' },
  { title: 'Lose weight slowly.', desc: 'For overweight dogs, vets usually aim for about 1–2% of body weight per week.' },
];

const WHY_USE_POINTS = [
  {
    title: 'Works in pounds or kilograms.',
    desc: "It's easy to use whether you live in the US, the UK, Canada or Australia.",
  },
  {
    title: 'Shows cups and grams.',
    desc: 'Enter the kcal figure from any food label, and you get a portion you can measure.',
  },
  {
    title: 'Builds in a treat budget.',
    desc: "It sets aside 10% of daily calories so treats don't push your dog over.",
  },
  {
    title: 'Covers every life stage.',
    desc: 'Puppies, adults, less active dogs, working dogs and weight-loss plans each get their own factor.',
  },
  {
    title: 'Shows the maths.',
    desc: 'The formula is explained on this page, so you know where your number comes from.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'How do vets work out how many calories a dog needs?',
    answer:
      "Most vets start with resting energy: 70 × body weight in kg to the power of 0.75. They then multiply it by a factor for life stage and activity. After that, they adjust based on how the dog's weight changes.",
  },
  {
    question: 'Why does the feeding guide on the bag seem higher than my result?',
    answer:
      "Bag guides cover a wide range of dogs, including very active ones. Many pet dogs are neutered and live quieter lives, so they need less. Use the calculator, then adjust based on your dog's weight.",
  },
  {
    question: 'How many calories should my dog eat to lose weight?',
    answer:
      "A common starting point is resting calories at your dog's ideal weight, which is a multiplier of 1.0. Aim for slow, steady loss, and check with your vet before you start.",
  },
  {
    question: 'How many treats can my dog have each day?',
    answer:
      "Keep treats to no more than 10% of your dog's daily calories. Take those calories off their main meals so the total stays the same.",
  },
  {
    question: 'Do puppies need a different calorie calculator?',
    answer:
      'Puppies need much more energy for their size because they\'re growing. Choose the puppy setting rather than an adult one. Ask your vet if you have a large or giant breed puppy, since their growth needs careful control.',
  },
  {
    question: 'How accurate is a dog calorie calculator?',
    answer:
      'It gives a reliable starting estimate, not an exact figure. Two dogs of the same weight can need quite different amounts. Weigh your dog every few weeks and adjust portions as needed.',
  },
  {
    question: 'Is this calculator the same as the UK NRC calorie method?',
    answer:
      'No. Some UK tools use the NRC method to work out how many calories are in a food. This calculator works out how many calories your dog needs, so it pairs well with the calorie figure on any food label.',
  },
];

export default function DogCalorieCalculatorPage() {
  const [unit, setUnit] = useState('lbs'); // 'lbs' | 'kg'
  const [weight, setWeight] = useState(20); // 20 lbs default
  const [lifeStage, setLifeStage] = useState('adult');
  const [isNeutered, setIsNeutered] = useState(true);
  const [bcs, setBcs] = useState(5); // 1-9 scale
  const [reserveTreats, setReserveTreats] = useState(true);

  const [dietMode, setDietMode] = useState('dry'); // 'dry' | 'wet' | 'combo'
  const [dryKcalPerCup, setDryKcalPerCup] = useState(380);
  const [dryKcalPerKg, setDryKcalPerKg] = useState(3600);
  const [wetKcalPerCan, setWetKcalPerCan] = useState(350);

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

  const selectedStage = LIFE_STAGES.find((s) => s.id === lifeStage) || LIFE_STAGES[0];
  const factor = isNeutered ? selectedStage.neuteredFactor : selectedStage.intactFactor;

  const calculation = useMemo(() => {
    const weightInKg = unit === 'lbs' ? weight * 0.45359237 : weight;
    if (weightInKg <= 0) {
      return {
        rer: 0,
        mer: 0,
        treatKcal: 0,
        mealKcal: 0,
        dryCups: '0.00',
        dryGrams: 0,
        wetCans: '0.0',
      };
    }

    const rer = 70 * Math.pow(weightInKg, 0.75);
    const mer = rer * factor;
    const treatKcal = reserveTreats ? Math.round(mer * 0.1) : 0;
    const mealKcal = Math.max(0, Math.round(mer) - treatKcal);

    const safeDryCup = dryKcalPerCup > 0 ? dryKcalPerCup : 380;
    const safeDryKg = dryKcalPerKg > 0 ? dryKcalPerKg : 3600;
    const safeWetCan = wetKcalPerCan > 0 ? wetKcalPerCan : 350;

    let dryKcalTarget = 0;
    let wetKcalTarget = 0;

    if (dietMode === 'dry') {
      dryKcalTarget = mealKcal;
    } else if (dietMode === 'wet') {
      wetKcalTarget = mealKcal;
    } else {
      dryKcalTarget = mealKcal * 0.5;
      wetKcalTarget = mealKcal * 0.5;
    }

    const dryCups = dryKcalTarget / safeDryCup;
    const dryGrams = Math.round((dryKcalTarget / safeDryKg) * 1000);
    const wetCans = wetKcalTarget / safeWetCan;

    return {
      rer: Math.round(rer),
      mer: Math.round(mer),
      treatKcal,
      mealKcal,
      dryCups: dryCups.toFixed(2),
      dryGrams,
      wetCans: wetCans.toFixed(1),
    };
  }, [unit, weight, factor, reserveTreats, dietMode, dryKcalPerCup, dryKcalPerKg, wetKcalPerCan]);

  const bcsDetails = useMemo(() => {
    if (bcs <= 3) {
      return {
        label: 'Underweight',
        color: 'text-amber-400',
        advice: 'Ribs, lumbar vertebrae, and pelvic bones easily visible. No palpable body fat.',
      };
    } else if (bcs <= 5) {
      return {
        label: 'Ideal Body Condition (4–5/9)',
        color: 'text-emerald-400',
        advice: 'Ribs easily palpable under a thin fat layer; waist visible from above and tummy tucks up from the side.',
      };
    } else if (bcs <= 7) {
      return {
        label: 'Overweight',
        color: 'text-orange-400',
        advice: 'Ribs hard to feel under fat cover. Consider entering ideal weight with your vet.',
      };
    } else {
      return {
        label: 'Obese (7–9/9)',
        color: 'text-rose-400',
        advice: 'Heavy fat deposits over thorax and no visible waist. A vet-guided weight loss program is advised.',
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
          currentToolId="/tools/dog-calorie-calculator"
          title="Dog Calorie Calculator: How Many Calories Does Your Dog Need Per Day?"
          category="Nutrition & Health"
          badge="WSAVA RER & MER • lb & kg"
          description="Find out how many calories your dog needs each day in a few seconds. Enter your dog's weight, life stage and goal, and the What Is My Pet Breed dog calorie calculator gives you a daily calorie target. It also works out a treat allowance and turns the result into cups or grams of your dog's food."
        />

        {/* Workstation Grid */}
        <div
          id="dog-calorie-calculator-workstation"
          ref={calculatorRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-14 scroll-mt-24"
        >
          {/* Controls Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-amber-400" />
                <span>Dog Weight, Stage &amp; Food</span>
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
                    unit === 'lbs' ? 'bg-amber-400 text-slate-950' : 'text-purple-300 hover:text-white'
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
                    unit === 'kg' ? 'bg-amber-400 text-slate-950' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  kg
                </button>
              </div>
            </div>

            {/* Weight Slider & Input */}
            <div className="space-y-2.5">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <label htmlFor="dog-weight-input">Dog Weight (or ideal weight for weight loss)</label>
                <div className="flex items-center gap-2">
                  <input
                    id="dog-weight-input"
                    type="number"
                    step="0.5"
                    min="1"
                    max="220"
                    value={weight}
                    onChange={(e) => setWeight(Math.max(1, parseFloat(e.target.value) || 1))}
                    className="w-20 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-amber-400"
                  />
                  <span className="text-xs text-purple-300">{unit === 'lbs' ? 'lb' : 'kg'}</span>
                </div>
              </div>
              <input
                id="dog-weight-slider"
                aria-label="Dog Weight Slider"
                type="range"
                min={unit === 'lbs' ? 4 : 2}
                max={unit === 'lbs' ? 160 : 75}
                step="1"
                value={Math.min(unit === 'lbs' ? 160 : 75, weight)}
                onChange={(e) => setWeight(parseFloat(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
            </div>

            {/* Life stage / goal & Spayed/neutered */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-8 space-y-1.5">
                <label htmlFor="dog-activity-select" className="text-xs font-semibold text-purple-200 block">
                  Life stage / goal
                </label>
                <select
                  id="dog-activity-select"
                  value={lifeStage}
                  onChange={(e) => setLifeStage(e.target.value)}
                  className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  {LIFE_STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label} — {s.desc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-4 space-y-1.5">
                <span className="text-xs font-semibold text-purple-200 block">Spayed / neutered?</span>
                <div className="grid grid-cols-2 p-1 rounded-xl bg-themeDark-950 border border-purple-800/60 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setIsNeutered(true)}
                    className={`py-1.5 rounded-lg transition ${
                      isNeutered ? 'bg-amber-400 text-slate-950' : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsNeutered(false)}
                    className={`py-1.5 rounded-lg transition ${
                      !isNeutered ? 'bg-amber-400 text-slate-950' : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>
            </div>

            {/* BCS Slider */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-purple-200">Body Condition Score (BCS, 1–9)</span>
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
                onChange={(e) => setBcs(parseInt(e.target.value, 10))}
                className="w-full accent-amber-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
              <p className="text-[11px] text-purple-300/70">{bcsDetails.advice}</p>
            </div>

            {/* Food Calories (Optional) */}
            <div className="pt-3 border-t border-purple-900/40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-white">Food Calories (Optional)</label>
                <label className="inline-flex items-center gap-1.5 text-[11px] text-purple-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reserveTreats}
                    onChange={(e) => setReserveTreats(e.target.checked)}
                    className="accent-amber-400 rounded"
                  />
                  <span>Reserve 10% for treats</span>
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'dry', label: 'Dry Kibble' },
                  { id: 'wet', label: 'Wet Canned' },
                  { id: 'combo', label: '50% Dry + 50% Wet' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setDietMode(m.id)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition ${
                      dietMode === m.id
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-themeDark-950 text-purple-300 border-purple-900 hover:border-purple-700'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="dog-kibble-kcal" className="text-[11px] text-purple-300/80 block mb-1">
                    kcal / cup
                  </label>
                  <input
                    id="dog-kibble-kcal"
                    type="number"
                    min="100"
                    value={dryKcalPerCup}
                    onChange={(e) => setDryKcalPerCup(parseInt(e.target.value, 10) || 380)}
                    className="w-full bg-themeDark-950 border border-purple-800 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label htmlFor="dog-kibble-kg" className="text-[11px] text-purple-300/80 block mb-1">
                    kcal / kg (or 100g × 10)
                  </label>
                  <input
                    id="dog-kibble-kg"
                    type="number"
                    min="500"
                    value={dryKcalPerKg}
                    onChange={(e) => setDryKcalPerKg(parseInt(e.target.value, 10) || 3600)}
                    className="w-full bg-themeDark-950 border border-purple-800 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label htmlFor="dog-canned-kcal" className="text-[11px] text-purple-300/80 block mb-1">
                    Wet (kcal / can)
                  </label>
                  <input
                    id="dog-canned-kcal"
                    type="number"
                    min="50"
                    value={wetKcalPerCan}
                    onChange={(e) => setWetKcalPerCan(parseInt(e.target.value, 10) || 350)}
                    className="w-full bg-themeDark-950 border border-purple-800 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCalculateClick}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-sm font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/25 transition"
            >
              <span>Calculate My Dog&apos;s Calories</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Results Column */}
          <div ref={resultRef} className="lg:col-span-6 space-y-6">
            {/* Total Daily Calories */}
            <div
              className={`glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border transition-all duration-300 shadow-2xl ${
                highlightResult ? 'border-amber-300 ring-2 ring-amber-400/50' : 'border-amber-500/40'
              }`}
            >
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

              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-purple-900/40 text-xs">
                <div>
                  <span className="text-purple-400 block font-bold">Resting (RER):</span>
                  <span className="text-white text-sm sm:text-base font-bold">{calculation.rer} kcal</span>
                </div>
                <div>
                  <span className="text-purple-400 block font-bold">Multiplier:</span>
                  <span className="text-white text-sm sm:text-base font-bold">{factor.toFixed(1)}x</span>
                </div>
                <div>
                  <span className="text-purple-400 block font-bold">Treat Budget (10%):</span>
                  <span className="text-amber-300 text-sm sm:text-base font-bold">{calculation.treatKcal} kcal</span>
                </div>
              </div>
            </div>

            {/* Feeding Portions */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-amber-400" />
                  <span>Daily Portion in Cups &amp; Grams</span>
                </h3>
                <span className="text-xs text-purple-300">Main meals: {calculation.mealKcal} kcal/day</span>
              </div>

              {dietMode === 'dry' && (
                <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-xs text-amber-300 font-bold block">100% Dry Food</span>
                    <span className="text-xs text-purple-400">
                      {dryKcalPerCup} kcal/cup • {dryKcalPerKg} kcal/kg
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-amber-400">{calculation.dryCups}</span>
                    <span className="text-xs text-purple-200 ml-1 font-bold">cups / day</span>
                    <span className="block text-xs text-emerald-300 font-semibold">≈ {calculation.dryGrams} g / day</span>
                  </div>
                </div>
              )}

              {dietMode === 'wet' && (
                <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-xs text-amber-300 font-bold block">100% Wet Canned Food</span>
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
                  <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-xs text-amber-300 font-bold block">Dry Kibble (50% Meal Calories)</span>
                      <span className="text-xs text-purple-400">
                        Provides {Math.round(calculation.mealKcal * 0.5)} kcal
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-amber-400">{calculation.dryCups}</span>
                      <span className="text-xs text-purple-200 ml-1 font-bold">cups / day</span>
                      <span className="block text-xs text-emerald-300 font-semibold">
                        ≈ {calculation.dryGrams} g / day
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-xs text-amber-300 font-bold block">Wet Canned (50% Meal Calories)</span>
                      <span className="text-xs text-purple-400">
                        Provides {Math.round(calculation.mealKcal * 0.5)} kcal
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-amber-400">{calculation.wetCans}</span>
                      <span className="text-xs text-purple-200 ml-1 font-bold">cans / day</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-800/40 text-xs text-purple-200/80 space-y-1.5">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Meal Splitting Tip:
                </span>
                <p>
                  Most adult dogs do well on <strong>two meals a day</strong>. Weigh dry food with a kitchen scale for
                  accurate grams, and weigh your dog every 2–4 weeks to fine-tune portions.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* THE QUICK ANSWER */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-6">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block">Summary</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">The Quick Answer</h2>
            <p className="text-sm sm:text-base text-purple-200/85 leading-relaxed">
              Most healthy adult dogs need roughly 25 to 40 calories per pound of body weight each day (about 55 to 90
              per kg), but the real number depends on size, age, activity and neuter status. Small dogs need more
              calories per pound than big dogs. A calculator gives you a much better starting point than a guess.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {QUICK_ANSWER_POINTS.map((item) => (
              <div
                key={item.title}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1"
              >
                <h3 className="text-sm font-bold text-amber-300">{item.title}</h3>
                <p className="text-xs sm:text-sm text-purple-200/80">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* HOW TO USE THE DOG CALORIE CALCULATOR */}
        <section className="mb-14 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block mb-1">
              Step-by-Step
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">How to Use the Dog Calorie Calculator</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HOW_TO_USE_STEPS.map((item) => (
              <div key={item.step} className="glass-purple-card rounded-2xl p-6 space-y-2.5">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-black text-xs">
                  {item.step}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-purple-200/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* HOW THE CALCULATOR WORKS OUT YOUR DOG'S CALORIES */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block">
              Veterinary Formula
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              How the Calculator Works Out Your Dog&apos;s Calories
            </h2>
            <p className="text-sm text-purple-200/80">This tool uses the same two-step method many vets use.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1.5">
              <h3 className="text-sm font-bold text-amber-300">Step 1: Resting calories (RER).</h3>
              <p className="text-xs sm:text-sm text-purple-200/80">
                This is the energy your dog burns just resting. The formula is{' '}
                <strong className="text-white">RER (calories/day) = 70 × (body weight in kg)^0.75</strong>.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1.5">
              <h3 className="text-sm font-bold text-amber-300">Step 2: Daily calories (MER).</h3>
              <p className="text-xs sm:text-sm text-purple-200/80">
                The resting number is multiplied by a factor for your dog&apos;s life stage and lifestyle:
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-amber-300 font-bold">
                  <th className="py-3 px-4">Your dog</th>
                  <th className="py-3 px-4">Multiply RER by</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {MULTIPLIER_ROWS.map((row) => (
                  <tr key={row.group} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-semibold text-white">{row.group}</td>
                    <td className="py-3 px-4 font-extrabold text-amber-300">{row.multiplier}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* DAILY CALORIE CHART BY WEIGHT */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block mb-1">
              Quick Reference Table
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Daily Calorie Chart by Weight</h2>
            <p className="text-xs sm:text-sm text-purple-200/75 mt-1">
              Here is a quick guide for healthy adult dogs, worked out with the formula above:
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Dog&apos;s weight</th>
                  <th className="py-3 px-4">Resting calories</th>
                  <th className="py-3 px-4">Neutered adult</th>
                  <th className="py-3 px-4">Intact adult</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {DAILY_CALORIE_CHART.map((row) => (
                  <tr key={row.weight} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-bold text-white whitespace-nowrap">{row.weight}</td>
                    <td className="py-3 px-4">{row.rer}</td>
                    <td className="py-3 px-4 font-extrabold text-emerald-300">{row.neutered}</td>
                    <td className="py-3 px-4 font-extrabold text-amber-300">{row.intact}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-purple-300/75">
            All figures are in kcal per day. They&apos;re averages, and your own dog may need more or less.
          </p>
        </section>

        {/* WHAT CHANGES CALORIE NEEDS & IS YOUR DOG AT A HEALTHY WEIGHT? */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-7 glass-purple-card rounded-3xl p-7 space-y-5">
            <h2 className="text-2xl font-black text-white">What Changes How Many Calories Your Dog Needs</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {CALORIE_FACTORS.map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1"
                >
                  <h3 className="text-sm font-bold text-amber-300">{item.title}:</h3>
                  <p className="text-xs text-purple-200/80 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">Is Your Dog at a Healthy Weight?</h2>
            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
              Calories only make sense alongside your dog&apos;s shape. Vets often use a 9-point body condition score,
              where the WSAVA 9-point chart considers 4–5 ideal. A quick at-home check:
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-purple-100">
              {HEALTHY_WEIGHT_CHECKS.map((item) => (
                <li key={item.label} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">{item.label}:</strong> {item.desc}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-purple-200/80 leading-relaxed pt-2 border-t border-purple-900/40">
              If you can&apos;t feel the ribs or there&apos;s no waist, your dog may be carrying extra weight. Talk to
              your vet about a safe target. For obese pets with a body condition score of 7/9 or higher, a weight loss
              program under veterinary guidance is advised.
            </p>
          </div>
        </section>

        {/* TURNING CALORIES INTO CUPS OR GRAMS */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block">
              Portion Conversion
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Turning Calories Into Cups or Grams</h2>
            <p className="text-sm text-purple-200/80">
              A calorie number is only useful once you know how much food it means. Here&apos;s how to convert it:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CONVERSION_STEPS.map((step) => (
              <div
                key={step.title}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1.5"
              >
                <h3 className="text-sm font-bold text-amber-300">{step.title}</h3>
                <p className="text-xs sm:text-sm text-purple-200/80">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs sm:text-sm text-amber-100 space-y-3">
            <p>
              <strong className="text-amber-300">Example:</strong> A 20 lb neutered dog needs about 585 kcal a day.
              With 10% kept for treats, that leaves about 527 kcal for meals. If the food has 380 kcal per cup,
              that&apos;s about 1⅓ cups a day. If it has 3,600 kcal per kg, that&apos;s about 146 g a day.
            </p>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 transition"
            >
              <span>Get My Dog&apos;s Portion Size</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* DON'T FORGET TREATS AND EXTRAS */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <div className="flex items-center gap-2.5">
            <Cookie className="w-5 h-5 text-amber-400" />
            <h2 className="text-2xl sm:text-3xl font-black text-white">Don&apos;t Forget Treats and Extras</h2>
          </div>
          <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
            Treats are the easiest place for extra calories to sneak in. Quick rule of thumb: treats and extras should
            make up no more than 10% of daily calories. Here&apos;s how fast common extras add up:
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-amber-300 font-bold">
                  <th className="py-3 px-4">Extra</th>
                  <th className="py-3 px-4">Rough calories</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {TREAT_CALORIES_TABLE.map((row) => (
                  <tr key={row.extra} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-semibold text-white">{row.extra}</td>
                    <td className="py-3 px-4 font-extrabold text-amber-300">{row.kcal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs sm:text-sm text-purple-200/85">
            For a 10 lb dog that needs about 350 kcal a day, one dental chew is a quarter of its daily calories.
          </p>
        </section>

        {/* SMART FEEDING HABITS & WHY USE THIS CALCULATOR */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">Smart Feeding Habits</h2>
            <div className="space-y-3">
              {SMART_FEEDING_HABITS.map((item) => (
                <div
                  key={item.title}
                  className="p-3.5 rounded-xl bg-themeDark-950/75 border border-purple-900/40 text-xs sm:text-sm"
                >
                  <strong className="text-amber-300">{item.title}</strong>{' '}
                  <span className="text-purple-100">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">Why Use This Dog Calorie Calculator?</h2>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Many calorie tools stop at one number or are built to sell a single brand of food. This one gives you a
              plan you can actually use.
            </p>
            <div className="space-y-2.5">
              {WHY_USE_POINTS.map((point) => (
                <div
                  key={point.title}
                  className="p-3.5 rounded-xl bg-themeDark-950/75 border border-purple-900/40 text-xs sm:text-sm"
                >
                  <strong className="text-amber-300">{point.title}</strong>{' '}
                  <span className="text-purple-100">{point.desc}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-purple-300/75 pt-1">
              This calculator gives general estimates and doesn&apos;t replace advice from your vet.
            </p>
          </div>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <section className="mb-14 max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-400 mb-1">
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
                      className={`w-4 h-4 text-amber-300 flex-shrink-0 transition-transform duration-200 ${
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
          <h2 className="text-2xl sm:text-4xl font-black text-white">Work Out Your Dog&apos;s Daily Calories Now</h2>
          <p className="text-sm sm:text-base text-purple-200/80 max-w-xl mx-auto leading-relaxed">
            Enter your dog&apos;s weight and life stage to get a daily calorie target, a treat budget and a portion size.
          </p>
          <div>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/25 transition"
            >
              <span>Calculate My Dog&apos;s Calories</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
