import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Scale,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

const SEO_TITLE = 'Kitten Growth Calculator: Kitten Weight by Age & Week';
const SEO_DESCRIPTION =
  "Use our kitten growth calculator to check your kitten's weight by age. See how much a 3, 5 or 7 week old kitten should weigh, plus healthy daily gain.";

const QUICK_ANSWERS = [
  { label: '3 week old kitten', value: 'about 350–450 g (12–16 oz)' },
  { label: '5 week old kitten', value: 'about 550–650 g (1.2–1.4 lb)' },
  { label: '7 week old kitten', value: 'about 750–850 g (1.7–1.9 lb)' },
  { label: 'Daily gain', value: 'most young kittens gain about 10–15 g (around ½ oz) a day' },
];

const HOW_TO_USE_STEPS = [
  {
    step: '01',
    title: 'Weigh your kitten.',
    desc: 'Use a digital kitchen scale that shows grams, or ounces for more detail.',
  },
  {
    step: '02',
    title: 'Choose your unit.',
    desc: 'Pick grams, kilograms, ounces or pounds. The tool converts the rest.',
  },
  {
    step: '03',
    title: "Enter your kitten's age.",
    desc: 'Use weeks, or days for very young kittens.',
  },
  {
    step: '04',
    title: 'Add an earlier weight (optional).',
    desc: 'Enter a past weight and its date to see the average daily gain.',
  },
  {
    step: '05',
    title: 'Read your result.',
    desc: "You'll see the normal weight range for that age and where your kitten falls in it.",
  },
];

const KITTEN_WEIGHT_CHART = [
  { age: 'Newborn', metric: '75–150 g', imperial: '2.6–5.3 oz' },
  { age: '1 week', metric: '150–250 g', imperial: '5–9 oz' },
  { age: '2 weeks', metric: '250–350 g', imperial: '9–12 oz' },
  { age: '3 weeks', metric: '350–450 g', imperial: '12–16 oz' },
  { age: '4 weeks', metric: '450–550 g', imperial: '1–1.2 lb' },
  { age: '5 weeks', metric: '550–650 g', imperial: '1.2–1.4 lb' },
  { age: '6 weeks', metric: '650–750 g', imperial: '1.4–1.7 lb' },
  { age: '7 weeks', metric: '750–850 g', imperial: '1.7–1.9 lb' },
  { age: '8 weeks', metric: '850–950 g', imperial: '1.9–2.1 lb' },
  { age: '12 weeks', metric: 'about 1.4 kg', imperial: 'about 3 lb' },
  { age: '16 weeks', metric: 'about 1.8 kg', imperial: 'about 4 lb' },
];

const MILESTONE_SPOTLIGHTS = [
  {
    title: '3 Week Old Kitten Weight',
    desc: 'A three week old kitten usually weighs 350–450 g, or about 12–16 ounces. Its first tiny front teeth are coming in, and it is starting to walk and explore. Most kittens this age still rely fully on milk, from mum or a bottle.',
  },
  {
    title: '5 Week Old Kitten Weight',
    desc: 'A 5 week old kitten should weigh around 550–650 g, which is roughly 1.2 to 1.4 pounds. This is when most kittens start trying wet food. Weaning can slow weight gain for a day or two, so keep weighing daily during the switch.',
  },
  {
    title: '7 Week Old Kitten Weight',
    desc: 'A 7 week old kitten weight is usually 750–850 g, or about 1.7–1.9 pounds. Most kittens are fully weaned by now and eating solid food on their own. Their adult eye colour is also starting to show.',
  },
];

const DAILY_GAIN_GUIDE = [
  { period: 'Week 1', gain: 'Most kittens double their birth weight by day 7.' },
  { period: 'Weeks 1–5', gain: 'About 7–15 g (¼–½ oz) per day.' },
  { period: 'Weeks 5–16', gain: 'Gain often speeds up, to around 15–20 g per day.' },
  { period: 'Up to about 6 months', gain: 'Roughly 100 g (3.5 oz) per week is a common guide.' },
];

