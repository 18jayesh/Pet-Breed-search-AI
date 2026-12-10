import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Award,
  Cat,
  CheckCircle2,
  ChevronDown,
  Clock,
  HelpCircle,
  Info,
  Shield,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

const SEO_TITLE = 'Cat Age Calculator: Cat Years to Human Years Chart';
const SEO_DESCRIPTION =
  "Use this cat age calculator to convert cat years to human years. Find out how old an 8-year-old cat is, see a full age chart and learn your cat's life stage.";

const EIGHT_YEAR_QUESTIONS = [
  {
    q: '"How old is an 8 year old cat in cat years?"',
    a: 'Most people mean human years. The answer is about 48.',
  },
  {
    q: '"How old is 8 years old in cat years?"',
    a: 'If you mean an 8-year-old child, a cat reaches that stage at about 5 months old.',
  },
  {
    q: '"8 cat years to human years":',
    a: 'about 48.',
  },
];

const HOW_TO_USE_STEPS = [
  {
    step: '01',
    title: "Enter your cat's age in years.",
    desc: "Use their birthday, adoption papers, or your vet's best guess.",
  },
  {
    step: '02',
    title: 'Add months for kittens and young cats.',
    desc: 'A few months make a big difference in the first two years.',
  },
  {
    step: '03',
    title: 'Click Calculate.',
    desc: "You'll see your cat's age in human years right away.",
  },
  {
    step: '04',
    title: 'Check the life stage.',
    desc: 'The result shows whether your cat is a kitten, young adult, mature adult, or senior.',
  },
];

const CONVERSION_CHART = [
  { catAge: '1 month', humanAge: '~1', lifeStage: 'Kitten' },
  { catAge: '3 months', humanAge: '~4', lifeStage: 'Kitten' },
  { catAge: '6 months', humanAge: '~10', lifeStage: 'Kitten' },
  { catAge: '1 year', humanAge: '15', lifeStage: 'Young adult' },
  { catAge: '2 years', humanAge: '24', lifeStage: 'Young adult' },
  { catAge: '3 years', humanAge: '28', lifeStage: 'Young adult' },
  { catAge: '4 years', humanAge: '32', lifeStage: 'Young adult' },
  { catAge: '5 years', humanAge: '36', lifeStage: 'Young adult' },
  { catAge: '6 years', humanAge: '40', lifeStage: 'Young adult' },
  { catAge: '7 years', humanAge: '44', lifeStage: 'Mature adult' },
  { catAge: '8 years', humanAge: '48', lifeStage: 'Mature adult' },
  { catAge: '9 years', humanAge: '52', lifeStage: 'Mature adult' },
  { catAge: '10 years', humanAge: '56', lifeStage: 'Mature adult' },
  { catAge: '11 years', humanAge: '60', lifeStage: 'Senior' },
  { catAge: '12 years', humanAge: '64', lifeStage: 'Senior' },
  { catAge: '13 years', humanAge: '68', lifeStage: 'Senior' },
  { catAge: '14 years', humanAge: '72', lifeStage: 'Senior' },
  { catAge: '15 years', humanAge: '76', lifeStage: 'Senior' },
  { catAge: '16 years', humanAge: '80', lifeStage: 'Senior' },
  { catAge: '17 years', humanAge: '84', lifeStage: 'Senior' },
  { catAge: '18 years', humanAge: '88', lifeStage: 'Senior' },
  { catAge: '20 years', humanAge: '96', lifeStage: 'Senior' },
];

