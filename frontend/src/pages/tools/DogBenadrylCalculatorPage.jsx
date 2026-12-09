import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Globe,
  HelpCircle,
  HeartPulse,
  Info,
  Pill,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

const SEO_TITLE = 'Dog Benadryl Dosage Chart & Calculator by Weight';
const SEO_DESCRIPTION =
  'Use this dog Benadryl dosage calculator and chart to find a typical diphenhydramine dose by weight in lb or kg. Check the label and confirm with your vet.';

const QUICK_ANSWER_PILLS = [
  'Use only plain diphenhydramine',
  'Give doses about 8 to 12 hours apart',
  "Dose by your dog's healthy weight, not an overweight number",
];

const COUNTRY_CHECK_ROWS = [
  {
    country: 'USA & Canada',
    contains: 'Diphenhydramine in many allergy tablets',
    action: 'Check that diphenhydramine is the only active ingredient',
  },
  {
    country: 'UK',
    contains: 'Allergy Relief capsules contain acrivastine, and the "Once a Day" version contains cetirizine',
    action: "Don't use these doses. Ask your vet.",
  },
  {
    country: 'Australia',
    contains: 'Benadryl Original is a cough liquid with diphenhydramine and ammonium chloride',
    action: "Don't use it for your dog. Ask your vet about a suitable antihistamine.",
  },
  {
    country: 'Spain, Mexico & Brazil',
    contains: 'Brand names vary',
    action: 'Look for difenhidramina (Spanish) or difenidramina (Portuguese) as the only active ingredient',
  },
];

const HOW_TO_USE_STEPS = [
  {
    step: '01',
    title: 'Check the label.',
    desc: 'Make sure diphenhydramine is the only active ingredient, and note how many mg are in each tablet or mL.',
  },
  {
    step: '02',
    title: "Enter your dog's weight.",
    desc: 'Use pounds or kilograms. If your dog is overweight, use their ideal weight.',
  },
  {
    step: '03',
    title: 'Choose the product type.',
    desc: 'Pick tablets or liquid and enter the strength from the label.',
  },
  {
    step: '04',
    title: 'Read the result.',
    desc: "You'll see the dose in mg, how many tablets or mL that is, and how often it's usually given. Then confirm it with your vet.",
  },
];

const DOSAGE_CHART_ROWS = [
  { weight: '5 lb (2.3 kg)', dose: '5 mg', tablets: 'Too small to split safely', liquid: '2 mL' },
  { weight: '10 lb (4.5 kg)', dose: '10 mg', tablets: '½ tablet', liquid: '4 mL' },
  { weight: '15 lb (6.8 kg)', dose: '15 mg', tablets: '¾ tablet', liquid: '6 mL' },
  { weight: '20 lb (9.1 kg)', dose: '20 mg', tablets: '¾ tablet', liquid: '8 mL' },
  { weight: '30 lb (13.6 kg)', dose: '30 mg', tablets: '1¼ tablets', liquid: '12 mL' },
  { weight: '40 lb (18.1 kg)', dose: '40 mg', tablets: '1½ tablets', liquid: '16 mL' },
  { weight: '50 lb (22.7 kg)', dose: '50 mg', tablets: '2 tablets', liquid: '20 mL' },
  { weight: '60 lb (27.2 kg)', dose: '60 mg', tablets: '2½ tablets', liquid: '24 mL' },
  { weight: '75 lb (34 kg)', dose: '75 mg', tablets: '3 tablets', liquid: '30 mL' },
  { weight: '100 lb (45.4 kg)', dose: '100 mg', tablets: '4 tablets', liquid: '40 mL' },
];

const USED_FOR_ROWS = [
  { helps: 'Mild allergic reactions (pollen, mould, dust mites)', doesnt: 'Long-term itchy skin (needs a proper allergy plan)' },
  { helps: 'Insect bites and bee or wasp stings', doesnt: 'Anxiety (it may cause sleepiness without easing the fear)' },
  { helps: 'Hives', doesnt: 'Severe allergic reactions (these need a vet straight away)' },
  { helps: 'Motion sickness and travel nausea', doesnt: 'Ear infections or constant paw licking' },
];