const RESULT_MEANINGS = [
  {
    result: 'Within range',
    meaning: "Your kitten's weight is typical for its age.",
    action: 'Keep weighing on a regular schedule and watch the trend.',
    badgeClass: 'text-emerald-300',
  },
  {
    result: 'Below range',
    meaning: 'Your kitten is lighter than most kittens this age.',
    action: 'Check feeding, weigh again tomorrow, and talk to a vet if it stays low or drops.',
    badgeClass: 'text-amber-300',
  },
  {
    result: 'Above range',
    meaning: 'Your kitten is heavier than most kittens this age.',
    action: 'Often fine for large breeds or big littermates; ask your vet about portions if it keeps climbing fast.',
    badgeClass: 'text-sky-300',
  },
  {
    result: 'Low daily gain',
    meaning: 'Your kitten gained less than expected since the last weigh-in.',
    action: 'Re-weigh at the same time of day. Contact a vet if there is no gain or a loss.',
    badgeClass: 'text-rose-300',
  },
];

const GROWTH_FACTORS = [
  { title: 'Breed', desc: 'Large breeds like Maine Coons grow longer and heavier. Small breeds stay lighter.' },
  { title: 'Sex', desc: 'Male kittens often weigh a little more than females by a few months old.' },
  { title: 'Birth weight', desc: 'Very small newborns may track at the low end for weeks.' },
  { title: 'Litter size', desc: 'Kittens from big litters can be smaller at first.' },
  { title: 'Feeding', desc: 'Milk supply, formula mixing and the move to solid food all affect gain.' },
  { title: 'Health', desc: 'Parasites, illness and stress can slow growth.' },
];

const WEIGH_CHECKLIST = [
  'Use a digital scale that reads in grams (most accurate for small kittens)',
  'Weigh at the same time each day, ideally before a feed',
  "Place the kitten in a small bowl or box, then subtract the container's weight",
  'Write down every reading with the date',
  'Weigh daily until 8 weeks, then weekly after that',
];

const VET_CALL_SIGNS = [
  'Weight loss over a day or more',
  'No weight gain for 24–48 hours in a kitten under 4 weeks',
  'A newborn that weighed under 75 g at birth',
  'Weakness, crying a lot, not feeding or feeling cold',
  'Diarrhoea, vomiting or a bloated belly',
];

const WHY_USE_POINTS = [
  {
    title: 'Week-by-week ranges:',
    desc: 'Built around how kittens actually grow in the first 16 weeks.',
  },
  {
    title: 'Metric and US units:',
    desc: 'Grams and kilograms for the UK, Canada, Australia, Spain, Mexico and Brazil. Ounces and pounds for the USA.',
  },
  {
    title: 'Daily gain tracking:',
    desc: 'Compare two weigh-ins to see if growth is steady.',
  },
  {
    title: 'Age estimate from weight:',
    desc: 'Helpful for rescued or fostered kittens with an unknown birth date.',
  },
  {
    title: 'Clear next steps:',
    desc: 'Every result comes with simple guidance, not just a number.',
  },
];

const FAQ_ITEMS = [
  {
    question: '1. How much should a 5-week-old kitten weigh?',
    answer:
      'Most 5-week-old kittens weigh approximately 550–650 grams (or 1.2–1.4 pounds). If the kitten is gaining weight daily, it can still be healthy even if its weight falls slightly outside this range.',
  },
  {
    question: '2. How much weight should a kitten gain each day?',
    answer:
      "During the first five weeks, a kitten's weight typically increases by 7–15 grams (about ¼–½ ounce) per day. Subsequently, many kittens gain 15–20 grams daily. A consistent daily weight gain is a key indicator of healthy development.",
  },
  {
    question: '3. Is the "one pound per month" rule accurate?',
    answer:
      'This serves as a useful rough guideline up to about four months of age. A 1-month-old kitten often weighs around 1 pound, and a 4-month-old kitten weighs around 4 pounds. Beyond that, significant variations in weight can occur depending on the breed and sex (male or female).',
  },
  {
    question: "4. What should I do if my kitten hasn't gained any weight today?",
    answer:
      'Weigh the kitten again at the same time tomorrow, as variations in scales or the timing of feedings can affect the measurement. If a kitten loses weight or fails to gain weight over a period of 24–48 hours, contact a veterinarian.',
  },
  {
    question: "5. Can I estimate a kitten's age based on its weight?",
    answer:
      'Yes, provided the kitten is physically healthy, an estimate can be made. A kitten weighing approximately 450 grams is typically around 3–4 weeks old. You should also examine its teeth, eye color, and gait; relying solely on weight to estimate age can be misleading, especially in the case of underweight or sick kittens.',
  },
  {
    question: '6. Is there a difference in weight between male and female kittens, or between kittens of different breeds?',
    answer:
      "Yes. Male kittens are often slightly heavier than females, and kittens from larger breeds—such as Maine Coons—continue to grow for a longer period. The calculator provides a general range, so a kitten from a larger breed might weigh closer to the upper limit of this range.",
  },
  {
    question: '7. How often should I weigh my kitten?',
    answer:
      'Weigh the animal daily until it is approximately 8 weeks old; if the young animal is small or in poor health, weigh it twice a day. After 8 weeks, weighing it once a week is generally sufficient to monitor its growth rate.',
  },
];