const LIFE_STAGES_GUIDE = [
  {
    title: 'Kitten (birth to 1 year)',
    desc: 'Fast growth, lots of play and learning. Kittens need vaccines, a diet made for growth, and plenty of chances to meet people and new things.',
    badgeColor: 'text-pink-300 bg-pink-500/15 border-pink-500/30',
  },
  {
    title: 'Young Adult (1 to 6 years)',
    desc: 'Full of energy and in their prime. Keep them at a healthy weight and keep them active.',
    badgeColor: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
  },
  {
    title: 'Mature Adult (7 to 10 years)',
    desc: 'Like a person in their 40s or 50s. Small changes in weight, thirst, or activity are worth noting and telling your vet about.',
    badgeColor: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
  },
  {
    title: 'Senior (over 10 years)',
    desc: 'Like a person in their 60s and older. Vets usually suggest checkups at least every six months for senior cats.',
    badgeColor: 'text-orange-300 bg-orange-500/15 border-orange-500/30',
  },
];

const LIMITATIONS = [
  {
    title: 'Lifestyle changes life expectancy, not the formula.',
    desc: 'Indoor and outdoor cats age at the same rate on the chart, but indoor cats often live longer.',
  },
  {
    title: 'Health matters more than numbers.',
    desc: 'A fit 12-year-old cat may act younger than an overweight 8-year-old.',
  },
  {
    title: 'Sources differ a little.',
    desc: 'Charts can vary by 2-3 years for the same cat.',
  },
  {
    title: 'Breed has little effect.',
    desc: 'Unlike dogs, most cats age at about the same rate whatever their breed.',
  },
];

const RESCUE_AGE_CLUES = [
  {
    label: 'Teeth',
    desc: 'kittens get their adult teeth around 6 months; wear and tartar build up over the years',
  },
  {
    label: 'Eyes',
    desc: 'older cats may have cloudier eyes',
  },
  {
    label: 'Coat',
    desc: 'older cats may have coarser fur or some grey hairs',
  },
  {
    label: 'Body shape and muscle',
    desc: 'seniors often lose muscle along the spine',
  },
];

const WHY_USE_POINTS = [
  {
    title: 'Kittens are counted by the month:',
    desc: 'months matter most in the first two years, so you can enter them.',
  },
  {
    title: 'One widely used method:',
    desc: 'the 15 / 9 / 4 rule that many vets and pet care groups use.',
  },
  {
    title: 'Life stage included:',
    desc: 'each result shows the matching stage, not just a number.',
  },
  {
    title: 'Works anywhere:',
    desc: "the same conversion applies whether you're in the US, UK, Canada, Australia, Brazil, Mexico or Spain.",
  },
];

const FAQ_ITEMS = [
  {
    question: "1. How can I convert a cat's age into human years?",
    answer:
      "Count the first year as 15 human years and the second year as an additional 9 years, totaling 24 years. Thereafter, add 4 human years for every additional year of the cat's life.",
  },
  {
    question: '2. What is the age of an 8-year-old cat in human years?',
    answer:
      'Approximately 48 years. At this age, a cat is an adult, comparable to a healthy person in their late 40s.',
  },
  {
    question: "3. How many human years does one year of a cat's life represent?",
    answer:
      "It depends on the cat's age. The first year is roughly equivalent to 15 human years. After the age of 2, each subsequent year is considered equivalent to about 4 human years.",
  },
  {
    question: "4. At what age is a cat considered a 'senior'?",
    answer:
      "Cats over the age of 10 are generally considered 'seniors,' which corresponds to approximately 56 human years or older. Many veterinarians recommend health checkups every six months from this stage onwards.",
  },
  {
    question: "5. Does a cat's breed affect its age in human years?",
    answer:
      'Not significantly. Most pet cats age at roughly the same rate, regardless of their breed. This differs from dogs, where size makes a significant difference in age calculations.',
  },
  {
    question: '6. Is a cat age calculator 100% accurate?',
    answer:
      "No calculator can be completely accurate. It provides a reliable estimate based on the typical development of cats. A cat's health, weight, and lifestyle all influence its apparent age.",
  },
  {
    question: '7. If I have adopted a cat, how can I determine its age?',
    answer:
      "Ask your veterinarian. They can estimate the cat's age by examining its teeth, eyes, coat, and muscle condition. You can then enter this estimated age into the calculator.",
  },
];

