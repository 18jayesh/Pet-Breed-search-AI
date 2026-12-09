import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  DollarSign,
  Globe,
  HelpCircle,
  Shield,
} from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

const SEO_TITLE = 'Dog Surgery Cost Calculator: Estimate Your Vet Bill';
const SEO_DESCRIPTION =
  'How much does dog surgery cost? Use this dog surgery cost calculator to estimate spay, TPLO, dental and emergency surgery prices by size, location and clinic.';

const SURGERY_TYPES = [
  { id: 'spay', name: 'Spay (female)', low: 400, avg: 600, high: 800 },
  { id: 'neuter', name: 'Neuter (male)', low: 300, avg: 500, high: 700 },
  { id: 'dental', name: 'Dental cleaning (under anaesthesia)', low: 500, avg: 1100, high: 2000 },
  { id: 'lump', name: 'Lump or mass removal', low: 250, avg: 750, high: 1250 },
  { id: 'cherry-eye', name: 'Cherry eye repair (unilateral / bilateral)', low: 800, avg: 1000, high: 1200 },
  { id: 'foreign-body', name: 'Foreign body / gut blockage', low: 2000, avg: 3250, high: 4500 },
  { id: 'bloat', name: 'Bloat (GDV)', low: 2000, avg: 4750, high: 7500 },
  { id: 'tplo', name: 'Cruciate ligament (TPLO)', low: 3000, avg: 4500, high: 6000 },
  { id: 'ivdd', name: 'Spinal disc surgery (IVDD)', low: 2000, avg: 5000, high: 8000 },
];

const COUNTRIES = [
  { id: 'usa', name: 'United States (USA)', symbol: '$', code: 'USD', rate: 1.0 },
  { id: 'uk', name: 'United Kingdom (UK)', symbol: '£', code: 'GBP', rate: 0.78 },
  { id: 'canada', name: 'Canada', symbol: 'CA$', code: 'CAD', rate: 1.25 },
  { id: 'australia', name: 'Australia', symbol: 'A$', code: 'AUD', rate: 1.35 },
  { id: 'europe', name: 'Europe (Germany / Spain)', symbol: '€', code: 'EUR', rate: 0.72 },
  { id: 'brazil', name: 'Brazil', symbol: 'R$', code: 'BRL', rate: 2.1 },
  { id: 'mexico', name: 'Mexico', symbol: 'MX$', code: 'MXN', rate: 7.4 },
];

const HOW_TO_USE_STEPS = [
  {
    step: '01',
    title: 'Pick the surgery.',
    desc: 'Choose from common operations such as spay, neuter, dental, lump removal, cruciate repair, bloat or foreign body removal.',
  },
  {
    step: '02',
    title: "Enter your dog's weight.",
    desc: 'Bigger dogs need more anaesthetic, medicine and sometimes larger implants, so weight changes the price.',
  },
  {
    step: '03',
    title: 'Choose your country, timing and clinic type.',
    desc: 'Prices differ by country and region. Emergency and specialist surgery usually costs more.',
  },
  {
    step: '04',
    title: 'Add the extras.',
    desc: 'Tick items such as pre-op blood tests, X-rays, an overnight stay, take-home medicine and check-ups. Your estimate updates to show the full likely cost, not just the operation.',
  },
];

const PROCEDURE_USD_TABLE = [
  { surgery: 'Spay (female)', cost: '400–800' },
  { surgery: 'Neuter (male)', cost: '300–700' },
  { surgery: 'Dental cleaning (under anaesthesia)', cost: '500–2,000' },
  { surgery: 'Lump or mass removal', cost: '$250 for under 1 cm, up to $1,250+ for over 10 cm' },
  { surgery: 'Cherry eye repair', cost: 'Unilateral $800; Bilateral $1,200' },
  { surgery: 'Foreign body / gut blockage', cost: '$2,000–4,500' },
  { surgery: 'Bloat (GDV)', cost: '2,000–7,500' },
  { surgery: 'Cruciate ligament (TPLO)', cost: '$3,000 to $6,000' },
  { surgery: 'Spinal disc surgery (IVDD)', cost: '$2,000–8,000' },
];

