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
  Stethoscope,
} from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

const SEO_TITLE = 'Cat Surgery Cost Calculator: Hernia, Tumor, Knee & Heart';
const SEO_DESCRIPTION =
  'How much does cat surgery cost? Estimate hernia surgery, tumor removal, knee and heart surgery costs in the USA, UK, Canada, Australia, Spain, Brazil and Mexico.';

const COUNTRIES = [
  { id: 'usa', name: 'United States (USA)', symbol: '$', code: 'USD', rate: 1.0 },
  { id: 'uk', name: 'United Kingdom (UK)', symbol: '£', code: 'GBP', rate: 0.78 },
  { id: 'canada', name: 'Canada', symbol: 'CA$', code: 'CAD', rate: 1.28 },
  { id: 'australia', name: 'Australia', symbol: 'A$', code: 'AUD', rate: 1.38 },
  { id: 'spain', name: 'Spain', symbol: '€', code: 'EUR', rate: 0.68 },
  { id: 'brazil', name: 'Brazil', symbol: 'R$', code: 'BRL', rate: 2.15 },
  { id: 'mexico', name: 'Mexico', symbol: 'MX$', code: 'MXN', rate: 7.5 },
];

const PROCEDURES = [
  {
    id: 'umbilical-hernia',
    name: 'Umbilical Hernia Repair',
    category: 'Hernia Repair',
    low: 300,
    avg: 450,
    high: 600,
    description: 'Belly-button area hernia often found in kittens; simplest repair and sometimes done during spay/neuter.',
  },
  {
    id: 'inguinal-perineal-hernia',
    name: 'Inguinal or Perineal Hernia Repair',
    category: 'Hernia Repair',
    low: 450,
    avg: 725,
    high: 1000,
    description: 'Moderate groin or rear-area muscle wall repair; cost rises if organs or intestines are trapped.',
  },
  {
    id: 'diaphragmatic-hernia',
    name: 'Diaphragmatic Hernia Repair',
    category: 'Hernia Repair',
    low: 2000,
    avg: 2500,
    high: 3000,
    description: 'Chest-area trauma surgery requiring close respiratory and anesthesia monitoring.',
  },
  {
    id: 'skin-tumor',
    name: 'Small Skin Tumor Removal',
    category: 'Tumor Removal',
    low: 500,
    avg: 950,
    high: 1500,
    description: 'Removal of small cutaneous or fatty lumps under the skin.',
  },
  {
    id: 'internal-tumor',
    name: 'Internal or Complex Tumor Removal',
    category: 'Tumor Removal',
    low: 2000,
    avg: 3600,
    high: 5500,
    description: 'Complex or internal mass excision often involving specialist surgery, imaging, and hospital care.',
  },
  {
    id: 'knee-surgery',
    name: 'Knee Surgery (Luxating Patella, One Knee)',
    category: 'Orthopedic / Knee',
    low: 1500,
    avg: 2500,
    high: 3500,
    description: 'Orthopedic stabilization for a slipping kneecap or torn cruciate ligament.',
  },
  {
    id: 'heart-surgery',
    name: 'Heart Surgery (e.g. PDA Closure)',
    category: 'Cardiology / Specialist',
    low: 2000,
    avg: 5500,
    high: 10000,
    description: 'Specialist veterinary cardiology procedure such as closing a patent ductus arteriosus (PDA).',
  },
  {
    id: 'spay-neuter',
    name: 'Spay / Neuter',
    category: 'Routine',
    low: 200,
    avg: 300,
    high: 400,
    description: 'Routine sterilization surgery (ovariohysterectomy or castration).',
  },
  {
    id: 'dental-extractions',
    name: 'Dental Surgery with Extractions',
    category: 'Dental & Oral',
    low: 600,
    avg: 1250,
    high: 2200,
    description: 'Ultrasonic cleaning, dental X-rays, and surgical tooth extractions under anesthesia.',
  },
  {
    id: 'foreign-body',
    name: 'Gastrointestinal Foreign Body Removal',
    category: 'Emergency / Critical',
    low: 1600,
    avg: 3200,
    high: 5500,
    description: 'Emergency abdominal surgery to remove ingested strings, hair ties, or objects.',
  },
  {
    id: 'bladder-stones',
    name: 'Cystotomy (Bladder Stone Removal)',
    category: 'Urological',
    low: 1200,
    avg: 2400,
    high: 3800,
    description: 'Bladder surgery to remove stones causing pain or urinary obstruction.',
  },
];

