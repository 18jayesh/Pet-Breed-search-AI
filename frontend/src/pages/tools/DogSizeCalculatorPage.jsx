import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Dog,
  HelpCircle,
  Home,
  Info,
  Ruler,
  Scale,
} from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

const SEO_TITLE = 'Dog Size Calculator: How Big Will My Puppy Get by Breed';
const SEO_DESCRIPTION =
  'Use our dog size calculator to estimate how big your puppy will get. Enter breed, age and weight in lb or kg to see an adult weight range and size chart.';

const BREED_STANDARDS = [
  { id: 'chihuahua', name: 'Chihuahua', category: 'Toy', maleWeight: [3, 6], femaleWeight: [3, 6], maleHeight: [5, 8], femaleHeight: [5, 8], adultWeeks: 36, finishText: 'around 8–10 months', exercise: 'Low (20 min/day)', apartment: 'Outstanding', crate: '18 inch' },
  { id: 'pomeranian', name: 'Pomeranian', category: 'Toy', maleWeight: [3, 7], femaleWeight: [3, 7], maleHeight: [6, 7], femaleHeight: [6, 7], adultWeeks: 36, finishText: 'around 8–10 months', exercise: 'Low to Moderate (30 min)', apartment: 'Outstanding', crate: '18–22 inch' },
  { id: 'yorkshire-terrier', name: 'Yorkshire Terrier', category: 'Toy', maleWeight: [4, 7], femaleWeight: [4, 7], maleHeight: [7, 8], femaleHeight: [7, 8], adultWeeks: 36, finishText: 'around 8–10 months', exercise: 'Low (20–30 min)', apartment: 'Outstanding', crate: '18–22 inch' },
  { id: 'toy-poodle', name: 'Poodle (Toy)', category: 'Toy', maleWeight: [4, 6], femaleWeight: [4, 6], maleHeight: [9, 10], femaleHeight: [8, 10], adultWeeks: 36, finishText: 'around 8–10 months', exercise: 'Low (20–30 min)', apartment: 'Excellent', crate: '18–22 inch' },
  { id: 'shih-tzu', name: 'Shih Tzu', category: 'Small', maleWeight: [9, 16], femaleWeight: [9, 16], maleHeight: [9, 10.5], femaleHeight: [9, 10.5], adultWeeks: 44, finishText: 'around 9–12 months', exercise: 'Low to Moderate (30 min)', apartment: 'Outstanding companion', crate: '22–24 inch' },
  { id: 'cavalier-king-charles', name: 'Cavalier King Charles Spaniel', category: 'Small', maleWeight: [13, 18], femaleWeight: [13, 18], maleHeight: [12, 13], femaleHeight: [12, 13], adultWeeks: 44, finishText: 'around 9–12 months', exercise: 'Moderate (30–40 min)', apartment: 'Outstanding lap dog', crate: '24 inch' },
  { id: 'pug', name: 'Pug', category: 'Small', maleWeight: [14, 18], femaleWeight: [14, 18], maleHeight: [10, 13], femaleHeight: [10, 13], adultWeeks: 44, finishText: 'around 9–12 months', exercise: 'Low to Moderate (30 min)', apartment: 'Excellent', crate: '24 inch' },
  { id: 'french-bulldog', name: 'French Bulldog', category: 'Small–Medium', maleWeight: [20, 28], femaleWeight: [16, 24], maleHeight: [11, 13], femaleHeight: [11, 12], adultWeeks: 48, finishText: 'around 9–12 months', exercise: 'Low to Moderate (30 min)', apartment: 'Excellent (Ideal city dog)', crate: '24–30 inch' },
  { id: 'beagle', name: 'Beagle', category: 'Medium', maleWeight: [20, 30], femaleWeight: [18, 26], maleHeight: [13, 15], femaleHeight: [12, 14], adultWeeks: 52, finishText: 'around 12 months', exercise: 'Moderate to High (60 min/day)', apartment: 'Moderate', crate: '30 inch' },
  { id: 'staffordshire-bull-terrier', name: 'Staffordshire Bull Terrier', category: 'Medium', maleWeight: [28, 38], femaleWeight: [24, 34], maleHeight: [14, 16], femaleHeight: [14, 16], adultWeeks: 52, finishText: 'around 12 months', exercise: 'High (60 min/day)', apartment: 'Good with daily exercise', crate: '30–36 inch' },
  { id: 'border-collie', name: 'Border Collie', category: 'Medium', maleWeight: [35, 55], femaleWeight: [30, 45], maleHeight: [19, 22], femaleHeight: [18, 21], adultWeeks: 52, finishText: 'around 12 months', exercise: 'Extreme (90–120 min/day)', apartment: 'Needs active outings', crate: '36 inch' },
  { id: 'bulldog', name: 'Bulldog', category: 'Medium', maleWeight: [45, 50], femaleWeight: [40, 45], maleHeight: [14, 15], femaleHeight: [14, 15], adultWeeks: 52, finishText: 'around 12 months', exercise: 'Low to Moderate (30 min)', apartment: 'Excellent', crate: '36 inch' },
  { id: 'siberian-husky', name: 'Siberian Husky', category: 'Medium', maleWeight: [45, 60], femaleWeight: [35, 50], maleHeight: [21, 23.5], femaleHeight: [20, 22], adultWeeks: 56, finishText: 'around 12 months', exercise: 'Very High (90–120 min/day)', apartment: 'Challenging', crate: '42 inch' },
  { id: 'golden-retriever', name: 'Golden Retriever', category: 'Large', maleWeight: [65, 75], femaleWeight: [55, 65], maleHeight: [23, 24], femaleHeight: [21.5, 22.5], adultWeeks: 68, finishText: 'around 12–18 months', exercise: 'High (60–90 min/day)', apartment: 'Moderate with regular outings', crate: '42 inch' },
  { id: 'labrador-retriever', name: 'Labrador Retriever', category: 'Large', maleWeight: [65, 80], femaleWeight: [55, 70], maleHeight: [22.5, 24.5], femaleHeight: [21.5, 23.5], adultWeeks: 68, finishText: 'around 12–18 months', exercise: 'High (60–90 min/day)', apartment: 'Moderate with exercise', crate: '42 inch' },
  { id: 'german-shepherd', name: 'German Shepherd', category: 'Large', maleWeight: [65, 90], femaleWeight: [50, 70], maleHeight: [24, 26], femaleHeight: [22, 24], adultWeeks: 72, finishText: 'around 12–18 months', exercise: 'Very High (90+ min/day)', apartment: 'Low (Needs space)', crate: '48 inch' },
  { id: 'bernese-mountain-dog', name: 'Bernese Mountain Dog', category: 'Large–Giant', maleWeight: [80, 115], femaleWeight: [70, 95], maleHeight: [25, 27.5], femaleHeight: [23, 26], adultWeeks: 82, finishText: 'around 18–24 months', exercise: 'Moderate (45–60 min/day)', apartment: 'Low (Needs space)', crate: '48–54 inch' },
  { id: 'rottweiler', name: 'Rottweiler', category: 'Giant', maleWeight: [95, 135], femaleWeight: [80, 100], maleHeight: [24, 27], femaleHeight: [22, 25], adultWeeks: 84, finishText: 'around 18–24 months', exercise: 'High (60–90 min/day)', apartment: 'Low to Moderate', crate: '48 inch' },
  { id: 'great-dane', name: 'Great Dane', category: 'Giant', maleWeight: [140, 175], femaleWeight: [110, 140], maleHeight: [30, 34], femaleHeight: [28, 32], adultWeeks: 88, finishText: 'around 18–24 months', exercise: 'Moderate (45–60 min/day)', apartment: 'Moderate ("Gentle giant")', crate: '54 inch' },
  { id: 'saint-bernard', name: 'Saint Bernard', category: 'Giant', maleWeight: [140, 180], femaleWeight: [120, 140], maleHeight: [28, 30], femaleHeight: [26, 28], adultWeeks: 88, finishText: 'around 18–24 months', exercise: 'Moderate (45 min/day)', apartment: 'Low', crate: '54 inch' },
  { id: 'mixed-toy', name: 'Mixed Breed — Toy Size', category: 'Toy', maleWeight: [4, 10], femaleWeight: [3, 9], maleHeight: [6, 10], femaleHeight: [6, 9], adultWeeks: 36, finishText: 'around 8–10 months', exercise: 'Low to Moderate', apartment: 'Excellent', crate: '18–22 inch' },
  { id: 'mixed-small', name: 'Mixed Breed — Small Size', category: 'Small', maleWeight: [10, 20], femaleWeight: [10, 18], maleHeight: [10, 14], femaleHeight: [9, 13], adultWeeks: 44, finishText: 'around 9–12 months', exercise: 'Moderate', apartment: 'Excellent', crate: '24 inch' },
  { id: 'mixed-medium', name: 'Mixed Breed — Medium Size', category: 'Medium', maleWeight: [25, 50], femaleWeight: [20, 45], maleHeight: [15, 21], femaleHeight: [14, 20], adultWeeks: 52, finishText: 'around 12 months', exercise: 'Moderate to High', apartment: 'Good with exercise', crate: '36 inch' },
  { id: 'mixed-large', name: 'Mixed Breed — Large Size', category: 'Large', maleWeight: [55, 90], femaleWeight: [50, 80], maleHeight: [21, 26], femaleHeight: [20, 25], adultWeeks: 72, finishText: 'around 12–18 months', exercise: 'High', apartment: 'Moderate', crate: '42 inch' },
  { id: 'mixed-giant', name: 'Mixed Breed — Giant Size', category: 'Giant', maleWeight: [95, 160], femaleWeight: [90, 135], maleHeight: [26, 33], femaleHeight: [25, 31], adultWeeks: 88, finishText: 'around 18–24 months', exercise: 'Moderate', apartment: 'Low', crate: '48–54 inch' },
];

