import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Ruler,
  Scale,
  Sparkles,
} from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

const SEO_TITLE = 'Cat Size Calculator: How Big Will My Cat Get by Breed?';
const SEO_DESCRIPTION =
  'Use our cat size calculator to see how big your kitten will get. Compare adult cat sizes by breed in lbs and kg, with a breed size chart and growth tips.';

const BREED_SIZE_STANDARDS = [
  {
    id: 'domestic-shorthair',
    name: 'Mixed / Domestic (Shorthair / Longhair)',
    category: 'Medium',
    maleKg: [4.1, 5.8],
    femaleKg: [3.4, 4.8],
    lengthInches: '~18 in (46 cm)',
    heightInches: '9–10 in (23–25 cm)',
    build: 'Balanced, standard companion cat frame',
    maturityAge: '12–18 months',
    adultWeeks: 60,
    image: '/breeds/domestic-shorthair.jpg',
    description: 'Typical mixed-breed or domestic house cat with balanced proportions and healthy longevity.',
  },
  {
    id: 'singapura',
    name: 'Singapura',
    category: 'Small',
    maleKg: [2.5, 3.6],
    femaleKg: [1.8, 2.7],
    lengthInches: '11–14 in (28–36 cm)',
    heightInches: '7–9 in (18–23 cm)',
    build: 'Smallest pedigree cat, compact & muscular',
    maturityAge: '9–12 months',
    adultWeeks: 48,
    image: '/breeds/singapura.jpg',
    description: "The world's smallest recognized pedigree cat breed, dainty yet lively and muscular.",
  },
  {
    id: 'siamese',
    name: 'Siamese',
    category: 'Small–Medium',
    maleKg: [4.0, 5.4],
    femaleKg: [3.6, 4.5],
    lengthInches: '11.5–14 in (29–36 cm)',
    heightInches: '8–10 in (20–25 cm)',
    build: 'Slender, tubular body, fine boning',
    maturityAge: '12–18 months',
    adultWeeks: 52,
    image: '/breeds/siamese.jpg',
    description: 'Sleek, aristocratic build with graceful elongated neck and fine limbs.',
  },
  {
    id: 'sphynx',
    name: 'Sphynx',
    category: 'Medium',
    maleKg: [3.6, 5.4],
    femaleKg: [2.7, 4.5],
    lengthInches: '13–15 in (33–38 cm)',
    heightInches: '8–10 in (20–25 cm)',
    build: 'Medium, muscular with rounded chest',
    maturityAge: '12–18 months',
    adultWeeks: 60,
    image: '/breeds/sphynx.jpg',
    description: 'Hairless breed with firm muscular torso, broad chest, and warm chamois skin.',
  },
  {
    id: 'abyssinian',
    name: 'Abyssinian',
    category: 'Medium',
    maleKg: [4.0, 5.4],
    femaleKg: [3.6, 4.6],
    lengthInches: '12–16 in (30–41 cm)',
    heightInches: '8–10 in (20–25 cm)',
    build: 'Lithesome, athletic, balanced frame',
    maturityAge: '12–18 months',
    adultWeeks: 56,
    image: '/breeds/bengal.jpg',
    description: 'Active, agile breed with a ticked coat and graceful medium-boned build.',
  },
  {
    id: 'persian',
    name: 'Persian',
    category: 'Medium',
    maleKg: [4.1, 5.4],
    femaleKg: [3.2, 4.6],
    lengthInches: '14.5–17.5 in (37–44 cm)',
    heightInches: '8–10 in (20–25 cm)',
    build: 'Cobby, short thick legs, wide shoulders',
    maturityAge: '12–18 months',
    adultWeeks: 72,
    image: '/breeds/persian.jpg',
    description: 'Sturdy, heavy-boned frame beneath a thick, flowing double coat.',
  },
  {
    id: 'ocicat',
    name: 'Ocicat',
    category: 'Medium',
    maleKg: [4.1, 6.4],
    femaleKg: [2.7, 4.5],
    lengthInches: '13–16 in (33–41 cm)',
    heightInches: '9–11 in (23–28 cm)',
    build: 'Solid, athletic, well-muscled',
    maturityAge: '12–18 months',
    adultWeeks: 64,
    image: '/breeds/bengal.jpg',
    description: 'Spotted domestic breed with an athletic, substantial frame.',
  },
  {
    id: 'bengal',
    name: 'Bengal',
    category: 'Medium–Large',
    maleKg: [4.5, 6.8],
    femaleKg: [3.6, 5.4],
    lengthInches: '14–18 in (36–46 cm)',
    heightInches: '13–16 in (33–41 cm)',
    build: 'Athletic, muscular, strong hindquarters',
    maturityAge: '18–24 months',
    adultWeeks: 78,
    image: '/breeds/bengal.jpg',
    description: 'Sleek wild-patterned breed with powerful musculature for high leaps.',
  },
  {
    id: 'british-shorthair',
    name: 'British Shorthair',
    category: 'Medium–Large',
    maleKg: [4.5, 7.7],
    femaleKg: [3.2, 5.5],
    lengthInches: '22–25 in (56–64 cm)*',
    heightInches: '12–14 in (30–36 cm)',
    build: 'Cobby, broad chest, dense plush coat',
    maturityAge: '2–3 years',
    adultWeeks: 120,
    image: '/breeds/british-shorthair.jpg',
    description: 'Compact, heavily muscled breed known for round cheeks and plush fur.',
  },
  {
    id: 'ragdoll',
    name: 'Ragdoll',
    category: 'Large',
    maleKg: [6.0, 9.1],
    femaleKg: [4.5, 6.8],
    lengthInches: '17–21 in (43–53 cm)',
    heightInches: '9–11 in (23–28 cm)',
    build: 'Large, semi-longhair, heavy boning',
    maturityAge: '2–4 years',
    adultWeeks: 156,
    image: '/breeds/ragdoll.jpg',
    description: 'Gentle plush giant that takes several years to reach full coat and weight.',
  },
  {
    id: 'ragamuffin',
    name: 'Ragamuffin',
    category: 'Large',
    maleKg: [6.0, 9.1],
    femaleKg: [4.5, 6.8],
    lengthInches: '18–22 in (46–56 cm)',
    heightInches: '10–12 in (25–30 cm)',
    build: 'Broad-chested, sturdy, plush coat',
    maturityAge: '2–4 years',
    adultWeeks: 156,
    image: '/breeds/ragdoll.jpg',
    description: 'Large, sturdy companion breed closely related to the Ragdoll.',
  },
  {
    id: 'savannah',
    name: 'Savannah',
    category: 'Large',
    maleKg: [6.8, 11.3],
    femaleKg: [5.4, 8.2],
    lengthInches: '20–22 in (51–56 cm)',
    heightInches: '14–17 in (36–43 cm)',
    build: 'Tallest domestic cat, long legs & neck',
    maturityAge: '2–3 years',
    adultWeeks: 130,
    image: '/breeds/savannah.jpg',
    description: 'Tall, lean hybrid breed famed for remarkable height and athletic reach.',
  },
  {
    id: 'maine-coon',
    name: 'Maine Coon',
    category: 'Large',
    maleKg: [6.0, 11.3],
    femaleKg: [4.5, 7.5],
    lengthInches: 'up to 40 in (102 cm)*',
    heightInches: '10–16 in (25–41 cm)',
    build: 'Substantial, muscular, rectangular torso',
    maturityAge: '3–5 years',
    adultWeeks: 180,
    image: '/breeds/maine-coon.jpg',
    description: 'Largest domestic cat breed by weight and length, with rugged water-resistant fur.',
  },
  {
    id: 'norwegian-forest',
    name: 'Norwegian Forest Cat',
    category: 'Large',
    maleKg: [5.5, 9.0],
    femaleKg: [4.0, 6.5],
    lengthInches: '18–21 in (46–53 cm)',
    heightInches: '10–12 in (25–30 cm)',
    build: 'Sturdy, thick-boned, double coat',
    maturityAge: '3–5 years',
    adultWeeks: 180,
    image: '/breeds/norwegian-forest.jpg',
    description: 'Nordic forest breed with dense waterproof coat and strong climbing legs.',
  },
  {
    id: 'scottish-fold',
    name: 'Scottish Fold',
    category: 'Medium',
    maleKg: [4.0, 6.0],
    femaleKg: [2.7, 4.2],
    lengthInches: '14–17 in (36–43 cm)',
    heightInches: '8–10 in (20–25 cm)',
    build: 'Medium, rounded frame, folded ears',
    maturityAge: '12–18 months',
    adultWeeks: 64,
    image: '/breeds/scottish-fold.jpg',
    description: 'Round-faced medium breed known for its folded ears and plush build.',
  },
];