const CLINIC_TIERS = [
  { id: 'standard', name: 'General Veterinary Practice', multiplier: 1.0, desc: 'Standard community clinic' },
  { id: 'lowcost', name: 'Non-Profit / Low-Cost Clinic', multiplier: 0.65, desc: 'Subsidized routine & shelter clinic' },
  { id: 'specialist', name: 'Specialist Referral Hospital', multiplier: 1.4, desc: 'Board-certified surgeons & cardiology' },
  { id: 'emergency', name: '24/7 Emergency Clinic', multiplier: 1.65, desc: 'Urgent after-hours & intensive monitoring' },
];

const US_PRICE_TABLE = [
  { surgery: 'Spay / neuter', range: '$200 – $400', complexity: 'Routine' },
  { surgery: 'Umbilical hernia repair', range: '$300 – $600', complexity: 'Low' },
  { surgery: 'Inguinal or perineal hernia repair', range: '$450 – $1,000', complexity: 'Moderate' },
  { surgery: 'Small skin tumor removal', range: '$500 – $1,500', complexity: 'Low to moderate' },
  { surgery: 'Internal or complex tumor removal', range: 'Up to $5,000+', complexity: 'High' },
  { surgery: 'Knee surgery (luxating patella, one knee)', range: '$1,500 – $3,500', complexity: 'High' },
  { surgery: 'Diaphragmatic hernia repair', range: '$2,000 – $3,000', complexity: 'High' },
  { surgery: 'Heart surgery (e.g. PDA closure)', range: '$2,000 – $10,000', complexity: 'Specialist' },
];

const HOW_TO_USE_STEPS = [
  {
    step: '01',
    title: 'Pick the surgery type.',
    desc: 'Choose hernia repair, tumor removal, knee surgery, heart surgery or another common procedure.',
  },
  {
    step: '02',
    title: 'Select your country.',
    desc: 'Prices differ a lot between the USA, UK, Canada, Australia, Spain, Brazil and Mexico.',
  },
  {
    step: '03',
    title: "Add your cat's details.",
    desc: 'Age, weight and general health can change anesthesia needs and pre-surgery tests.',
  },
  {
    step: '04',
    title: 'Choose the clinic type.',
    desc: 'A general vet usually costs less than a specialist referral hospital or an emergency clinic.',
  },
  {
    step: '05',
    title: 'Add the extras.',
    desc: 'Include bloodwork, X-rays, overnight stays and medications if your vet has mentioned them.',
  },
  {
    step: '06',
    title: 'Review your estimate.',
    desc: "You'll see a low-to-high range and a breakdown of where the money goes.",
  },
];

const SURGERY_BILL_ITEMS = [
  'Consultation and physical exam',
  'Pre-anesthetic bloodwork',
  'X-rays, ultrasound or other imaging',
  'General anesthesia and monitoring',
  'The surgery itself',
  'IV fluids and catheter',
  'Pain relief and antibiotics',
  'Hospital stay or overnight care',
  'Biopsy or lab tests on removed tissue',
  'Cone (e-collar) and home-care supplies',
  'Follow-up visits and stitch removal',
];

const COST_FACTORS = [
  {
    title: 'Type of surgery',
    desc: 'Chest, heart and bone surgery need more time, skill and equipment than skin or hernia repairs.',
  },
  {
    title: 'Your location',
    desc: 'City clinics usually charge more than rural ones. Prices also vary widely between countries.',
  },
  {
    title: 'Clinic type',
    desc: 'Specialist and university hospitals cost more, but they handle complex cases a general vet may refer out.',
  },
  {
    title: 'Emergency vs planned',
    desc: 'After-hours and emergency surgery adds urgent-care fees and intensive monitoring.',
  },
  {
    title: "Your cat's age and health",
    desc: 'Senior cats or cats with kidney, heart or thyroid issues may need extra tests and closer anesthesia monitoring.',
  },
  {
    title: 'Complications',
    desc: 'Infection, trapped organs or a longer hospital stay can raise the final bill.',
  },
];