const QUICK_ANSWER_POINTS = [
  { title: 'Breed sets the range.', desc: 'A Chihuahua and a Great Dane follow very different growth curves.' },
  { title: 'Age and weight fine-tune it.', desc: "Your puppy's own numbers move the estimate up or down within that range." },
  { title: 'You get a range, not one number.', desc: 'Every puppy grows a little differently.' },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: "Pick your puppy's breed.",
    desc: 'This tells the calculator the typical adult weight range. For a mixed breed, pick the size group that best matches the parents.',
  },
  {
    step: '02',
    title: 'Enter their age.',
    desc: 'Weeks work best for young puppies, months for older ones.',
  },
  {
    step: '03',
    title: 'Add their current weight.',
    desc: "Use pounds or kilograms, whichever you're used to.",
  },
  {
    step: '04',
    title: 'Get the estimate.',
    desc: 'The calculator compares your puppy with the typical growth curve for their size group. It then shows an adult weight range, their size group and when growth usually slows down.',
  },
];

const BREED_CHART_ROWS = [
  { id: 'chihuahua', breed: 'Chihuahua', lb: 'up to 6', kg: 'up to 2.7', group: 'Toy' },
  { id: 'pomeranian', breed: 'Pomeranian', lb: '3–7', kg: '1.4–3.2', group: 'Toy' },
  { id: 'yorkshire-terrier', breed: 'Yorkshire Terrier', lb: 'up to 7', kg: 'up to 3.2', group: 'Toy' },
  { id: 'shih-tzu', breed: 'Shih Tzu', lb: '9–16', kg: '4–7', group: 'Small' },
  { id: 'cavalier-king-charles', breed: 'Cavalier King Charles Spaniel', lb: '13–18', kg: '6–8', group: 'Small' },
  { id: 'pug', breed: 'Pug', lb: '14–18', kg: '6–8', group: 'Small' },
  { id: 'french-bulldog', breed: 'French Bulldog', lb: 'under 28', kg: 'under 13', group: 'Small–Medium' },
  { id: 'staffordshire-bull-terrier', breed: 'Staffordshire Bull Terrier', lb: '24–38', kg: '11–17', group: 'Medium' },
  { id: 'border-collie', breed: 'Border Collie', lb: '30–55', kg: '14–25', group: 'Medium' },
  { id: 'bulldog', breed: 'Bulldog', lb: '40–50', kg: '18–23', group: 'Medium' },
  { id: 'siberian-husky', breed: 'Siberian Husky', lb: '35–60', kg: '16–27', group: 'Medium' },
  { id: 'golden-retriever', breed: 'Golden Retriever', lb: '55–75', kg: '25–34', group: 'Large' },
  { id: 'labrador-retriever', breed: 'Labrador Retriever', lb: '55–80', kg: '25–36', group: 'Large' },
  { id: 'german-shepherd', breed: 'German Shepherd', lb: '50–90', kg: '23–41', group: 'Large' },
  { id: 'bernese-mountain-dog', breed: 'Bernese Mountain Dog', lb: '70–115', kg: '32–52', group: 'Large–Giant' },
  { id: 'rottweiler', breed: 'Rottweiler', lb: '80–135', kg: '36–61', group: 'Giant' },
  { id: 'great-dane', breed: 'Great Dane', lb: '110–175', kg: '50–79', group: 'Giant' },
  { id: 'saint-bernard', breed: 'Saint Bernard', lb: '120–180', kg: '54–82', group: 'Giant' },
];

