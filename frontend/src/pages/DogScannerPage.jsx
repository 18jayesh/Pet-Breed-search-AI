import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import PetScanner from '../components/PetScanner';
import { DOG_BREEDS } from '../data/breedsData';
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Globe,
  HelpCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';

const SEO_TITLE = 'Free Dog Calculators: Age, Weight, Food & Puppy Tools';
const SEO_DESCRIPTION =
  "Free online dog calculators for pet owners. Work out your dog's age, puppy growth, daily food, healthy weight and vet costs in seconds. No sign-up needed.";

const POPULAR_CALCULATORS = [
  {
    id: 'dog-age',
    emoji: 'ðŸŽ‚',
    name: 'Dog Age Calculator',
    description: "Convert dog years to human years, adjusted for your dog's size.",
    cta: 'Calculate age',
    path: '/tools/dog-age-calculator',
  },
  {
    id: 'puppy-weight',
    emoji: 'ðŸ“ˆ',
    name: 'Puppy Weight Calculator',
    description: 'Estimate how big your puppy will be as an adult.',
    cta: 'Predict size',
    path: '/tools/puppy-growth-predictor',
  },
  {
    id: 'dog-food',
    emoji: 'ðŸ¥£',
    name: 'Dog Food Calculator',
    description: 'Find out how much to feed each day in cups or grams.',
    cta: 'Work out portions',
    path: null,
  },
  {
    id: 'dog-calorie',
    emoji: 'âš–ï¸',
    name: 'Dog Calorie Calculator',
    description: 'See how many calories your dog needs for its weight and activity level.',
    cta: 'Check calories',
    path: '/tools/dog-calorie-calculator',
  },
  {
    id: 'dog-surgery-cost',
    emoji: 'ðŸ¥',
    name: 'Dog Surgery Cost Calculator',
    description: 'Estimate the price of common operations before you visit the vet.',
    cta: 'Estimate costs',
    path: '/tools/dog-surgery-cost-calculator',
  },
];

const CALCULATOR_CATEGORIES = [
  {
    id: 'age-life-stage',
    title: 'Age & Life Stage',
    items: [
      {
        id: 'dog-age-calculator',
        name: 'Dog Age Calculator',
        summary: "your dog's age in human years and current life stage",
        path: '/tools/dog-age-calculator',
      },
      {
        id: 'dog-lifespan-calculator',
        name: 'Dog Lifespan Calculator',
        summary: 'typical life expectancy by size and breed',
        path: null,
      },
    ],
  },
  {
    id: 'puppy-development',
    title: 'Puppy Development',
    items: [
      {
        id: 'puppy-weight-calculator',
        name: 'Puppy Weight Calculator',
        summary: 'predicted adult weight from current age and weight',
        path: '/tools/puppy-growth-predictor',
      },
      {
        id: 'puppy-feeding-calculator',
        name: 'Puppy Feeding Calculator',
        summary: 'daily food amounts as your puppy grows',
        path: null,
      },
      {
        id: 'dog-pregnancy-calculator',
        name: 'Dog Pregnancy Calculator',
        summary: 'due date and week-by-week milestones',
        path: null,
      },
    ],
  },
  {
    id: 'food-water-weight',
    title: 'Food, Water & Weight',
    items: [
      {
        id: 'dog-food-calculator',
        name: 'Dog Food Calculator',
        summary: "daily portions based on your dog's food",
        path: null,
      },
      {
        id: 'dog-calorie-calculator',
        name: 'Dog Calorie Calculator',
        summary: 'daily energy needs',
        path: '/tools/dog-calorie-calculator',
      },
      {
        id: 'dog-water-intake-calculator',
        name: 'Dog Water Intake Calculator',
        summary: 'roughly how much your dog should drink',
        path: null,
      },
      {
        id: 'ideal-weight-checker',
        name: 'Ideal Weight Checker',
        summary: "compare your dog's weight with a healthy range",
        path: '/tools/dog-size-calculator',
      },
    ],
  },
  {
    id: 'health-safety-checks',
    title: 'Health & Safety Checks',
    items: [
      {
        id: 'chocolate-toxicity-checker',
        name: 'Chocolate Toxicity Checker',
        summary: 'how risky the chocolate your dog ate might be',
        path: null,
      },
      {
        id: 'walk-temperature-checker',
        name: 'Walk Temperature Checker',
        summary: "whether it's too hot or too cold for a walk",
        path: null,
      },
    ],
    urgentNote:
      "If your dog has eaten something harmful or seems unwell, call your vet or an emergency vet straight away. Don't wait for a calculator result.",
  },
  {
    id: 'costs-planning',
    title: 'Costs & Planning',
    items: [
      {
        id: 'dog-surgery-cost-calculator',
        name: 'Dog Surgery Cost Calculator',
        summary: 'price ranges for common operations',
        path: '/tools/dog-surgery-cost-calculator',
      },
      {
        id: 'dog-ownership-cost-calculator',
        name: 'Dog Ownership Cost Calculator',
        summary: 'monthly and yearly budget for a dog',
        path: '/tools/dog-cost-calculator',
      },
      {
        id: 'dog-crate-size-calculator',
        name: 'Dog Crate Size Calculator',
        summary: "the right crate for your dog's height and length",
        path: null,
      },
    ],
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Choose a calculator.',
    description:
      "Pick the question you want answered, such as your dog's age, food portions or puppy size.",
  },
  {
    step: '02',
    title: "Enter your dog's details.",
    description:
      'Add basics like weight, age and size. Switch between pounds and kilograms, or cups and grams, whenever you need.',
  },
  {
    step: '03',
    title: 'Get your answer.',
    description:
      'See the result, a short explanation of what it means, and a tip on what to do next.',
  },
];