const INTERNATIONAL_EXAMPLES = [
  {
    label: 'UK (charity hospital):',
    desc: 'The fixed cost of TPLO surgery is £2019. If X-rays have not previously been performed at an Animal Trust clinic, an additional charge of £419 will apply.',
  },
  {
    label: 'UK (specialist referral centre):',
    desc: 'TPLO is priced by weight: £4,900, £5,050 and £5,650 for dogs under 10 kg, 10–40 kg and over 40 kg.',
  },
  {
    label: 'Canada (veterinary teaching hospital):',
    desc: 'IVDD 6500-7500; IVDD (out of hours) 8500-9500; TPLO $5100.00 (CAD).',
  },
  {
    label: 'Canada (spay/neuter):',
    desc: 'In general, spaying or neutering a dog will cost between $200 and $500 in Canada, though you may be able to find a free or subsidized clinic.',
  },
  {
    label: 'Europe (Germany):',
    desc: 'A total cruciate ligament surgery, including exams, anaesthesia and aftercare, is estimated at €1,500 – €3,000.',
  },
];

const COST_FACTORS = [
  { title: 'Type of surgery', desc: 'Bone, joint and spine operations take longer and often need implants.' },
  { title: "Your dog's size", desc: 'Heavier dogs need more anaesthetic and medicine. Some clinics charge by weight band.' },
  { title: 'Where you live', desc: 'City clinics usually charge more than rural ones.' },
  { title: 'General vet vs specialist', desc: 'Board-certified surgeons and referral hospitals often cost more, but they handle complex cases.' },
  { title: 'Emergency timing', desc: 'Night, weekend and holiday surgery usually carries an extra fee.' },
  { title: "Your dog's age and health", desc: 'Older dogs or dogs with other health problems may need more tests and closer monitoring.' },
  { title: 'Complications', desc: 'Extra time in hospital or a second operation adds to the bill.' },
];

const QUOTE_INCLUDED_VS_EXTRA = [
  { included: 'Pre-surgery exam', extra: 'Pre-anaesthetic blood tests' },
  { included: 'Anaesthesia and monitoring', extra: 'X-rays, CT or other imaging' },
  { included: 'The operation itself', extra: 'Overnight hospital stays' },
  { included: 'IV fluids', extra: 'Extra pain relief and take-home medicine' },
  { included: 'Implants (for orthopaedic surgery)', extra: 'Re-check visits and follow-up X-rays' },
  { included: 'Short recovery monitoring', extra: 'Physiotherapy and treatment of complications' },
];

const PLANNED_VS_EMERGENCY = [
  {
    aspect: 'Examples',
    planned: 'Spay, neuter, dental, lump removal, most knee repairs',
    emergency: 'Bloat, gut blockage, hit-by-car injuries',
  },
  {
    aspect: 'Timing',
    planned: 'Booked ahead, in normal hours',
    emergency: 'Often at night or on weekends',
  },
  {
    aspect: 'Price',
    planned: 'Base price',
    emergency: 'Usually higher, with an out-of-hours fee',
  },
  {
    aspect: 'Time to compare quotes',
    planned: 'Yes',
    emergency: 'Usually not',
  },
  {
    aspect: 'Example surcharge',
    planned: '—',
    emergency: 'One UK referral hospital adds £510 for out-of-hours surgery between 8 pm and 8 am',
  },
];

const PAYMENT_WAYS = [
  {
    title: 'Pet insurance:',
    desc: 'Many policies reimburse 70%–90% of covered costs after the deductible. Most insurers pay the owner, so you typically pay upfront and wait for reimbursement. The cover usually doesn\'t include conditions your dog had before you bought the policy.',
  },
  {
    title: 'Direct insurer billing:',
    desc: 'Some clinics, particularly in Australia, can claim directly from eligible insurers, so you pay only the gap.',
  },
  {
    title: 'Vet payment plans and financing:',
    desc: 'Many clinics offer instalments or work with pet-finance providers.',
  },
  {
    title: 'Low-cost and charity clinics:',
    desc: 'Animal charities, shelters and teaching hospitals often offer lower prices for routine and some major surgeries.',
  },
  {
    title: 'An emergency fund:',
    desc: 'Putting a little aside each month means a surprise bill is less of a shock.',
  },
];