const AVERAGE_CAT_DIMENSIONS = [
  { label: 'Weight', value: '8–12 lbs (3.6–5.4 kg)' },
  { label: 'Height (floor to shoulder)', value: '9–10 in (23–25 cm)' },
  { label: 'Body length (chest to base of tail)', value: 'about 18 in (46 cm)' },
  { label: 'Tail length', value: 'often 9–12 in (23–30 cm) on top of body length' },
];

const HOW_TO_USE_STEPS = [
  {
    step: '01',
    title: "Choose your cat's breed.",
    desc: 'Pick "Mixed / Domestic" if you don\'t know it. You can also choose the breed your cat looks most like.',
  },
  {
    step: '02',
    title: "Enter your kitten's age.",
    desc: "Use weeks or months. For a rescue kitten, use your vet's best estimate.",
  },
  {
    step: '03',
    title: 'Enter its current weight.',
    desc: 'Weigh your kitten in lbs or kg. Home scales work fine: weigh yourself holding the kitten, then subtract your own weight.',
  },
  {
    step: '04',
    title: 'Select male or female.',
    desc: 'Males usually finish a bit heavier.',
  },
  {
    step: '05',
    title: 'Get your estimate.',
    desc: 'You\'ll see a likely adult weight range and the age your cat should reach full size.',
  },
];