const WHICH_CALCULATOR_ROWS = [
  {
    question: '"How old is my dog in human years?"',
    tool: 'Dog Age Calculator',
    path: '/tools/dog-age-calculator',
  },
  {
    question: '"How big will my puppy get?"',
    tool: 'Puppy Weight Calculator',
    path: '/tools/puppy-growth-predictor',
  },
  {
    question: '"How much should I feed my dog?"',
    tool: 'Dog Food Calculator',
    path: null,
  },
  {
    question: '"Is my dog overweight?"',
    tool: 'Ideal Weight Checker',
    path: '/tools/dog-size-calculator',
  },
  {
    question: '"My dog ate chocolate. Is it dangerous?"',
    tool: 'Chocolate Toxicity Checker (and call your vet)',
    path: null,
  },
  {
    question: '"How much will my dog\'s surgery cost?"',
    tool: 'Dog Surgery Cost Calculator',
    path: '/tools/dog-surgery-cost-calculator',
  },
  {
    question: '"Can my dog afford to be with meâ€¦ or can I afford a dog?"',
    tool: 'Dog Ownership Cost Calculator',
    path: '/tools/dog-cost-calculator',
  },
];

const LIFE_STAGES = [
  {
    emoji: 'ðŸ¶',
    title: 'New puppy',
    description:
      'Track growth, plan meals and estimate adult size, so you can choose the right food, crate and bed.',
  },
  {
    emoji: 'ðŸ•',
    title: 'Adult dog',
    description: 'Keep feeding and weight on track as activity levels change.',
  },
  {
    emoji: 'ðŸ¦®',
    title: 'Senior dog',
    description: "Check your dog's age in human years, adjust calories and plan for vet costs.",
  },
  {
    emoji: 'ðŸ¤°',
    title: 'Expecting a litter',
    description: 'Work out the due date and prepare for the big day.',
  },
];

const WORLDWIDE_FEATURES = [
  'Switch between pounds and kilograms',
  'Measure food in cups or grams',
  'See temperatures in Â°F or Â°C',
  'See cost estimates in your local currency, where the tool supports it',
];