const SIZE_GROUPS_AT_GLANCE = [
  { group: 'Toy', weight: 'under 10 lb (4.5 kg)', done: 'around 8–10 months', examples: 'Chihuahua, Pomeranian' },
  { group: 'Small', weight: '10–20 lb (4.5–9 kg)', done: 'around 9–12 months', examples: 'Shih Tzu, Pug' },
  { group: 'Medium', weight: '20–50 lb (9–23 kg)', done: 'around 12 months', examples: 'Border Collie, Staffy' },
  { group: 'Large', weight: '50–90 lb (23–41 kg)', done: 'around 12–18 months', examples: 'Labrador, German Shepherd' },
  { group: 'Giant', weight: 'over 90 lb (41 kg)', done: 'around 18–24 months', examples: 'Great Dane, Saint Bernard' },
];

const FOUR_PREDICTION_METHODS = [
  {
    method: 'Weekly formula',
    how: 'Adult weight = (Puppy weight ÷ Puppy age in weeks) × 52',
    strength: 'Quick, no breed needed',
    weakness: 'Tends to miss for very small or giant breeds',
  },
  {
    method: 'Doubling rule',
    how: 'Small breeds roughly triple their weight at 8 weeks, and medium-large breeds roughly double at 16 weeks',
    strength: 'Easy to remember',
    weakness: 'Only a rough guide',
  },
  {
    method: "Parents' size",
    how: "Look at the mother's and father's adult weight",
    strength: 'Useful for mixed breeds',
    weakness: "Parents aren't always known",
  },
  {
    method: 'Size-group growth curve',
    how: 'Compares your puppy with healthy puppies of the same expected adult size',
    strength: 'Works for purebreds and mixes, gives a range',
    weakness: 'Less reliable for very young puppies',
  },
];

