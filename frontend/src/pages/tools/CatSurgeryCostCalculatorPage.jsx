import React, { useState, useMemo } from 'react';
import { DollarSign, Shield, Activity } from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

const PROCEDURES = [
  {
    id: 'spay',
    name: 'Female Cat Spay (Ovariohysterectomy)',
    category: 'Elective / Preventative',
    low: 150,
    avg: 320,
    high: 580,
    description: 'Surgical removal of ovaries and uterus. Prevents uterine infections (pyometra) and ovarian cancer.',
  },
  {
    id: 'neuter',
    name: 'Male Cat Neuter (Castration)',
    category: 'Elective / Preventative',
    low: 90,
    avg: 210,
    high: 380,
    description: 'Testicular removal to prevent spraying, wandering, aggressive fighting, and testicular tumors.',
  },
  {
    id: 'dental-cleaning',
    name: 'Dental Cleaning & Polishing',
    category: 'Dental & Oral',
    low: 350,
    avg: 650,
    high: 1100,
    description: 'Ultrasonic scaling, subgingival probing, and full-mouth dental radiographs under general anesthesia.',
  },
  {
    id: 'dental-extractions',
    name: 'Dental Surgery with Multiple Extractions',
    category: 'Dental & Oral',
    low: 600,
    avg: 1250,
    high: 2200,
    description: 'Surgical tooth extractions for feline resorptive lesions (FORLs), severe stomatitis, or periodontal rot.',
  },
  {
    id: 'foreign-body',
    name: 'Gastrointestinal Foreign Body Removal',
    category: 'Emergency / Critical',
    low: 1600,
    avg: 3200,
    high: 5500,
    description: 'Gastrotomy or enterotomy to extract ingested strings, hair ties, or toys blocking the intestinal tract.',
  },
  {
    id: 'bladder-stones',
    name: 'Cystotomy (Bladder Stone Removal)',
    category: 'Urological',
    low: 1200,
    avg: 2400,
    high: 3800,
    description: 'Bladder surgery to extract painful struvite or calcium oxalate stones causing urinary blockage.',
  },
  {
    id: 'pyometra',
    name: 'Pyometra Emergency Surgery',
    category: 'Emergency / Critical',
    low: 1400,
    avg: 2800,
    high: 4600,
    description: 'Life-saving emergency ovariohysterectomy for severe toxic uterine infection in intact female cats.',
  },
  {
    id: 'mass-removal',
    name: 'Skin Mass / Tumor Excision',
    category: 'Oncology / Soft Tissue',
    low: 500,
    avg: 1100,
    high: 2000,
    description: 'Surgical excision of cutaneous or subcutaneous lumps, cysts, or fibrosarcomas with clean margins.',
  },
  {
    id: 'abscess-repair',
    name: 'Wound / Cat Bite Abscess Surgical Debridement',
    category: 'Wound Care',
    low: 250,
    avg: 550,
    high: 950,
    description: 'Anesthetized flushing, placement of Penrose drain, debridement of infected necrotic skin tissue.',
  },
  {
    id: 'fracture-repair',
    name: 'Orthopedic Fracture Repair / FHO Surgery',
    category: 'Orthopedic',
    low: 2000,
    avg: 3800,
    high: 6500,
    description: 'Femoral Head Ostectomy or plating/pinning of broken leg bones by a veterinary orthopedic specialist.',
  },
  {
    id: 'enucleation',
    name: 'Eye Removal (Enucleation)',
    category: 'Ophthalmic',
    low: 800,
    avg: 1600,
    high: 2700,
    description: 'Surgical removal of diseased, severely traumatized, or glaucomatous eye to permanently relieve pain.',
  },
];

const CLINIC_TIERS = [
  { id: 'standard', name: 'Standard Private Practice', multiplier: 1.0, desc: 'Average community veterinary clinic' },
  { id: 'lowcost', name: 'Non-Profit / Low-Cost Shelter Clinic', multiplier: 0.65, desc: 'Subsidized community clinic' },
  { id: 'emergency', name: '24/7 Specialty & Emergency Hospital', multiplier: 1.65, desc: 'Critical intensive care & board-certified surgeons' },
];