const WHY_USE_POINTS = [
  {
    title: 'Everything in one place.',
    description:
      "Age, growth, food, weight, safety and costs all live on one site, so you don't need a different website for every question.",
  },
  {
    title: 'Free, with no sign-up.',
    description:
      "Every calculator works the moment you open it. You don't need an account or an email address.",
  },
  {
    title: 'Answers you can understand.',
    description: 'Each result comes with a plain explanation, not just a number.',
  },
  {
    title: 'Methods shown on every page.',
    description: "We explain which formula or guideline each calculator uses, and what it can't tell you.",
  },
  {
    title: 'Built for your phone.',
    description: "Use any calculator at the vet's office, in the pet shop or at home.",
  },
];

const FAQ_ITEMS = [
  {
    question: 'What is a dog calculator?',
    answer:
      "It's an online tool that takes your dog's details, like weight, age or size, and gives you a quick answer to a care question. Examples include working out food portions or converting dog years to human years.",
  },
  {
    question: 'Are these dog calculators really free?',
    answer: "Yes. Every calculator is free to use, and you don't need to create an account.",
  },
  {
    question: 'Can a dog calculator replace a visit to the vet?',
    answer:
      'No. Calculators are for planning and general guidance. If your dog is sick, injured or has eaten something harmful, contact your vet right away.',
  },
  {
    question: 'Do the calculators work for mixed-breed dogs?',
    answer:
      "Yes. Most of our tools use your dog's weight and size rather than a breed name, so they work just as well for mixed breeds.",
  },
  {
    question: 'Which calculator should I start with?',
    answer:
      'Start with the question that matters most today. New puppy owners often begin with the puppy weight or feeding calculator. Owners of older dogs often start with the age calculator.',
  },
  {
    question: 'Can I use metric or imperial units?',
    answer:
      'Yes. You can switch between pounds and kilograms, and between cups and grams, so the results fit how you measure at home.',
  },
  {
    question: 'Do the calculators work on my phone?',
    answer: "Yes. Every tool works in your phone's browser, so you don't need to download an app.",
  },
];