const RESULT_GUIDE_ITEMS = [
  {
    title: 'Estimated adult weight range.',
    desc: 'This is a range, not an exact figure, because cats of the same breed still vary.',
  },
  {
    title: 'Size class.',
    desc: 'This shows whether your cat is likely to be small, medium or large compared with other cat sizes.',
  },
  {
    title: 'Expected age of full growth.',
    desc: 'Small and medium cats finish sooner. Large breeds keep filling out for years.',
  },
  {
    title: 'Growth progress.',
    desc: 'This shows whether your kitten is roughly on track for its age and breed.',
  },
];

const BREED_CHART_ROWS = [
  { id: 'singapura', breed: 'Singapura', lbs: '4–8', kg: '1.8–3.6', height: '7–9 in (18–23 cm)', length: '11–14 in (28–36 cm)', sizeClass: 'Small' },
  { id: 'siamese', breed: 'Siamese', lbs: '8–12', kg: '3.6–5.4', height: '8–10 in (20–25 cm)', length: '11.5–14 in (29–36 cm)', sizeClass: 'Small–Medium' },
  { id: 'sphynx', breed: 'Sphynx', lbs: '6–12', kg: '2.7–5.4', height: '8–10 in (20–25 cm)', length: '13–15 in (33–38 cm)', sizeClass: 'Medium' },
  { id: 'abyssinian', breed: 'Abyssinian', lbs: '8–12', kg: '3.6–5.4', height: '8–10 in (20–25 cm)', length: '12–16 in (30–41 cm)', sizeClass: 'Medium' },
  { id: 'persian', breed: 'Persian', lbs: '7–12', kg: '3.2–5.4', height: '8–10 in (20–25 cm)', length: '14.5–17.5 in (37–44 cm)', sizeClass: 'Medium' },
  { id: 'ocicat', breed: 'Ocicat', lbs: '6–14', kg: '2.7–6.4', height: '9–11 in (23–28 cm)', length: '13–16 in (33–41 cm)', sizeClass: 'Medium' },
  { id: 'domestic-shorthair', breed: 'Domestic / Mixed', lbs: '8–12', kg: '3.6–5.4', height: '9–10 in (23–25 cm)', length: '~18 in (46 cm)', sizeClass: 'Medium' },
  { id: 'bengal', breed: 'Bengal', lbs: '8–15', kg: '3.6–6.8', height: '13–16 in (33–41 cm)', length: '14–18 in (36–46 cm)', sizeClass: 'Medium–Large' },
  { id: 'british-shorthair', breed: 'British Shorthair', lbs: '7–17', kg: '3.2–7.7', height: '12–14 in (30–36 cm)', length: '22–25 in (56–64 cm)*', sizeClass: 'Medium–Large' },
  { id: 'ragdoll', breed: 'Ragdoll', lbs: '10–20', kg: '4.5–9.1', height: '9–11 in (23–28 cm)', length: '17–21 in (43–53 cm)', sizeClass: 'Large' },
  { id: 'ragamuffin', breed: 'Ragamuffin', lbs: '10–20', kg: '4.5–9.1', height: '10–12 in (25–30 cm)', length: '18–22 in (46–56 cm)', sizeClass: 'Large' },
  { id: 'savannah', breed: 'Savannah', lbs: '12–25', kg: '5.4–11.3', height: '14–17 in (36–43 cm)', length: '20–22 in (51–56 cm)', sizeClass: 'Large' },
  { id: 'maine-coon', breed: 'Maine Coon', lbs: '10–25', kg: '4.5–11.3', height: '10–16 in (25–41 cm)', length: 'up to 40 in (102 cm)*', sizeClass: 'Large' },
];

const SIZE_EXPLAINERS = [
  {
    title: 'Small cats: under about 8 lbs (3.6 kg)',
    desc: 'Light, fine-boned breeds such as the Singapura. They usually reach full size within their first year.',
  },
  {
    title: 'Medium cats: about 8–12 lbs (3.6–5.4 kg)',
    desc: 'Most house cats and many popular breeds fall here. This is the "average cat size" most people picture.',
  },
  {
    title: 'Large cats: 12 lbs (5.4 kg) and up',
    desc: 'Breeds like the Maine Coon, Ragdoll and Savannah. They grow slowly and can keep filling out for several years.',
  },
];