export default function CatSurgeryCostCalculatorPage() {
  const [selectedProcId, setSelectedProcId] = useState('spay');
  const [clinicTier, setClinicTier] = useState('standard');

  // Itemized add-ons state
  const [includeBloodwork, setIncludeBloodwork] = useState(true);
  const [includeIvFluids, setIncludeIvFluids] = useState(true);
  const [includePainMeds, setIncludePainMeds] = useState(true);
  const [includeBiopsy, setIncludeBiopsy] = useState(false);
  const [includeMicrochip, setIncludeMicrochip] = useState(false);
  const [insuranceReimbursement, setInsuranceReimbursement] = useState(80); // 80%

  const proc = PROCEDURES.find((p) => p.id === selectedProcId) || PROCEDURES[0];
  const tier = CLINIC_TIERS.find((t) => t.id === clinicTier) || CLINIC_TIERS[0];

  // Calculate pricing breakdown
  const costs = useMemo(() => {
    let addOnsAvg = 0;
    let addOnsLow = 0;
    let addOnsHigh = 0;

    if (includeBloodwork) {
      addOnsLow += 80;
      addOnsAvg += 130;
      addOnsHigh += 190;
    }
    if (includeIvFluids) {
      addOnsLow += 60;
      addOnsAvg += 110;
      addOnsHigh += 160;
    }
    if (includePainMeds) {
      addOnsLow += 35;
      addOnsAvg += 65;
      addOnsHigh += 95;
    }
    if (includeBiopsy) {
      addOnsLow += 160;
      addOnsAvg += 240;
      addOnsHigh += 340;
    }
    if (includeMicrochip) {
      addOnsLow += 35;
      addOnsAvg += 55;
      addOnsHigh += 75;
    }

    const totalLow = Math.round((proc.low * tier.multiplier) + addOnsLow);
    const totalAvg = Math.round((proc.avg * tier.multiplier) + addOnsAvg);
    const totalHigh = Math.round((proc.high * tier.multiplier) + addOnsHigh);

    const insurancePayout = Math.round(totalAvg * (insuranceReimbursement / 100));
    const outOfPocket = totalAvg - insurancePayout;

    return {
      totalLow,
      totalAvg,
      totalHigh,
      insurancePayout,
      outOfPocket,
      addOnsAvg,
    };
  }, [proc, tier, includeBloodwork, includeIvFluids, includePainMeds, includeBiopsy, includeMicrochip, insuranceReimbursement]);

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/cat-surgery-cost-calculator"
          title="Cat Surgery Cost Calculator & Itemized Estimator"
          category="Veterinary & Medication"
          badge="Price Estimator"
          description="Estimate realistic hospital costs for spays, neuters, dentals, emergency foreign bodies, and orthopedic feline surgeries."
        />

        {/* Workstation Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* Controls Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-brand-400" />
                <span>Procedure & Hospital Selection</span>
              </h2>
            </div>

            {/* Procedure Dropdown */}
            <div className="space-y-2">
              <label htmlFor="procedure-select" className="text-xs font-semibold text-purple-200 block">Surgical Procedure</label>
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

            {/* Clinic Tier Setting */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-purple-200 block">Veterinary Clinic Tier & Setting</label>
              <div className="space-y-2">
                {CLINIC_TIERS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setClinicTier(t.id)}
                    className={`w-full p-3 rounded-2xl border text-left transition flex items-center justify-between ${
                      clinicTier === t.id
                        ? 'bg-brand-600/30 border-brand-500 text-white'
                        : 'bg-themeDark-950/60 border-purple-900/40 text-purple-300 hover:border-purple-700'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{t.name}</p>
                      <p className="text-[10px] text-purple-300/60">{t.desc}</p>
                    </div>
                    <span className="text-xs font-bold text-brand-300">
                      {t.multiplier}x Rate
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Itemized Clinical Add-Ons Checkboxes */}
            <div className="pt-2 border-t border-purple-900/40 space-y-2.5">
              <label className="text-xs font-semibold text-white block">Itemized Clinical Hospital Add-Ons</label>

              {[
                { checked: includeBloodwork, set: setIncludeBloodwork, label: 'Pre-Op Blood Chemistry & CBC Screen', est: '+$130' },
                { checked: includeIvFluids, set: setIncludeIvFluids, label: 'IV Catheter & Fluid Support (Protects Kidneys)', est: '+$110' },
                { checked: includePainMeds, set: setIncludePainMeds, label: 'Post-Op Take-Home Pain Medications', est: '+$65' },
                { checked: includeBiopsy, set: setIncludeBiopsy, label: 'Pathology Lab Tissue Biopsy', est: '+$240' },
                { checked: includeMicrochip, set: setIncludeMicrochip, label: 'Permanent Microchip Implantation', est: '+$55' },
              ].map((item, idx) => (
                <label
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl bg-themeDark-950/70 border border-purple-900/40 hover:border-purple-700 cursor-pointer text-xs text-purple-200"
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
                  <span className="text-brand-300 font-bold">{item.est}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-6 space-y-6">
            {/* Main Total Cost Box */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-brand-500/40 shadow-2xl">
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/20 blur-3xl rounded-full pointer-events-none" />

              <span className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                Estimated Realistic Average Cost
              </span>

              <div className="flex items-baseline gap-3 my-4">
                <span className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-teal-300 to-cyan-200">
                  ${costs.totalAvg.toLocaleString()}
                </span>
                <span className="text-xs text-purple-300 font-semibold">USD Average</span>
              </div>

              {/* Range High / Low */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-purple-900/40 text-xs">
                <div>
                  <span className="text-purple-400 block font-bold">Low-End Estimate:</span>
                  <span className="text-white text-base font-bold">${costs.totalLow.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-purple-400 block font-bold">High-End Specialty:</span>
                  <span className="text-white text-base font-bold">${costs.totalHigh.toLocaleString()}</span>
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
                  onChange={(e) => setInsuranceReimbursement(parseInt(e.target.value))}
                  className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
                />

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                    <span className="text-emerald-400 font-bold block mb-1">Insurance Pays (Est):</span>
                    <span className="text-white text-lg font-black">${costs.insurancePayout.toLocaleString()}</span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                    <span className="text-amber-400 font-bold block mb-1">Your Out-of-Pocket:</span>
                    <span className="text-white text-lg font-black">${costs.outOfPocket.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Cost-Saving Questions */}
            <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-800/40 text-xs text-purple-200/80 space-y-2">
              <span className="font-bold text-white block">Questions to Ask Your Vet:</span>
              <ul className="space-y-1 list-disc list-inside text-[11px]">
                <li>Does the surgical quote include overnight monitoring and hospital hospitalization?</li>
                <li>Will a dedicated veterinary technician monitor anesthesia vitals (ECG, Pulse Ox, BP)?</li>
                <li>Are post-operative follow-up suture removal visits included in the package?</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Procedures Full Comparison Table */}
        <div className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-16">
          <div className="mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              SURGICAL FEE BENCHMARKS
            </span>
            <h3 className="text-2xl font-black text-white">Full Feline Surgery Cost Directory</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Procedure Name</th>
                  <th className="py-3 px-4">Classification</th>
                  <th className="py-3 px-4">Low Cost ($)</th>
                  <th className="py-3 px-4">Typical Average ($)</th>
                  <th className="py-3 px-4">Specialty / Emergency ($)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {PROCEDURES.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedProcId(p.id)}
                    className={`cursor-pointer transition ${
                      selectedProcId === p.id ? 'bg-brand-600/20' : 'hover:bg-purple-900/20'
                    }`}
                  >
                    <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-brand-400" />
                      {p.name}
                    </td>
                    <td className="py-3 px-4 text-purple-300">{p.category}</td>
                    <td className="py-3 px-4 font-semibold text-white">${p.low}</td>
                    <td className="py-3 px-4 font-black text-brand-300">${p.avg}</td>
                    <td className="py-3 px-4 font-semibold text-white">${p.high}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