const VET_QUESTIONS = [
  'Can I have a written, itemised estimate?',
  'Does the price include blood tests, X-rays and medicine?',
  'How many nights will my dog stay in hospital?',
  'What would cost extra if there are complications?',
  'Are there other treatment options, and what do they cost?',
  'Do you offer payment plans or bill my insurer directly?',
  'How many check-ups will my dog need afterwards?',
];

const WHY_USE_POINTS = [
  {
    title: 'It shows the full picture.',
    desc: 'Add blood tests, X-rays, hospital stays and medicine to see the likely total, not just the headline price.',
  },
  {
    title: 'It adjusts for your dog.',
    desc: 'Weight-based pricing reflects how size changes anaesthesia, medicine and implant costs.',
  },
  {
    title: 'It works for your country.',
    desc: 'Choose where you live to see a range in your local currency.',
  },
  {
    title: 'It separates planned from emergency costs.',
    desc: 'See how timing and clinic type change the bill before you decide.',
  },
  {
    title: "It's based on published prices.",
    desc: 'The ranges come from real vet price lists and recognised pet-care sources, not guesswork.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'How much does dog surgery cost on average?',
    answer:
      "There's no single average, because surgeries vary so much. Routine operations like a spay usually cost a few hundred dollars. Knee, spine or emergency stomach surgery often costs several thousand.",
  },
  {
    question: "Why is my vet's quote higher than the calculator's estimate?",
    answer:
      "Your vet knows your dog's exact condition, size and health. Local prices, specialist care, extra tests or a longer hospital stay can all raise the price above a general guide range.",
  },
  {
    question: 'Is emergency dog surgery more expensive?',
    answer:
      'Usually, yes. Out-of-hours surgery often carries an extra fee, and emergencies tend to need more tests, monitoring and hospital time.',
  },
  {
    question: 'Does pet insurance cover dog surgery?',
    answer:
      "Many accident and illness policies cover surgery, minus your excess or deductible. Pre-existing conditions and waiting periods often aren't covered, so check your policy before your dog's operation.",
  },
  {
    question: 'Why does a bigger dog cost more to operate on?',
    answer:
      'Larger dogs need more anaesthetic, more medicine and sometimes bigger implants. Some clinics also charge by weight band, especially for spays and orthopaedic surgery.',
  },
  {
    question: "What can I do if I can't afford my dog's surgery?",
    answer:
      'Ask your vet about payment plans, lower-cost treatment options or a referral to a charity or teaching hospital. Many animal welfare groups also run low-cost clinics for routine operations.',
  },
  {
    question: 'How long does recovery take after major dog surgery?',
    answer:
      'It depends on the operation. A spay may need about two weeks of rest, while knee surgery such as TPLO typically needs about eight to 12 weeks and requires strict activity restriction with pain management. Budget for check-up visits during this time.',
  },
];

