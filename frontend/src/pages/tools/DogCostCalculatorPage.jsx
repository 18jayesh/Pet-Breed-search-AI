import React, { useState, useMemo } from 'react';
import { DollarSign, Shield, Activity, CheckCircle2, PieChart, Sparkles } from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

export default function DogCostCalculatorPage() {
  const [sizeTier, setSizeTier] = useState('medium'); // 'small' | 'medium' | 'large' | 'giant'
  const [spendingLevel, setSpendingLevel] = useState('moderate'); // 'budget' | 'moderate' | 'premium'
  const [includeInsurance, setIncludeInsurance] = useState(true);
  const [includeGrooming, setIncludeGrooming] = useState(true);
  const [lifespanYears, setLifespanYears] = useState(13);

  const SIZES = [
    { id: 'small', label: 'Small Dog (<20 lbs)', defaultLifespan: 14, foodMultiplier: 0.7 },
    { id: 'medium', label: 'Medium Dog (21-50 lbs)', defaultLifespan: 13, foodMultiplier: 1.0 },
    { id: 'large', label: 'Large Dog (51-90 lbs)', defaultLifespan: 11, foodMultiplier: 1.5 },
    { id: 'giant', label: 'Giant Dog (>90 lbs)', defaultLifespan: 9, foodMultiplier: 2.2 },
  ];

  const currentSize = SIZES.find((s) => s.id === sizeTier) || SIZES[1];

  const costs = useMemo(() => {
    let spendMult = 1.0;
    if (spendingLevel === 'budget') spendMult = 0.75;
    if (spendingLevel === 'premium') spendMult = 1.6;

    // 1st Year Initial One-Time Setup Costs
    const adoptionSpay = Math.round(550 * spendMult);
    const crateBedSupplies = Math.round(250 * spendMult * (sizeTier === 'giant' ? 1.4 : 1.0));
    const puppyTraining = Math.round(200 * spendMult);
    const initialOneTime = adoptionSpay + crateBedSupplies + puppyTraining;

    // Recurring Annual Expenses
    const annualFood = Math.round(750 * currentSize.foodMultiplier * spendMult);
    const annualVetPreventative = Math.round(450 * spendMult * (sizeTier === 'giant' ? 1.3 : 1.0)); // vaccines + heartworm/flea
    const annualInsurance = includeInsurance ? Math.round(580 * spendMult * (sizeTier === 'giant' ? 1.5 : 1.0)) : 0;
    const annualGrooming = includeGrooming ? Math.round(300 * spendMult * (sizeTier === 'giant' ? 1.6 : 1.0)) : 0;
    const annualToysGear = Math.round(180 * spendMult);
    const emergencyBuffer = Math.round(400 * spendMult);

    const recurringAnnual = annualFood + annualVetPreventative + annualInsurance + annualGrooming + annualToysGear + emergencyBuffer;
    const totalFirstYear = initialOneTime + recurringAnnual;
    const totalLifetime = initialOneTime + (recurringAnnual * lifespanYears);
    const monthlyAverage = Math.round(recurringAnnual / 12);

    return {
      initialOneTime,
      recurringAnnual,
      totalFirstYear,
      totalLifetime,
      monthlyAverage,
      breakdown: [
        { label: 'Quality Dog Food & Treats', annual: annualFood, icon: '🥩' },
        { label: 'Vet Care & Preventative Meds', annual: annualVetPreventative, icon: '🩺' },
        { label: 'Pet Health Insurance', annual: annualInsurance, icon: '🛡️' },
        { label: 'Professional Grooming & Baths', annual: annualGrooming, icon: '✂️' },
        { label: 'Toys, Beds, Leashes & Collars', annual: annualToysGear, icon: '🎾' },
        { label: 'Emergency Vet Reserve Fund', annual: emergencyBuffer, icon: '💰' },
      ],
    };
  }, [sizeTier, spendingLevel, includeInsurance, includeGrooming, lifespanYears, currentSize]);

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/dog-cost-calculator"
          title="Dog Lifetime & Annual Cost Calculator"
          category="Care & Finance"
          badge="Canine Financial Plan"
          description="Estimate first-year puppy setup expenses, recurring annual maintenance, and total lifetime financial investment."
        />

        {/* Calculator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* Controls Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-400" />
                <span>Dog Size & Budget Tier</span>
              </h2>
            </div>

            {/* Size Class Selection */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-purple-200 block">Dog Size Category</label>
              <div className="grid grid-cols-2 gap-2">
                {SIZES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setSizeTier(s.id);
                      setLifespanYears(s.defaultLifespan);
                    }}
                    className={`p-3 rounded-2xl border text-left transition ${
                      sizeTier === s.id
                        ? 'bg-emerald-500/25 border-emerald-500 text-white shadow-lg'
                        : 'bg-themeDark-950/60 border-purple-900/40 text-purple-300 hover:border-purple-700'
                    }`}
                  >
                    <p className="text-xs font-bold text-white">{s.label}</p>
                    <p className="text-[10px] text-purple-300/70 mt-0.5">Avg Lifespan: {s.defaultLifespan} yrs</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Spending Level */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-purple-200 block">Spending Philosophy</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'budget', label: 'Budget-Conscious', desc: 'DIY grooming, affordable food' },
                  { id: 'moderate', label: 'Average Standard', desc: 'Premium kibble, routine vet care' },
                  { id: 'premium', label: 'Premium Pampered', desc: 'Organic raw diet, daycare, spa' },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setSpendingLevel(tier.id)}
                    className={`p-3 rounded-2xl border text-left transition ${
                      spendingLevel === tier.id
                        ? 'bg-brand-600/30 border-brand-500 text-white shadow-lg'
                        : 'bg-themeDark-950/60 border-purple-900/40 text-purple-300 hover:border-purple-700'
                    }`}
                  >
                    <p className="text-xs font-bold">{tier.label}</p>
                    <p className="text-[10px] text-purple-300/60 mt-0.5">{tier.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Lifespan Slider */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-purple-200">Expected Lifespan (Years)</span>
                <span className="font-bold text-emerald-400">{lifespanYears} Years</span>
              </div>
              <input
                aria-label="Dog Expected Lifespan in Years"
                type="range"
                min="6"
                max="18"
                value={lifespanYears}
                onChange={(e) => setLifespanYears(parseInt(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
            </div>

            {/* Add-on toggles */}
            <div className="pt-2 border-t border-purple-900/40 space-y-2.5">
              <label className="text-xs font-semibold text-white block">Optional Cost Add-Ons</label>
              <label className="flex items-center justify-between p-3 rounded-xl bg-themeDark-950/70 border border-purple-900/40 cursor-pointer text-xs text-purple-200">
                <span>Include Comprehensive Pet Health Insurance</span>
                <input
                  type="checkbox"
                  checked={includeInsurance}
                  onChange={(e) => setIncludeInsurance(e.target.checked)}
                  className="accent-brand-500 w-4 h-4 rounded cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between p-3 rounded-xl bg-themeDark-950/70 border border-purple-900/40 cursor-pointer text-xs text-purple-200">
                <span>Include Professional Bathing & Grooming</span>
                <input
                  type="checkbox"
                  checked={includeGrooming}
                  onChange={(e) => setIncludeGrooming(e.target.checked)}
                  className="accent-brand-500 w-4 h-4 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-6 space-y-6">
            {/* Total Lifetime Box */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-emerald-500/40 shadow-2xl">
              <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/20 blur-3xl rounded-full pointer-events-none" />

              <span className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                Projected Total Lifetime Expenditure ({lifespanYears} Yrs)
              </span>

              <div className="flex items-baseline gap-3 my-4">
                <span className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-teal-300 to-cyan-200">
                  ${costs.totalLifetime.toLocaleString()}
                </span>
                <span className="text-xs text-purple-300 font-semibold">USD Lifetime</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-purple-900/40 text-xs">
                <div>
                  <span className="text-purple-400 block font-bold">1st Year Total (Setup + Care):</span>
                  <span className="text-white text-base font-bold">${costs.totalFirstYear.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-purple-400 block font-bold">Monthly Recurring Average:</span>
                  <span className="text-white text-base font-bold">${costs.monthlyAverage} / month</span>
                </div>
              </div>
            </div>

            {/* Annual Itemized Breakdown Card */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PieChart className="w-4 h-4 text-emerald-400" />
                <span>Annual Expense Breakdown (Yearly Recurring)</span>
              </h3>

              <div className="space-y-2.5 text-xs">
                {costs.breakdown.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-themeDark-950/80 border border-purple-900/40 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2 text-purple-200">
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    <span className="font-bold text-white">${item.annual.toLocaleString()} / yr</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