const PRODUCTS_TO_AVOID = [
  'Decongestants: anything with "-D," "Cold," "Sinus" or "Plus Decongestant" in the name, such as pseudoephedrine',
  'Pain relievers: acetaminophen (paracetamol/Tylenol) or ibuprofen',
  "Xylitol: a sweetener found in some liquids and chewables. It's toxic to dogs.",
  'Alcohol: found in some liquid formulas',
  'Time-release or "PM" formulas: these may have extra ingredients or release the drug unpredictably',
];

const CONTRAINDICATIONS = [
  'Has glaucoma',
  'Has heart disease or high blood pressure',
  'Has liver disease or certain lung problems',
  'Has seizures',
  'Has trouble peeing or an enlarged prostate',
  'Has an overactive thyroid',
  'Is pregnant or nursing',
  'Is a young puppy or a senior dog',
  'Is a flat-faced breed (such as a Pug, French Bulldog or Boxer)',
  'Takes other medicines or supplements, especially sedatives, antidepressants or other antihistamines',
];

const SIDE_EFFECT_ROWS = [
  { common: 'Sleepiness', overdose: 'Extreme sleepiness or agitation' },
  { common: 'Wobbly walking', overdose: 'Severe unsteadiness or confusion' },
  { common: 'Dry mouth', overdose: 'Fast heart rate or dilated pupils' },
  { common: 'Holding urine', overdose: 'Slow breathing' },
  { common: 'Mild vomiting or diarrhoea', overdose: 'Tremors or seizures' },
  { common: 'Less appetite, or hyperactivity in some dogs', overdose: 'Collapse' },
];

const WHY_USE_POINTS = [
  {
    title: 'It checks the label first.',
    desc: 'The first step makes sure your product is actually diphenhydramine. That matters most if you live in the UK or Australia.',
  },
  {
    title: 'It works in pounds or kilograms.',
    desc: "It's easy to use in the US, Canada, the UK, Australia, Spain, Mexico or Brazil.",
  },
  {
    title: 'It converts to tablets or liquid.',
    desc: "You don't need to do the maths. Enter the strength from your label and get the amount to give.",
  },
  {
    title: 'It shows the method.',
    desc: "The formula and the vet range it's based on are explained right on the page.",
  },
  {
    title: 'It puts safety first.',
    desc: 'Warnings about health conditions and dangerous ingredients appear with every result, not hidden at the bottom.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'How much Benadryl can I give my dog?',
    answer:
      'Most vets start with about 1 mg per pound of body weight, two to three times a day. A 50 lb dog would usually get about 50 mg per dose. Confirm the exact amount with your vet.',
  },
  {
    question: 'Is 25 mg of Benadryl too much for a small dog?',
    answer:
      "It can be. One 25 mg tablet suits a dog of about 25 lb. A 10 lb dog usually needs about 10–12.5 mg, so half a tablet or a children's product is a better fit.",
  },
  {
    question: 'How long does Benadryl take to work in dogs?',
    answer:
      'It often starts working within about an hour. The effect usually lasts up to 8 to 12 hours, which is why doses are spaced that far apart.',
  },
  {
    question: 'Can I give my dog Benadryl every day?',
    answer:
      'Short-term use is common, but daily long-term use should be planned with your vet. If your dog needs it often, there may be an underlying allergy that needs better treatment.',
  },
  {
    question: 'Can I use liquid Benadryl for my dog?',
    answer:
      'Sometimes, but check the label carefully. Some liquids contain xylitol or alcohol, which are harmful to dogs. Use the mg per mL on the bottle to work out the right amount.',
  },
  {
    question: 'Can puppies take Benadryl?',
    answer:
      "Don't give Benadryl to a young puppy unless your vet says to. Puppies are small and still developing, so dosing mistakes matter more.",
  },
  {
    question: 'Is UK or Australian Benadryl safe for dogs?',
    answer:
      'Not with these doses. UK allergy versions usually contain acrivastine or cetirizine, and Australian Benadryl is a cough mixture with an extra ingredient. Ask your vet which antihistamine to use.',
  },
];

function formatQuarterTablets(exactTabs) {
  if (exactTabs < 0.22) return 'Too small to split safely (use liquid)';
  const quarters = Math.round(exactTabs * 4) / 4;
  if (quarters === 0.25) return '¼ tablet';
  if (quarters === 0.5) return '½ tablet';
  if (quarters === 0.75) return '¾ tablet';
  const whole = Math.floor(quarters);
  const frac = quarters - whole;
  const fracStr = frac === 0.25 ? '¼' : frac === 0.5 ? '½' : frac === 0.75 ? '¾' : '';
  return `${whole}${fracStr} ${quarters === 1 ? 'tablet' : 'tablets'}`;
}

