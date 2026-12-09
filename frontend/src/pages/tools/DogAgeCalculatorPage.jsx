import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  HelpCircle,
  Scale,
  Shield,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

const SEO_TITLE = 'Dog Age Calculator: Dog Years to Human Years by Size';
const SEO_DESCRIPTION =
  "Use this free dog age calculator to turn dog years into human years. It adjusts for size, works in lb or kg, and shows your dog's life stage and senior age.";

const SIZES = [
  {
    id: 'small',
    label: 'Small',
    rangeLb: 'Under 20 lb',
    rangeKg: 'Under 9 kg',
    examples: 'Chihuahua, Jack Russell Terrier',
    factorY3: 4,
    seniorYears: '10–11 years',
    seniorStartNum: 10,
  },
  {
    id: 'medium',
    label: 'Medium',
    rangeLb: '20–50 lb',
    rangeKg: '9–23 kg',
    examples: 'Beagle, Border Collie',
    factorY3: 5,
    seniorYears: '8–10 years',
    seniorStartNum: 8,
  },
  {
    id: 'large',
    label: 'Large',
    rangeLb: '50–90 lb',
    rangeKg: '23–41 kg',
    examples: 'Labrador Retriever, German Shepherd',
    factorY3: 6,
    seniorYears: '7–8 years',
    seniorStartNum: 7,
  },
  {
    id: 'giant',
    label: 'Giant',
    rangeLb: 'Over 90 lb',
    rangeKg: 'Over 41 kg',
    examples: 'Great Dane, Saint Bernard',
    factorY3: 7,
    seniorYears: '5–6 years',
    seniorStartNum: 5,
  },
];

const QUICK_ANSWER_POINTS = [
  {
    title: 'Puppies grow up fast.',
    desc: 'Most dogs reach adult size within their first year.',
  },
  {
    title: 'Size matters most after age 2.',
    desc: 'Small dogs age more slowly than big dogs.',
  },
  {
    title: "It's an estimate.",
    desc: 'No formula fits every dog perfectly.',
  },
];

const HOW_TO_USE_STEPS = [
  {
    step: '01',
    title: "Enter your dog's age.",
    desc: 'Type in years and months, or pick a date of birth. Months matter most for puppies, because they change so quickly.',
  },
  {
    step: '02',
    title: "Choose your dog's adult size.",
    desc: 'Pick the weight your dog is, or will be, as a full-grown adult. Switch between pounds and kilograms if you need to.',
  },
  {
    step: '03',
    title: 'See the result.',
    desc: "You'll get your dog's age in human years, their current life stage, and the age they're likely to become a senior.",
  },
];

const SIZE_COMPARISONS = [
  { dogAge: '1 year', small: '15', medium: '15', large: '15', giant: '15' },
  { dogAge: '2 years', small: '24', medium: '24', large: '24', giant: '24' },
  { dogAge: '3 years', small: '28', medium: '29', large: '30', giant: '31' },
  { dogAge: '5 years', small: '36', medium: '39', large: '42', giant: '45' },
  { dogAge: '7 years', small: '44', medium: '49', large: '54', giant: '59' },
  { dogAge: '10 years', small: '56', medium: '64', large: '72', giant: '80' },
  { dogAge: '12 years', small: '64', medium: '74', large: '84', giant: '94' },
  { dogAge: '15 years', small: '76', medium: '89', large: '102', giant: 'Rare' },
];

const THREE_METHODS = [
  {
    method: '7x rule',
    howItWorks: 'Dog age × 7',
    goodFor: 'Nothing reliable',
    weakSpot: 'Ignores fast puppy growth and size',
  },
  {
    method: 'Size-based (AVMA guideline)',
    howItWorks: '15 years for year one, 9 for year two, then about 4–7 per year by size',
    goodFor: 'Everyday use for any breed or mix',
    weakSpot: 'Still an average, not exact',
  },
  {
    method: 'Epigenetic "DNA clock"',
    howItWorks:
      'human_age = 16 × ln(dog_age) + 31, based on a DNA-methylation epigenetic clock from Wang et al. (Cell Systems, 2019), UC San Diego',
    goodFor: 'Showing how fast young dogs mature',
    weakSpot: "The study involved 104 Labradors, so it doesn't adjust for size",
  },
];