function toGrams(value, unit) {
  if (unit === 'kg') return value * 1000;
  if (unit === 'lb') return value * 453.592;
  if (unit === 'oz') return value * 28.3495;
  return value;
}

function fromGrams(grams, unit) {
  if (unit === 'kg') return grams / 1000;
  if (unit === 'lb') return grams / 453.592;
  if (unit === 'oz') return grams / 28.3495;
  return grams;
}

function getExpectedRangeGrams(ageInWeeks) {
  if (ageInWeeks <= 0.5) return [75, 150];
  if (ageInWeeks <= 8) {
    // Smooth alignment with chart: 1w=150-250, 2w=250-350, ..., 8w=850-950
    const minG = Math.round(50 + ageInWeeks * 100);
    const maxG = Math.round(150 + ageInWeeks * 100);
    return [minG, maxG];
  }
  if (ageInWeeks <= 16) {
    // 8w: 850-950, 12w: ~1400 (1250-1550), 16w: ~1800 (1650-2000)
    const minG = Math.round(850 + (ageInWeeks - 8) * 100);
    const maxG = Math.round(950 + (ageInWeeks - 8) * 130);
    return [minG, maxG];
  }
  // 16 to 26 weeks (~4 lbs at 16w to ~6.5 lbs at 26w)
  const minG = Math.round(1650 + (ageInWeeks - 16) * 95);
  const maxG = Math.round(2000 + (ageInWeeks - 16) * 135);
  return [minG, maxG];
}

function estimateAgeFromGrams(grams) {
  if (grams < 140) return { weeks: 0.5, label: 'Newborn (under 1 week)' };
  if (grams < 250) return { weeks: 1, label: 'About 1 week old' };
  if (grams < 350) return { weeks: 2, label: 'About 2 weeks old' };
  if (grams < 450) return { weeks: 3, label: 'About 3 weeks old' };
  if (grams < 550) return { weeks: 4, label: 'About 4 weeks old' };
  if (grams < 650) return { weeks: 5, label: 'About 5 weeks old' };
  if (grams < 750) return { weeks: 6, label: 'About 6 weeks old' };
  if (grams < 850) return { weeks: 7, label: 'About 7 weeks old' };
  if (grams < 1050) return { weeks: 8, label: 'About 8–9 weeks old' };
  if (grams < 1500) return { weeks: 12, label: 'About 10–12 weeks old' };
  if (grams < 2000) return { weeks: 16, label: 'About 13–16 weeks old' };
  return { weeks: 20, label: 'About 17+ weeks old (4–6 months)' };
}

function getDefaultPastDate() {
  const d = new Date();
  d.setDate(d.getDate() - 7);
  return d.toISOString().split('T')[0];
}