function getStageBadgeClasses(lifeStage) {
  if (lifeStage === 'Kitten') return 'text-pink-300';
  if (lifeStage === 'Young adult') return 'text-emerald-300';
  if (lifeStage === 'Mature adult') return 'text-amber-300';
  return 'text-orange-300';
}

export default function CatAgeCalculatorPage() {
  const [years, setYears] = useState(3);
  const [months, setMonths] = useState(0);
  const [lifestyle, setLifestyle] = useState('indoor'); // 'indoor' | 'hybrid' | 'outdoor'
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

  // Calculate feline age to human age equivalent (15 / 9 / 4 rule with month precision)
  const { humanAge, stage, stageData } = useMemo(() => {
    const totalMonths = years * 12 + months;
    let computedHumanAge = 0;

    if (totalMonths <= 0) {
      computedHumanAge = 0;
    } else if (totalMonths === 1) {
      computedHumanAge = 1;
    } else if (totalMonths === 2) {
      computedHumanAge = 2;
    } else if (totalMonths === 3) {
      computedHumanAge = 4;
    } else if (totalMonths === 4) {
      computedHumanAge = 6;
    } else if (totalMonths === 5) {
      computedHumanAge = 8;
    } else if (totalMonths === 6) {
      computedHumanAge = 10;
    } else if (totalMonths < 12) {
      computedHumanAge = Math.round(10 + ((totalMonths - 6) / 6) * 5);
    } else if (totalMonths === 12) {
      computedHumanAge = 15;
    } else if (totalMonths < 24) {
      computedHumanAge = Math.round(15 + ((totalMonths - 12) / 12) * 9);
    } else {
      const yearsAbove2 = (totalMonths - 24) / 12;
      computedHumanAge = Math.round(24 + yearsAbove2 * 4);
    }

    // 4 Life Stages matching the chart & guide: Kitten (<1 yr), Young adult (1-6 yrs), Mature adult (7-10 yrs), Senior (>10 yrs)
    let stageKey = 'Young adult';
    let stageInfo = {
      name: 'Young Adult (1 to 6 years)',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      description: 'Full of energy and in their prime. Keep them at a healthy weight and keep them active.',
      vetVisits: 'Annual comprehensive wellness exam + dental assessment',
      sleepHours: '12 - 16 hours daily',
      keyCare: [
        'Keep them at a healthy weight with interactive daily play',
        'Annual core vaccines / titers & dental monitoring',
        'Complete adult maintenance diet with fresh water',
      ],
    };

    if (totalMonths < 12) {
      stageKey = 'Kitten';
      stageInfo = {
        name: 'Kitten (birth to 1 year)',
        badgeBg: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
        description:
          'Fast growth, lots of play and learning. Kittens need vaccines, a diet made for growth, and plenty of chances to meet people and new things.',
        vetVisits: 'Every 3–4 weeks for kitten vaccine series (FVRCP, Rabies) & deworming',
        sleepHours: '18 - 20 hours daily',
        keyCare: [
          'Feed a diet made specifically for kitten growth',
          'Complete core vaccine schedule and vet checkups',
          'Provide positive socialization with people and new things',
        ],
      };
    } else if (totalMonths >= 84 && totalMonths <= 120) {
      stageKey = 'Mature adult';
      stageInfo = {
        name: 'Mature Adult (7 to 10 years)',
        badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        description:
          'Like a person in their 40s or 50s. Small changes in weight, thirst, or activity are worth noting and telling your vet about.',
        vetVisits: 'Annual wellness check with baseline blood panel and urinalysis',
        sleepHours: '14 - 17 hours daily',
        keyCare: [
          'Note small changes in weight, thirst, or activity for your vet',
          'Maintain gentle daily play and healthy body condition',
          'Routine dental and kidney screening checks',
        ],
      };
    } else if (totalMonths > 120) {
      stageKey = 'Senior';
      stageInfo = {
        name: 'Senior (over 10 years)',
        badgeBg: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
        description:
          'Like a person in their 60s and older. Vets usually suggest checkups at least every six months for senior cats.',
        vetVisits: 'At least every 6 months for senior wellness exams',
        sleepHours: '16 - 19 hours daily',
        keyCare: [
          'Schedule vet checkups at least every six months',
          'Keep litter boxes, food, and beds easy to reach for stiff joints',
          'Monitor appetite, hydration, and mobility closely',
        ],
      };
    }

    return { humanAge: computedHumanAge, stage: stageKey, stageData: stageInfo };
  }, [years, months]);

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
          currentToolId="/tools/cat-age-calculator"
          title="Cat Age Calculator: Convert Cat Years to Human Years"
          category="Age & Life Stage"
          badge="15 / 9 / 4 Feline Method"
          description="How old is your cat in human years? Enter your cat's age below, and our 'cat age calculator' will convert its age into human years in a matter of seconds. It will also inform you about your cat's current life stage, helping you understand the type of care it needs right now."
        />

        {/* Main Calculator Widget */}
        <div
          id="cat-age-calculator-workstation"
          ref={calculatorRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-10 scroll-mt-24"
        >
          {/* Controls Column */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-brand-400" />
                <span>Enter Cat&apos;s Age</span>
              </h2>
              <span className="text-xs text-purple-300/80 bg-purple-950/60 px-3 py-1 rounded-full border border-purple-800/40">
                Years + Months
              </span>
            </div>

            {/* Years Slider & Input */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <label htmlFor="cat-years-input">Years</label>
                <div className="flex items-center gap-2">
                  <input
                    id="cat-years-input"
                    type="number"
                    min="0"
                    max="28"
                    value={years}
                    onChange={(e) => setYears(Math.max(0, Math.min(28, parseInt(e.target.value, 10) || 0)))}
                    className="w-16 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                  />
                  <span className="text-xs text-purple-300">yrs</span>
                </div>
              </div>
              <input
                id="cat-years-range"
                aria-label="Cat Age in Years Slider"
                type="range"
                min="0"
                max="25"
                value={Math.min(25, years)}
                onChange={(e) => setYears(parseInt(e.target.value, 10))}
                className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
              <div className="flex justify-between text-[11px] text-purple-400/60">
                <span>0 yrs (Kitten)</span>
                <span>5 yrs</span>
                <span>10 yrs (Mature)</span>
                <span>15 yrs (Senior)</span>
                <span>20+ yrs</span>
              </div>
            </div>

            {/* Months Slider & Input */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <label htmlFor="cat-months-input">Additional Months</label>
                <div className="flex items-center gap-2">
                  <input
                    id="cat-months-input"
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
                id="cat-months-range"
                aria-label="Cat Additional Months Slider"
                type="range"
                min="0"
                max="11"
                value={months}
                onChange={(e) => setMonths(parseInt(e.target.value, 10))}
                className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
            </div>

            {/* Lifestyle Selector */}
            <div className="space-y-2 pt-1">
              <label className="text-sm font-semibold text-purple-200 block">
                Cat Lifestyle &amp; Living Environment
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'indoor', label: 'Strict Indoor', desc: 'Often lives longer' },
                  { id: 'hybrid', label: 'Indoor/Outdoor', desc: 'Supervised garden' },
                  { id: 'outdoor', label: 'Outdoor', desc: 'Higher outdoor risk' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLifestyle(item.id)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      lifestyle === item.id
                        ? 'bg-brand-600/30 border-brand-500 text-white shadow-lg'
                        : 'bg-themeDark-950/60 border-purple-900/40 text-purple-300 hover:border-purple-700'
                    }`}
                  >
                    <p className="text-xs font-bold">{item.label}</p>
                    <p className="text-[10px] text-purple-300/60 mt-0.5">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Age Presets */}
            <div className="pt-1">
              <p className="text-xs font-bold text-purple-300/70 mb-2">Quick Age Presets:</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: '3 Mo Kitten', y: 0, m: 3 },
                  { label: '6 Mo Kitten', y: 0, m: 6 },
                  { label: '1 Yr Young Adult', y: 1, m: 0 },
                  { label: '4 Yr Young Adult', y: 4, m: 0 },
                  { label: '8 Yr Mature', y: 8, m: 0 },
                  { label: '12 Yr Senior', y: 12, m: 0 },
                  { label: '16 Yr Senior', y: 16, m: 0 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setYears(preset.y);
                      setMonths(preset.m);
                    }}
                    className="px-3 py-1 text-xs rounded-lg bg-themeDark-950 border border-purple-800/60 text-purple-300 hover:text-white hover:border-brand-500 transition"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCalculateClick}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Calculate Cat&apos;s Human Age</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Results Display Column */}
          <div ref={resultRef} className="lg:col-span-6 space-y-6">
            {/* Glowing Big Result Box */}
            <div
              className={`glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border transition-all duration-300 shadow-2xl ${
                highlightResult ? 'border-brand-300 ring-2 ring-brand-400/50' : 'border-brand-500/40'
              }`}
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/20 blur-3xl rounded-full pointer-events-none" />

              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <span className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  Estimated Human Age
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase border ${stageData.badgeBg}`}>
                  {stage}
                </span>
              </div>

              <div className="flex items-baseline gap-3 my-4">
                <span className="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-brand-300 to-indigo-200">
                  {humanAge}
                </span>
                <span className="text-xl sm:text-2xl font-bold text-purple-200">Human Years Old</span>
              </div>

              <p className="text-xs sm:text-sm text-purple-100/85 leading-relaxed border-t border-purple-900/40 pt-4">
                For a cat aged{' '}
                <strong>
                  {years} {years === 1 ? 'year' : 'years'}
                  {months > 0 ? ` and ${months} ${months === 1 ? 'month' : 'months'}` : ''}
                </strong>
                , their human age equivalent is about <strong>{humanAge} years</strong> ({stage} life stage).
              </p>
            </div>

            {/* Life Stage Breakdown Card */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-brand-400" />
                <span>Life Stage Profile: {stageData.name}</span>
              </h3>
              <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">{stageData.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-brand-300 font-bold mb-1 flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5" /> Vet Checkup Frequency
                  </span>
                  <span className="text-white font-medium">{stageData.vetVisits}</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-brand-300 font-bold mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Average Sleep Need
                  </span>
                  <span className="text-white font-medium">{stageData.sleepHours}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-800/40 space-y-2">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" /> Recommended Feline Care Focus:
                </h4>
                <ul className="space-y-1.5 text-xs text-purple-200/80">
                  {stageData.keyCare.map((care, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-brand-400 flex-shrink-0 mt-0.5" />
                      <span>{care}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* QUICK ANSWER CALLOUT */}
        <div className="glass-purple-card rounded-2xl p-5 sm:p-6 mb-14 border border-brand-500/30 flex items-start gap-3">
          <Info className="w-5 h-5 text-brand-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">
            <strong className="text-white">Quick answer:</strong> A cat&apos;s first year equals about 15 human years.
            The second year adds about 9 more, for 24 in total. After that, each cat year equals about 4 human years.
          </p>
        </div>

        {/* HOW OLD IS AN 8-YEAR-OLD CAT IN HUMAN YEARS? */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">
            Popular Question
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            How Old Is an 8-Year-Old Cat in Human Years?
          </h2>
          <p className="text-sm sm:text-base text-purple-200/85 leading-relaxed">
            An 8-year-old cat is about 48 in human years. Here&apos;s the math: the first two years equal 24 human
            years. Then six more years at 4 human years each add 24 more. 24 + 24 = 48.
          </p>
          <p className="text-sm sm:text-base text-purple-200/80 leading-relaxed">
            Some charts give a slightly different number, such as 50 or 51. That&apos;s because different sources round
            in different ways. All of them agree that an 8-year-old cat is middle-aged. Vets call this the mature adult
            stage.
          </p>
          <p className="text-sm text-purple-200/80">
            People type this question in a few ways. Here is what each one means:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {EIGHT_YEAR_QUESTIONS.map((item) => (
              <div
                key={item.q}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1.5"
              >
                <p className="text-xs font-bold text-brand-300">{item.q}</p>
                <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* HOW TO USE THE CAT AGE CALCULATOR */}
        <section className="mb-14">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Step-by-Step Guide
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">How to Use the Cat Age Calculator</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HOW_TO_USE_STEPS.map((item) => (
              <div key={item.step} className="glass-purple-card rounded-2xl p-6 space-y-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-brand-600/20 border border-brand-500/40 text-brand-300 font-black text-sm">
                  {item.step}
                </span>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-purple-200/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* HOW TO CONVERT CAT YEARS TO HUMAN YEARS */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">
              The Formula
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              How to Convert Cat Years to Human Years
            </h2>
            <p className="text-sm text-purple-200/80">
              Cats grow up very fast at first. Then they age at a steady pace. This is why one simple multiplier
              doesn&apos;t work.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1.5">
              <h3 className="text-sm font-bold text-brand-300">Year 1: about 15 human years.</h3>
              <p className="text-xs sm:text-sm text-purple-200/80">Your cat goes from newborn to teenager.</p>
            </div>
            <div className="p-5 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1.5">
              <h3 className="text-sm font-bold text-brand-300">Year 2: adds about 9 years, for 24 in total.</h3>
              <p className="text-xs sm:text-sm text-purple-200/80">Your cat is now a young adult.</p>
            </div>
            <div className="p-5 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1.5">
              <h3 className="text-sm font-bold text-brand-300">Every year after: adds about 4 human years.</h3>
              <p className="text-xs sm:text-sm text-purple-200/80">Consistent adult-to-senior aging pace.</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-brand-600/15 border border-brand-500/40 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-300">
              Formula for cats aged 2 and older:
            </p>
            <p className="text-base sm:text-lg font-black text-white">
              Human age = 24 + (cat&apos;s age − 2) × 4
            </p>
            <p className="text-xs sm:text-sm text-purple-100/85">
              <strong>Example:</strong> A 10-year-old cat → 24 + (8 × 4) = 56 human years.
            </p>
          </div>
        </section>

        {/* CAT YEARS TO HUMAN YEARS CHART */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Full Conversion Table
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Cat Years to Human Years Chart</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Cat Age</th>
                  <th className="py-3 px-4">Human Age</th>
                  <th className="py-3 px-4">Life Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {CONVERSION_CHART.map((row) => (
                  <tr key={row.catAge} className="hover:bg-purple-900/20 transition">
                    <td className="py-2.5 px-4 font-bold text-white whitespace-nowrap">{row.catAge}</td>
                    <td className="py-2.5 px-4 font-extrabold text-brand-300">{row.humanAge}</td>
                    <td className={`py-2.5 px-4 font-semibold ${getStageBadgeClasses(row.lifeStage)}`}>
                      {row.lifeStage}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-purple-300/75">
            All values are estimates. Every cat ages a little differently.
          </p>
        </section>

        {/* WHY "1 CAT YEAR = 7 HUMAN YEARS" IS WRONG */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-3">
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Why &ldquo;1 Cat Year = 7 Human Years&rdquo; Is Wrong
          </h2>
          <p className="text-sm sm:text-base text-purple-200/80 leading-relaxed">
            The &ldquo;times seven&rdquo; rule is easy to remember, but it doesn&apos;t fit cats. It would make a
            1-year-old cat the same as a 7-year-old child. In fact, most 1-year-old cats are fully grown and can have
            kittens of their own, which is much closer to a human teenager. The rule also makes older cats seem younger
            than they are.
          </p>
        </section>

        {/* WHAT YOUR CAT'S LIFE STAGE MEANS */}
        <section className="mb-14 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">
              4 Life Stages
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">What Your Cat&apos;s Life Stage Means</h2>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Vets often group cats into four age stages. Knowing your cat&apos;s stage helps you plan care at the
              right time.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {LIFE_STAGES_GUIDE.map((stageItem) => (
              <div key={stageItem.title} className="glass-purple-card rounded-2xl p-6 space-y-3">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${stageItem.badgeColor}`}
                >
                  {stageItem.title}
                </span>
                <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">{stageItem.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/30 transition"
            >
              <span>Know your cat&apos;s stage? Enter their age in the calculator above to check it.</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* WHAT A CAT AGE CALCULATOR CAN'T TELL YOU & DON'T KNOW YOUR CAT'S EXACT AGE? */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-7 glass-purple-card rounded-3xl p-7 space-y-5">
            <div className="flex items-center gap-2.5">
              <Stethoscope className="w-5 h-5 text-brand-400" />
              <h2 className="text-xl sm:text-2xl font-black text-white">
                What a Cat Age Calculator Can&apos;t Tell You
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-purple-200/80">
              A calculator gives a helpful estimate, not a medical answer. Keep these points in mind:
            </p>
            <div className="space-y-3">
              {LIMITATIONS.map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-xl bg-themeDark-950/70 border border-purple-900/40 space-y-1"
                >
                  <h3 className="text-xs sm:text-sm font-bold text-brand-300">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-purple-200/80">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 glass-purple-card rounded-3xl p-7 space-y-5">
            <h2 className="text-xl sm:text-2xl font-black text-white">Don&apos;t Know Your Cat&apos;s Exact Age?</h2>
            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
              Rescue cats and strays often come without a birthday. A vet can estimate age by checking:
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
              Use your vet&apos;s estimate in the calculator to get a close result.
            </p>
          </div>
        </section>

        {/* WHY USE THIS CAT AGE CALCULATOR? */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-black text-white">Why Use This Cat Age Calculator?</h2>
          <p className="text-sm text-purple-200/80">
            Many age charts only show whole years or skip the life stage. This tool keeps it simple and complete.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {WHY_USE_POINTS.map((point) => (
              <div
                key={point.title}
                className="p-4 rounded-2xl bg-themeDark-950/70 border border-purple-900/40 space-y-1"
              >
                <h3 className="text-sm font-bold text-brand-300">{point.title}</h3>
                <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">{point.desc}</p>
              </div>
            ))}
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

        {/* FINAL CALLOUT + BREED TOOL & RELATED TOOLS */}
        <div className="p-8 sm:p-10 rounded-3xl glass-purple-card text-center space-y-5">
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Curious how old your cat really is?
          </h2>
          <p className="text-sm sm:text-base text-purple-200/80 max-w-xl mx-auto">
            Scroll up, enter their age, and see the answer in human years.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={scrollToCalculator}
              className="px-6 py-3 rounded-full text-xs sm:text-sm font-bold bg-brand-600 text-white hover:bg-brand-500 transition shadow-lg"
            >
              Calculate Cat&apos;s Age ↑
            </button>
            <Link
              to="/ai-cat-breed-identifier"
              className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full text-xs sm:text-sm font-bold bg-purple-900/40 text-purple-100 hover:text-white border border-purple-700/50 transition"
            >
              <Cat className="w-4 h-4 text-brand-300" />
              <span>Not sure what breed your cat is? Try our breed tool →</span>
            </Link>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-3 border-t border-purple-900/40 text-xs">
            <Link to="/tools/cat-calorie-calculator" className="text-brand-300 hover:text-brand-200 font-semibold">
              Cat Calorie Calculator →
            </Link>
            <Link to="/tools/kitten-growth-calculator" className="text-brand-300 hover:text-brand-200 font-semibold">
              Kitten Growth Calculator →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