const GROWTH_FACTORS = [
  { title: 'Genetics', desc: "Parents' size is one of the strongest clues, especially for mixed breeds." },
  { title: 'Sex', desc: 'Males of most breeds end up a little bigger than females.' },
  {
    title: 'Nutrition',
    desc: 'Good puppy food supports healthy growth. Overfeeding won\'t make a dog grow taller, but it can make them overweight.',
  },
  {
    title: 'Neutering',
    desc: 'Timing can have a small effect on growth rate. In one large study, these changes were small enough to conclude that separate curves for neutered dogs were not needed.',
  },
  { title: 'Health', desc: 'Worms, illness or poor diet can slow growth for a while.' },
];

const WEIGH_STEPS = [
  'Weigh yourself on the bathroom scale.',
  'Weigh yourself holding your puppy.',
  "Subtract the first number from the second. That's your puppy's weight.",
  'Repeat every 2–4 weeks, at the same time of day, without a collar or harness.',
  'Re-run the calculator after each weigh-in to see if your puppy is on track.',
];

const VET_CHECKS = [
  'Stops gaining weight or loses weight',
  'Grows much faster than expected for their breed',
  'Looks very thin, with easy-to-see ribs or hip bones',
  'Seems tired, eats poorly, or has a swollen belly',
  'Limps or seems stiff, especially in large and giant breeds',
];

const WHY_USE_POINTS = [
  {
    title: "It's built around breed.",
    desc: "Results start from your breed's typical adult range, so they make sense for your dog.",
  },
  {
    title: 'It handles mixed breeds.',
    desc: "Choose a size group instead of a breed if you're not sure what your puppy is.",
  },
  {
    title: 'It works in lb or kg.',
    desc: "It's easy to use wherever you live, from the US and Canada to the UK, Australia or Spain.",
  },
  {
    title: 'It shows a range.',
    desc: 'You see a realistic spread rather than a single number that looks more precise than it is.',
  },
  {
    title: 'It explains its method.',
    desc: 'You can see how the estimate is worked out and where its limits are.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'How accurate is a dog size calculator?',
    answer:
      'It gives a helpful estimate, but no calculator can predict size exactly. Results get more reliable as your puppy gets older and closer to adult size. Re-check every few weeks for the best picture.',
  },
  {
    question: 'How big will my mixed-breed puppy get?',
    answer:
      "Look at the parents' size if you know it, then pick the closest size group in the calculator. Mixed breeds often land somewhere between their parents, but there's natural variation.",
  },
  {
    question: 'Can paw size tell me how big my puppy will be?',
    answer:
      'Not reliably. Big paws can hint at a larger adult, but paws grow at different rates in different breeds. Weight, age and breed are much better guides.',
  },
  {
    question: 'At what age is a puppy half its adult weight?',
    answer:
      'It depends on size. Small breeds often get there earlier, around 3 to 4 months. Large and giant breeds usually take longer, often 5 to 6 months or more.',
  },
  {
    question: 'Do male dogs grow bigger than females?',
    answer:
      'Usually, yes. In most breeds, males are a little taller and heavier. The difference varies from breed to breed.',
  },
  {
    question: 'How often should I weigh my puppy?',
    answer:
      "Every 2 to 4 weeks is enough for most puppies until they're about 6 months old. After that, once a month is usually fine until they stop growing.",
  },
  {
    question: 'Can a puppy end up bigger than their parents?',
    answer:
      "It's possible but uncommon. Most puppies end up close to their parents' size. A bigger result can also happen if a parent is underweight or if the breed mix is different than expected.",
  },
];

