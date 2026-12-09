import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Scale,
} from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

const SEO_TITLE = "Puppy Growth Calculator: Predict Your Dog's Adult Size";
const SEO_DESCRIPTION =
  "Use this free puppy growth calculator to predict your dog's adult weight. Enter age and weight in lb or kg to see a growth chart and when growth stops.";

const GROWTH_PERCENTAGES = {
  toy: {
    8: 0.25, 10: 0.35, 12: 0.43, 16: 0.53, 20: 0.67, 24: 0.80, 32: 0.92, 40: 0.98, 52: 1.0,
    adultWeeks: 40, finishText: '6–12 months',
  },
  small: {
    8: 0.20, 10: 0.28, 12: 0.36, 16: 0.48, 20: 0.62, 24: 0.75, 32: 0.88, 40: 0.94, 52: 1.0,
    adultWeeks: 44, finishText: '6–12 months',
  },
  medium: {
    8: 0.16, 10: 0.24, 12: 0.32, 16: 0.40, 20: 0.53, 24: 0.65, 32: 0.78, 40: 0.85, 52: 0.97,
    adultWeeks: 56, finishText: '12–15 months',
  },
  large: {
    8: 0.125, 10: 0.18, 12: 0.24, 16: 0.325, 20: 0.44, 24: 0.55, 32: 0.67, 40: 0.74, 52: 0.88,
    adultWeeks: 72, finishText: '15–18 months',
  },
  giant: {
    8: 0.10, 10: 0.15, 12: 0.20, 16: 0.275, 20: 0.36, 24: 0.45, 32: 0.56, 40: 0.64, 52: 0.78,
    adultWeeks: 88, finishText: '18–24 months',
  },
};

const HOW_TO_USE_STEPS = [
  {
    step: '01',
    title: "Enter your puppy's age.",
    desc: 'Use weeks for young puppies and months for older ones. Results are most useful from about 8 weeks onwards.',
  },
  {
    step: '02',
    title: "Enter today's weight.",
    desc: 'Weigh your puppy first, then type in the number in pounds or kilograms.',
  },
  {
    step: '03',
    title: 'Pick a size or breed.',
    desc: 'Choose the size your puppy is expected to reach, or select a breed. Not sure? Pick "Not sure" and the calculator estimates the size from age and weight.',
  },
];

const RESULTS_EXPLAINED = [
  { title: 'Predicted adult weight:', desc: 'A low, middle and high estimate, because no puppy follows the curve exactly.' },
  { title: 'How grown your puppy is:', desc: 'The share of adult weight your puppy has probably reached already.' },
  { title: 'Growth finish time:', desc: 'The age your puppy is likely to stop gaining height and weight.' },
  { title: 'Growth chart:', desc: "A curve that shows where your puppy is now and where they're heading." },
];

const GROWTH_SHARE_CHART = [
  { size: 'Toy', m2: '20–30%', m4: '45–60%', m6: '75–85%', m9: '95–100%', m12: '100%' },
  { size: 'Small', m2: '15–25%', m4: '40–55%', m6: '70–80%', m9: '90–95%', m12: '100%' },
  { size: 'Medium', m2: '12–20%', m4: '35–45%', m6: '60–70%', m9: '80–85%', m12: '95–100%' },
  { size: 'Large', m2: '10–15%', m4: '30–35%', m6: '50–60%', m9: '70–75%', m12: '85–90%' },
  { size: 'Giant', m2: '8–12%', m4: '25–30%', m6: '40–50%', m9: '60–65%', m12: '75–80%' },
];

const STOP_GROWING_ROWS = [
  { size: 'Toy and small', done: '6–12 months' },
  { size: 'Medium', done: '12–15 months' },
  { size: 'Large', done: '15–18 months' },
  { size: 'Giant', done: '18–24 months' },
];