const LIFE_STAGES_GUIDE = [
  {
    emoji: '🐶',
    title: 'Puppy',
    description: 'Birth → 6–9 months of age (end of rapid growth). A time for vaccines, training and lots of sleep.',
  },
  {
    emoji: '🐕',
    title: 'Young adult',
    description:
      '6–9 months of age → 3–4 years of age (completion of physical and social maturation). Full of energy and still learning.',
  },
  {
    emoji: '🦮',
    title: 'Mature adult',
    description:
      '3–4 years of age → Beginning of last 25% of estimated lifespan (breed- and size-dependent). Usually settled, steady and healthy.',
  },
  {
    emoji: '🐾',
    title: 'Senior',
    description:
      'Last 25% of estimated lifespan → End of life. For small to large dogs this often starts somewhere from about 8 to 11, and giant dogs can be seniors by around 5 or 6.',
  },
];

const DAILY_CARE_ITEMS = [
  {
    label: 'Food',
    desc: 'Puppies need puppy food for growth. Many older dogs do better on a diet suited to their age. Ask your vet when to switch.',
  },
  {
    label: 'Exercise',
    desc: 'Young adults need plenty of activity. Seniors often prefer shorter, gentler walks.',
  },
  {
    label: 'Vet visits',
    desc: 'Older dogs usually benefit from more frequent check-ups, so problems are caught early.',
  },
  {
    label: 'Home comfort',
    desc: 'Soft beds, ramps and non-slip rugs can help stiff senior joints.',
  },
  {
    label: 'Weight',
    desc: 'Keeping your dog lean matters at every age, and even more as they get older.',
  },
];

const RESCUE_AGE_CLUES = [
  { label: 'Teeth', desc: 'wear, tartar and whether adult teeth have come in' },
  { label: 'Eyes', desc: 'cloudiness that tends to appear with age' },
  { label: 'Coat', desc: 'grey hair around the muzzle and face' },
  { label: 'Body', desc: 'muscle tone, joint stiffness and energy level' },
];

const WHY_USE_POINTS = [
  {
    title: 'It adjusts for size.',
    desc: 'You get a result that fits a small, medium, large or giant dog, not a one-size-fits-all number.',
  },
  {
    title: 'It works in pounds or kilograms.',
    desc: "It's easy to use wherever you live, from the US to the UK, Australia or Spain.",
  },
  {
    title: 'It shows more than a number.',
    desc: "You also see your dog's life stage and when senior years usually begin.",
  },
  {
    title: 'It explains its method.',
    desc: 'The formula is set out on this page, so you know where the result comes from.',
  },
  {
    title: 'It handles mixed breeds.',
    desc: "You don't need a breed name. Adult weight is all it takes.",
  },
];

const FAQ_ITEMS = [
  {
    question: 'How accurate is a dog age calculator?',
    answer:
      'It gives a good estimate, not an exact figure. Genes, health, diet and lifestyle all affect how a dog ages. Use the result as a guide, and rely on your vet for health decisions.',
  },
  {
    question: 'Is one dog year the same as seven human years?',
    answer:
      "No. Dogs grow up much faster in their first two years, then age more slowly. Size also changes the pace, so a single multiplier doesn't work.",
  },
  {
    question: 'How old is a 10-year-old dog in human years?',
    answer:
      'It depends on size. A 10-year-old small dog is about 56 in human years, a medium dog about 64, a large dog about 72 and a giant dog about 80.',
  },
  {
    question: 'When is my dog considered a senior?',
    answer:
      "Vets often say a dog becomes a senior in the last quarter of their expected lifespan. For many small and medium dogs that's around 8 to 10 years old. Large and giant dogs often get there sooner.",
  },
  {
    question: 'Can I use this calculator for a mixed-breed dog?',
    answer:
      "Yes. Choose the size group that matches your dog's adult weight. Weight is a better guide to ageing speed than guessing the breed mix.",
  },
  {
    question: 'Does the calculator work for young puppies?',
    answer:
      'Yes, but results for very young puppies are rough. Puppies change a lot week by week, so enter months for a better estimate.',
  },
  {
    question: 'How long is one month in dog years?',
    answer:
      "There's no fixed answer, because dogs age at different speeds through life. In the first year, each month is worth more than a human year. Later on, each month counts for much less.",
  },
];