export default function KittenGrowthCalculatorPage() {
  const [ageMode, setAgeMode] = useState('weeks'); // 'weeks' | 'days' | 'unknown'
  const [ageWeeks, setAgeWeeks] = useState(5);
  const [ageDays, setAgeDays] = useState(14);
  const [weightUnit, setWeightUnit] = useState('g'); // 'g' | 'kg' | 'oz' | 'lb'
  const [weightVal, setWeightVal] = useState(600);
  const [breedFrame, setBreedFrame] = useState('medium'); // 'small' | 'medium' | 'large'

  // Optional previous weight tracking
  const [trackGain, setTrackGain] = useState(false);
  const [pastWeightVal, setPastWeightVal] = useState(500);
  const [pastDate, setPastDate] = useState(() => getDefaultPastDate());

  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [highlightResult, setHighlightResult] = useState(false);

  const calculatorRef = useRef(null);
  const resultRef = useRef(null);
  const [todayStr] = useState(() => new Date().toISOString().split('T')[0]);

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

  const handleUnitChange = (nextUnit) => {
    if (nextUnit === weightUnit) return;
    const gramsNow = toGrams(weightVal, weightUnit);
    const pastGramsNow = toGrams(pastWeightVal, weightUnit);
    const roundVal = (v, u) => (u === 'g' ? Math.round(v) : Math.round(v * 100) / 100);
    setWeightUnit(nextUnit);
    setWeightVal(Math.max(0.01, roundVal(fromGrams(gramsNow, nextUnit), nextUnit)));
    setPastWeightVal(Math.max(0.01, roundVal(fromGrams(pastGramsNow, nextUnit), nextUnit)));
  };

  const calculations = useMemo(() => {
    const currentGrams = Math.max(1, toGrams(weightVal, weightUnit));
    const estimatedAge = estimateAgeFromGrams(currentGrams);
    const effectiveWeeks =
      ageMode === 'weeks' ? ageWeeks : ageMode === 'days' ? ageDays / 7 : estimatedAge.weeks;

    const [rangeMinG, rangeMaxG] = getExpectedRangeGrams(effectiveWeeks);
    const expectedMidG = (rangeMinG + rangeMaxG) / 2;
    const ratio = currentGrams / expectedMidG;

    let baseAdultLbs = 10;
    if (breedFrame === 'small') baseAdultLbs = 7;
    if (breedFrame === 'large') baseAdultLbs = 17;

    const projectedAdultLbs = Math.max(4, Math.min(26, baseAdultLbs * Math.pow(ratio, 0.7))).toFixed(1);
    const projectedAdultKg = (projectedAdultLbs * 0.453592).toFixed(1);

    // Daily gain calculation if earlier weigh-in enabled
    let dailyGainInfo = null;
    if (trackGain && pastDate) {
      const parts = pastDate.split('-').map(Number);
      const todayParts = todayStr.split('-').map(Number);
      const past = new Date(parts[0], parts[1] - 1, parts[2]);
      const nowDateOnly = new Date(todayParts[0], todayParts[1] - 1, todayParts[2]);
      const diffDays = Math.max(1, Math.round((nowDateOnly - past) / (1000 * 60 * 60 * 24)));
      const pastGrams = toGrams(pastWeightVal, weightUnit);
      const gainGramsPerDay = (currentGrams - pastGrams) / diffDays;
      const expectedMinDailyG = effectiveWeeks <= 5 ? 7 : 15;
      dailyGainInfo = {
        days: diffDays,
        gPerDay: Math.round(gainGramsPerDay * 10) / 10,
        ozPerDay: (gainGramsPerDay / 28.3495).toFixed(2),
        isLow: gainGramsPerDay < expectedMinDailyG,
      };
    }

    // Status assessment aligned with "What Your Calculator Result Means"
    let status = 'Within range';
    let statusColor = 'text-emerald-400';
    let statusTip = "Your kitten's weight is typical for its age. Keep weighing regularly and watch the trend.";

    if (dailyGainInfo?.isLow) {
      status = 'Low daily gain';
      statusColor = 'text-rose-400';
      statusTip =
        'Your kitten gained less than expected since the last weigh-in. Re-weigh at the same time of day and contact a vet if there is no gain or a loss.';
    } else if (currentGrams < rangeMinG) {
      status = 'Below range';
      statusColor = 'text-amber-400';
      statusTip =
        'Your kitten is lighter than most kittens this age. Check feeding, weigh again tomorrow, and talk to a vet if it stays low or drops.';
    } else if (currentGrams > rangeMaxG) {
      status = 'Above range';
      statusColor = 'text-sky-400';
      statusTip =
        'Your kitten is heavier than most kittens this age. Often fine for large breeds; ask your vet about portions if it keeps climbing fast.';
    }

    // Developmental stage details
    let phase = {
      title: 'Weaning & Solid Food Introduction',
      feeding: 'Trying wet kitten food and softened kibble alongside milk/formula.',
      vaccine: 'First FVRCP core vaccination + deworming check around 6–8 weeks.',
      behavior: 'Walking confidently, litter box training, active play with littermates.',
    };
    if (effectiveWeeks < 4) {
      phase = {
        title: 'Neonatal & Nursing Phase',
        feeding: "Exclusively mother's milk or Kitten Milk Replacer (KMR) every 2–3 hours.",
        vaccine: 'Too young for vaccines; weigh daily to confirm steady weight gain.',
        behavior: 'Eyes open around day 8–12; baby front teeth bud around week 3.',
      };
    } else if (effectiveWeeks <= 8) {
      phase = {
        title: 'Active Weaning & Socialization',
        feeding: 'Transitioning to wet kitten food and solid meals; watch daily weights closely.',
        vaccine: '6–8 weeks: First FVRCP core vaccination and parasite screening.',
        behavior: 'Adult eye color starts showing around week 7; energetic exploration.',
      };
    } else if (effectiveWeeks <= 16) {
      phase = {
        title: 'Rapid Juvenile Growth',
        feeding: 'Complete growth-formulated kitten wet & dry food (3–4 meals daily).',
        vaccine: 'FVRCP boosters every 3–4 weeks + Rabies vaccine at 12–16 weeks.',
        behavior: 'Adult teeth begin replacing baby teeth; high play energy.',
      };
    } else {
      phase = {
        title: 'Adolescent Growth',
        feeding: 'High-protein kitten diet until ~12 months (longer for large breeds).',
        vaccine: 'Spay/neuter planning with your veterinarian.',
        behavior: 'Steady weekly weight gain (~100 g/week) into young adulthood.',
      };
    }

    return {
      currentGrams: Math.round(currentGrams),
      currentOz: (currentGrams / 28.3495).toFixed(1),
      currentLb: (currentGrams / 453.592).toFixed(2),
      currentKg: (currentGrams / 1000).toFixed(2),
      rangeMinG,
      rangeMaxG,
      rangeMinOz: (rangeMinG / 28.3495).toFixed(1),
      rangeMaxOz: (rangeMaxG / 28.3495).toFixed(1),
      estimatedAge,
      projectedAdultLbs,
      projectedAdultKg,
      dailyGainInfo,
      status,
      statusColor,
      statusTip,
      phase,
    };
  }, [ageMode, ageWeeks, ageDays, weightUnit, weightVal, breedFrame, trackGain, pastWeightVal, pastDate, todayStr]);

  const scrollToCalculator = () => {
    calculatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCheckWeightClick = () => {
    setHighlightResult(true);
    resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(() => setHighlightResult(false), 900);
  };

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/kitten-growth-calculator"
          title="Kitten Growth Calculator: Check Your Kitten's Weight by Age"
          category="Age & Life Stage"
          badge="g • oz • lb • kg"
          description="Enter your kitten's age and weight, and the kitten growth calculator will show whether they are growing appropriately for their age. It is designed for new cat owners, foster caregivers, and breeders in the USA, UK, Canada, Australia, Spain, Mexico, Brazil, and beyond. It supports measurements in grams, ounces, pounds, and kilograms."
        />

        {/* Workstation Grid */}
        <div
          id="kitten-growth-calculator-workstation"
          ref={calculatorRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-10 scroll-mt-24"
        >
          {/* Controls Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-brand-400" />
                <span>Kitten Age &amp; Weight</span>
              </h2>

              {/* 4-Unit Switcher: g | kg | oz | lb */}
              <div className="flex items-center bg-themeDark-950 p-1 rounded-xl border border-purple-800/60">
                {['g', 'kg', 'oz', 'lb'].map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => handleUnitChange(u)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                      weightUnit === u ? 'bg-brand-600 text-white' : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            {/* Age Mode Toggle: Weeks | Days | Unknown Age */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-purple-200">Kitten Age</label>
                <div className="inline-flex p-1 rounded-xl bg-themeDark-950 border border-purple-800/60 text-[11px] font-bold">
                  {[
                    { id: 'weeks', label: 'Weeks' },
                    { id: 'days', label: 'Days' },
                    { id: 'unknown', label: 'Estimate from weight' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setAgeMode(mode.id)}
                      className={`px-2.5 py-1 rounded-lg transition ${
                        ageMode === mode.id ? 'bg-brand-600 text-white' : 'text-purple-300 hover:text-white'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {ageMode === 'weeks' && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                    <label htmlFor="kitten-age-weeks-input">Age in Weeks</label>
                    <div className="flex items-center gap-2">
                      <input
                        id="kitten-age-weeks-input"
                        type="number"
                        min="0"
                        max="26"
                        value={ageWeeks}
                        onChange={(e) => setAgeWeeks(Math.max(0, Math.min(26, parseInt(e.target.value, 10) || 0)))}
                        className="w-16 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                      />
                      <span className="text-xs text-purple-300">weeks</span>
                    </div>
                  </div>
                  <input
                    id="kitten-age-slider"
                    aria-label="Kitten Age Slider in Weeks"
                    type="range"
                    min="0"
                    max="24"
                    value={Math.min(24, ageWeeks)}
                    onChange={(e) => setAgeWeeks(parseInt(e.target.value, 10))}
                    className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
                  />
                </div>
              )}

              {ageMode === 'days' && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                    <label htmlFor="kitten-age-days-input">Age in Days (Newborn to 8 weeks)</label>
                    <div className="flex items-center gap-2">
                      <input
                        id="kitten-age-days-input"
                        type="number"
                        min="0"
                        max="180"
                        value={ageDays}
                        onChange={(e) => setAgeDays(Math.max(0, Math.min(180, parseInt(e.target.value, 10) || 0)))}
                        className="w-16 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                      />
                      <span className="text-xs text-purple-300">days</span>
                    </div>
                  </div>
                  <input
                    id="kitten-age-days-slider"
                    aria-label="Kitten Age Slider in Days"
                    type="range"
                    min="0"
                    max="60"
                    value={Math.min(60, ageDays)}
                    onChange={(e) => setAgeDays(parseInt(e.target.value, 10))}
                    className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
                  />
                </div>
              )}

              {ageMode === 'unknown' && (
                <div className="p-3.5 rounded-2xl bg-brand-600/15 border border-brand-500/35 text-xs text-purple-100">
                  Age unknown? Enter your kitten&apos;s current weight below to see an estimated age (
                  <strong className="text-brand-300">{calculations.estimatedAge.label}</strong>).
                </div>
              )}
            </div>

            {/* Weight Input */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label htmlFor="kitten-weight-input" className="text-sm font-semibold text-purple-200">
                  Current Kitten Weight ({weightUnit})
                </label>
                <span className="text-[11px] text-purple-300/75">
                  {calculations.currentGrams} g • {calculations.currentOz} oz • {calculations.currentLb} lb
                </span>
              </div>
              <input
                id="kitten-weight-input"
                type="number"
                step={weightUnit === 'g' ? '10' : '0.1'}
                min="0.01"
                value={weightVal}
                onChange={(e) => setWeightVal(Math.max(0.01, parseFloat(e.target.value) || 0))}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-sm text-white font-bold focus:outline-none focus:border-brand-500"
              />
            </div>

            {/* Optional Earlier Weight for Daily Gain */}
            <div className="pt-2 border-t border-purple-900/40 space-y-3">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-purple-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={trackGain}
                  onChange={(e) => setTrackGain(e.target.checked)}
                  className="accent-brand-500 rounded"
                />
                <span>Add an earlier weight (optional — calculates average daily gain)</span>
              </label>

              {trackGain && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-themeDark-950/70 border border-purple-900/50">
                  <div>
                    <label htmlFor="past-weight-input" className="text-[11px] text-purple-300/80 block mb-1">
                      Earlier Weight ({weightUnit})
                    </label>
                    <input
                      id="past-weight-input"
                      type="number"
                      step={weightUnit === 'g' ? '10' : '0.1'}
                      min="0.01"
                      value={pastWeightVal}
                      onChange={(e) => setPastWeightVal(Math.max(0.01, parseFloat(e.target.value) || 0))}
                      className="w-full bg-themeDark-900 border border-purple-800 rounded-lg px-3 py-1.5 text-xs text-white font-bold"
                    />
                  </div>
                  <div>
                    <label htmlFor="past-date-input" className="text-[11px] text-purple-300/80 block mb-1">
                      Date of Earlier Weigh-In
                    </label>
                    <input
                      id="past-date-input"
                      type="date"
                      max={todayStr}
                      value={pastDate}
                      onChange={(e) => setPastDate(e.target.value)}
                      className="w-full bg-themeDark-900 border border-purple-800 rounded-lg px-3 py-1.5 text-xs text-white font-semibold"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Breed Size Profile */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-purple-200 block">Expected Adult Size</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'small', label: 'Small Breed', desc: 'Siamese, Singapura' },
                  { id: 'medium', label: 'Domestic / Avg', desc: 'Most house cats' },
                  { id: 'large', label: 'Large Breed', desc: 'Maine Coon, Ragdoll' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBreedFrame(item.id)}
                    className={`p-2.5 rounded-2xl border text-left transition ${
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

            <button
              type="button"
              onClick={handleCheckWeightClick}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Check My Kitten&apos;s Weight</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Results Display */}
          <div ref={resultRef} className="lg:col-span-6 space-y-6">
            {/* Weight Range & Growth Result Card */}
            <div
              className={`glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border transition-all duration-300 shadow-2xl ${
                highlightResult ? 'border-brand-300 ring-2 ring-brand-400/50' : 'border-brand-500/40'
              }`}
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/20 blur-3xl rounded-full pointer-events-none" />

              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  {ageMode === 'unknown' ? 'Estimated Age & Range' : 'Normal Weight Range for Age'}
                </span>
                <span className={`text-xs font-black uppercase ${calculations.statusColor}`}>
                  {calculations.status}
                </span>
              </div>

              {ageMode === 'unknown' ? (
                <div className="my-3">
                  <p className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-brand-300 to-indigo-200">
                    {calculations.estimatedAge.label}
                  </p>
                  <p className="text-xs text-purple-200/80 mt-2">
                    Based on {calculations.currentGrams} g ({calculations.currentOz} oz / {calculations.currentLb} lb).
                    Check teeth, eye color, and gait with your vet for confirmation.
                  </p>
                </div>
              ) : (
                <div className="my-3">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-brand-300 to-indigo-200">
                      {calculations.rangeMinG}–{calculations.rangeMaxG} g
                    </span>
                    <span className="text-base sm:text-lg font-bold text-purple-200">
                      ({calculations.rangeMinOz}–{calculations.rangeMaxOz} oz)
                    </span>
                  </div>
                  <p className="text-xs text-purple-200/80 mt-2">{calculations.statusTip}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-4 mt-4 border-t border-purple-900/40 text-xs">
                <div>
                  <span className="text-purple-400 block font-bold">Projected Adult Size:</span>
                  <span className="text-white text-sm font-bold">
                    {calculations.projectedAdultLbs} lb ({calculations.projectedAdultKg} kg)
                  </span>
                </div>
                <div>
                  <span className="text-purple-400 block font-bold">
                    {calculations.dailyGainInfo ? `Avg Gain (${calculations.dailyGainInfo.days}d):` : 'Typical Daily Gain:'}
                  </span>
                  <span
                    className={`text-sm font-bold ${
                      calculations.dailyGainInfo
                        ? calculations.dailyGainInfo.isLow
                          ? 'text-rose-300'
                          : 'text-emerald-300'
                        : 'text-brand-300'
                    }`}
                  >
                    {calculations.dailyGainInfo
                      ? `${calculations.dailyGainInfo.gPerDay} g/day (${calculations.dailyGainInfo.ozPerDay} oz)`
                      : '10–15 g / day'}
                  </span>
                </div>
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
                  <span className="text-brand-300 font-bold block mb-1">Feeding &amp; Weaning</span>
                  <span className="text-purple-100">{calculations.phase.feeding}</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-brand-300 font-bold block mb-1">Vet &amp; Vaccine Notes</span>
                  <span className="text-purple-100">{calculations.phase.vaccine}</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-brand-300 font-bold block mb-1">Milestones</span>
                  <span className="text-purple-100">{calculations.phase.behavior}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* QUICK ANSWERS */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-4">
          <h2 className="text-lg sm:text-xl font-black text-white">Quick answers:</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {QUICK_ANSWERS.map((item) => (
              <div
                key={item.label}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1"
              >
                <p className="text-xs font-bold text-brand-300">{item.label}:</p>
                <p className="text-xs sm:text-sm font-semibold text-white">{item.value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* HOW TO USE THE KITTEN GROWTH CALCULATOR */}
        <section className="mb-14 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Step-by-Step
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">How to Use the Kitten Growth Calculator</h2>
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

          <div className="glass-purple-card rounded-2xl p-5 border border-brand-500/30 text-xs sm:text-sm text-purple-100">
            <strong className="text-brand-300">Not sure how old your kitten is?</strong> Enter the weight only, and the
            calculator gives a rough age estimate.
          </div>
        </section>

        {/* KITTEN WEIGHT BY AGE CHART (BIRTH TO 16 WEEKS) */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Birth to 16 Weeks
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Kitten Weight by Age Chart (Birth to 16 Weeks)
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/75 mt-1">
              These are typical ranges for healthy domestic kittens. Every kitten is different, so a steady upward
              trend matters more than hitting one exact number.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Age</th>
                  <th className="py-3 px-4">Typical Weight (Metric)</th>
                  <th className="py-3 px-4">Typical Weight (US/Imperial)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {KITTEN_WEIGHT_CHART.map((row) => (
                  <tr key={row.age} className="hover:bg-purple-900/20 transition">
                    <td className="py-2.5 px-4 font-bold text-white whitespace-nowrap">{row.age}</td>
                    <td className="py-2.5 px-4 font-semibold text-brand-300 whitespace-nowrap">{row.metric}</td>
                    <td className="py-2.5 px-4 font-semibold text-purple-100 whitespace-nowrap">{row.imperial}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* HOW MUCH SHOULD A KITTEN WEIGH AT 3, 5 AND 7 WEEKS? */}
        <section className="mb-14 space-y-6">
          <h2 className="text-2xl sm:text-3xl font-black text-white text-center">
            How Much Should a Kitten Weigh at 3, 5 and 7 Weeks?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {MILESTONE_SPOTLIGHTS.map((item) => (
              <div key={item.title} className="glass-purple-card rounded-2xl p-6 space-y-3">
                <h3 className="text-lg font-bold text-brand-300">{item.title}</h3>
                <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* HOW MUCH WEIGHT SHOULD A KITTEN GAIN PER DAY? */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-400">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Daily Velocity</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              How Much Weight Should a Kitten Gain Per Day?
            </h2>
            <p className="text-sm text-purple-200/80">
              A healthy kitten should gain weight every day, especially in the first two months. Daily gain changes
              with age:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DAILY_GAIN_GUIDE.map((item) => (
              <div
                key={item.period}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1.5"
              >
                <h3 className="text-sm font-bold text-brand-300">{item.period}:</h3>
                <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">{item.gain}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <p className="text-xs sm:text-sm text-purple-200/80">
              One slow day is not always a concern. Look at the trend over 3–7 days instead.
            </p>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-brand-600 hover:bg-brand-500 transition"
            >
              <span>Check your kitten now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* WHAT YOUR CALCULATOR RESULT MEANS */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-black text-white">What Your Calculator Result Means</h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Your Result</th>
                  <th className="py-3 px-4">What It Means</th>
                  <th className="py-3 px-4">What to Do</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {RESULT_MEANINGS.map((row) => (
                  <tr key={row.result} className="hover:bg-purple-900/20 transition">
                    <td className={`py-3 px-4 font-bold whitespace-nowrap ${row.badgeClass}`}>{row.result}</td>
                    <td className="py-3 px-4 text-purple-100">{row.meaning}</td>
                    <td className="py-3 px-4 text-purple-200/85">{row.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-purple-300/75">
            The result is a guide, not a diagnosis. Only a vet can confirm your kitten&apos;s health.
          </p>
        </section>

        {/* WHAT AFFECTS A KITTEN'S GROWTH? & HOW TO WEIGH AT HOME */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-7 glass-purple-card rounded-3xl p-7 space-y-5">
            <h2 className="text-2xl font-black text-white">What Affects a Kitten&apos;s Growth?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {GROWTH_FACTORS.map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1"
                >
                  <h3 className="text-sm font-bold text-brand-300">{item.title}:</h3>
                  <p className="text-xs text-purple-200/80 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 glass-purple-card rounded-3xl p-7 space-y-4">
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-brand-400" />
              <h2 className="text-2xl font-black text-white">How to Weigh a Kitten at Home</h2>
            </div>
            <ul className="space-y-3 text-xs sm:text-sm text-purple-100">
              {WEIGH_CHECKLIST.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* WHEN TO CALL A VET & WHY USE THIS KITTEN GROWTH CALCULATOR? */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-5 glass-purple-card rounded-3xl p-7 space-y-4 border border-rose-500/35">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-400" />
              <h2 className="text-xl sm:text-2xl font-black text-white">When to Call a Vet About Kitten Weight</h2>
            </div>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Small kittens have very little in reserve. Contact a vet quickly if you notice:
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-rose-100">
              {VET_CALL_SIGNS.map((sign) => (
                <li key={sign} className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                  <span>{sign}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-xl sm:text-2xl font-black text-white">Why Use This Kitten Growth Calculator?</h2>
            <p className="text-xs sm:text-sm text-purple-200/80">
              A chart gives you numbers. This calculator tells you what those numbers mean for your kitten.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {WHY_USE_POINTS.map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1"
                >
                  <h3 className="text-sm font-bold text-brand-300">{item.title}</h3>
                  <p className="text-xs text-purple-200/80 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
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
          <h2 className="text-2xl sm:text-4xl font-black text-white">Track Your Kitten&apos;s Growth Today</h2>
          <p className="text-sm sm:text-base text-purple-200/80 max-w-xl mx-auto leading-relaxed">
            Weigh your kitten, enter the age, and see where they stand in seconds.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Check My Kitten&apos;s Weight</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              to="/tools/cat-size-by-breed-calculator"
              className="inline-flex items-center gap-1.5 px-6 py-3.5 rounded-full text-xs sm:text-sm font-bold bg-purple-900/40 text-purple-100 hover:text-white border border-purple-700/50 transition"
            >
              <span>Want to know how big your cat will be as an adult? Try our Cat Size by Breed Calculator →</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