const SHORTCUTS_COMPARISON = [
  {
    method: 'Double the 4-month weight',
    how: 'Weight at 4 months × 2',
    weakSpot: 'Works poorly for giant breeds, which are less than half grown at 4 months',
  },
  {
    method: '14-week rule',
    how: 'Weight at 14 weeks × 2.5',
    weakSpot: 'Only fits medium to large puppies',
  },
  {
    method: 'Weekly formula',
    how: '(Weight ÷ age in weeks) × 52',
    weakSpot: "Assumes steady growth, which puppies don't follow",
  },
  {
    method: 'Growth calculator',
    how: 'Current weight ÷ share of adult weight for age and size',
    weakSpot: 'Still an estimate, but it adjusts for both size and age',
  },
];

const ADULT_SIZE_FACTORS = [
  { title: 'Breed and size group', desc: 'The biggest factor. A Toy Poodle and a Great Dane follow very different curves.' },
  { title: "Parents' size", desc: 'If you got your puppy from a breeder, ask how big the mother and father are. That\'s often the best clue you have.' },
  { title: 'Sex', desc: 'Males of many breeds end up a little heavier than females.' },
  { title: 'Diet', desc: "Overfeeding doesn't make a dog grow taller. It just adds fat, which strains growing joints." },
  { title: 'Health', desc: 'Worms, illness or poor nutrition can slow growth.' },
  { title: 'Mixed genes', desc: 'Mixed-breed puppies can take after either parent, so expect a wider range.' },
];

const HEALTHY_GROWTH_TIPS = [
  {
    title: 'Feed a puppy food made for their size.',
    desc: 'There are also large-breed puppy formulas designed to stop your puppy from growing too quickly, which can damage growing joints and bones.',
  },
  {
    title: 'Keep your puppy lean.',
    desc: 'You should be able to feel the ribs easily without seeing them sharply.',
  },
  {
    title: 'Go easy on hard exercise.',
    desc: "Limit long runs, steep stairs and lots of jumping until your vet says your dog's joints are ready.",
  },
  {
    title: 'Weigh regularly.',
    desc: 'Every 1–2 weeks while young, then monthly, so you spot changes early.',
  },
];

const VET_SIGNALS = [
  'Is well below or above the expected range for their age',
  'Suddenly stops gaining weight or starts losing it',
  'Gains weight very fast and looks round rather than lean',
  "Limps, seems stiff or doesn't want to play",
  'Has a poor appetite, a swollen belly or ongoing tummy upsets',
];

const WHY_USE_POINTS = [
  {
    title: 'It adjusts for size and age.',
    desc: "It uses a separate growth curve for each size group, so it doesn't treat a Chihuahua and a Mastiff the same.",
  },
  {
    title: 'It works in pounds or kilograms.',
    desc: "Use whichever you're used to, whether you're in the US, the UK, Canada, Australia, Spain, Mexico or Brazil.",
  },
  {
    title: 'It gives a range, not a fake exact number.',
    desc: 'You see a low and high estimate, so you know how much room there is for change.',
  },
  {
    title: 'It handles mixed breeds.',
    desc: 'Choose "Not sure" and the calculator estimates the size group for you.',
  },
  {
    title: 'It explains its method.',
    desc: 'The formula is on the page, so you can check the maths yourself.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'How accurate is a puppy growth calculator?',
    answer:
      'It gives a good ballpark, and it gets more reliable as your puppy gets older. Predictions for puppies younger than about 8 weeks are rough, because growth varies so much at that age. Recheck every few weeks for a sharper estimate.',
  },
  {
    question: 'When will my puppy stop growing?',
    answer:
      'It depends on size. Small dogs usually finish by 6–12 months, medium dogs by around 12–15 months, and large and giant breeds can keep going until 18–24 months.',
  },
  {
    question: 'Can I use the calculator for a mixed-breed puppy?',
    answer:
      'Yes. Pick the size group that best matches the bigger parent, or choose "Not sure." Expect a wider range, because mixed puppies can take after either side.',
  },
  {
    question: 'Does doubling my puppy’s 4-month weight work?',
    answer:
      "It roughly works for some small and medium dogs. It often underestimates large and giant breeds, which haven't reached half their adult weight by 4 months.",
  },
  {
    question: 'Do big paws mean a big dog?',
    answer:
      'Not reliably. Paw size can hint at a larger dog, but plenty of puppies have big paws and end up medium-sized. Age, weight and breed are much better guides.',
  },
  {
    question: 'Does spaying or neutering change how big my puppy gets?',
    answer:
      "It can have a small effect on growth timing in some dogs, but breed and genetics matter far more. Ask your vet about the best timing for your puppy's size.",
  },
  {
    question: 'How often should I weigh my puppy?',
    answer:
      "Every 1–2 weeks during the first few months is ideal, then about once a month until they're fully grown. Regular weigh-ins make it easy to spot growth that's too fast or too slow.",
  },
];