function getDefaultDobString() {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 4);
  return d.toISOString().split('T')[0];
}

function getTodayString() {
  return new Date().toISOString().split('T')[0];
}

function computeYearsMonthsFromDob(dobStr) {
  if (!dobStr) return { years: 0, months: 0 };
  const parts = dobStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return { years: 0, months: 0 };
  const dob = new Date(parts[0], parts[1] - 1, parts[2]);
  const today = new Date();
  if (dob > today) return { years: 0, months: 0 };

  let y = today.getFullYear() - dob.getFullYear();
  let m = today.getMonth() - dob.getMonth();
  if (today.getDate() < dob.getDate()) {
    m -= 1;
  }
  if (m < 0) {
    y -= 1;
    m += 12;
  }
  return {
    years: Math.max(0, Math.min(25, y)),
    months: Math.max(0, Math.min(11, m)),
  };
}

export default function DogAgeCalculatorPage() {
  const [inputMode, setInputMode] = useState('age'); // 'age' | 'dob'
  const [years, setYears] = useState(4);
  const [months, setMonths] = useState(0);
  const [dob, setDob] = useState(getDefaultDobString);
  const [unit, setUnit] = useState('lb'); // 'lb' | 'kg'
  const [sizeClass, setSizeClass] = useState('medium'); // 'small' | 'medium' | 'large' | 'giant'
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [highlightResult, setHighlightResult] = useState(false);

  const calculatorRef = useRef(null);
  const resultRef = useRef(null);
  const todayStr = useMemo(() => getTodayString(), []);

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

  const activeAge = useMemo(() => {
    if (inputMode === 'dob') {
      return computeYearsMonthsFromDob(dob);
    }
    return { years, months };
  }, [inputMode, dob, years, months]);

  const currentSize = SIZES.find((s) => s.id === sizeClass) || SIZES[1];

  // Calculate canine biological age based on size-based curve (15 yr 1, +9 yr 2, +4/5/6/7 yr 3+)
  const { humanAge, stage, stageData } = useMemo(() => {
    const totalMonths = activeAge.years * 12 + activeAge.months;
    let computedHumanAge = 0;

    if (totalMonths <= 0) {
      computedHumanAge = 0;
    } else if (totalMonths <= 12) {
      computedHumanAge = Math.round((totalMonths / 12) * 15);
    } else if (totalMonths <= 24) {
      const addedMonths = totalMonths - 12;
      computedHumanAge = Math.round(15 + (addedMonths / 12) * 9);
    } else {
      const yearsAbove2 = (totalMonths - 24) / 12;
      computedHumanAge = Math.round(24 + yearsAbove2 * currentSize.factorY3);
    }

    const totalYearsFloat = totalMonths / 12;

    // 2019 AAHA Canine Life Stage Guidelines (4 stages)
    let stageKey = 'Mature adult';
    let stageInfo = {
      name: 'Mature Adult',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      description:
        'Usually settled, steady and healthy. Consistent daily activity, balanced adult nutrition, and annual vet exams keep them thriving.',
      vetVisits: 'Annual comprehensive physical exam, dental check & heartworm/flea screening',
      sleepHours: '12 - 14 hours daily',
      keyCare: [
        'Keep your dog at a lean, healthy body weight',
        'Daily aerobic exercise and mental enrichment',
        'Annual core vaccines, dental care & parasite prevention',
      ],
    };

    if (totalMonths < 9) {
      stageKey = 'Puppy';
      stageInfo = {
        name: 'Puppy (Birth to 6–9 months)',
        badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        description:
          'Rapid growth and socialization phase. A time for core puppy vaccines, positive training, and plenty of restorative sleep.',
        vetVisits: 'Every 3–4 weeks for puppy vaccine series (DHPP, Rabies) & deworming',
        sleepHours: '16 - 18 hours daily',
        keyCare: [
          'Feed calorie-dense puppy food for healthy bone & muscle growth',
          'Start gentle socialization and positive obedience habits',
          'Discuss spay/neuter timing with your veterinarian',
        ],
      };
    } else if (totalYearsFloat < 4) {
      stageKey = 'Young adult';
      stageInfo = {
        name: 'Young Adult (6–9 months to 3–4 years)',
        badgeBg: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
        description:
          'Completion of physical and social maturation. Full of energy, playful curiosity, and still learning daily routines.',
        vetVisits: 'Annual wellness exam, booster checks & preventive screening',
        sleepHours: '12 - 14 hours daily',
        keyCare: [
          'Provide plenty of daily exercise and structured play',
          'Transition to complete adult maintenance diet',
          'Maintain consistent training and dental brushing',
        ],
      };
    } else if (totalYearsFloat >= currentSize.seniorStartNum) {
      stageKey = 'Senior';
      stageInfo = {
        name: 'Senior (Last 25% of lifespan)',
        badgeBg: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
        description:
          'Entering the last quarter of expected lifespan. Gentle exercise, supportive comfort at home, and closer vet monitoring make a big difference.',
        vetVisits: 'Every 6 months senior wellness checks + baseline blood/urine screening',
        sleepHours: '14 - 16 hours daily',
        keyCare: [
          'Switch to shorter, gentler walks suited to joint comfort',
          'Add soft orthopedic beds, ramps, or non-slip rugs at home',
          'Ask your vet about senior nutrition and keeping weight lean',
        ],
      };
    }

    return { humanAge: computedHumanAge, stage: stageKey, stageData: stageInfo };
  }, [activeAge, currentSize]);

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
          currentToolId="/tools/dog-age-calculator"
          title="Dog Age Calculator: How Old Is Your Dog in Human Years?"
          category="Age & Life Stage"
          badge="Size-Based AVMA Guideline"
          description="Enter your dog's age and size to see how old they are in human years. The What Is My Pet Breed dog age calculator uses a size-based method, because a Chihuahua and a Great Dane don't age at the same speed. You'll also see your dog's life stage and roughly when they become a senior."
        />

        {/* Calculator Grid */}
        <div
          id="dog-age-calculator-workstation"
          ref={calculatorRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16 scroll-mt-24"
        >
          {/* Controls Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-400" />
                <span>Dog Age &amp; Adult Size</span>
              </h2>

              {/* lb / kg toggle */}
              <div className="inline-flex p-1 rounded-xl bg-themeDark-950 border border-purple-800/60 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setUnit('lb')}
                  className={`px-3 py-1 rounded-lg transition ${
                    unit === 'lb' ? 'bg-amber-400 text-slate-950' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  lb
                </button>
                <button
                  type="button"
                  onClick={() => setUnit('kg')}
                  className={`px-3 py-1 rounded-lg transition ${
                    unit === 'kg' ? 'bg-amber-400 text-slate-950' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  kg
                </button>
              </div>
            </div>

            {/* Age Input Mode Toggle: Years/Months vs Date of Birth */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-purple-200">Dog&apos;s Age</label>
                <div className="inline-flex p-1 rounded-xl bg-themeDark-950 border border-purple-800/60 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setInputMode('age')}
                    className={`px-3 py-1 rounded-lg transition ${
                      inputMode === 'age' ? 'bg-brand-600 text-white' : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    Years / Months
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('dob')}
                    className={`px-3 py-1 rounded-lg transition inline-flex items-center gap-1.5 ${
                      inputMode === 'dob' ? 'bg-brand-600 text-white' : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Date of birth</span>
                  </button>
                </div>
              </div>

              {inputMode === 'age' ? (
                <div className="space-y-5 pt-1">
                  {/* Years Slider & Input */}
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                      <label htmlFor="dog-years-input">Age in Years</label>
                      <div className="flex items-center gap-2">
                        <input
                          id="dog-years-input"
                          type="number"
                          min="0"
                          max="25"
                          value={years}
                          onChange={(e) => setYears(Math.max(0, Math.min(25, parseInt(e.target.value, 10) || 0)))}
                          className="w-16 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                        />
                        <span className="text-xs text-purple-300">yrs</span>
                      </div>
                    </div>
                    <input
                      id="dog-years-slider"
                      aria-label="Dog Age in Years Slider"
                      type="range"
                      min="0"
                      max="20"
                      value={Math.min(20, years)}
                      onChange={(e) => setYears(parseInt(e.target.value, 10))}
                      className="w-full accent-amber-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
                    />
                  </div>

                  {/* Months Slider & Input */}
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                      <label htmlFor="dog-months-input">Additional Months</label>
                      <div className="flex items-center gap-2">
                        <input
                          id="dog-months-input"
                          type="number"
                          min="0"
                          max="11"
                          value={months}
                          onChange={(e) => setMonths(Math.max(0, Math.min(11, parseInt(e.target.value, 10) || 0)))}
                          className="w-16 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                        />
                        <span className="text-xs text-purple-300">mos</span>
                      </div>
                    </div>
                    <input
                      id="dog-months-slider"
                      aria-label="Dog Additional Months Slider"
                      type="range"
                      min="0"
                      max="11"
                      value={months}
                      onChange={(e) => setMonths(parseInt(e.target.value, 10))}
                      className="w-full accent-amber-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
                    />
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-themeDark-950/70 border border-purple-800/50 space-y-3">
                  <label htmlFor="dog-dob-input" className="text-xs font-semibold text-purple-200 block">
                    Select your dog&apos;s date of birth
                  </label>
                  <input
                    id="dog-dob-input"
                    type="date"
                    max={todayStr}
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-900 border border-purple-700/60 text-sm text-white font-semibold focus:outline-none focus:border-amber-400"
                  />
                  <p className="text-xs text-purple-200/75">
                    Calculated calendar age:{' '}
                    <strong className="text-amber-300">
                      {activeAge.years} {activeAge.years === 1 ? 'year' : 'years'}
                      {activeAge.months > 0 ? `, ${activeAge.months} ${activeAge.months === 1 ? 'month' : 'months'}` : ''}
                    </strong>
                  </p>
                </div>
              )}
            </div>

            {/* Adult Size Tier Buttons */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-purple-200 block">
                  Adult Size ({unit === 'lb' ? 'Pounds' : 'Kilograms'})
                </label>
                <span className="text-[11px] text-purple-300/70">Full-grown adult weight</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {SIZES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSizeClass(s.id)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      sizeClass === s.id
                        ? 'bg-amber-500/25 border-amber-500 text-white shadow-lg'
                        : 'bg-themeDark-950/60 border-purple-900/40 text-purple-300 hover:border-purple-700'
                    }`}
                  >
                    <p className="text-xs font-bold text-white">{s.label}</p>
                    <p className="text-[11px] text-amber-300/90 mt-0.5 font-semibold">
                      {unit === 'lb' ? s.rangeLb : s.rangeKg}
                    </p>
                    <p className="text-[10px] text-purple-300/65 truncate mt-0.5">{s.examples}</p>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCalculateClick}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-sm font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/25 transition"
            >
              <span>Calculate My Dog&apos;s Age</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Results Column */}
          <div ref={resultRef} className="lg:col-span-6 space-y-6">
            {/* Glowing Result Box */}
            <div
              className={`glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border transition-all duration-300 shadow-2xl ${
                highlightResult ? 'border-amber-300 ring-2 ring-amber-400/50' : 'border-amber-500/40'
              }`}
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/20 blur-3xl rounded-full pointer-events-none" />

              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <span className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Estimated Age in Human Years
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase border ${stageData.badgeBg}`}>
                  {stage}
                </span>
              </div>

              <div className="flex items-baseline gap-3 my-4">
                <span className="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-orange-300 to-yellow-200">
                  {humanAge}
                </span>
                <span className="text-xl sm:text-2xl font-bold text-amber-200">Human Years Old</span>
              </div>

              <p className="text-xs sm:text-sm text-purple-100/85 leading-relaxed border-t border-purple-900/40 pt-4">
                For a <strong>{currentSize.label.toLowerCase()} dog</strong> (
                {unit === 'lb' ? currentSize.rangeLb : currentSize.rangeKg}) aged{' '}
                <strong>
                  {activeAge.years} {activeAge.years === 1 ? 'year' : 'years'}
                  {activeAge.months > 0 ? ` and ${activeAge.months} ${activeAge.months === 1 ? 'month' : 'months'}` : ''}
                </strong>
                , biological age is roughly <strong>{humanAge} human years</strong>.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-themeDark-950/75 border border-purple-900/40">
                  <span className="text-purple-300/75 block font-semibold">Current Life Stage</span>
                  <span className="text-white font-bold text-sm mt-0.5 block">{stage}</span>
                </div>
                <div className="p-3 rounded-2xl bg-themeDark-950/75 border border-purple-900/40">
                  <span className="text-purple-300/75 block font-semibold">Senior Age Starts Around</span>
                  <span className="text-amber-300 font-bold text-sm mt-0.5 block">{currentSize.seniorYears}</span>
                </div>
              </div>
            </div>

            {/* Life Stage Profile Card */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Life Stage Profile: {stageData.name}</span>
              </h3>
              <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">{stageData.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-amber-300 font-bold mb-1 flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5" /> Vet Checkup Frequency
                  </span>
                  <span className="text-white font-medium">{stageData.vetVisits}</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-amber-300 font-bold mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Average Sleep Need
                  </span>
                  <span className="text-white font-medium">{stageData.sleepHours}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-800/40 space-y-2">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" /> Recommended Canine Health Focus:
                </h4>
                <ul className="space-y-1.5 text-xs text-purple-200/80">
                  {stageData.keyCare.map((care, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                      <span>{care}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* THE QUICK ANSWER */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-12 space-y-6">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block">Summary</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">The Quick Answer</h2>
            <p className="text-sm sm:text-base text-purple-200/85 leading-relaxed">
              A dog&apos;s first year equals about 15 human years. The second year adds about 9 more, so a 2-year-old
              dog is roughly 24 in human years. After that, each year adds 4 to 7 human years, depending on how big
              your dog is.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {QUICK_ANSWER_POINTS.map((item) => (
              <div
                key={item.title}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1.5"
              >
                <h3 className="text-sm font-bold text-amber-300">{item.title}</h3>
                <p className="text-xs sm:text-sm text-purple-200/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* HOW TO USE THE DOG AGE CALCULATOR */}
        <section className="mb-14">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block mb-1">
              3 Simple Steps
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">How to Use the Dog Age Calculator</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_TO_USE_STEPS.map((item) => (
              <div key={item.step} className="glass-purple-card rounded-2xl p-6 space-y-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-black text-sm">
                  {item.step}
                </span>
                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-purple-200/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* DOG YEARS TO HUMAN YEARS CHART BY SIZE */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block mb-1">
              Reference Chart
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Dog Years to Human Years Chart by Size</h2>
            <p className="text-xs sm:text-sm text-purple-200/75 mt-2">
              Use this chart for a quick check without the calculator. Find your dog&apos;s age on the left, then read
              across to their size.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Dog&apos;s age</th>
                  <th className="py-3 px-4">Small</th>
                  <th className="py-3 px-4">Medium</th>
                  <th className="py-3 px-4">Large</th>
                  <th className="py-3 px-4">Giant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {SIZE_COMPARISONS.map((row) => (
                  <tr key={row.dogAge} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-bold text-white whitespace-nowrap">{row.dogAge}</td>
                    <td className="py-3 px-4 font-semibold text-emerald-300">{row.small}</td>
                    <td className="py-3 px-4 font-semibold text-amber-300">{row.medium}</td>
                    <td className="py-3 px-4 font-semibold text-orange-300">{row.large}</td>
                    <td className="py-3 px-4 font-semibold text-rose-300">{row.giant}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-5 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Scale className="w-4 h-4 text-amber-400" />
              <span>Size key (adult weight):</span>
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-purple-200/85">
              <li>
                <strong className="text-emerald-300">Small:</strong> under 20 lb (about 9 kg). Examples: Chihuahua, Jack
                Russell Terrier
              </li>
              <li>
                <strong className="text-amber-300">Medium:</strong> 20–50 lb (about 9–23 kg). Examples: Beagle, Border
                Collie
              </li>
              <li>
                <strong className="text-orange-300">Large:</strong> 50–90 lb (about 23–41 kg). Examples: Labrador
                Retriever, German Shepherd
              </li>
              <li>
                <strong className="text-rose-300">Giant:</strong> over 90 lb (about 41 kg). Examples: Great Dane, Saint
                Bernard
              </li>
            </ul>
            <p className="text-xs text-purple-300/80 pt-1">
              For mixed breeds, go by your dog&apos;s adult weight, not their looks.
            </p>
          </div>
        </section>

        {/* WHY 7X RULE DOESN'T WORK & WHY BIG DOGS AGE FASTER */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
          <div className="glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-xl sm:text-2xl font-black text-white">
              Why the &ldquo;Multiply by 7&rdquo; Rule Doesn&apos;t Work
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
              The old idea that one dog year equals seven human years is simple, but it&apos;s wrong at both ends of
              life. A 1-year-old dog can already have puppies, which a 7-year-old child can&apos;t. The 7x rule makes
              young dogs seem far too young.
            </p>
            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
              It also treats every dog the same. Dogs age fastest in their first two years, and size and breed
              significantly impact lifespan and aging rate. A size-based calculator fixes both problems.
            </p>
          </div>

          <div className="glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-xl sm:text-2xl font-black text-white">
              Why Big Dogs Age Faster Than Small Dogs
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
              In most animals, bigger species live longer. Dogs are the opposite. Large and giant breeds grow very
              quickly, and they tend to reach old age sooner and have shorter lives than small breeds. That&apos;s why
              a 10-year-old Great Dane is much &ldquo;older&rdquo; than a 10-year-old Yorkshire Terrier, even though
              they&apos;re the same age on the calendar.
            </p>
          </div>
        </section>

        {/* THREE WAYS TO COUNT DOG YEARS */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block mb-1">
              Methodology Comparison
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Three Ways to Count Dog Years</h2>
            <p className="text-xs sm:text-sm text-purple-200/75 mt-2">
              You may see different answers on different websites. Here&apos;s why:
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-amber-300 font-bold">
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">How it works</th>
                  <th className="py-3 px-4">Good for</th>
                  <th className="py-3 px-4">Weak spot</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {THREE_METHODS.map((row) => (
                  <tr key={row.method} className="hover:bg-purple-900/20 transition">
                    <td className="py-3.5 px-4 font-bold text-white whitespace-nowrap">{row.method}</td>
                    <td className="py-3.5 px-4 text-purple-100/90">{row.howItWorks}</td>
                    <td className="py-3.5 px-4 text-emerald-300 font-medium">{row.goodFor}</td>
                    <td className="py-3.5 px-4 text-rose-300/90">{row.weakSpot}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
            This calculator uses the size-based method, because it works for every breed and size. As an example of how
            the methods differ, the DNA clock puts a 1-year-old dog at about 31 human years and a 10-year-old dog at
            about 68.
          </p>
        </section>

        {/* YOUR DOG'S LIFE STAGES */}
        <section className="mb-14 space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block">
              2019 AAHA Canine Life Stage Guidelines
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Your Dog&apos;s Life Stages</h2>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Vets often think in life stages rather than exact human ages. The 2019 AAHA Canine Life Stage Guidelines
              use four stages:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {LIFE_STAGES_GUIDE.map((item) => (
              <div key={item.title} className="glass-purple-card rounded-2xl p-6 space-y-3">
                <div className="text-3xl" aria-hidden="true">
                  {item.emoji}
                </div>
                <h3 className="text-lg font-bold text-white">{item.title}:</h3>
                <p className="text-xs sm:text-sm text-purple-200/75 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/20 transition"
            >
              <span>Check My Dog&apos;s Life Stage</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* DAILY CARE & RESCUE DOG AGE ESTIMATION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          {/* What Your Dog's Age Means for Daily Care */}
          <div className="lg:col-span-7 glass-purple-card rounded-3xl p-7 space-y-5">
            <div className="flex items-center gap-2.5">
              <Stethoscope className="w-5 h-5 text-amber-400" />
              <h2 className="text-xl sm:text-2xl font-black text-white">
                What Your Dog&apos;s Age Means for Daily Care
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Knowing your dog&apos;s life stage helps you plan ahead:
            </p>
            <div className="space-y-3">
              {DAILY_CARE_ITEMS.map((item) => (
                <div
                  key={item.label}
                  className="p-3.5 rounded-xl bg-themeDark-950/70 border border-purple-900/40 text-xs sm:text-sm text-purple-200/85"
                >
                  <strong className="text-amber-300">{item.label}:</strong> {item.desc}
                </div>
              ))}
            </div>
            <p className="text-xs text-purple-300/75 pt-1">
              This tool gives general guidance only. It isn&apos;t a vet check. Talk to your vet about your own
              dog&apos;s health.
            </p>
          </div>

          {/* Don't Know Your Dog's Exact Age? */}
          <div className="lg:col-span-5 glass-purple-card rounded-3xl p-7 space-y-5">
            <h2 className="text-xl sm:text-2xl font-black text-white">Don&apos;t Know Your Dog&apos;s Exact Age?</h2>
            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
              Adopted a rescue dog with no birthday? Your vet can estimate their age by looking at:
            </p>
            <ul className="space-y-3 text-xs sm:text-sm text-purple-100">
              {RESCUE_AGE_CLUES.map((clue) => (
                <li key={clue.label} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">{clue.label}:</strong> {clue.desc}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-purple-200/75 pt-2 border-t border-purple-900/40">
              Once you have a best guess, enter it in the calculator above.
            </p>
          </div>
        </section>

        {/* WHY USE THIS DOG AGE CALCULATOR? */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-black text-white">Why Use This Dog Age Calculator?</h2>
          <p className="text-sm text-purple-200/80">
            Many dog age tools are buried inside shop pages or ask for your email first. This one keeps the focus on
            your dog.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {WHY_USE_POINTS.map((point) => (
              <div
                key={point.title}
                className="p-4 rounded-2xl bg-themeDark-950/70 border border-purple-900/40 space-y-1.5"
              >
                <h3 className="text-sm font-bold text-amber-300">{point.title}</h3>
                <p className="text-xs text-purple-200/75 leading-relaxed">{point.desc}</p>
              </div>
            ))}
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
          <h2 className="text-2xl sm:text-4xl font-black text-white">Find Your Dog&apos;s Real Age Today</h2>
          <p className="text-sm sm:text-base text-purple-200/80 max-w-xl mx-auto leading-relaxed">
            It takes about ten seconds. Enter your dog&apos;s age and size and see how old they really are in human
            years.
          </p>
          <div>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/25 transition"
            >
              <span>Calculate My Dog&apos;s Age Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