export default function DogBenadrylCalculatorPage() {
  const [unit, setUnit] = useState('lbs'); // 'lbs' | 'kg'
  const [weight, setWeight] = useState(25);
  const [productType, setProductType] = useState('tablet'); // 'tablet' | 'liquid'
  const [mgPerTablet, setMgPerTablet] = useState(25);
  const [mgPerMl, setMgPerMl] = useState(2.5); // 12.5mg / 5mL = 2.5 mg/mL
  const [frequency, setFrequency] = useState('8-12');
  const [indication, setIndication] = useState('allergies');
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
    const doseMg = Math.round((unit === 'lbs' ? weightLbs * 1.0 : weightKg * 2.2) * 10) / 10;

    const safeMgTab = mgPerTablet > 0 ? mgPerTablet : 25;
    const exactTablets = doseMg / safeMgTab;
    const tabletRecommendation = formatQuarterTablets(exactTablets);

    const safeMgPerMl = mgPerMl > 0 ? mgPerMl : 2.5;
    const liquidMl = (doseMg / safeMgPerMl).toFixed(1);

    return {
      weightLbs: weightLbs.toFixed(1),
      weightKg: weightKg.toFixed(1),
      doseMg,
      exactTablets: exactTablets.toFixed(2),
      tabletRecommendation,
      liquidMl,
      safeMgTab,
      safeMgPerMl,
    };
  }, [unit, weight, mgPerTablet, mgPerMl]);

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
          currentToolId="/tools/dog-benadryl-dosage-calculator"
          title="Dog Benadryl Dosage Calculator: How Much Benadryl Can My Dog Have?"
          category="Veterinary & Medication"
          badge="Plain Diphenhydramine Only"
          description="Enter your dog's weight to find a typical Benadryl (diphenhydramine) dose. The What Is My Pet Breed calculator shows the dose in milligrams and converts it into tablets or millilitres of liquid. It works in pounds or kilograms. Talk to your vet first—Benadryl isn't safe for every dog, and some products sold as 'Benadryl' contain different drugs."
        />

        {/* Workstation Grid */}
        <div
          id="dog-benadryl-calculator-workstation"
          ref={calculatorRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-14 scroll-mt-24"
        >
          {/* Controls Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-brand-400" />
                <span>Dog Weight &amp; Product</span>
              </h2>

              <div className="flex items-center bg-themeDark-800 p-1 rounded-xl border border-purple-900/50">
                <button
                  type="button"
                  onClick={() => {
                    if (unit === 'kg') {
                      setWeight(Math.max(1, Math.round(weight * 2.20462)));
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
                      setWeight(Math.max(0.5, Math.round((weight / 2.20462) * 10) / 10));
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

            {/* Weight Input & Slider */}
            <div className="space-y-2.5">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <label htmlFor="dog-benadryl-weight-input">Dog&apos;s Weight (use healthy weight)</label>
                <div className="flex items-center gap-2">
                  <input
                    id="dog-benadryl-weight-input"
                    type="number"
                    step="0.5"
                    min="1"
                    max="200"
                    value={weight}
                    onChange={(e) => setWeight(Math.max(1, parseFloat(e.target.value) || 1))}
                    className="w-20 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold"
                  />
                  <span className="text-xs text-purple-300">{unit === 'lbs' ? 'lb' : 'kg'}</span>
                </div>
              </div>
              <input
                aria-label="Dog Weight Slider"
                type="range"
                min={unit === 'lbs' ? 2 : 1}
                max={unit === 'lbs' ? 150 : 70}
                step={unit === 'lbs' ? 1 : 0.5}
                value={Math.min(unit === 'lbs' ? 150 : 70, weight)}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full accent-brand-500 h-2 bg-themeDark-700 rounded-lg cursor-pointer"
              />
            </div>

            {/* Product Type & Strength */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-purple-300 uppercase tracking-wider block">Product Form</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setProductType('tablet')}
                  className={`p-3 rounded-2xl border text-left transition ${
                    productType === 'tablet'
                      ? 'bg-brand-600/30 border-brand-500 text-white'
                      : 'bg-themeDark-800/60 border-purple-900/40 text-purple-300'
                  }`}
                >
                  <p className="text-xs font-bold">Tablet</p>
                  <p className="text-[10px] text-purple-300/70">mg per tablet (e.g. 25 mg)</p>
                </button>
                <button
                  type="button"
                  onClick={() => setProductType('liquid')}
                  className={`p-3 rounded-2xl border text-left transition ${
                    productType === 'liquid'
                      ? 'bg-brand-600/30 border-brand-500 text-white'
                      : 'bg-themeDark-800/60 border-purple-900/40 text-purple-300'
                  }`}
                >
                  <p className="text-xs font-bold">Liquid</p>
                  <p className="text-[10px] text-purple-300/70">mg per mL (e.g. 2.5 mg/mL)</p>
                </button>
              </div>

              {productType === 'tablet' ? (
                <div className="p-3.5 rounded-2xl bg-themeDark-950/70 border border-purple-900/50 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="dog-tab-mg" className="text-purple-200 font-semibold">
                      Strength (mg per tablet)
                    </label>
                    <div className="flex gap-1.5">
                      {[12.5, 25, 50].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setMgPerTablet(v)}
                          className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                            mgPerTablet === v
                              ? 'bg-brand-600 text-white border-brand-500'
                              : 'bg-themeDark-900 text-purple-300 border-purple-800'
                          }`}
                        >
                          {v} mg
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id="dog-tab-mg"
                    type="number"
                    step="0.5"
                    min="1"
                    value={mgPerTablet}
                    onChange={(e) => setMgPerTablet(Math.max(1, parseFloat(e.target.value) || 25))}
                    className="w-full bg-themeDark-900 border border-purple-800 rounded-lg px-3 py-1.5 text-xs text-white font-bold"
                  />
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-themeDark-950/70 border border-purple-900/50 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="dog-liq-mgml" className="text-purple-200 font-semibold">
                      Liquid Strength (mg per mL)
                    </label>
                    <span className="text-[11px] text-purple-300/75">12.5 mg/5 mL = 2.5 mg/mL</span>
                  </div>
                  <input
                    id="dog-liq-mgml"
                    type="number"
                    step="0.1"
                    min="0.5"
                    value={mgPerMl}
                    onChange={(e) => setMgPerMl(Math.max(0.5, parseFloat(e.target.value) || 2.5))}
                    className="w-full bg-themeDark-900 border border-purple-800 rounded-lg px-3 py-1.5 text-xs text-white font-bold"
                  />
                </div>
              )}
            </div>

            {/* Indication & Frequency */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="dog-indication" className="text-xs font-semibold text-purple-200 block">
                  Reason
                </label>
                <select
                  id="dog-indication"
                  value={indication}
                  onChange={(e) => setIndication(e.target.value)}
                  className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="allergies">Mild Allergies / Hives</option>
                  <option value="bee_sting">Insect Bite / Sting</option>
                  <option value="motion_sickness">Motion Sickness</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="dog-freq" className="text-xs font-semibold text-purple-200 block">
                  Dosing Schedule
                </label>
                <select
                  id="dog-freq"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="8-12">Every 8–12 hours (2–3x/day)</option>
                  <option value="single">Single Pre-Travel Dose</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCalculateClick}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Calculate the Dose</span>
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
                  Typical Dose Per Serving (1 mg/lb)
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  {dosage.weightLbs} lb ({dosage.weightKg} kg)
                </span>
              </div>

              <div className="py-6 text-center">
                <div className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-white to-purple-200">
                  {dosage.doseMg} <span className="text-2xl font-bold text-brand-400">mg</span>
                </div>
                <p className="text-xs sm:text-sm text-purple-300 mt-2">
                  Plain Diphenhydramine HCl only •{' '}
                  {frequency === '8-12' ? 'Every 8–12 hours (2–3x daily)' : 'Single dose 30–60 min pre-travel'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-purple-900/40">
                <div className="p-4 rounded-2xl bg-themeDark-800/80 border border-purple-800/50 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-brand-300">
                    <Pill className="w-4 h-4 text-brand-400" />
                    <span>{dosage.safeMgTab} mg Tablets</span>
                  </div>
                  <div className="text-lg font-black text-white">{dosage.tabletRecommendation}</div>
                  <div className="text-[11px] text-purple-400">Exact: {dosage.exactTablets} tablet(s)</div>
                </div>

                <div className="p-4 rounded-2xl bg-themeDark-800/80 border border-purple-800/50 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <HeartPulse className="w-4 h-4 text-amber-400" />
                    <span>Liquid ({dosage.safeMgPerMl} mg/mL)</span>
                  </div>
                  <div className="text-lg font-black text-white">{dosage.liquidMl} mL</div>
                  <div className="text-[11px] text-purple-400">Verify alcohol-free &amp; xylitol-free</div>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-xs sm:text-sm text-amber-100 flex items-start gap-3">
              <Clock className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <p>
                Confirm this dose and your product&apos;s active ingredients with your veterinarian before administering
                it to your dog.
              </p>
            </div>
          </div>
        </div>

        {/* THE QUICK ANSWER */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">Summary</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">The Quick Answer</h2>
          <p className="text-sm sm:text-base text-purple-200/85 leading-relaxed">
            The usual Benadryl dose for dogs is about 1 mg per pound (about 2.2 mg per kg) of body weight, given two to
            three times a day. That means a 25 lb dog would typically get 25 mg, which is one standard 25 mg tablet.
            Your vet may suggest a different amount for your dog.
          </p>
          <div className="flex flex-wrap gap-3">
            {QUICK_ANSWER_PILLS.map((p) => (
              <span
                key={p}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-300"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{p}</span>
              </span>
            ))}
          </div>
        </section>

        {/* CHECK THIS FIRST: COUNTRY DIFFERENCES */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5 border border-amber-500/30">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-amber-400" />
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Check This First: Is Your Benadryl Actually Diphenhydramine?
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-purple-200/80">
            The Benadryl brand doesn&apos;t contain the same drug in every country. The dog dose on this page is for
            diphenhydramine only.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Where you live</th>
                  <th className="py-3 px-4">What &ldquo;Benadryl&rdquo; often contains</th>
                  <th className="py-3 px-4">What to do</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {COUNTRY_CHECK_ROWS.map((row) => (
                  <tr key={row.country} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-bold text-white whitespace-nowrap">{row.country}</td>
                    <td className="py-3 px-4">{row.contains}</td>
                    <td className="py-3 px-4 text-brand-300 font-medium">{row.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs sm:text-sm font-bold text-amber-300">
            Rule of thumb: Read the active ingredients on the box, not the brand name.
          </p>
        </section>

        {/* HOW TO USE THE CALCULATOR */}
        <section className="mb-14 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Step-by-Step
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">How to Use the Calculator</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HOW_TO_USE_STEPS.map((item) => (
              <div key={item.step} className="glass-purple-card rounded-2xl p-6 space-y-2.5">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-brand-600/20 border border-brand-500/40 text-brand-300 font-black text-xs">
                  {item.step}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-purple-200/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* DOG BENADRYL DOSAGE CHART BY WEIGHT */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Dog Benadryl Dosage Chart by Weight</h2>
            <p className="text-xs sm:text-sm text-purple-200/75 mt-1">
              This chart uses about 1 mg per pound. Tablet amounts are rounded to the nearest quarter tablet that stays
              within the usual vet range.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Dog&apos;s weight</th>
                  <th className="py-3 px-4">Typical dose</th>
                  <th className="py-3 px-4">25 mg tablets</th>
                  <th className="py-3 px-4">Children&apos;s liquid (12.5 mg/5 mL)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {DOSAGE_CHART_ROWS.map((row) => (
                  <tr key={row.weight} className="hover:bg-purple-900/20 transition">
                    <td className="py-2.5 px-4 font-bold text-white whitespace-nowrap">{row.weight}</td>
                    <td className="py-2.5 px-4 font-extrabold text-brand-300">{row.dose}</td>
                    <td className="py-2.5 px-4">{row.tablets}</td>
                    <td className="py-2.5 px-4 font-semibold text-amber-300">{row.liquid}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-xs text-purple-200/80 space-y-1">
            <strong className="text-white block">Notes:</strong>
            <p>• Small dogs are easier to dose with a children&apos;s product. Check that it doesn&apos;t contain xylitol.</p>
            <p>• Liquid strengths vary. Always check the mg per mL on your bottle.</p>
            <p>• This is a typical dose per serving, not a daily total.</p>
          </div>
        </section>

        {/* HOW THE DOSE IS WORKED OUT & WHAT IT IS USED FOR */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-5 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">How the Dose Is Worked Out</h2>
            <div className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 font-mono text-xs text-brand-200 space-y-1">
              <p>Dose (mg) = weight (lb) × 1</p>
              <p>Dose (mg) = weight (kg) × 2.2</p>
              <p>Tablets = dose ÷ mg per tablet</p>
              <p>Liquid = dose ÷ mg per mL</p>
            </div>
            <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">
              <strong>Example:</strong> A 40 lb dog needs about 40 mg. With 25 mg tablets, that&apos;s 40 ÷ 25 = 1.6,
              so about 1½ tablets. With a 2.5 mg/mL liquid, it&apos;s 40 ÷ 2.5 = 16 mL.
            </p>
            <p className="text-xs text-purple-300/80 leading-relaxed">
              This 1 mg/lb rule sits at the low end of the vet range used in the Merck Veterinary Manual, which is why
              it&apos;s a common starting point.
            </p>
          </div>

          <div className="lg:col-span-7 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">What Benadryl Is Used for in Dogs</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-purple-800/60 font-bold">
                    <th className="py-2.5 px-4 text-emerald-300">Often helps with</th>
                    <th className="py-2.5 px-4 text-amber-300">Usually doesn&apos;t help much with</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-900/30 text-purple-200">
                  {USED_FOR_ROWS.map((r, i) => (
                    <tr key={i}>
                      <td className="py-2.5 px-4">{r.helps}</td>
                      <td className="py-2.5 px-4">{r.doesnt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* PRODUCTS TO AVOID & CONTRAINDICATIONS */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4 border border-rose-500/35">
            <h2 className="text-2xl font-black text-white">Products to Avoid</h2>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Before giving any Benadryl product to your dog, check the label for these:
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-rose-100">
              {PRODUCTS_TO_AVOID.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs sm:text-sm text-emerald-200">
              <strong>Safe choice to discuss with your vet:</strong> plain diphenhydramine, with nothing else active.
            </div>
          </div>

          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">
              Dogs That Shouldn&apos;t Take Benadryl Without a Vet&apos;s OK
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Ask your vet before giving Benadryl if your dog:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-purple-100">
              {CONTRAINDICATIONS.map((c) => (
                <li key={c} className="flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* SIDE EFFECTS AND OVERDOSE SIGNS */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-black text-white">Side Effects and Overdose Signs</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 font-bold">
                  <th className="py-3 px-4 text-amber-300">Common side effects</th>
                  <th className="py-3 px-4 text-rose-300">Signs of too much (call your vet)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {SIDE_EFFECT_ROWS.map((row, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 px-4">{row.common}</td>
                    <td className="py-2.5 px-4 text-rose-200">{row.overdose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-xs sm:text-sm text-rose-100 space-y-3">
            <p>
              🚨 Get emergency help now if your dog has facial swelling, fast-spreading hives, trouble breathing or
              collapses. Benadryl alone isn&apos;t enough for a severe allergic reaction. If your dog ate a lot of
              Benadryl, call your vet or a pet poison helpline straight away. In the US, ASPCA Animal Poison Control is
              on (888) 426-4435.
            </p>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-extrabold text-white bg-brand-600 hover:bg-brand-500 transition"
            >
              <span>Recalculate the Dose</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* WHY USE THIS CALCULATOR? */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-black text-white">Why Use This Calculator?</h2>
          <p className="text-sm text-purple-200/80">
            Most dosage charts assume you&apos;re in the US and holding a US box. This calculator is built for dog
            owners everywhere.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {WHY_USE_POINTS.map((p) => (
              <div key={p.title} className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1">
                <h3 className="text-sm font-bold text-brand-300">{p.title}</h3>
                <p className="text-xs text-purple-200/80 leading-relaxed">{p.desc}</p>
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
          <h2 className="text-2xl sm:text-4xl font-black text-white">Work Out Your Dog&apos;s Dose</h2>
          <p className="text-sm sm:text-base text-purple-200/80 max-w-xl mx-auto leading-relaxed">
            Have the label in hand? Enter your dog&apos;s weight and product strength to get a typical dose in seconds.
          </p>
          <div>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Calculate My Dog&apos;s Benadryl Dose</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-purple-300/75 pt-3 border-t border-purple-900/40 max-w-2xl mx-auto flex items-center justify-center gap-2">
            <Info className="w-4 h-4 text-brand-400 flex-shrink-0" />
            <span>
              This calculator gives general information only. It isn&apos;t veterinary advice or a diagnosis. Always
              confirm medicines and doses with your own vet.
            </span>
          </p>
        </section>
      </div>
    </div>
  );
}