const GROWTH_TIMELINE_ROWS = [
  { sizeClass: 'Small breeds', fullGrownBy: '9–12 months' },
  { sizeClass: 'Medium breeds / mixed', fullGrownBy: '12–18 months' },
  { sizeClass: 'Large breeds', fullGrownBy: '2–5 years' },
];

const FACTORS_LIST = [
  {
    title: 'Breed',
    desc: 'This is the biggest factor. It sets the likely size range before anything else.',
  },
  {
    title: "Parents' size",
    desc: "Kittens often end up close to their parents' size. If you know them, they're a strong clue.",
  },
  {
    title: 'Sex',
    desc: 'Males are often 1–2 kg (2–4 lbs) heavier than females of the same breed.',
  },
  {
    title: 'Nutrition',
    desc: 'A balanced kitten diet helps your cat reach its natural frame. Poor nutrition can hold growth back.',
  },
  {
    title: 'Health',
    desc: 'Parasites or illness in kittenhood can slow growth, so regular checkups matter.',
  },
  {
    title: 'Body condition vs. size',
    desc: 'Extra weight is not extra size. A heavy cat on a small frame is overweight, not large.',
  },
];

const MEASURE_DIMENSIONS = [
  {
    label: 'Height',
    desc: "With your cat standing, measure from the floor to the top of the shoulder blades. Don't include the head.",
  },
  {
    label: 'Body length',
    desc: 'Measure from the front of the chest to the base of the tail.',
  },
  {
    label: 'Tail length',
    desc: 'Measure from the base of the tail to the tip, and record it separately.',
  },
  {
    label: 'Weight',
    desc: 'Use the "hold and subtract" method on a bathroom scale, or a baby or pet scale for kittens.',
  },
];

const WHY_USE_POINTS = [
  {
    title: 'Breed-based estimates.',
    desc: "Results start from typical ranges for your cat's breed, not just a general formula.",
  },
  {
    title: 'Metric and imperial units.',
    desc: 'Switch between lbs/kg and inches/cm, which helps users worldwide.',
  },
  {
    title: 'Works for mixed breeds.',
    desc: 'No pedigree is needed to get a useful estimate.',
  },
  {
    title: 'Growth timeline included.',
    desc: 'You see when your cat should be full-grown, not just how heavy it may get.',
  },
];

const VET_WARNINGS = [
  'Is clearly below the estimated range for its age',
  'Stops gaining weight or loses weight',
  'Eats poorly or seems low on energy',
  'Gains weight very fast, especially after being spayed or neutered',
];

const FAQ_ITEMS = [
  {
    question: '1. How accurate is the cat size calculator?',
    answer:
      "It provides a reasonable estimate, not a guarantee. Accuracy improves when you know the breed and the size of the parents, and when you re-evaluate your kitten's size as it grows. For mixed breeds, the range will be broader.",
  },
  {
    question: '2. How big will my kitten get if I don\'t know its breed?',
    answer:
      'Select "Mixed / Domestic" in the calculator. Most mixed-breed cats grow to be about 8–12 pounds (3.6–5.4 kg). Paw size, leg length, and body shape can provide clues as to whether the cat will have a larger or smaller frame.',
  },
  {
    question: '3. Does having large paws mean my kitten will grow into a large cat?',
    answer:
      'Sometimes, but not always. Large paws and long hind legs can suggest a larger cat, but breed and genetics are more significant factors. Consider paw size as a clue, not as definitive proof.',
  },
  {
    question: '4. Are male cats larger than female cats?',
    answer:
      'Generally, yes. Males are often 2–4 pounds (1–2 kg) heavier than females of the same breed. This difference is even more pronounced in larger breeds, such as the Maine Coon.',
  },
  {
    question: '5. Which is the largest domestic cat breed?',
    answer:
      'The Maine Coon is generally the largest domestic breed in terms of weight and length, often reaching 10–25 pounds (4.5–11.3 kg). Savannah cats are often the tallest.',
  },
  {
    question: '6. How much should my cat weigh as an adult?',
    answer:
      "It depends on the breed and body frame. Most cats are healthy at 8–12 pounds (3.6–5.4 kg). Larger breeds can be healthy at 20 pounds or more. Your veterinarian can determine your cat's ideal weight by performing a body condition assessment.",
  },
  {
    question: '7. Can I use a calculator for an adult cat?',
    answer:
      'Yes, but it works best for kittens that are still growing. For an adult cat, use it to see where your cat falls on a breed-size chart. Consult your veterinarian to check whether its weight is healthy.',
  },
];