const OUTSIDE_USA_COUNTRIES = [
  {
    country: 'United Kingdom',
    desc: 'Prices are in pounds (£). Many practices publish fixed prices for routine surgery, and insurance claims for tumour removal often run into four figures.',
  },
  {
    country: 'Canada',
    desc: 'Costs are often close to US levels when converted, with higher prices in big cities.',
  },
  {
    country: 'Australia',
    desc: 'Prices are in AUD. Costs vary by state, and "desexing" is the local term for spay and neuter.',
  },
  {
    country: 'Spain',
    desc: 'Prices in euros are often lower than in the UK, but specialist surgery still costs much more than routine procedures.',
  },
  {
    country: 'Brazil and Mexico',
    desc: 'Local prices are usually lower in absolute terms, but specialist hospitals in large cities charge noticeably more than neighbourhood clinics.',
  },
];

const VET_QUESTIONS = [
  'Can I have a written, itemized estimate?',
  'What is the low-end and high-end price if something changes during surgery?',
  'Are bloodwork, X-rays and medications included?',
  'Will my cat need to stay overnight?',
  'Will removed tissue be sent to a lab, and what does that cost?',
  'How many follow-up visits are included?',
  'Do you offer payment plans?',
];

const MANAGE_COST_TIPS = [
  {
    title: 'Ask for an itemized estimate.',
    desc: 'It shows which items are essential now and which can wait.',
  },
  {
    title: 'Check your pet insurance.',
    desc: "Many policies cover hernia, tumor and knee surgery if the condition isn't pre-existing.",
  },
  {
    title: 'Ask about payment plans.',
    desc: 'Some clinics and third-party lenders let you spread the cost.',
  },
  {
    title: 'Look into charities and vet schools.',
    desc: 'Animal welfare groups and university hospitals sometimes offer lower-cost care.',
  },
  {
    title: "Don't delay.",
    desc: 'A small hernia or lump is usually cheaper to treat early than as an emergency.',
  },
];

const WHY_USE_POINTS = [
  {
    title: 'Covers the surgeries people search for most.',
    desc: 'Hernia, tumor, knee and heart surgery are all in one place.',
  },
  {
    title: 'Built for seven countries.',
    desc: 'You get ranges that reflect where you actually live.',
  },
  {
    title: 'Shows the full picture.',
    desc: 'It includes common extras like bloodwork, imaging and aftercare, not just the operation.',
  },
  {
    title: 'Helps you ask better questions.',
    desc: 'Walk into the clinic knowing what a fair range looks like.',
  },
];

const FAQ_ITEMS = [
  {
    question: '1. What is the average cost of surgery for a cat?',
    answer:
      'In the USA, the cost of most cat surgeries ranges between $500 and $5,000. Routine procedures, such as neutering, cost a few hundred dollars. Specialized surgeries—like those involving the heart or complex orthopedic work—can cost upwards of $5,000.',
  },
  {
    question: '2. How much does hernia surgery for a cat cost?',
    answer:
      'The cost of hernia surgery for a cat typically ranges from $200 to $2,000 or more. A simple umbilical hernia in a kitten falls at the lower end of this spectrum. A diaphragmatic hernia (often resulting from an injury) is the most expensive, frequently costing between $2,000 and $3,000.',
  },
  {
    question: '3. Is a hernia in a cat an emergency?',
    answer:
      'Not always. Many small hernias are stable and can be repaired through a scheduled surgery. However, if the lump becomes hard, painful, or swollen—or if your cat stops eating or begins vomiting—consult a veterinarian immediately. Trapped organs require urgent medical attention.',
  },
  {
    question: '4. Why is the removal of a tumor in a cat so expensive?',
    answer:
      'The cost covers anesthesia, the time spent on the surgery, pain relief, and often laboratory testing of the tumor. Large or internal tumors may require more extensive surgery, diagnostic imaging, and sometimes the involvement of a specialist, all of which increase the cost.',
  },
  {
    question: '5. Does pet insurance cover surgery for cats?',
    answer:
      'Many accident and illness insurance policies cover procedures such as hernia repair, tumor removal, and knee surgery. Pre-existing conditions and waiting periods are generally excluded, so be sure to check your policy details before scheduling any procedure.',
  },
  {
    question: '6. How accurate is a cat surgery cost calculator?',
    answer:
      'It provides a realistic price range based on typical costs; it is not a fixed quote. The specific needs of your cat will only become clear following a veterinary examination, so always ask your veterinarian for a written estimate.',
  },
  {
    question: '7. How long does recovery take after cat surgery?',
    answer:
      'Simple procedures often require a recovery period of 10 to 14 days. Knee and other orthopedic surgeries may require 6 to 8 weeks or longer, during which jumping must be restricted. Your veterinarian will provide a recovery plan tailored to your cat.',
  },
];