export default function DogSizeCalculatorPage() {
  const [selectedBreedId, setSelectedBreedId] = useState('golden-retriever');
  const [gender, setGender] = useState('male'); // 'male' | 'female'
  const [unit, setUnit] = useState('imperial'); // 'imperial' (lb/in) | 'metric' (kg/cm)
  const [ageUnit, setAgeUnit] = useState('months'); // 'weeks' | 'months' | 'adult'
  const [ageValue, setAgeValue] = useState(4);
  const [currentWeight, setCurrentWeight] = useState(28);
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

  const selectedBreed = useMemo(
    () => BREED_STANDARDS.find((b) => b.id === selectedBreedId) || BREED_STANDARDS[0],
    [selectedBreedId]
  );

  const stats = useMemo(() => {
    const weightRangeLbs = gender === 'male' ? selectedBreed.maleWeight : selectedBreed.femaleWeight;
    const heightRangeInches = gender === 'male' ? selectedBreed.maleHeight : selectedBreed.femaleHeight;

    const breedMinLbs = weightRangeLbs[0];
    const breedMaxLbs = weightRangeLbs[1];
    const curLbs = unit === 'imperial' ? currentWeight : currentWeight * 2.20462;

    const ageWeeks =
      ageUnit === 'adult' ? selectedBreed.adultWeeks : ageUnit === 'months' ? ageValue * 4.33 : ageValue;
    const maturityFraction =
      ageUnit === 'adult' || ageWeeks >= selectedBreed.adultWeeks
        ? 1.0
        : Math.min(0.98, Math.max(0.15, Math.pow(ageWeeks / selectedBreed.adultWeeks, 0.78)));

    const projectedFromPupLbs = maturityFraction < 1 ? curLbs / maturityFraction : curLbs;
    const estMinLbs =
      maturityFraction < 1
        ? Math.round((breedMinLbs * 0.6 + projectedFromPupLbs * 0.9 * 0.4) * 10) / 10
        : breedMinLbs;
    const estMaxLbs =
      maturityFraction < 1
        ? Math.round((breedMaxLbs * 0.6 + projectedFromPupLbs * 1.1 * 0.4) * 10) / 10
        : breedMaxLbs;

    const finalMinLbs = Math.max(2, Math.min(estMinLbs, estMaxLbs));
    const finalMaxLbs = Math.max(finalMinLbs + 2, estMaxLbs);

    const minWeightKg = Math.round((finalMinLbs / 2.20462) * 10) / 10;
    const maxWeightKg = Math.round((finalMaxLbs / 2.20462) * 10) / 10;

    const minHeightCm = Math.round(heightRangeInches[0] * 2.54);
    const maxHeightCm = Math.round(heightRangeInches[1] * 2.54);

    const expectedAtAgeMin = breedMinLbs * maturityFraction;
    const expectedAtAgeMax = breedMaxLbs * maturityFraction;

    let weightStatus = 'On track for breed & age';
    let statusColor = 'text-emerald-400';
    if (curLbs < expectedAtAgeMin * 0.85) {
      weightStatus = 'Below typical range for age';
      statusColor = 'text-amber-400';
    } else if (curLbs > expectedAtAgeMax * 1.15) {
      weightStatus = 'Above typical range for age';
      statusColor = 'text-rose-400';
    }

    return {
      minWeightLbs: Math.round(finalMinLbs),
      maxWeightLbs: Math.round(finalMaxLbs),
      minWeightKg,
      maxWeightKg,
      weightRangeStr:
        unit === 'imperial'
          ? `${Math.round(finalMinLbs)}–${Math.round(finalMaxLbs)} lb`
          : `${minWeightKg}–${maxWeightKg} kg`,
      heightRangeStr:
        unit === 'imperial'
          ? `${heightRangeInches[0]}–${heightRangeInches[1]} in`
          : `${minHeightCm}–${maxHeightCm} cm`,
      weightStatus,
      statusColor,
      progressPct: Math.min(100, Math.round(maturityFraction * 100)),
    };
  }, [selectedBreed, gender, unit, ageUnit, ageValue, currentWeight]);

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
          currentToolId="/tools/dog-size-calculator"
          title="Dog Size by Breed Calculator: How Big Will Your Puppy Get?"
          category="Breed Morphology & Growth"
          badge="Breed & Size Curve"
          description="Want to know how big your puppy will be as an adult? Enter their breed, age and current weight, and the What Is My Pet Breed dog size calculator estimates their full-grown weight range. It also shows which size group your dog belongs to and roughly when they'll stop growing."
        />

        {/* Workstation Grid */}
        <div
          id="dog-size-calculator-workstation"
          ref={calculatorRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-14 scroll-mt-24"
        >
          {/* Controls Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Dog className="w-5 h-5 text-brand-400" />
                <span>Breed, Age &amp; Current Weight</span>
              </h2>

              <div className="flex items-center bg-themeDark-800 p-1 rounded-xl border border-purple-900/50">
                <button
                  type="button"
                  onClick={() => {
                    if (unit !== 'imperial') {
                      setUnit('imperial');
                      setCurrentWeight(Math.max(1, Math.round(currentWeight * 2.20462)));
                    }
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    unit === 'imperial' ? 'bg-brand-600 text-white shadow-md' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  lb / in
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (unit !== 'metric') {
                      setUnit('metric');
                      setCurrentWeight(Math.max(0.5, Math.round((currentWeight / 2.20462) * 10) / 10));
                    }
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    unit === 'metric' ? 'bg-brand-600 text-white shadow-md' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  kg / cm
                </button>
              </div>
            </div>

            {/* Breed or Size Group */}
            <div className="space-y-1.5">
              <label htmlFor="dog-breed-select" className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                Breed or Size Group (mixed breed? choose closest size)
              </label>
              <select
                id="dog-breed-select"
                value={selectedBreedId}
                onChange={(e) => setSelectedBreedId(e.target.value)}
                className="w-full px-4 py-3 bg-themeDark-800 border border-purple-900/60 rounded-2xl text-white font-medium text-sm focus:outline-none focus:border-brand-500"
              >
                {BREED_STANDARDS.map((breed) => (
                  <option key={breed.id} value={breed.id}>
                    {breed.name} ({breed.category})
                  </option>
                ))}
              </select>
            </div>

            {/* Puppy Age */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-purple-300 uppercase tracking-wider">Age</label>
                <div className="inline-flex p-1 rounded-xl bg-themeDark-800 border border-purple-900/50 text-[11px] font-bold">
                  {[
                    { id: 'weeks', label: 'Weeks' },
                    { id: 'months', label: 'Months' },
                    { id: 'adult', label: 'Adult' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAgeUnit(opt.id)}
                      className={`px-2.5 py-1 rounded-lg transition ${
                        ageUnit === opt.id ? 'bg-brand-600 text-white' : 'text-purple-300 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {ageUnit !== 'adult' && (
                <div className="flex items-center gap-3">
                  <input
                    aria-label="Puppy age slider"
                    type="range"
                    min={ageUnit === 'weeks' ? 6 : 1}
                    max={ageUnit === 'weeks' ? 52 : 24}
                    value={ageValue}
                    onChange={(e) => setAgeValue(Number(e.target.value))}
                    className="flex-1 accent-brand-500 h-2 bg-themeDark-700 rounded-lg cursor-pointer"
                  />
                  <input
                    aria-label="Puppy age input"
                    type="number"
                    min="1"
                    max={ageUnit === 'weeks' ? 104 : 36}
                    value={ageValue}
                    onChange={(e) => setAgeValue(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-16 px-2 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-xs text-white font-bold"
                  />
                  <span className="text-xs text-purple-300">{ageUnit}</span>
                </div>
              )}
            </div>

            {/* Gender Toggle */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-purple-300 uppercase tracking-wider">Gender</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={`p-2.5 rounded-2xl border text-center text-xs transition-all ${
                    gender === 'male'
                      ? 'bg-brand-600/30 border-brand-500 text-white font-bold'
                      : 'bg-themeDark-800/60 border-purple-900/40 text-purple-300'
                  }`}
                >
                  Male
                </button>
                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={`p-2.5 rounded-2xl border text-center text-xs transition-all ${
                    gender === 'female'
                      ? 'bg-brand-600/30 border-brand-500 text-white font-bold'
                      : 'bg-themeDark-800/60 border-purple-900/40 text-purple-300'
                  }`}
                >
                  Female
                </button>
              </div>
            </div>

            {/* Current Weight */}
            <div className="space-y-2 pt-1">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <label htmlFor="dog-current-weight-input">Current Weight</label>
                <div className="flex items-center gap-2">
                  <input
                    id="dog-current-weight-input"
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="220"
                    value={currentWeight}
                    onChange={(e) => setCurrentWeight(Math.max(0.5, parseFloat(e.target.value) || 0.5))}
                    className="w-20 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold"
                  />
                  <span className="text-xs text-purple-300">{unit === 'imperial' ? 'lb' : 'kg'}</span>
                </div>
              </div>
              <input
                aria-label="Current Dog Weight Slider"
                type="range"
                min={unit === 'imperial' ? 1 : 0.5}
                max={unit === 'imperial' ? 180 : 80}
                step={unit === 'imperial' ? 1 : 0.5}
                value={Math.min(unit === 'imperial' ? 180 : 80, currentWeight)}
                onChange={(e) => setCurrentWeight(Number(e.target.value))}
                className="w-full accent-brand-500 h-2 bg-themeDark-700 rounded-lg cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={handleCalculateClick}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Calculate Adult Size</span>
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
                <div>
                  <h3 className="text-xl font-black text-white">{selectedBreed.name}</h3>
                  <span className="text-xs text-brand-300 font-semibold">
                    Size group: {selectedBreed.category} • Done growing {selectedBreed.finishText}
                  </span>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30 capitalize">
                  {gender}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 py-6">
                <div className="p-4 rounded-2xl bg-themeDark-800/80 border border-purple-800/50 text-center">
                  <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-purple-400 mb-1">
                    <Scale className="w-4 h-4 text-brand-400" />
                    <span>Estimated Adult Weight</span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-white">{stats.weightRangeStr}</div>
                  <div className="text-[11px] text-purple-400 mt-1">
                    {unit === 'imperial'
                      ? `(${stats.minWeightKg}–${stats.maxWeightKg} kg)`
                      : `(${stats.minWeightLbs}–${stats.maxWeightLbs} lb)`}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-themeDark-800/80 border border-purple-800/50 text-center">
                  <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-purple-400 mb-1">
                    <Ruler className="w-4 h-4 text-purple-400" />
                    <span>Shoulder Height (Withers)</span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-white">{stats.heightRangeStr}</div>
                  <div className="text-[11px] text-purple-400 mt-1">Typical adult standard</div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-themeDark-800/60 border border-purple-900/40 flex items-center justify-between text-xs mb-4">
                <span className="text-purple-300">Growth Status (~{stats.progressPct}% maturity):</span>
                <span className={`font-bold ${stats.statusColor}`}>{stats.weightStatus}</span>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-purple-900/40 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-purple-300 flex items-center gap-1.5">
                    <Home className="w-4 h-4 text-brand-400" /> Apartment Suitability:
                  </span>
                  <span className="font-semibold text-white">{selectedBreed.apartment}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-purple-300 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-emerald-400" /> Daily Exercise Needs:
                  </span>
                  <span className="font-semibold text-white">{selectedBreed.exercise}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-purple-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-amber-400" /> Recommended Crate Size:
                  </span>
                  <span className="font-semibold text-amber-300">{selectedBreed.crate}</span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-themeDark-800/60 border border-purple-900/40 text-xs text-purple-300 space-y-1.5">
              <div className="font-bold text-white flex items-center gap-2">
                <Info className="w-4 h-4 text-brand-400" />
                <span>How to Measure Shoulder Height (Withers)</span>
              </div>
              <p>
                Have your dog stand upright on a flat surface. Measure vertically from the floor straight up to the top
                of the shoulder blades (withers), not the head or ears.
              </p>
            </div>
          </div>
        </div>

        {/* THE QUICK ANSWER */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-6">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">Summary</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">The Quick Answer</h2>
            <p className="text-sm sm:text-base text-purple-200/85 leading-relaxed">
              Most puppies reach about half their adult weight somewhere between 4 and 6 months, depending on size.
              Small breeds finish growing first, often before their first birthday. Large and giant breeds keep growing
              for longer, sometimes until they&apos;re 18 months to 2 years old.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {QUICK_ANSWER_POINTS.map((item) => (
              <div
                key={item.title}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1"
              >
                <h3 className="text-sm font-bold text-brand-300">{item.title}</h3>
                <p className="text-xs sm:text-sm text-purple-200/80">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* HOW THE PUPPY SIZE CALCULATOR WORKS */}
        <section className="mb-14 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              4 Simple Steps
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">How the Puppy Size Calculator Works</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div key={item.step} className="glass-purple-card rounded-2xl p-6 space-y-2.5">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-brand-600/20 border border-brand-500/40 text-brand-300 font-black text-xs">
                  {item.step}
                </span>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-purple-200/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <p className="text-xs sm:text-sm text-purple-200/80 text-center max-w-3xl mx-auto">
            This approach is based on research showing that dogs of various breeds with a similar adult weight had a
            tendency to grow at the same rate as one another. That&apos;s also why it works well for mixed breeds.
          </p>
        </section>

        {/* DOG SIZE CHART BY BREED */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Breed Directory
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Dog Size Chart by Breed</h2>
            <p className="text-xs sm:text-sm text-purple-200/80 mt-1">
              Here are typical adult weights for popular breeds. Many of these, like the Labrador, French Bulldog and
              German Shepherd (often called the Alsatian in the UK), are favourites in North America, the UK and
              Australia.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Breed</th>
                  <th className="py-3 px-4">Adult weight (lb)</th>
                  <th className="py-3 px-4">Adult weight (kg)</th>
                  <th className="py-3 px-4">Size group</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {BREED_CHART_ROWS.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => {
                      setSelectedBreedId(row.id);
                      scrollToCalculator();
                    }}
                    className={`cursor-pointer transition ${
                      selectedBreedId === row.id ? 'bg-brand-600/20' : 'hover:bg-purple-900/20'
                    }`}
                  >
                    <td className="py-2.5 px-4 font-bold text-white">{row.breed}</td>
                    <td className="py-2.5 px-4 font-semibold text-purple-100">{row.lb}</td>
                    <td className="py-2.5 px-4 font-semibold text-purple-100">{row.kg}</td>
                    <td className="py-2.5 px-4 font-bold text-brand-300">{row.group}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-purple-300/80">
            Males are often at the top of the range and females at the bottom. These are typical breed ranges, not
            targets. A healthy dog can sit slightly outside them.
          </p>
        </section>

        {/* DOG SIZE GROUPS AT A GLANCE & WHEN DO PUPPIES STOP GROWING? */}
        <section className="space-y-8 mb-14">
          <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-white">Dog Size Groups at a Glance</h2>
              <p className="text-xs sm:text-sm text-purple-200/75 mt-1">
                Not sure of the breed? Use these size groups as a guide.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                    <th className="py-3 px-4">Size group</th>
                    <th className="py-3 px-4">Typical adult weight</th>
                    <th className="py-3 px-4">Usually done growing</th>
                    <th className="py-3 px-4">Examples</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-900/30 text-purple-200">
                  {SIZE_GROUPS_AT_GLANCE.map((row) => (
                    <tr key={row.group} className="hover:bg-purple-900/20 transition">
                      <td className="py-3 px-4 font-bold text-white">{row.group}</td>
                      <td className="py-3 px-4 font-semibold text-brand-300">{row.weight}</td>
                      <td className="py-3 px-4">{row.done}</td>
                      <td className="py-3 px-4 text-purple-100">{row.examples}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-purple-card rounded-3xl p-7 sm:p-10 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-black text-white">When Do Puppies Stop Growing?</h2>
            <p className="text-sm sm:text-base text-purple-200/85 leading-relaxed">
              Puppies grow fastest in their first few months, then slow down. Dogs mature within about 12 months on
              average, ranging from about 8 months for smaller breeds to about 16 months for larger breeds. Giant breeds
              can keep filling out even after that.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
              <div className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40">
                <strong className="text-brand-300 block mb-1">Height usually settles first.</strong>
                <span className="text-purple-200/80">Your puppy may stop getting taller but keep adding muscle.</span>
              </div>
              <div className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40">
                <strong className="text-brand-300 block mb-1">Big dogs take longest.</strong>
                <span className="text-purple-200/80">
                  A giant-breed puppy can look grown up long before they actually are.
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40">
                <strong className="text-brand-300 block mb-1">Growth slows gradually.</strong>
                <span className="text-purple-200/80">
                  You&apos;ll see smaller weekly gains as your puppy gets close to adult size.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4 WAYS TO PREDICT YOUR PUPPY'S ADULT SIZE */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              4 Ways to Predict Your Puppy&apos;s Adult Size
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/75 mt-1">
              You&apos;ll find different methods online. Here&apos;s how they compare:
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">How it works</th>
                  <th className="py-3 px-4">Strength</th>
                  <th className="py-3 px-4">Weakness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {FOUR_PREDICTION_METHODS.map((row) => (
                  <tr key={row.method} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-bold text-white whitespace-nowrap">{row.method}</td>
                    <td className="py-3 px-4 text-purple-100">{row.how}</td>
                    <td className="py-3 px-4 text-emerald-300">{row.strength}</td>
                    <td className="py-3 px-4 text-rose-300">{row.weakness}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs sm:text-sm text-purple-200/80">
            This calculator uses the size-group growth curve. You can still use the other methods as a quick
            cross-check.
          </p>
        </section>

        {/* WHAT AFFECTS SIZE & HOW TO WEIGH */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">What Affects How Big Your Dog Gets</h2>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Breed is the biggest factor, but it isn&apos;t the only one:
            </p>
            <div className="space-y-2.5">
              {GROWTH_FACTORS.map((item) => (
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
            <p className="text-xs sm:text-sm text-purple-200/80">Accurate weights give you a better estimate:</p>
            <ol className="space-y-2.5 text-xs sm:text-sm text-purple-100 list-decimal list-inside">
              {WEIGH_STEPS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 transition"
            >
              <span>Update My Puppy&apos;s Estimate</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* WHEN TO TALK TO YOUR VET & WHY USE */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-5 glass-purple-card rounded-3xl p-7 space-y-4 border border-amber-500/30">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <h2 className="text-xl sm:text-2xl font-black text-white">When to Talk to Your Vet</h2>
            </div>
            <p className="text-xs sm:text-sm text-purple-200/80">
              A calculator is a guide, not a health check. Speak to your vet if your puppy:
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-purple-100">
              {VET_CHECKS.map((c) => (
                <li key={c} className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-purple-300/75">
              Don&apos;t change your puppy&apos;s food or portions based on this calculator alone. Your vet can check
              body condition and advise on feeding.
            </p>
          </div>

          <div className="lg:col-span-7 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-xl sm:text-2xl font-black text-white">Why Use This Dog Size Calculator?</h2>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Planning for your dog&apos;s adult size helps you choose the right crate, bed, harness, car space and food
              from the start.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
            Enter your puppy&apos;s breed, age and weight and get an adult size estimate in seconds. It&apos;s a simple
            way to plan for the dog they&apos;re becoming.
          </p>
          <div>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Calculate My Puppy&apos;s Adult Size</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