export default function DogScannerPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const categoriesRef = useRef(null);
  const searchInputRef = useRef(null);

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

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!normalizedQuery) return CALCULATOR_CATEGORIES;

    return CALCULATOR_CATEGORIES.map((category) => ({
      ...category,
      items: category.items.filter(
        (item) =>
          item.name.toLowerCase().includes(normalizedQuery) ||
          item.summary.toLowerCase().includes(normalizedQuery) ||
          category.title.toLowerCase().includes(normalizedQuery)
      ),
    })).filter((category) => category.items.length > 0);
  }, [normalizedQuery]);

  const totalMatchingCalculators = useMemo(
    () => filteredCategories.reduce((sum, category) => sum + category.items.length, 0),
    [filteredCategories]
  );

  const handleScrollToCategories = () => {
    categoriesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleUpcomingCalculatorClick = (toolName) => {
    toast(`${toolName} is coming soon! Try our available calculators below.`, {
      icon: 'ðŸ¾',
    });
  };

  const renderCalculatorAction = (item, ctaLabel = 'Open calculator') => {
    if (item.path) {
      return (
        <Link
          to={item.path}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-amber-200 transition-colors"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      );
    }

    return (
      <button
        type="button"
        onClick={() => handleUpcomingCalculatorClick(item.name)}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-300 hover:text-white transition-colors"
      >
        <span>{ctaLabel}</span>
        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial text-slate-100">
      {/* 1. HERO SECTION */}
      <section className="pt-12 pb-16 sm:pt-18 sm:pb-24 border-b border-purple-900/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-black uppercase tracking-wider mb-6">
            <Calculator className="w-4 h-4 text-amber-400" />
            <span>PetVision.ai Dog Calculators</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-[1.08]">
            Free Dog Calculators for Everyday Dog Care
          </h1>

          <p className="mt-5 text-base sm:text-lg text-purple-200/80 max-w-3xl mx-auto leading-relaxed">
            <strong className="text-white">PetVision.ai</strong> is a set of free online dog calculators for pet
            owners. Work out your dog&apos;s age in human years, how big your puppy will get, how much to feed,
            whether your dog is a healthy weight, and what vet care might cost. Enter a few details and get a clear
            answer in seconds.
          </p>

          {/* Trust Pills */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:gap-5 text-xs sm:text-sm font-semibold text-emerald-300">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Free to use</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>No sign-up</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Works in pounds or kilograms</span>
            </span>
          </div>

          {/* Search & Browse CTA */}
          <div className="mt-8 max-w-2xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">

              <Search className="w-4 h-4 text-purple-300/70 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleScrollToCategories();
                }}
                placeholder="Search calculatorsâ€¦"
                aria-label="Search dog calculators"
                className="w-full pl-11 pr-10 py-3.5 rounded-full bg-themeDark-950/90 border border-purple-700/60 text-sm text-white placeholder-purple-300/50 focus:outline-none focus:border-amber-400 shadow-lg"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-purple-300/70 hover:text-white p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleScrollToCategories}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/25 transition-all whitespace-nowrap"
            >
              <span>Browse All Dog Calculators</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {normalizedQuery && (
            <p className="mt-3 text-xs text-purple-200/70">
              Showing <strong className="text-amber-300">{totalMatchingCalculators}</strong> matching calculator
              {totalMatchingCalculators === 1 ? '' : 's'} below.
            </p>
          )}
        </div>
      </section>

      {/* Main Dedicated Dog Scanner Workstation */}
      <section className="py-12 sm:py-16 -mt-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <PetScanner
            petType="dog"
            samples={DOG_BREEDS.slice(0, 4)}
            title="Dog Breed Scanner Workstation"
            subtitle="Analyzes skull proportions, ear set posture, muzzle ratio, and coat textures."
          />
        </div>
      </section>

      {/* 2. MOST POPULAR DOG CALCULATORS */}
      <section className="py-14 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block mb-1">
              Quick Access
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Most Popular Dog Calculators</h2>
          </div>
          <p className="text-xs text-purple-200/70">
            Jump straight into the most-used everyday dog care tools.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {POPULAR_CALCULATORS.map((calc) => (
            <div
              key={calc.id}
              className="glass-purple-card rounded-2xl p-6 flex flex-col justify-between gap-4 group hover:border-amber-400/50 transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-3xl" aria-hidden="true">
                    {calc.emoji}
                  </span>
                  {!calc.path && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-900/60 text-purple-200 border border-purple-700/50">
                      Coming Soon
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-amber-300 transition-colors">
                  {calc.name}
                </h3>
                <p className="text-xs sm:text-sm text-purple-200/75 leading-relaxed">{calc.description}</p>
              </div>

              <div className="pt-3 border-t border-purple-900/40">
                {renderCalculatorAction(calc, calc.cta)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. BROWSE DOG CALCULATORS BY CATEGORY */}
      <section
        id="all-dog-calculators"
        ref={categoriesRef}
        className="py-14 sm:py-18 bg-themeDark-950/75 border-y border-purple-900/30"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block mb-1">
                Full Directory
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                Browse Dog Calculators by Category
              </h2>
            </div>

            {normalizedQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="self-start md:self-auto px-4 py-2 rounded-full text-xs font-bold bg-purple-900/50 hover:bg-purple-800/70 text-purple-200 border border-purple-700/50 transition"
              >
                Reset filter &ldquo;{searchQuery}&rdquo;
              </button>
            )}
          </div>

          {filteredCategories.length === 0 ? (
            <div className="glass-purple-card rounded-2xl p-8 text-center space-y-3">
              <p className="text-base font-bold text-white">
                No dog calculators matched &ldquo;{searchQuery}&rdquo;.
              </p>
              <p className="text-xs text-purple-200/70">
                Try searching for age, puppy, food, calorie, weight, chocolate, temperature, surgery, or crate.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 transition"
              >
                Show All Calculators
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredCategories.map((category) => (
                <div
                  key={category.id}
                  className="glass-purple-card rounded-2xl p-6 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <h3 className="text-xl font-black text-white border-b border-purple-900/40 pb-3">
                      {category.title}
                    </h3>

                    <ul className="space-y-3">
                      {category.items.map((item) => (
                        <li
                          key={item.id}
                          className="rounded-xl bg-themeDark-950/70 border border-purple-900/40 p-3.5 hover:border-amber-400/40 transition"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              {item.path ? (
                                <Link
                                  to={item.path}
                                  className="text-sm font-bold text-amber-300 hover:text-amber-200 transition"
                                >
                                  {item.name}
                                </Link>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleUpcomingCalculatorClick(item.name)}
                                  className="text-left text-sm font-bold text-white hover:text-amber-300 transition"
                                >
                                  {item.name}
                                </button>
                              )}
                              <p className="text-xs text-purple-200/75 mt-1">{item.summary}</p>
                            </div>

                            {item.path ? (
                              <Link
                                to={item.path}
                                aria-label={`Open ${item.name}`}
                                className="flex-shrink-0 p-2 rounded-lg bg-amber-500/15 text-amber-300 hover:bg-amber-400 hover:text-slate-950 transition"
                              >
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            ) : (
                              <span className="flex-shrink-0 px-2 py-1 rounded-md text-[10px] font-bold bg-purple-900/60 text-purple-200 border border-purple-700/40">
                                Soon
                              </span>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {category.urgentNote && (
                    <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 flex items-start gap-2.5 text-xs text-rose-200 leading-relaxed">
                      <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                      <span>{category.urgentNote}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. WHAT IS A DOG CALCULATOR & 5. HOW OUR DOG CALCULATORS WORK */}
      <section className="py-14 sm:py-18 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="glass-purple-card rounded-3xl p-7 sm:p-10 max-w-4xl mx-auto text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block">
            Overview
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">What Is a Dog Calculator?</h2>
          <p className="text-sm sm:text-base text-purple-200/80 leading-relaxed">
            A dog calculator is a free online tool that turns your dog&apos;s details, like age, weight, breed size
            or activity level, into a useful answer. Instead of searching charts or guessing, you enter a few numbers
            and get a result in seconds. Each calculator answers one common question about dog care.
          </p>
        </div>

        <div>
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block mb-1">
              3 Simple Steps
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">How Our Dog Calculators Work</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div key={item.step} className="glass-purple-card rounded-2xl p-6 space-y-3 relative">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-black text-sm">
                  {item.step}
                </span>
                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-purple-200/75 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. WHICH CALCULATOR DO YOU NEED? */}
      <section className="py-14 sm:py-18 bg-themeDark-950/75 border-y border-purple-900/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block mb-1">
              Quick Matcher
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Which Calculator Do You Need?</h2>
          </div>

          <div className="glass-purple-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-themeDark-950/80 border-b border-purple-900/50 text-xs uppercase tracking-wider text-amber-300">
                    <th className="py-4 px-5 font-black">If you&apos;re askingâ€¦</th>
                    <th className="py-4 px-5 font-black">Use this tool</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-900/30 text-sm">
                  {WHICH_CALCULATOR_ROWS.map((row, idx) => (
                    <tr key={idx} className="hover:bg-purple-900/20 transition-colors">
                      <td className="py-3.5 px-5 text-purple-100 font-medium">{row.question}</td>
                      <td className="py-3.5 px-5">
                        {row.path ? (
                          <Link
                            to={row.path}
                            className="inline-flex items-center gap-1.5 font-bold text-amber-300 hover:text-amber-200 transition"
                          >
                            <span>{row.tool}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleUpcomingCalculatorClick(row.tool)}
                            className="inline-flex items-center gap-1.5 font-bold text-purple-200 hover:text-amber-300 transition text-left"
                          >
                            <span>{row.tool}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => {
                handleScrollToCategories();
                searchInputRef.current?.focus();
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/20 transition"
            >
              <span>Find Your Calculator</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 7. TOOLS FOR EVERY STAGE OF YOUR DOG'S LIFE */}
      <section className="py-14 sm:py-18 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block mb-1">
            Life-Stage Support
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Tools for Every Stage of Your Dog&apos;s Life
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {LIFE_STAGES.map((stage) => (
            <div key={stage.title} className="glass-purple-card rounded-2xl p-6 space-y-3">
              <div className="text-3xl" aria-hidden="true">
                {stage.emoji}
              </div>
              <h3 className="text-lg font-bold text-white">{stage.title}:</h3>
              <p className="text-xs sm:text-sm text-purple-200/75 leading-relaxed">{stage.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 8. MADE FOR DOG OWNERS WORLDWIDE & 9. WHY USE PETVISION.AI */}
      <section className="py-14 sm:py-18 bg-themeDark-950/75 border-y border-purple-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Made for Dog Owners Worldwide */}
          <div className="lg:col-span-5 glass-purple-card rounded-3xl p-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-600/20 border border-brand-500/40 text-brand-300 text-xs font-bold uppercase tracking-wider">
              <Globe className="w-3.5 h-3.5" />
              <span>Global Units & Currencies</span>
            </div>
            <h2 className="text-2xl font-black text-white">Made for Dog Owners Worldwide</h2>
            <p className="text-sm text-purple-200/80 leading-relaxed">
              Whether you&apos;re in the US, UK, Canada, Australia or Spain, the numbers should make sense where you
              live. Our calculators are built with that in mind:
            </p>
            <ul className="space-y-2.5 text-sm text-purple-100">
              {WORLDWIDE_FEATURES.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-1" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Why Use [Brand] Dog Calculators */}
          <div className="lg:col-span-7 glass-purple-card rounded-3xl p-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Built for Pet Parents</span>
            </div>
            <h2 className="text-2xl font-black text-white">Why Use PetVision.ai Dog Calculators?</h2>
            <p className="text-sm text-purple-200/80">
              There are plenty of calculators online. Here&apos;s what we focus on:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {WHY_USE_POINTS.map((point) => (
                <div
                  key={point.title}
                  className="p-4 rounded-xl bg-themeDark-950/70 border border-purple-900/40 space-y-1.5"
                >
                  <h3 className="text-sm font-bold text-amber-300">{point.title}</h3>
                  <p className="text-xs text-purple-200/75 leading-relaxed">{point.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 10. HOW ACCURATE ARE DOG CALCULATORS? */}
      <section className="py-14 sm:py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-purple-card rounded-3xl p-7 sm:p-10 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center flex-shrink-0">
              <Stethoscope className="w-5 h-5" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">How Accurate Are Dog Calculators?</h2>
          </div>
          <p className="text-sm sm:text-base text-purple-200/80 leading-relaxed">
            Dog calculators give helpful estimates based on standard formulas and averages. Every dog is different,
            though, so your dog&apos;s real needs may be a little higher or lower than the result.
          </p>
          <p className="text-sm sm:text-base text-purple-200/80 leading-relaxed">
            Use the results to plan and to ask better questions at the vet, not to diagnose or treat your dog. When it
            comes to health, your vet always knows your dog best.
          </p>
        </div>
      </section>

      {/* 11. FREQUENTLY ASKED QUESTIONS */}
      <section className="py-14 sm:py-18 bg-themeDark-950/75 border-y border-purple-900/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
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
        </div>
      </section>

      {/* 12. FINAL CTA & DISCLAIMER */}
      <section className="py-16 sm:py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <div className="glass-purple-card rounded-3xl p-8 sm:p-12 space-y-6">
          <h2 className="text-2xl sm:text-4xl font-black text-white">
            Start With Your Dog&apos;s Biggest Question
          </h2>
          <p className="text-sm sm:text-base text-purple-200/80 max-w-2xl mx-auto leading-relaxed">
            Whether it&apos;s &ldquo;How old is my dog really?&rdquo; or &ldquo;How much should my puppy eat?&rdquo;,
            the answer takes less than a minute.
          </p>
          <div>
            <button
              type="button"
              onClick={handleScrollToCategories}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/25 transition"
            >
              <span>Browse All Free Dog Calculators</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="pt-4 border-t border-purple-900/40 flex items-center justify-center gap-2 text-xs text-purple-300/75 max-w-2xl mx-auto">
            <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <p>
              PetVision.ai calculators give general estimates for education and planning. They do not replace advice,
              diagnosis or treatment from a veterinarian.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