export default function DogSurgeryCostCalculatorPage() {
  const [surgeryId, setSurgeryId] = useState('tplo');
  const [unit, setUnit] = useState('lb'); // 'lb' | 'kg'
  const [weight, setWeight] = useState(55);
  const [countryId, setCountryId] = useState('usa');
  const [timing, setTiming] = useState('planned'); // 'planned' | 'emergency'
  const [clinicType, setClinicType] = useState('general'); // 'general' | 'specialist'

  const [extraBlood, setExtraBlood] = useState(true);
  const [extraImaging, setExtraImaging] = useState(false);
  const [extraOvernight, setExtraOvernight] = useState(false);
  const [extraMeds, setExtraMeds] = useState(true);
  const [extraRechecks, setExtraRechecks] = useState(false);
  const [insurancePct, setInsurancePct] = useState(80);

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

  const surgery = SURGERY_TYPES.find((s) => s.id === surgeryId) || SURGERY_TYPES[0];
  const country = COUNTRIES.find((c) => c.id === countryId) || COUNTRIES[0];

  const estimate = useMemo(() => {
    const weightLb = unit === 'lb' ? weight : weight * 2.20462;
    let weightMult = 1.0;
    if (weightLb < 20) weightMult = 0.88;
    else if (weightLb <= 50) weightMult = 1.0;
    else if (weightLb <= 90) weightMult = 1.15;
    else weightMult = 1.3;

    const timingMult = timing === 'emergency' ? 1.35 : 1.0;
    const clinicMult = clinicType === 'specialist' ? 1.35 : 1.0;
    const combinedMult = weightMult * timingMult * clinicMult;

    let extrasLowUsd = 0;
    let extrasAvgUsd = 0;
    let extrasHighUsd = 0;

    if (extraBlood) {
      extrasLowUsd += 95;
      extrasAvgUsd += 150;
      extrasHighUsd += 220;
    }
    if (extraImaging) {
      extrasLowUsd += 180;
      extrasAvgUsd += 300;
      extrasHighUsd += 500;
    }
    if (extraOvernight) {
      extrasLowUsd += 200;
      extrasAvgUsd += 380;
      extrasHighUsd += 650;
    }
    if (extraMeds) {
      extrasLowUsd += 45;
      extrasAvgUsd += 85;
      extrasHighUsd += 140;
    }
    if (extraRechecks) {
      extrasLowUsd += 60;
      extrasAvgUsd += 120;
      extrasHighUsd += 200;
    }

    const toLocal = (usd) => Math.round(usd * country.rate);

    const low = toLocal(surgery.low * combinedMult + extrasLowUsd);
    const avg = toLocal(surgery.avg * combinedMult + extrasAvgUsd);
    const high = toLocal(surgery.high * combinedMult + extrasHighUsd);
    const baseAvg = toLocal(surgery.avg * combinedMult);
    const extrasAvg = toLocal(extrasAvgUsd);

    const insurancePayout = Math.round(avg * (insurancePct / 100));
    const outOfPocket = avg - insurancePayout;

    return { low, avg, high, baseAvg, extrasAvg, insurancePayout, outOfPocket };
  }, [
    surgery,
    country,
    unit,
    weight,
    timing,
    clinicType,
    extraBlood,
    extraImaging,
    extraOvernight,
    extraMeds,
    extraRechecks,
    insurancePct,
  ]);

  const scrollToCalculator = () => {
    calculatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleEstimateClick = () => {
    setHighlightResult(true);
    resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(() => setHighlightResult(false), 900);
  };

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/dog-surgery-cost-calculator"
          title="Dog Surgery Cost Calculator: How Much Will Your Dog's Operation Cost?"
          category="Costs & Planning"
          badge="Size • Location • Clinic"
          description="Has your vet said your dog needs an operation? Use the What Is My Pet Breed dog surgery cost calculator to get a realistic price range before you talk money with your clinic. Choose the surgery, your dog's size and where you live, and see a low-to-high estimate with a breakdown of what makes up the bill."
        />

        {/* Workstation Grid */}
        <div
          id="dog-surgery-calculator-workstation"
          ref={calculatorRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-14 scroll-mt-24"
        >
          {/* Controls */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-amber-400" />
                <span>Surgery, Weight &amp; Clinic Details</span>
              </h2>
            </div>

            {/* Surgery Type */}
            <div className="space-y-1.5">
              <label htmlFor="dog-surgery-select" className="text-xs font-semibold text-purple-200 block">
                Surgery type
              </label>
              <select
                id="dog-surgery-select"
                value={surgeryId}
                onChange={(e) => setSurgeryId(e.target.value)}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white"
              >
                {SURGERY_TYPES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Weight + Country */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="dog-surgery-weight" className="text-xs font-semibold text-purple-200">
                    Dog&apos;s weight
                  </label>
                  <div className="inline-flex rounded-lg bg-themeDark-950 border border-purple-800/60 p-0.5 text-[11px] font-bold">
                    {['lb', 'kg'].map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => {
                          if (u !== unit) {
                            setWeight(
                              u === 'lb'
                                ? Math.max(2, Math.round(weight * 2.20462))
                                : Math.max(1, Math.round(weight * 0.453592))
                            );
                            setUnit(u);
                          }
                        }}
                        className={`px-2 py-0.5 rounded ${
                          unit === u ? 'bg-amber-400 text-slate-950' : 'text-purple-300'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id="dog-surgery-weight"
                  type="number"
                  min="1"
                  max="220"
                  value={weight}
                  onChange={(e) => setWeight(Math.max(1, parseFloat(e.target.value) || 1))}
                  className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-3.5 py-2 text-xs text-white font-bold"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="dog-surgery-country" className="text-xs font-semibold text-purple-200 block">
                  Country
                </label>
                <select
                  id="dog-surgery-country"
                  value={countryId}
                  onChange={(e) => setCountryId(e.target.value)}
                  className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-3.5 py-2 text-xs text-white"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Timing & Clinic */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-purple-200 block">Timing</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'planned', label: 'Planned' },
                    { id: 'emergency', label: 'Emergency' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTiming(t.id)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                        timing === t.id
                          ? 'bg-amber-400 text-slate-950 border-amber-300'
                          : 'bg-themeDark-950 text-purple-300 border-purple-900'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-purple-200 block">Clinic Type</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'general', label: 'General vet' },
                    { id: 'specialist', label: 'Specialist' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setClinicType(c.id)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                        clinicType === c.id
                          ? 'bg-amber-400 text-slate-950 border-amber-300'
                          : 'bg-themeDark-950 text-purple-300 border-purple-900'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Extras */}
            <div className="pt-2 border-t border-purple-900/40 space-y-2">
              <span className="text-xs font-semibold text-white block">Add the extras</span>
              {[
                { checked: extraBlood, set: setExtraBlood, label: 'Pre-op blood tests', usd: 150 },
                { checked: extraImaging, set: setExtraImaging, label: 'X-rays, CT or imaging', usd: 300 },
                { checked: extraOvernight, set: setExtraOvernight, label: 'Overnight hospital stay', usd: 380 },
                { checked: extraMeds, set: setExtraMeds, label: 'Take-home medicine & pain relief', usd: 85 },
                { checked: extraRechecks, set: setExtraRechecks, label: 'Follow-up check-ups', usd: 120 },
              ].map((item) => (
                <label
                  key={item.label}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-themeDark-950/70 border border-purple-900/40 cursor-pointer text-xs text-purple-200"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => item.set(e.target.checked)}
                      className="accent-amber-400 rounded"
                    />
                    <span>{item.label}</span>
                  </span>
                  <span className="text-amber-300 font-bold">
                    +{country.symbol}
                    {Math.round(item.usd * country.rate).toLocaleString()}
                  </span>
                </label>
              ))}
            </div>

            <button
              type="button"
              onClick={handleEstimateClick}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-sm font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/25 transition"
            >
              <span>Estimate My Dog&apos;s Surgery Cost</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Results */}
          <div ref={resultRef} className="lg:col-span-6 space-y-6">
            <div
              className={`glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border transition-all duration-300 shadow-2xl ${
                highlightResult ? 'border-amber-300 ring-2 ring-amber-400/50' : 'border-emerald-500/40'
              }`}
            >
              <span className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                Low-to-High Surgery Estimate ({country.code})
              </span>

              <div className="my-4">
                <span className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-teal-300 to-cyan-200">
                  {country.symbol}
                  {estimate.low.toLocaleString()} – {country.symbol}
                  {estimate.high.toLocaleString()}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-purple-200/85 mb-4">
                Estimated midpoint:{' '}
                <strong className="text-white">
                  {country.symbol}
                  {estimate.avg.toLocaleString()} {country.code}
                </strong>{' '}
                ({timing} • {clinicType === 'specialist' ? 'Specialist' : 'General vet'})
              </p>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-purple-900/40 text-xs">
                <div>
                  <span className="text-purple-400 block font-bold">Operation &amp; Size Base (Est):</span>
                  <span className="text-white text-base font-bold">
                    {country.symbol}
                    {estimate.baseAvg.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-purple-400 block font-bold">Selected Extras (Est):</span>
                  <span className="text-white text-base font-bold">
                    {country.symbol}
                    {estimate.extrasAvg.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Pet Insurance */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Pet Insurance Reimbursement Projection</span>
              </h3>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center text-purple-200 font-semibold">
                  <span>Reimbursement Rate (after deductible):</span>
                  <span className="text-emerald-300 font-black">{insurancePct}%</span>
                </div>
                <input
                  aria-label="Pet Insurance Reimbursement Percentage"
                  type="range"
                  min="50"
                  max="90"
                  step="10"
                  value={insurancePct}
                  onChange={(e) => setInsurancePct(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
                />
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                    <span className="text-emerald-400 font-bold block mb-1">Insurance Pays (Est):</span>
                    <span className="text-white text-lg font-black">
                      {country.symbol}
                      {estimate.insurancePayout.toLocaleString()}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                    <span className="text-amber-400 font-bold block mb-1">Your Out-of-Pocket:</span>
                    <span className="text-white text-lg font-black">
                      {country.symbol}
                      {estimate.outOfPocket.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SHORT ANSWER */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-black text-white">How Much Does Dog Surgery Cost? The Short Answer</h2>
          <p className="text-sm sm:text-base text-purple-200/85 leading-relaxed">
            Dog surgery can cost anything from a few hundred to many thousands of dollars. A routine spay or neuter sits
            at the low end. Knee, spine and emergency stomach surgery sit at the high end. As one example, a cruciate
            (knee) repair called TPLO often ranges from $3,000 to $6,000, depending on your location, your dog&apos;s
            size, and anesthesia needs.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 text-purple-100">
              Routine surgeries such as spay, neuter and small lump removal usually cost hundreds.
            </div>
            <div className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 text-purple-100">
              Orthopaedic and internal surgeries usually cost thousands.
            </div>
            <div className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 text-purple-100">
              Emergencies, specialists and big dogs all push the price up.
            </div>
          </div>
        </section>

        {/* HOW TO USE */}
        <section className="mb-14 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-black text-white">How to Use the Dog Surgery Cost Estimator</h2>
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

        {/* TYPICAL DOG SURGERY COSTS TABLE */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Typical Dog Surgery Costs by Procedure</h2>
            <p className="text-xs sm:text-sm text-purple-200/75 mt-1">
              These are guide ranges in US dollars from published vet and pet-care sources. Your vet&apos;s price may
              be higher or lower.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Surgery</th>
                  <th className="py-3 px-4">Typical cost (USD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {PROCEDURE_USD_TABLE.map((row) => (
                  <tr key={row.surgery} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-bold text-white">{row.surgery}</td>
                    <td className="py-3 px-4 font-semibold text-emerald-300">{row.cost}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* INTERNATIONAL COSTS & FACTORS */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4">
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-amber-400" />
              <h2 className="text-2xl font-black text-white">What Dog Surgery Costs in the UK, Canada and Europe</h2>
            </div>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Prices change a lot from country to country, and even between clinics in the same city. Here are some
              published examples:
            </p>
            <div className="space-y-3">
              {INTERNATIONAL_EXAMPLES.map((ex) => (
                <div
                  key={ex.label}
                  className="p-3.5 rounded-xl bg-themeDark-950/75 border border-purple-900/40 text-xs sm:text-sm"
                >
                  <strong className="text-amber-300">{ex.label}</strong>{' '}
                  <span className="text-purple-100">{ex.desc}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-purple-300/80">
              The calculator adjusts for your country, so you see a range that makes sense where you live.
            </p>
          </div>

          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">What Makes Dog Surgery Cost More or Less?</h2>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Two dogs having the same operation can get very different bills. These are the main reasons:
            </p>
            <div className="space-y-2.5">
              {COST_FACTORS.map((f) => (
                <div
                  key={f.title}
                  className="p-3.5 rounded-xl bg-themeDark-950/75 border border-purple-900/40 text-xs sm:text-sm"
                >
                  <strong className="text-amber-300">{f.title}:</strong>{' '}
                  <span className="text-purple-100">{f.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WHAT'S INCLUDED & PLANNED VS EMERGENCY */}
        <section className="space-y-8 mb-14">
          <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                What&apos;s Usually Included in a Surgery Quote (and What Isn&apos;t)
              </h2>
              <p className="text-xs sm:text-sm text-purple-200/75 mt-1">
                A low quote isn&apos;t always cheaper in the end. Check what&apos;s covered.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-purple-800/60 font-bold">
                    <th className="py-3 px-4 text-emerald-300">Often included</th>
                    <th className="py-3 px-4 text-amber-300">Often extra</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-900/30 text-purple-200">
                  {QUOTE_INCLUDED_VS_EXTRA.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-4">{row.included}</td>
                      <td className="py-2.5 px-4">{row.extra}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <p className="text-xs sm:text-sm text-purple-200/80">
                Every clinic packages its prices differently, so always ask for an itemised estimate.
              </p>
              <button
                type="button"
                onClick={scrollToCalculator}
                className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 transition"
              >
                <span>Get My Full Surgery Estimate</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-black text-white">Planned vs Emergency Surgery Costs</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                    <th className="py-3 px-4">Comparison</th>
                    <th className="py-3 px-4 text-emerald-300">Planned surgery</th>
                    <th className="py-3 px-4 text-rose-300">Emergency surgery</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-900/30 text-purple-200">
                  {PLANNED_VS_EMERGENCY.map((row) => (
                    <tr key={row.aspect}>
                      <td className="py-3 px-4 font-bold text-white whitespace-nowrap">{row.aspect}</td>
                      <td className="py-3 px-4">{row.planned}</td>
                      <td className="py-3 px-4">{row.emergency}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs sm:text-sm text-purple-200/80">
              If your dog&apos;s surgery isn&apos;t urgent, you have time to compare quotes, check your insurance and
              plan payment.
            </p>
          </div>
        </section>

        {/* WAYS TO PAY & QUESTIONS TO ASK */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">Ways to Pay for Your Dog&apos;s Surgery</h2>
            <div className="space-y-3">
              {PAYMENT_WAYS.map((w) => (
                <div
                  key={w.title}
                  className="p-3.5 rounded-xl bg-themeDark-950/75 border border-purple-900/40 text-xs sm:text-sm"
                >
                  <strong className="text-emerald-300">{w.title}</strong>{' '}
                  <span className="text-purple-100">{w.desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">Questions to Ask Your Vet Before You Say Yes</h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-purple-100">
              {VET_QUESTIONS.map((q) => (
                <li key={q} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* WHY USE THIS CALCULATOR */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Why Use the What Is My Pet Breed Vet Surgery Cost Calculator?
          </h2>
          <p className="text-sm text-purple-200/80">
            A vet bill can be a shock, especially when you&apos;re already worried about your dog. This tool helps you go
            into the conversation prepared.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {WHY_USE_POINTS.map((p) => (
              <div key={p.title} className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1">
                <h3 className="text-sm font-bold text-amber-300">{p.title}</h3>
                <p className="text-xs text-purple-200/80 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-purple-300/75">
            This calculator gives estimates only. It isn&apos;t a vet quote or medical advice. Always ask your vet for a
            written estimate for your dog.
          </p>
        </section>

        {/* FAQ */}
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
          <h2 className="text-2xl sm:text-4xl font-black text-white">
            Plan for Your Dog&apos;s Surgery With Confidence
          </h2>
          <p className="text-sm sm:text-base text-purple-200/80 max-w-xl mx-auto leading-relaxed">
            Know the likely cost before you sign anything. Get a free estimate in under a minute, then take it to your
            vet.
          </p>
          <div>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/25 transition"
            >
              <span>Estimate My Dog&apos;s Surgery Cost Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