export default function CatSizeByBreedCalculatorPage() {
  const [selectedBreedId, setSelectedBreedId] = useState('domestic-shorthair');
  const [gender, setGender] = useState('male'); // 'male' | 'female'
  const [unit, setUnit] = useState('lbs'); // 'lbs' | 'kg'
  const [ageUnit, setAgeUnit] = useState('months'); // 'weeks' | 'months' | 'adult'
  const [ageValue, setAgeValue] = useState(4); // default 4 months kitten
  const [currentWeight, setCurrentWeight] = useState(4.5); // e.g. 4.5 lbs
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

  const breed = BREED_SIZE_STANDARDS.find((b) => b.id === selectedBreedId) || BREED_SIZE_STANDARDS[0];

  const estimate = useMemo(() => {
    const rawRange = gender === 'male' ? breed.maleKg : breed.femaleKg;
    const breedMinKg = rawRange[0];
    const breedMaxKg = rawRange[1];
    const currentKg = unit === 'lbs' ? currentWeight * 0.453592 : currentWeight;

    const ageInWeeks =
      ageUnit === 'adult' ? breed.adultWeeks : ageUnit === 'months' ? ageValue * 4.33 : ageValue;

    // Feline growth curve fraction toward skeletal maturity
    const maturityFraction =
      ageUnit === 'adult' || ageInWeeks >= breed.adultWeeks
        ? 1.0
        : Math.min(0.98, Math.max(0.12, Math.pow(ageInWeeks / breed.adultWeeks, 0.72)));

    // Project adult weight from current kitten weight + blend with breed standard
    const projectedFromKittenKg = maturityFraction < 1 ? currentKg / maturityFraction : currentKg;
    const blendedMinKg =
      maturityFraction < 1
        ? (breedMinKg * 0.65 + projectedFromKittenKg * 0.9 * 0.35)
        : breedMinKg;
    const blendedMaxKg =
      maturityFraction < 1
        ? (breedMaxKg * 0.65 + projectedFromKittenKg * 1.1 * 0.35)
        : breedMaxKg;

    const finalMinKg = Math.max(1.5, Math.min(blendedMinKg, blendedMaxKg));
    const finalMaxKg = Math.max(finalMinKg + 0.5, blendedMaxKg);

    const expectedAtAgeMinKg = breedMinKg * maturityFraction;
    const expectedAtAgeMaxKg = breedMaxKg * maturityFraction;

    let growthStatus = 'On track for age and breed';
    let statusColor = 'text-emerald-400';

    if (currentKg < expectedAtAgeMinKg * 0.85) {
      growthStatus = 'Below typical range for this age';
      statusColor = 'text-amber-400';
    } else if (currentKg > expectedAtAgeMaxKg * 1.15) {
      growthStatus = 'Above typical range for this age';
      statusColor = 'text-rose-400';
    }

    const toDisplay = (kgVal) =>
      unit === 'lbs' ? (kgVal * 2.20462).toFixed(1) : kgVal.toFixed(1);

    const progressPct =
      ageUnit === 'adult'
        ? Math.min(100, Math.max(15, Math.round((currentKg / breedMaxKg) * 100)))
        : Math.min(100, Math.max(10, Math.round(maturityFraction * 100)));

    return {
      minDisplay: toDisplay(finalMinKg),
      maxDisplay: toDisplay(finalMaxKg),
      breedMinDisplay: toDisplay(breedMinKg),
      breedMaxDisplay: toDisplay(breedMaxKg),
      growthStatus,
      statusColor,
      progressPct,
      isAdult: ageUnit === 'adult' || ageInWeeks >= breed.adultWeeks,
    };
  }, [breed, gender, unit, ageUnit, ageValue, currentWeight]);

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
          currentToolId="/tools/cat-size-by-breed-calculator"
          title="Cat Size by Breed Calculator: How Big Will My Cat Get?"
          category="Genetics & Breeds"
          badge="Breed Standard • lbs & kg"
          description="Are you wondering how big your kitten will grow to be? Our cat size calculator estimates your cat's adult weight based on its breed, age, current weight, and gender. The results are displayed in both pounds and kilograms, making this tool useful whether you are in the USA, UK, Canada, Australia, Brazil, Mexico, or Spain. It works for purebred kittens, mixed breeds, and adopted cats whose exact age is merely an educated guess."
        />

        {/* Workstation Grid */}
        <div
          id="cat-size-calculator-workstation"
          ref={calculatorRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16 scroll-mt-24"
        >
          {/* Controls Column */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-brand-400" />
                <span>Breed, Age &amp; Current Weight</span>
              </h2>

              {/* Unit Toggle */}
              <div className="flex items-center bg-themeDark-950 p-1 rounded-xl border border-purple-800/60">
                <button
                  type="button"
                  onClick={() => {
                    if (unit !== 'lbs') {
                      setUnit('lbs');
                      setCurrentWeight(Math.max(0.5, Math.round(currentWeight * 2.20462 * 10) / 10));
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
                      setCurrentWeight(Math.max(0.2, Math.round(currentWeight * 0.453592 * 10) / 10));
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

            {/* Breed Selector */}
            <div className="space-y-2">
              <label htmlFor="breed-select" className="text-xs font-semibold text-purple-200 block">
                Cat Breed
              </label>
              <select
                id="breed-select"
                value={selectedBreedId}
                onChange={(e) => setSelectedBreedId(e.target.value)}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                {BREED_SIZE_STANDARDS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.category})
                  </option>
                ))}
              </select>
            </div>

            {/* Kitten / Cat Age */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-purple-200">Kitten or Cat Age</label>
                <div className="inline-flex p-1 rounded-xl bg-themeDark-950 border border-purple-800/60 text-[11px] font-bold">
                  {[
                    { id: 'weeks', label: 'Weeks' },
                    { id: 'months', label: 'Months' },
                    { id: 'adult', label: 'Adult' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setAgeUnit(opt.id);
                        if (opt.id === 'weeks' && ageValue > 48) setAgeValue(16);
                        if (opt.id === 'months' && ageValue > 48) setAgeValue(4);
                      }}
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
                    id="cat-age-slider"
                    aria-label="Kitten age slider"
                    type="range"
                    min={ageUnit === 'weeks' ? 4 : 1}
                    max={ageUnit === 'weeks' ? 52 : 36}
                    value={ageValue}
                    onChange={(e) => setAgeValue(parseInt(e.target.value, 10))}
                    className="flex-1 accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
                  />
                  <div className="flex items-center gap-1.5">
                    <input
                      id="cat-age-input"
                      type="number"
                      min="1"
                      max={ageUnit === 'weeks' ? 104 : 60}
                      value={ageValue}
                      onChange={(e) => setAgeValue(Math.max(1, parseInt(e.target.value, 10) || 1))}
                      className="w-16 px-2 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-xs text-white font-bold"
                    />
                    <span className="text-xs text-purple-300">{ageUnit}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Gender Buttons */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-purple-200 block">Gender</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition ${
                    gender === 'male'
                      ? 'bg-brand-600 text-white border-brand-500'
                      : 'bg-themeDark-950 text-purple-300 border-purple-900 hover:border-purple-700'
                  }`}
                >
                  Male
                </button>
                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition ${
                    gender === 'female'
                      ? 'bg-brand-600 text-white border-brand-500'
                      : 'bg-themeDark-950 text-purple-300 border-purple-900 hover:border-purple-700'
                  }`}
                >
                  Female
                </button>
              </div>
            </div>

            {/* Current Cat Weight Slider */}
            <div className="space-y-2.5 pt-1">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <label htmlFor="current-weight-input">Current Weight</label>
                <div className="flex items-center gap-2">
                  <input
                    id="current-weight-input"
                    type="number"
                    step="0.2"
                    min="0.2"
                    max="40"
                    value={currentWeight}
                    onChange={(e) => setCurrentWeight(Math.max(0.2, parseFloat(e.target.value) || 0.2))}
                    className="w-20 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                  />
                  <span className="text-xs text-purple-300">{unit}</span>
                </div>
              </div>
              <input
                id="current-weight-slider"
                aria-label="Current Cat Weight Slider"
                type="range"
                min={unit === 'lbs' ? 0.5 : 0.3}
                max={unit === 'lbs' ? 28 : 13}
                step="0.5"
                value={Math.min(unit === 'lbs' ? 28 : 13, currentWeight)}
                onChange={(e) => setCurrentWeight(parseFloat(e.target.value))}
                className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
            </div>

            <button
              type="button"
              onClick={handleCalculateClick}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Calculate My Cat&apos;s Adult Size</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Results Column */}
          <div ref={resultRef} className="lg:col-span-6 space-y-6">
            {/* Estimated Adult Weight Range Box */}
            <div
              className={`glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border transition-all duration-300 shadow-2xl ${
                highlightResult ? 'border-brand-300 ring-2 ring-brand-400/50' : 'border-brand-500/40'
              }`}
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/20 blur-3xl rounded-full pointer-events-none" />

              <span className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-brand-400" />
                Estimated Adult Weight Range ({gender.toUpperCase()})
              </span>

              <div className="flex items-baseline gap-3 my-4">
                <span className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-brand-300 to-indigo-200">
                  {estimate.minDisplay} – {estimate.maxDisplay}
                </span>
                <span className="text-2xl font-bold text-purple-200">{unit}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-purple-900/40 text-xs">
                <div>
                  <span className="text-purple-400 block font-bold">Size Class:</span>
                  <span className="text-white text-sm font-bold">{breed.category}</span>
                </div>
                <div>
                  <span className="text-purple-400 block font-bold">Expected Full Growth:</span>
                  <span className="text-brand-300 text-sm font-bold">{breed.maturityAge}</span>
                </div>
              </div>

              {/* Growth Progress Bar */}
              <div className="pt-4 mt-4 border-t border-purple-900/40 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-purple-300">
                    {estimate.isAdult ? 'Breed Standard Comparison:' : `Growth Progress (~${estimate.progressPct}%):`}
                  </span>
                  <span className={`font-bold ${estimate.statusColor}`}>{estimate.growthStatus}</span>
                </div>

                <div className="w-full h-2.5 bg-themeDark-950 rounded-full overflow-hidden border border-purple-800/60">
                  <div
                    className="h-full bg-gradient-to-r from-brand-500 to-purple-400 rounded-full transition-all duration-500"
                    style={{ width: `${estimate.progressPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-purple-300/70">
                  Typical {breed.name} ({gender}) adult range: {estimate.breedMinDisplay}–{estimate.breedMaxDisplay}{' '}
                  {unit}
                </p>
              </div>
            </div>

            {/* Morphology Dimensions Card */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Ruler className="w-4 h-4 text-brand-400" />
                <span>Expected Adult Frame &amp; Dimensions: {breed.name}</span>
              </h3>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-purple-400 font-bold block mb-1">Body Length</span>
                  <span className="text-white font-semibold">{breed.lengthInches}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-purple-400 font-bold block mb-1">Shoulder Height</span>
                  <span className="text-white font-semibold">{breed.heightInches}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-800/40 text-xs text-purple-200/80 space-y-1.5">
                <p>
                  <strong>Build:</strong> {breed.build}
                </p>
                <p>
                  <strong>Full Size Timeline:</strong> {breed.maturityAge}
                </p>
                <p className="text-[11px] text-purple-300/70 pt-1">{breed.description}</p>
              </div>
            </div>
          </div>
        </div>

        {/* HOW BIG IS AN AVERAGE CAT? */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">Baseline</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">How Big Is an Average Cat?</h2>
          <p className="text-sm sm:text-base text-purple-200/85 leading-relaxed">
            An average adult house cat weighs about 8–12 lbs (3.6–5.4 kg). It stands around 9–10 inches (23–25 cm) tall
            at the shoulder and measures about 18 inches (46 cm) long, not counting the tail. Males are usually a
            little bigger than females.
          </p>
          <p className="text-sm font-bold text-white">Average cat dimensions at a glance:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {AVERAGE_CAT_DIMENSIONS.map((item) => (
              <div
                key={item.label}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1"
              >
                <p className="text-xs font-bold text-brand-300">{item.label}</p>
                <p className="text-xs sm:text-sm font-semibold text-white">{item.value}</p>
              </div>
            ))}
          </div>
          <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
            These averages describe a typical mixed-breed or domestic shorthair cat. Breed can push your cat well above
            or below this range, which is why the calculator asks for it.
          </p>
        </section>

        {/* HOW TO USE THE CAT SIZE CALCULATOR */}
        <section className="mb-14 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Step-by-Step
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">How to Use the Cat Size Calculator</h2>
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

          <div className="glass-purple-card rounded-2xl p-5 border border-emerald-500/30 text-xs sm:text-sm text-emerald-200">
            <strong>Tip:</strong> Re-check every few weeks. As your kitten grows, the estimate gets more reliable.
          </div>
        </section>

        {/* WHAT YOUR RESULT TELLS YOU */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">What Your Result Tells You</h2>
            <p className="text-sm text-purple-200/80 mt-2">
              Your result is more than one number. Here&apos;s how to read it:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {RESULT_GUIDE_ITEMS.map((item) => (
              <div
                key={item.title}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1.5"
              >
                <h3 className="text-sm font-bold text-brand-300">{item.title}</h3>
                <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed max-w-2xl">
              Use the result as a planning guide, for example when choosing a litter box, carrier, cat tree or food
              portions. It is not a medical assessment.
            </p>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="flex-shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/30 transition"
            >
              <span>Try the Kitten Size Calculator</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* CAT BREED SIZE CHART */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Breed Benchmarks
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Cat Breed Size Chart</h2>
            <p className="text-xs sm:text-sm text-purple-200/75 mt-1">
              Typical adult ranges for popular breeds. Height is measured at the shoulder. Length runs from chest to
              base of tail unless noted.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Breed</th>
                  <th className="py-3 px-4">Weight (lbs)</th>
                  <th className="py-3 px-4">Weight (kg)</th>
                  <th className="py-3 px-4">Height</th>
                  <th className="py-3 px-4">Body Length</th>
                  <th className="py-3 px-4">Size Class</th>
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
                    <td className="py-3 px-4 font-bold text-white whitespace-nowrap">{row.breed}</td>
                    <td className="py-3 px-4 font-semibold text-purple-100 whitespace-nowrap">{row.lbs}</td>
                    <td className="py-3 px-4 font-semibold text-purple-100 whitespace-nowrap">{row.kg}</td>
                    <td className="py-3 px-4 whitespace-nowrap">{row.height}</td>
                    <td className="py-3 px-4 whitespace-nowrap">{row.length}</td>
                    <td className="py-3 px-4 font-semibold text-brand-300 whitespace-nowrap">{row.sizeClass}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="text-xs text-purple-300/80 space-y-1">
            <p>*Includes tail.</p>
            <p>
              Don&apos;t see your breed? Select it in the calculator above. You can also choose &ldquo;Mixed /
              Domestic&rdquo; for a general estimate.
            </p>
          </div>
        </section>

        {/* CAT SIZES EXPLAINED & WHEN WILL MY KITTEN STOP GROWING? */}
        <section className="space-y-8 mb-14">
          <div className="space-y-6">
            <h2 className="text-2xl sm:text-3xl font-black text-white text-center">
              Cat Sizes Explained: Small, Medium and Large Breeds
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {SIZE_EXPLAINERS.map((item) => (
                <div key={item.title} className="glass-purple-card rounded-2xl p-6 space-y-2">
                  <h3 className="text-base font-bold text-brand-300">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-purple-card rounded-3xl p-7 sm:p-10 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-black text-white">When Will My Kitten Stop Growing?</h2>
            <p className="text-sm text-purple-200/80 leading-relaxed">
              Most kittens reach their adult size around 12 months old. Large breeds take much longer. Maine Coons can
              keep growing until they are 3 to 5 years old.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                    <th className="py-3 px-4">Size Class</th>
                    <th className="py-3 px-4">Usually Full-Grown By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-900/30 text-purple-200">
                  {GROWTH_TIMELINE_ROWS.map((row) => (
                    <tr key={row.sizeClass} className="hover:bg-purple-900/20 transition">
                      <td className="py-3 px-4 font-bold text-white">{row.sizeClass}</td>
                      <td className="py-3 px-4 font-semibold text-brand-300">{row.fullGrownBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
              In the early months, many kittens gain roughly 1 lb (about 0.45 kg) per month. That makes a kitten weight
              calculator most useful between about 8 weeks and 6 months, when growth is fastest and easiest to track.
            </p>
          </div>
        </section>

        {/* WHAT AFFECTS HOW BIG YOUR CAT WILL GET? & HOW TO MEASURE */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-7 glass-purple-card rounded-3xl p-7 space-y-5">
            <h2 className="text-2xl font-black text-white">What Affects How Big Your Cat Will Get?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {FACTORS_LIST.map((item) => (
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
            <h2 className="text-2xl font-black text-white">How to Measure Your Cat&apos;s Dimensions</h2>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Knowing your cat&apos;s real dimensions helps you pick carriers, beds and litter boxes that fit.
            </p>
            <div className="space-y-3">
              {MEASURE_DIMENSIONS.map((item) => (
                <div
                  key={item.label}
                  className="p-3.5 rounded-xl bg-themeDark-950/75 border border-purple-900/40 text-xs sm:text-sm"
                >
                  <strong className="text-brand-300">{item.label}:</strong>{' '}
                  <span className="text-purple-100">{item.desc}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-emerald-300/90 pt-1">
              <strong>Tip:</strong> Measure when your cat is calm, for example after a meal. Use treats to keep it
              standing still.
            </p>
          </div>
        </section>

        {/* WHY USE THIS CALCULATOR & WHEN TO CHECK WITH YOUR VET */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-7 glass-purple-card rounded-3xl p-7 space-y-5">
            <h2 className="text-2xl font-black text-white">Why Use This Calculator?</h2>
            <p className="text-sm text-purple-200/80">
              Most size calculators give you one number and stop there. This one is built to give context:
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
            <div>
              <button
                type="button"
                onClick={scrollToCalculator}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/30 transition"
              >
                <span>Find Out How Big Your Cat Will Get</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 glass-purple-card rounded-3xl p-7 space-y-4 border border-amber-500/30">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <h2 className="text-xl sm:text-2xl font-black text-white">When to Check With Your Vet</h2>
            </div>
            <p className="text-xs sm:text-sm text-purple-200/80">
              The calculator is a guide. Contact your vet if your kitten:
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-purple-100">
              {VET_WARNINGS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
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
          <h2 className="text-2xl sm:text-4xl font-black text-white">See How Big Your Cat Will Grow</h2>
          <p className="text-sm sm:text-base text-purple-200/80 max-w-xl mx-auto leading-relaxed">
            Enter your cat&apos;s breed, age and weight to get an adult size estimate in seconds.
          </p>
          <div>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Calculate My Cat&apos;s Size</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