function interpolateFraction(curve, ageWeeks) {
  const weeksList = Object.keys(curve)
    .filter((k) => k !== 'adultWeeks' && k !== 'finishText')
    .map(Number)
    .sort((a, b) => a - b);

  if (ageWeeks <= weeksList[0]) return curve[weeksList[0]];
  if (ageWeeks >= weeksList[weeksList.length - 1]) return curve[weeksList[weeksList.length - 1]];

  for (let i = 0; i < weeksList.length - 1; i++) {
    const w1 = weeksList[i];
    const w2 = weeksList[i + 1];
    if (ageWeeks >= w1 && ageWeeks <= w2) {
      const ratio = (ageWeeks - w1) / (w2 - w1);
      return curve[w1] + ratio * (curve[w2] - curve[w1]);
    }
  }
  return 0.5;
}

function inferSizeFromWeightAndAge(weightInLbs, ageWeeks) {
  const candidates = [
    { id: 'toy', min: 2, max: 10 },
    { id: 'small', min: 10, max: 25 },
    { id: 'medium', min: 25, max: 55 },
    { id: 'large', min: 55, max: 100 },
    { id: 'giant', min: 100, max: 200 },
  ];
  for (const c of candidates) {
    const frac = interpolateFraction(GROWTH_PERCENTAGES[c.id], ageWeeks);
    const est = weightInLbs / frac;
    if (est <= c.max) return c.id;
  }
  return 'giant';
}