export default function CatSurgeryCostCalculatorPage() {
  const [selectedProcId, setSelectedProcId] = useState('umbilical-hernia');
  const [countryId, setCountryId] = useState('usa');
  const [clinicTier, setClinicTier] = useState('standard');
  const [ageStage, setAgeStage] = useState('adult'); // 'kitten' | 'adult' | 'senior'
  const [healthStatus, setHealthStatus] = useState('healthy'); // 'healthy' | 'complex'

  // Itemized add-ons state
  const [includeBloodwork, setIncludeBloodwork] = useState(true);
  const [includeImaging, setIncludeImaging] = useState(false);
  const [includeIvFluids, setIncludeIvFluids] = useState(true);
  const [includePainMeds, setIncludePainMeds] = useState(true);
  const [includeOvernight, setIncludeOvernight] = useState(false);
  const [includeBiopsy, setIncludeBiopsy] = useState(false);
  const [insuranceReimbursement, setInsuranceReimbursement] = useState(80);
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

  const proc = PROCEDURES.find((p) => p.id === selectedProcId) || PROCEDURES[0];
  const tier = CLINIC_TIERS.find((t) => t.id === clinicTier) || CLINIC_TIERS[0];
  const country = COUNTRIES.find((c) => c.id === countryId) || COUNTRIES[0];

  const costs = useMemo(() => {
    let addOnsLowUsd = 0;
    let addOnsAvgUsd = 0;
    let addOnsHighUsd = 0;

    if (includeBloodwork) {
      addOnsLowUsd += 80;
      addOnsAvgUsd += 130;
      addOnsHighUsd += 190;
    }
    if (includeImaging) {
      addOnsLowUsd += 150;
      addOnsAvgUsd += 260;
      addOnsHighUsd += 420;
    }
    if (includeIvFluids) {
      addOnsLowUsd += 60;
      addOnsAvgUsd += 110;
      addOnsHighUsd += 160;
    }
    if (includePainMeds) {
      addOnsLowUsd += 35;
      addOnsAvgUsd += 65;
      addOnsHighUsd += 95;
    }
    if (includeOvernight) {
      addOnsLowUsd += 180;
      addOnsAvgUsd += 320;
      addOnsHighUsd += 520;
    }
    if (includeBiopsy) {
      addOnsLowUsd += 160;
      addOnsAvgUsd += 240;
      addOnsHighUsd += 340;
    }

    const patientFactor = (ageStage === 'senior' ? 1.12 : 1.0) * (healthStatus === 'complex' ? 1.15 : 1.0);
    const totalMultiplier = tier.multiplier * patientFactor;

    const procLowUsd = proc.low * totalMultiplier;
    const procAvgUsd = proc.avg * totalMultiplier;
    const procHighUsd = proc.high * totalMultiplier;

    const scaleToCountry = (usdVal) => Math.round(usdVal * country.rate);

    const totalLow = scaleToCountry(procLowUsd + addOnsLowUsd);
    const totalAvg = scaleToCountry(procAvgUsd + addOnsAvgUsd);
    const totalHigh = scaleToCountry(procHighUsd + addOnsHighUsd);
    const procedureAvgLocal = scaleToCountry(procAvgUsd);
    const addOnsAvgLocal = scaleToCountry(addOnsAvgUsd);

    const insurancePayout = Math.round(totalAvg * (insuranceReimbursement / 100));
    const outOfPocket = totalAvg - insurancePayout;

    return {
      totalLow,
      totalAvg,
      totalHigh,
      procedureAvgLocal,
      addOnsAvgLocal,
      insurancePayout,
      outOfPocket,
    };
  }, [
    proc,
    tier,
    country,
    ageStage,
    healthStatus,
    includeBloodwork,
    includeImaging,
    includeIvFluids,
    includePainMeds,
    includeOvernight,
    includeBiopsy,
    insuranceReimbursement,
  ]);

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
          currentToolId="/tools/cat-surgery-cost-calculator"
          title="Cat Surgery Cost Calculator: Estimate Your Cat's Surgery Bill"
          category="Veterinary & Medication"
          badge="7 Countries • Itemized"
          description="The cost of cat surgery can range from a few hundred to thousands of dollars. This cost depends on the type of surgery, your location, and your cat's health. Our 'Cat Surgery Cost Calculator' provides a quick and realistic cost estimate for common procedures, such as hernia repair, tumor removal, knee surgery, and heart surgery. This allows you to plan your budget before speaking with your veterinarian."
        />

        {/* Workstation Grid */}
        <div
          id="cat-surgery-calculator-workstation"
          ref={calculatorRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16 scroll-mt-24"
        >
          {/* Controls Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-brand-400" />
                <span>Procedure, Country &amp; Extras</span>
              </h2>
            </div>

            {/* Surgery Type */}
            <div className="space-y-2">
              <label htmlFor="procedure-select" className="text-xs font-semibold text-purple-200 block">
                Surgical Procedure
              </label>
              <select
                id="procedure-select"
                value={selectedProcId}
                onChange={(e) => setSelectedProcId(e.target.value)}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                {PROCEDURES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.category})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-purple-300/70">{proc.description}</p>
            </div>

            {/* Country Selector */}
            <div className="space-y-2">
              <label htmlFor="country-select" className="text-xs font-semibold text-purple-200 block">
                Country &amp; Local Currency
              </label>
              <select
                id="country-select"
                value={countryId}
                onChange={(e) => setCountryId(e.target.value)}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>

            {/* Cat Details: Age & Health */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="cat-age-stage-select" className="text-xs font-semibold text-purple-200 block">
                  Cat Age Stage
                </label>
                <select
                  id="cat-age-stage-select"
                  value={ageStage}
                  onChange={(e) => setAgeStage(e.target.value)}
                  className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="kitten">Kitten / Young (&lt;2 yrs)</option>
                  <option value="adult">Adult (2–9 yrs)</option>
                  <option value="senior">Senior (10+ yrs, extra monitoring)</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="cat-health-select" className="text-xs font-semibold text-purple-200 block">
                  General Health
                </label>
                <select
                  id="cat-health-select"
                  value={healthStatus}
                  onChange={(e) => setHealthStatus(e.target.value)}
                  className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="healthy">Generally Healthy</option>
                  <option value="complex">Pre-existing / Chronic Condition</option>
                </select>
              </div>
            </div>

            {/* Clinic Type */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-purple-200 block">Clinic Type</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CLINIC_TIERS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setClinicTier(t.id)}
                    className={`p-3 rounded-2xl border text-left transition ${
                      clinicTier === t.id
                        ? 'bg-brand-600/30 border-brand-500 text-white'
                        : 'bg-themeDark-950/60 border-purple-900/40 text-purple-300 hover:border-purple-700'
                    }`}
                  >
                    <p className="text-xs font-bold text-white">{t.name}</p>
                    <p className="text-[10px] text-purple-300/65 mt-0.5">{t.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Extras Checkboxes */}
            <div className="pt-2 border-t border-purple-900/40 space-y-2">
              <label className="text-xs font-semibold text-white block">Add Extras (If Mentioned by Your Vet)</label>

              {[
                { checked: includeBloodwork, set: setIncludeBloodwork, label: 'Pre-anesthetic bloodwork', est: 130 },
                { checked: includeImaging, set: setIncludeImaging, label: 'X-rays, ultrasound or imaging', est: 260 },
                { checked: includeIvFluids, set: setIncludeIvFluids, label: 'IV fluids and catheter', est: 110 },
                { checked: includePainMeds, set: setIncludePainMeds, label: 'Pain relief & antibiotics', est: 65 },
                { checked: includeOvernight, set: setIncludeOvernight, label: 'Overnight hospital stay', est: 320 },
                { checked: includeBiopsy, set: setIncludeBiopsy, label: 'Biopsy / pathology lab tests', est: 240 },
              ].map((item) => (
                <label
                  key={item.label}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-themeDark-950/70 border border-purple-900/40 hover:border-purple-700 cursor-pointer text-xs text-purple-200"
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => item.set(e.target.checked)}
                      className="accent-brand-500 w-4 h-4 rounded cursor-pointer"
                    />
                    <span>{item.label}</span>
                  </div>
                  <span className="text-brand-300 font-bold">
                    +{country.symbol}
                    {Math.round(item.est * country.rate).toLocaleString()}
                  </span>
                </label>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCalculateClick}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Estimate Cat Surgery Bill</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Results Column */}
          <div ref={resultRef} className="lg:col-span-6 space-y-6">
            {/* Main Total Cost Box */}
            <div
              className={`glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border transition-all duration-300 shadow-2xl ${
                highlightResult ? 'border-brand-300 ring-2 ring-brand-400/50' : 'border-brand-500/40'
              }`}
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/20 blur-3xl rounded-full pointer-events-none" />

              <span className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                Estimated Low-to-High Range ({country.code})
              </span>

              <div className="flex flex-wrap items-baseline gap-2.5 my-4">
                <span className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-teal-300 to-cyan-200">
                  {country.symbol}
                  {costs.totalLow.toLocaleString()} – {country.symbol}
                  {costs.totalHigh.toLocaleString()}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-purple-200/85 mb-4">
                Estimated midpoint average:{' '}
                <strong className="text-white">
                  {country.symbol}
                  {costs.totalAvg.toLocaleString()} {country.code}
                </strong>{' '}
                for {proc.name} at a {tier.name.toLowerCase()}.
              </p>

              {/* Cost Breakdown */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-purple-900/40 text-xs">
                <div>
                  <span className="text-purple-400 block font-bold">Surgery &amp; Clinic Base (Est):</span>
                  <span className="text-white text-base font-bold">
                    {country.symbol}
                    {costs.procedureAvgLocal.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-purple-400 block font-bold">Selected Extras (Est):</span>
                  <span className="text-white text-base font-bold">
                    {country.symbol}
                    {costs.addOnsAvgLocal.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Pet Insurance Reimbursement Card */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Shield className="w-4 h-4 text-brand-400" />
                <span>Pet Insurance Reimbursement Projection</span>
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center text-purple-200 font-semibold">
                  <span>Policy Reimbursement Rate:</span>
                  <span className="text-brand-300 font-black">{insuranceReimbursement}%</span>
                </div>
                <input
                  aria-label="Pet Insurance Policy Reimbursement Percentage"
                  type="range"
                  min="50"
                  max="90"
                  step="10"
                  value={insuranceReimbursement}
                  onChange={(e) => setInsuranceReimbursement(parseInt(e.target.value, 10))}
                  className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
                />

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                    <span className="text-emerald-400 font-bold block mb-1">Insurance Pays (Est):</span>
                    <span className="text-white text-lg font-black">
                      {country.symbol}
                      {costs.insurancePayout.toLocaleString()}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                    <span className="text-amber-400 font-bold block mb-1">Your Out-of-Pocket:</span>
                    <span className="text-white text-lg font-black">
                      {country.symbol}
                      {costs.outOfPocket.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* HOW MUCH DOES CAT SURGERY COST? */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Typical US Benchmarks
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">How Much Does Cat Surgery Cost?</h2>
            <p className="text-xs sm:text-sm text-purple-200/80 mt-2 leading-relaxed">
              In the USA, most cat surgeries cost between $500 and $5,000. Simple procedures sit at the low end.
              Complex, specialist or emergency surgery can cost much more. Here is a quick look at typical US price
              ranges:
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Surgery</th>
                  <th className="py-3 px-4">Typical US Cost Range</th>
                  <th className="py-3 px-4">Complexity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {US_PRICE_TABLE.map((row) => (
                  <tr key={row.surgery} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-bold text-white">{row.surgery}</td>
                    <td className="py-3 px-4 font-extrabold text-emerald-300 whitespace-nowrap">{row.range}</td>
                    <td className="py-3 px-4 text-purple-100">{row.complexity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-purple-300/75">
            These are general guide ranges, not quotes. Your vet&apos;s written estimate is the only exact price.
          </p>
        </section>

        {/* HOW TO USE THE CAT SURGERY COST CALCULATOR */}
        <section className="mb-14 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Step-by-Step
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              How to Use the Cat Surgery Cost Calculator
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {HOW_TO_USE_STEPS.map((item) => (
              <div key={item.step} className="glass-purple-card rounded-2xl p-6 space-y-2.5">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-brand-600/20 border border-brand-500/40 text-brand-300 font-black text-xs">
                  {item.step}
                </span>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-purple-200/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CAT SURGERY COSTS BY PROCEDURE */}
        <section className="mb-14 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Procedure Breakdown
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Cat Surgery Costs by Procedure</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Hernia */}
            <div className="glass-purple-card rounded-3xl p-7 space-y-3">
              <h3 className="text-xl font-black text-brand-300">Cat Hernia Surgery Cost</h3>
              <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
                A hernia happens when tissue or organs push through a weak spot in the muscle wall. Cat hernia surgery
                usually costs $200 to $2,000 or more. The type of hernia makes the biggest difference.
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-purple-100">
                <li>
                  <strong className="text-white">Umbilical hernia (belly button area):</strong> Often found in kittens.
                  This is the simplest and cheapest repair, and it&apos;s sometimes done at the same time as spaying or
                  neutering.
                </li>
                <li>
                  <strong className="text-white">Inguinal hernia (groin):</strong> A moderate repair. The cost goes up
                  if intestines are trapped.
                </li>
                <li>
                  <strong className="text-white">Perineal hernia (near the rear):</strong> More common in older,
                  unneutered males. Vets often neuter the cat during the same surgery.
                </li>
                <li>
                  <strong className="text-white">Diaphragmatic hernia:</strong> Usually caused by trauma, such as a fall
                  or a car accident. It needs chest-area surgery and close monitoring, so it costs the most.
                </li>
              </ul>
              <p className="text-xs text-amber-200/90 pt-1">
                An emergency or &ldquo;strangulated&rdquo; hernia costs far more than a planned repair. That&apos;s why
                early checks matter.
              </p>
            </div>

            {/* Tumor */}
            <div className="glass-purple-card rounded-3xl p-7 space-y-3">
              <h3 className="text-xl font-black text-brand-300">Cat Tumor Removal Cost</h3>
              <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
                Cat tumor removal costs depend on the lump&apos;s size, location and type. A small lump just under the
                skin is a short, simple procedure. A tumor inside the belly or near the head may need a specialist
                surgeon.
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-purple-100">
                <li>
                  <strong className="text-white">Small skin lumps or fatty lumps:</strong> Usually the lowest cost
                  range.
                </li>
                <li>
                  <strong className="text-white">Medium to large masses:</strong> Longer surgery, larger incisions and
                  sometimes reconstruction.
                </li>
                <li>
                  <strong className="text-white">Internal tumors:</strong> Often need imaging, a specialist and a
                  hospital stay.
                </li>
                <li>
                  <strong className="text-white">Biopsy and lab testing (histopathology):</strong> Usually charged
                  separately. This test tells you whether the tumor is benign or cancerous.
                </li>
              </ul>
              <p className="text-xs text-purple-300/80 pt-1">
                Not every lump needs surgery. Your vet may suggest monitoring, a needle test first or other treatment.
              </p>
            </div>

            {/* Knee */}
            <div className="glass-purple-card rounded-3xl p-7 space-y-3">
              <h3 className="text-xl font-black text-brand-300">Cat Knee Surgery Cost</h3>
              <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
                Cat knee surgery is mostly done for a luxating patella (a kneecap that slips out of place) or a torn
                cruciate ligament. It&apos;s orthopedic surgery, so it costs more than soft-tissue procedures.
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-purple-100">
                <li>
                  <strong className="text-white">One knee:</strong> Usually $1,500 to $3,500 in the USA.
                </li>
                <li>
                  <strong className="text-white">Both knees:</strong> Can cost $3,000 to $6,000 or more.
                </li>
                <li>
                  <strong className="text-white">What adds cost:</strong> X-rays, implants, the severity grade, a
                  specialist surgeon and rehab or follow-up X-rays.
                </li>
              </ul>
              <p className="text-xs text-purple-300/80 pt-1">
                Mild kneecap problems may not need surgery at all. Your vet will grade the condition first.
              </p>
            </div>

            {/* Heart */}
            <div className="glass-purple-card rounded-3xl p-7 space-y-3">
              <h3 className="text-xl font-black text-brand-300">Cat Heart Surgery Cost</h3>
              <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
                Heart surgery in cats is uncommon and is almost always done by a veterinary cardiologist or specialist
                surgeon. One of the more common procedures is closing a patent ductus arteriosus (PDA), a heart defect
                some kittens are born with.
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-purple-100">
                <li>
                  <strong className="text-white">Typical range:</strong> About $2,000 to $10,000, depending on the
                  procedure and hospital.
                </li>
                <li>
                  <strong className="text-white">Diagnosis costs extra:</strong> Echocardiograms, ECGs and chest X-rays
                  add up before surgery even starts.
                </li>
                <li>
                  <strong className="text-white">Not always surgical:</strong> Many feline heart conditions, such as
                  cardiomyopathy, are managed with medication instead.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* WHAT IS INCLUDED IN A CAT SURGERY BILL? & WHAT MAKES COST MORE OR LESS */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-5 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-2xl font-black text-white">What Is Included in a Cat Surgery Bill?</h2>
            <p className="text-xs sm:text-sm text-purple-200/80">
              A surgery quote is more than the operation itself. When you compare estimates, check whether these items
              are included:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-purple-100">
              {SURGERY_BILL_ITEMS.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 glass-purple-card rounded-3xl p-7 space-y-5">
            <h2 className="text-2xl font-black text-white">What Makes Cat Surgery Cost More or Less?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {COST_FACTORS.map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1"
                >
                  <h3 className="text-sm font-bold text-brand-300">{item.title}:</h3>
                  <p className="text-xs text-purple-200/80 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-purple-200/85">
                Know your numbers before the vet visit. Use the cat surgery cost calculator above to get your estimate
                in a minute.
              </p>
              <button
                type="button"
                onClick={scrollToCalculator}
                className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white bg-brand-600 hover:bg-brand-500 transition"
              >
                <span>Open Calculator</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* CAT SURGERY COSTS OUTSIDE THE USA */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-brand-400" />
            <h2 className="text-2xl sm:text-3xl font-black text-white">Cat Surgery Costs Outside the USA</h2>
          </div>
          <p className="text-sm text-purple-200/80 leading-relaxed">
            Vet prices follow local wages, clinic costs and currency. The same surgery can cost very different amounts
            in different countries.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {OUTSIDE_USA_COUNTRIES.map((item) => (
              <div
                key={item.country}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1.5"
              >
                <h3 className="text-sm font-bold text-brand-300">{item.country}:</h3>
                <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
          <p className="text-xs sm:text-sm text-purple-200/80">
            Select your country in the calculator to see a range that fits where you live.
          </p>
        </section>

        {/* QUESTIONS TO ASK & WAYS TO MANAGE THE COST */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4">
            <div className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-brand-400" />
              <h2 className="text-xl sm:text-2xl font-black text-white">Questions to Ask Your Vet Before Surgery</h2>
            </div>
            <ul className="space-y-2.5 text-xs sm:text-sm text-purple-100">
              {VET_QUESTIONS.map((q) => (
                <li key={q} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-4">
            <h2 className="text-xl sm:text-2xl font-black text-white">Ways to Manage the Cost</h2>
            <div className="space-y-3">
              {MANAGE_COST_TIPS.map((tip) => (
                <div
                  key={tip.title}
                  className="p-3.5 rounded-xl bg-themeDark-950/75 border border-purple-900/40 text-xs sm:text-sm"
                >
                  <strong className="text-emerald-300">{tip.title}</strong>{' '}
                  <span className="text-purple-100">{tip.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WHY USE THIS CALCULATOR? */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-black text-white">Why Use This Calculator?</h2>
          <p className="text-sm text-purple-200/80">
            Vet bills can be stressful when you don&apos;t know what to expect. This tool helps you plan before you
            talk to your vet.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WHY_USE_POINTS.map((point) => (
              <div
                key={point.title}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1.5"
              >
                <h3 className="text-sm font-bold text-brand-300">{point.title}</h3>
                <p className="text-xs text-purple-200/80 leading-relaxed">{point.desc}</p>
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

        {/* FINAL CTA & NOTE */}
        <section className="glass-purple-card rounded-3xl p-8 sm:p-12 text-center space-y-5 max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-4xl font-black text-white">Ready to plan your cat&apos;s care?</h2>
          <p className="text-sm sm:text-base text-purple-200/80 max-w-xl mx-auto leading-relaxed">
            Enter your details in the calculator above and get your estimate now.
          </p>
          <div>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Get Your Cat Surgery Estimate</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-purple-300/75 pt-3 border-t border-purple-900/40 max-w-2xl mx-auto">
            <strong>Note:</strong> This calculator provides estimates for planning only. It is not veterinary advice.
            Always speak to a licensed veterinarian about your cat&apos;s health and treatment options.
          </p>
        </section>
      </div>
    </div>
  );
}