export default function PuppyGrowthPredictorPage() {
  const [unit, setUnit] = useState('lbs'); // 'lbs' | 'kg'
  const [ageUnit, setAgeUnit] = useState('months'); // 'weeks' | 'months'
  const [ageValue, setAgeValue] = useState(6); // default 6 months
  const [currentWeight, setCurrentWeight] = useState(20); // 20 lbs default
  const [breedCategory, setBreedCategory] = useState('medium'); // 'toy' | 'small' | 'medium' | 'large' | 'giant' | 'not-sure'
  const [gender, setGender] = useState('male'); // 'male' | 'female'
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

  const ageWeeks = ageUnit === 'months' ? Math.round(ageValue * 4.33) : ageValue;

  const prediction = useMemo(() => {
    const weightInLbs = unit === 'lbs' ? currentWeight : currentWeight * 2.20462;
    const resolvedCategory =
      breedCategory === 'not-sure' ? inferSizeFromWeightAndAge(weightInLbs, ageWeeks) : breedCategory;
    const curve = GROWTH_PERCENTAGES[resolvedCategory];
    const progressFraction = interpolateFraction(curve, ageWeeks);

    const genderFactor = gender === 'male' ? 1.02 : 0.98;
    const estimatedAdultLbs = Math.round((weightInLbs / progressFraction) * genderFactor * 10) / 10;
    const estimatedAdultKg = Math.round((estimatedAdultLbs / 2.20462) * 10) / 10;
    const minAdultLbs = Math.round(estimatedAdultLbs * 0.92 * 10) / 10;
    const maxAdultLbs = Math.round(estimatedAdultLbs * 1.08 * 10) / 10;
    const minAdultKg = Math.round((minAdultLbs / 2.20462) * 10) / 10;
    const maxAdultKg = Math.round((maxAdultLbs / 2.20462) * 10) / 10;

    const remainingLbs = Math.max(0, Math.round((estimatedAdultLbs - weightInLbs) * 10) / 10);
    const remainingKg = Math.max(
      0,
      Math.round((estimatedAdultKg - (unit === 'kg' ? currentWeight : currentWeight * 0.453592)) * 10) / 10
    );

    const timeline = [
      { week: 8, label: 'Weaning & Socialization Window', completed: ageWeeks >= 8 },
      { week: 12, label: 'Second Vaccine Booster & Teething begins', completed: ageWeeks >= 12 },
      { week: 16, label: 'Rabies & Core Vaccinations Complete', completed: ageWeeks >= 16 },
      { week: 24, label: 'Approx 60–80% of Adult Size Reached', completed: ageWeeks >= 24 },
      { week: curve.adultWeeks, label: `Full Skeletal Maturity (${curve.finishText})`, completed: ageWeeks >= curve.adultWeeks },
    ];

    return {
      resolvedCategory,
      progressPercent: Math.min(100, Math.round(progressFraction * 100)),
      adultLbs: estimatedAdultLbs,
      adultKg: estimatedAdultKg,
      minAdultLbs,
      maxAdultLbs,
      minAdultKg,
      maxAdultKg,
      rangeLbs: `${minAdultLbs}–${maxAdultLbs} lb`,
      rangeKg: `${minAdultKg}–${maxAdultKg} kg`,
      remainingLbs,
      remainingKg,
      finishText: curve.finishText,
      timeline,
    };
  }, [unit, currentWeight, ageWeeks, breedCategory, gender]);

  const scrollToCalculator = () => {
    calculatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePredictClick = () => {
    setHighlightResult(true);
    resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(() => setHighlightResult(false), 900);
  };

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/puppy-growth-predictor"
          title="Puppy Growth Calculator: How Big Will Your Puppy Get?"
          category="Puppy Development"
          badge="Size-Group Growth Curve"
          description="Enter your puppy's age and current weight to estimate their adult size. The What Is My Pet Breed puppy growth calculator compares your pup with typical growth curves for toy, small, medium, large and giant dogs. You'll get a predicted adult weight range, how grown your puppy is now, and roughly when they'll stop growing."
        />

        {/* Workstation Grid */}
        <div
          id="puppy-growth-calculator-workstation"
          ref={calculatorRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-14 scroll-mt-24"
        >
          {/* Controls Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-brand-400" />
                <span>Puppy Details</span>
              </h2>

              <div className="flex items-center bg-themeDark-800 p-1 rounded-xl border border-purple-900/50">
                <button
                  type="button"
                  onClick={() => {
                    if (unit === 'kg') {
                      setCurrentWeight(Math.max(1, Math.round(currentWeight * 2.20462 * 10) / 10));
                      setUnit('lbs');
                    }
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    unit === 'lbs' ? 'bg-brand-600 text-white shadow-md' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  lb
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (unit === 'lbs') {
                      setCurrentWeight(Math.max(0.5, Math.round((currentWeight / 2.20462) * 10) / 10));
                      setUnit('kg');
                    }
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    unit === 'kg' ? 'bg-brand-600 text-white shadow-md' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  kg
                </button>
              </div>
            </div>

            {/* Age Input: Weeks or Months */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-purple-300 uppercase tracking-wider">Puppy Age</label>
                <div className="inline-flex p-1 rounded-xl bg-themeDark-800 border border-purple-900/50 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      if (ageUnit === 'months') {
                        setAgeValue(Math.max(4, Math.round(ageValue * 4.33)));
                        setAgeUnit('weeks');
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      ageUnit === 'weeks' ? 'bg-brand-600 text-white' : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    Weeks
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (ageUnit === 'weeks') {
                        setAgeValue(Math.max(1, Math.round(ageValue / 4.33)));
                        setAgeUnit('months');
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      ageUnit === 'months' ? 'bg-brand-600 text-white' : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    Months
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  aria-label="Puppy age slider"
                  type="range"
                  min={ageUnit === 'weeks' ? 4 : 1}
                  max={ageUnit === 'weeks' ? 52 : 18}
                  step="1"
                  value={Math.min(ageUnit === 'weeks' ? 52 : 18, ageValue)}
                  onChange={(e) => setAgeValue(Number(e.target.value))}
                  className="flex-1 accent-brand-500 h-2 bg-themeDark-700 rounded-lg cursor-pointer"
                />
                <input
                  aria-label="Puppy age numeric input"
                  type="number"
                  min="1"
                  max={ageUnit === 'weeks' ? 78 : 24}
                  value={ageValue}
                  onChange={(e) => setAgeValue(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-16 px-2 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-xs text-white font-bold"
                />
                <span className="text-xs text-purple-300">{ageUnit}</span>
              </div>
            </div>

            {/* Current Weight */}
            <div className="space-y-2.5">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <label htmlFor="puppy-weight-input">Current Weight</label>
                <div className="flex items-center gap-2">
                  <input
                    id="puppy-weight-input"
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="180"
                    value={currentWeight}
                    onChange={(e) => setCurrentWeight(Math.max(0.5, parseFloat(e.target.value) || 0.5))}
                    className="w-20 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold"
                  />
                  <span className="text-xs text-purple-300">{unit === 'lbs' ? 'lb' : 'kg'}</span>
                </div>
              </div>
              <input
                aria-label="Puppy current weight slider"
                type="range"
                min={unit === 'lbs' ? 1 : 0.5}
                max={unit === 'lbs' ? 110 : 50}
                step={unit === 'lbs' ? 0.5 : 0.2}
                value={Math.min(unit === 'lbs' ? 110 : 50, currentWeight)}
                onChange={(e) => setCurrentWeight(Number(e.target.value))}
                className="w-full accent-brand-500 h-2 bg-themeDark-700 rounded-lg cursor-pointer"
              />
            </div>

            {/* Expected adult size */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                Expected Adult Size (or &ldquo;Not sure&rdquo;)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'toy', label: 'Toy', desc: '< 10 lb' },
                  { id: 'small', label: 'Small', desc: '10–25 lb' },
                  { id: 'medium', label: 'Medium', desc: '25–55 lb' },
                  { id: 'large', label: 'Large', desc: '55–100 lb' },
                  { id: 'giant', label: 'Giant', desc: '> 100 lb' },
                  { id: 'not-sure', label: 'Not sure', desc: 'Auto-estimate' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBreedCategory(item.id)}
                    className={`p-2.5 rounded-xl text-center border transition-all ${
                      breedCategory === item.id
                        ? 'bg-brand-600/30 border-brand-500 text-white'
                        : 'bg-themeDark-800/60 border-purple-900/40 text-purple-300 hover:border-purple-700'
                    }`}
                  >
                    <div className="text-xs font-bold">{item.label}</div>
                    <div className="text-[10px] text-purple-400 mt-0.5">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Gender */}
            <div className="grid grid-cols-2 gap-3">
              {['male', 'female'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`p-2.5 rounded-xl border text-center text-xs font-bold capitalize transition-all ${
                    gender === g
                      ? 'bg-brand-600/30 border-brand-500 text-white'
                      : 'bg-themeDark-800/60 border-purple-900/40 text-purple-300'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handlePredictClick}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Predict My Puppy&apos;s Adult Size</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Results Summary Card */}
          <div ref={resultRef} className="lg:col-span-6 space-y-6">
            <div
              className={`glass-purple-card rounded-3xl p-6 sm:p-8 border relative overflow-hidden transition-all duration-300 ${
                highlightResult ? 'border-brand-300 ring-2 ring-brand-400/50' : 'border-brand-500/30'
              }`}
            >
              <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
                <span className="text-xs font-black uppercase tracking-wider text-purple-300">
                  Predicted Adult Weight ({prediction.resolvedCategory})
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  {prediction.progressPercent}% Grown
                </span>
              </div>

              <div className="py-6 text-center">
                <div className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-white to-purple-200">
                  {unit === 'lbs' ? prediction.adultLbs : prediction.adultKg}
                  <span className="text-2xl font-bold text-brand-400 ml-2">{unit === 'lbs' ? 'lb' : 'kg'}</span>
                </div>
                <p className="text-xs sm:text-sm text-purple-300 mt-2 font-medium">
                  Low–High Range: {unit === 'lbs' ? prediction.rangeLbs : prediction.rangeKg}
                </p>
              </div>

              <div className="space-y-2 pt-2 pb-4">
                <div className="flex justify-between text-xs font-semibold text-purple-300">
                  <span>How grown ({ageWeeks} weeks)</span>
                  <span className="text-brand-400">{prediction.progressPercent}%</span>
                </div>
                <div className="w-full bg-themeDark-800 rounded-full h-3 border border-purple-900/50 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-600 via-purple-500 to-brand-400 rounded-full transition-all duration-500"
                    style={{ width: `${prediction.progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-purple-900/40">
                <div className="p-3.5 rounded-2xl bg-themeDark-800/80 border border-purple-800/50">
                  <div className="text-xs text-purple-400">Remaining to Gain</div>
                  <div className="text-lg font-black text-white mt-0.5">
                    +{unit === 'lbs' ? `${prediction.remainingLbs} lb` : `${prediction.remainingKg} kg`}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-themeDark-800/80 border border-purple-800/50">
                  <div className="text-xs text-purple-400">Growth Finish Time</div>
                  <div className="text-lg font-black text-white mt-0.5">{prediction.finishText}</div>
                </div>
              </div>
            </div>

            {/* Milestones Card */}
            <div className="glass-purple-card rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-400" />
                <span>Puppy Development Milestones</span>
              </h3>
              <div className="space-y-2.5">
                {prediction.timeline.map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 p-3 rounded-2xl border ${
                      item.completed
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                        : 'bg-themeDark-800/40 border-purple-900/30 text-purple-300'
                    }`}
                  >
                    <CheckCircle
                      className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                        item.completed ? 'text-emerald-400' : 'text-purple-500/50'
                      }`}
                    />
                    <div className="flex-1 text-xs">
                      <span className="font-bold">Week {item.week}</span> — {item.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* THE QUICK ANSWER */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">Summary</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">The Quick Answer</h2>
          <p className="text-sm sm:text-base text-purple-200/85 leading-relaxed">
            To predict your puppy&apos;s adult weight, divide their current weight by the share of adult weight puppies
            of that size have usually reached at their age. Small breeds grow up fast, while large and giant breeds
            keep growing for much longer.
          </p>
          <div className="p-4 rounded-2xl bg-brand-600/15 border border-brand-500/35 text-xs sm:text-sm text-purple-100">
            <strong>Example:</strong> A 6-month-old medium-size puppy weighs 20 lb. Medium puppies are usually about
            60–70% grown at this age. 20 ÷ 0.65 ≈ 31 lb, so the adult weight is likely around 29–33 lb.
          </div>
        </section>

        {/* HOW TO USE & WHAT YOUR RESULTS SHOW */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">How to Use the Puppy Growth Calculator</h2>
            <div className="space-y-3">
              {HOW_TO_USE_STEPS.map((s) => (
                <div
                  key={s.step}
                  className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1"
                >
                  <span className="text-xs font-black text-brand-300">STEP {s.step}</span>
                  <h3 className="text-sm font-bold text-white">{s.title}</h3>
                  <p className="text-xs text-purple-200/80">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">What Your Results Show</h2>
            <div className="space-y-3">
              {RESULTS_EXPLAINED.map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 text-xs sm:text-sm"
                >
                  <strong className="text-brand-300">{item.title}</strong>{' '}
                  <span className="text-purple-100">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PUPPY GROWTH CHART */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Puppy Growth Chart: How Much Has Your Puppy Grown?
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/75 mt-1">
              This chart shows roughly what share of adult weight puppies have reached at each age. Find your
              puppy&apos;s size, then read across.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Adult size</th>
                  <th className="py-3 px-4">2 months</th>
                  <th className="py-3 px-4">4 months</th>
                  <th className="py-3 px-4">6 months</th>
                  <th className="py-3 px-4">9 months</th>
                  <th className="py-3 px-4">12 months</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {GROWTH_SHARE_CHART.map((row) => (
                  <tr key={row.size} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-bold text-white">{row.size}</td>
                    <td className="py-3 px-4">{row.m2}</td>
                    <td className="py-3 px-4">{row.m4}</td>
                    <td className="py-3 px-4 font-semibold text-brand-300">{row.m6}</td>
                    <td className="py-3 px-4">{row.m9}</td>
                    <td className="py-3 px-4 font-semibold text-emerald-300">{row.m12}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-5 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 text-xs sm:text-sm space-y-2">
            <strong className="text-white block">Size key (expected adult weight):</strong>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-purple-200/85">
              <li><strong>Toy:</strong> under 10 lb (about 4.5 kg). Examples: Chihuahua, Yorkshire Terrier</li>
              <li><strong>Small:</strong> 10–25 lb (about 4.5–11 kg). Examples: Jack Russell Terrier, Shih Tzu</li>
              <li><strong>Medium:</strong> 25–55 lb (about 11–25 kg). Examples: Beagle, Border Collie</li>
              <li><strong>Large:</strong> 55–100 lb (about 25–45 kg). Examples: Labrador Retriever, German Shepherd</li>
              <li><strong>Giant:</strong> over 100 lb (about 45 kg). Examples: Great Dane, Mastiff</li>
            </ul>
            <p className="text-xs text-purple-300/75 pt-1">
              These are typical ranges, not exact targets. Healthy puppies can sit a little above or below them.
            </p>
          </div>
        </section>

        {/* WHEN DO PUPPIES STOP GROWING & SHORTCUTS COMPARISON */}
        <section className="space-y-8 mb-14">
          <div className="glass-purple-card rounded-3xl p-7 sm:p-10 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-black text-white">When Do Puppies Stop Growing?</h2>
            <p className="text-sm text-purple-200/80">
              <strong className="text-white">Short answer:</strong> Most small dogs finish growing before their first
              birthday. Large and giant breeds can keep growing until about 18–24 months.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                    <th className="py-3 px-4">Adult size</th>
                    <th className="py-3 px-4">Usually finished growing by</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-900/30 text-purple-200">
                  {STOP_GROWING_ROWS.map((row) => (
                    <tr key={row.size}>
                      <td className="py-3 px-4 font-bold text-white">{row.size}</td>
                      <td className="py-3 px-4 font-semibold text-brand-300">{row.done}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
              These ranges line up with vet guidance. On average, small breeds typically stop growing by the time they
              reach 6 to 8 months of age, while very large breeds like Mastiffs may not even reach their fully grown
              size until 24 months of age. Reaching full weight also isn&apos;t the same as being fully mature. Their
              bones, joints, and muscles continue to develop well into their second year.
            </p>
          </div>

          <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Quick Rules of Thumb vs a Growth Calculator
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/75">
              You may have heard simple shortcuts. They can give a rough idea, but each has limits.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">How it works</th>
                    <th className="py-3 px-4">Main weak spot</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-900/30 text-purple-200">
                  {SHORTCUTS_COMPARISON.map((row) => (
                    <tr key={row.method} className="hover:bg-purple-900/20 transition">
                      <td className="py-3 px-4 font-bold text-white whitespace-nowrap">{row.method}</td>
                      <td className="py-3 px-4 text-purple-100">{row.how}</td>
                      <td className="py-3 px-4 text-rose-300">{row.weakSpot}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Each shortcut only works for one size of dog or at one age. For example, one well-known set of rules uses
              weight at 6 weeks × 4 for small breeds, weight at 14 weeks × 2.5 for medium to large breeds, and weight
              at 5 months × 2 for large to giant breeds. A calculator applies the right curve for any age and size.
            </p>
          </div>
        </section>

        {/* WHAT AFFECTS ADULT SIZE & HOW TO WEIGH */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">What Affects Your Puppy&apos;s Adult Size?</h2>
            <div className="space-y-2.5">
              {ADULT_SIZE_FACTORS.map((item) => (
                <div
                  key={item.title}
                  className="p-3.5 rounded-xl bg-themeDark-950/75 border border-purple-900/40 text-xs sm:text-sm"
                >
                  <strong className="text-brand-300">{item.title}:</strong>{' '}
                  <span className="text-purple-100">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">How to Weigh Your Puppy at Home</h2>
            <ol className="space-y-2.5 text-xs sm:text-sm text-purple-100 list-decimal list-inside">
              <li>Weigh yourself on a bathroom scale and note the number.</li>
              <li>Pick up your puppy and weigh yourself again.</li>
              <li>Subtract the first number from the second. That&apos;s your puppy&apos;s weight.</li>
              <li>
                Use a kitchen or baby scale instead for tiny toy-breed pups, since bathroom scales aren&apos;t precise
                enough.
              </li>
              <li>Weigh at the same time of day, ideally before a meal, so results are easy to compare.</li>
            </ol>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 transition"
            >
              <span>Enter Your Puppy&apos;s Weight</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* HEALTHY GROWTH TIPS & WHEN TO TALK TO YOUR VET */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-7 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">Healthy Growth Tips, Especially for Big Breeds</h2>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Fast growth isn&apos;t always good growth, especially for large and giant puppies.
            </p>
            <div className="space-y-3">
              {HEALTHY_GROWTH_TIPS.map((tip) => (
                <div
                  key={tip.title}
                  className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 text-xs sm:text-sm"
                >
                  <strong className="text-brand-300">{tip.title}</strong>{' '}
                  <span className="text-purple-100">{tip.desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">When to Talk to Your Vet</h2>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Use the calculator as a guide, not a diagnosis. Book a vet check if your puppy:
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-purple-100">
              {VET_SIGNALS.map((s) => (
                <li key={s} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-purple-300/75 pt-1">
              This tool gives general estimates only and isn&apos;t veterinary advice.
            </p>
          </div>
        </section>

        {/* WHY USE THIS PUPPY SIZE CALCULATOR? */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-black text-white">Why Use This Puppy Size Calculator?</h2>
          <p className="text-sm text-purple-200/80">
            A lot of puppy weight calculators use one simple formula for every dog. This one is built around how real
            puppies grow.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {WHY_USE_POINTS.map((point) => (
              <div
                key={point.title}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1"
              >
                <h3 className="text-sm font-bold text-brand-300">{point.title}</h3>
                <p className="text-xs text-purple-200/80 leading-relaxed">{point.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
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
          <h2 className="text-2xl sm:text-4xl font-black text-white">See How Big Your Puppy Will Grow</h2>
          <p className="text-sm sm:text-base text-purple-200/80 max-w-xl mx-auto leading-relaxed">
            It takes less than a minute. Enter your puppy&apos;s age and weight and get their predicted adult size and
            growth chart.
          </p>
          <div>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Predict My Puppy&apos;s Adult Size Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
