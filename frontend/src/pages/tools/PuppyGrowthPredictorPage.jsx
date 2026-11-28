import React, { useState, useMemo } from 'react';
import { Sparkles, Calendar, TrendingUp, Scale, AlertCircle, CheckCircle, Bone, ShieldCheck } from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

// Standard veterinary canine growth trajectory percentages by age in weeks
// Derived from pediatric veterinary growth curves (Waltham Puppy Growth Curves / AKC)
const GROWTH_PERCENTAGES = {
  toy: {
    8: 0.35, 10: 0.45, 12: 0.55, 16: 0.72, 20: 0.85, 24: 0.92, 32: 0.98, 40: 1.0, 52: 1.0,
    adultWeeks: 36,
  },
  small: {
    8: 0.30, 10: 0.40, 12: 0.50, 16: 0.65, 20: 0.78, 24: 0.86, 32: 0.95, 40: 0.99, 52: 1.0,
    adultWeeks: 44,
  },
  medium: {
    8: 0.25, 10: 0.33, 12: 0.42, 16: 0.55, 20: 0.68, 24: 0.78, 32: 0.90, 40: 0.96, 52: 1.0,
    adultWeeks: 52,
  },
  large: {
    8: 0.20, 10: 0.27, 12: 0.35, 16: 0.47, 20: 0.58, 24: 0.68, 32: 0.82, 40: 0.90, 52: 0.96,
    adultWeeks: 72,
  },
  giant: {
    8: 0.15, 10: 0.20, 12: 0.28, 16: 0.38, 20: 0.48, 24: 0.58, 32: 0.72, 40: 0.82, 52: 0.90,
    adultWeeks: 88,
  },
};

export default function PuppyGrowthPredictorPage() {
  const [unit, setUnit] = useState('lbs'); // 'lbs' | 'kg'
  const [currentWeight, setCurrentWeight] = useState(15); // 15 lbs default
  const [ageWeeks, setAgeWeeks] = useState(16); // 16 weeks default (4 months)
  const [breedCategory, setBreedCategory] = useState('medium'); // 'toy' | 'small' | 'medium' | 'large' | 'giant'
  const [gender, setGender] = useState('male'); // 'male' | 'female'

  const prediction = useMemo(() => {
    const weightInLbs = unit === 'lbs' ? currentWeight : currentWeight * 2.20462;
    const curve = GROWTH_PERCENTAGES[breedCategory];

    // Find closest keys or interpolate
    const weeksList = Object.keys(curve)
      .filter((k) => k !== 'adultWeeks')
      .map(Number)
      .sort((a, b) => a - b);

    let progressFraction = 0.5;
    if (ageWeeks <= weeksList[0]) {
      progressFraction = curve[weeksList[0]];
    } else if (ageWeeks >= weeksList[weeksList.length - 1]) {
      progressFraction = curve[weeksList[weeksList.length - 1]];
    } else {
      for (let i = 0; i < weeksList.length - 1; i++) {
        const w1 = weeksList[i];
        const w2 = weeksList[i + 1];
        if (ageWeeks >= w1 && ageWeeks <= w2) {
          const ratio = (ageWeeks - w1) / (w2 - w1);
          progressFraction = curve[w1] + ratio * (curve[w2] - curve[w1]);
          break;
        }
      }
    }

    // Gender multiplier (males typically 5-8% heavier in medium/large breeds)
    const genderFactor = gender === 'male' ? 1.03 : 0.97;

    const estimatedAdultLbs = Math.round((weightInLbs / progressFraction) * genderFactor * 10) / 10;
    const estimatedAdultKg = Math.round((estimatedAdultLbs / 2.20462) * 10) / 10;
    const minAdultLbs = Math.round(estimatedAdultLbs * 0.92 * 10) / 10;
    const maxAdultLbs = Math.round(estimatedAdultLbs * 1.08 * 10) / 10;
    const minAdultKg = Math.round((minAdultLbs / 2.20462) * 10) / 10;
    const maxAdultKg = Math.round((maxAdultLbs / 2.20462) * 10) / 10;

    // Remaining weight to gain
    const remainingLbs = Math.max(0, Math.round((estimatedAdultLbs - weightInLbs) * 10) / 10);
    const remainingKg = Math.max(0, Math.round((estimatedAdultKg - (unit === 'kg' ? currentWeight : currentWeight * 0.453592)) * 10) / 10);

    // Timeline milestones
    const timeline = [
      { week: 8, label: 'Weaning & Socialization Window', completed: ageWeeks >= 8 },
      { week: 12, label: 'Second Vaccine Booster & Teething begins', completed: ageWeeks >= 12 },
      { week: 16, label: 'Rabies & Core Vaccinations Complete', completed: ageWeeks >= 16 },
      { week: 24, label: 'Approx 70-80% of Frame Reached', completed: ageWeeks >= 24 },
      { week: curve.adultWeeks, label: 'Full Skeletal Maturity Reached', completed: ageWeeks >= curve.adultWeeks },
    ];

    return {
      progressPercent: Math.min(100, Math.round(progressFraction * 100)),
      adultLbs: estimatedAdultLbs,
      adultKg: estimatedAdultKg,
      rangeLbs: `${minAdultLbs} - ${maxAdultLbs} lbs`,
      rangeKg: `${minAdultKg} - ${maxAdultKg} kg`,
      remainingLbs,
      remainingKg,
      fullMaturityMonths: Math.round(curve.adultWeeks / 4.33),
      timeline,
    };
  }, [unit, currentWeight, ageWeeks, breedCategory, gender]);

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/puppy-growth-predictor"
          title="Puppy Growth & Adult Weight Predictor"
          category="Pediatric Growth & Development"
          badge="AKC & Waltham Growth Model"
          description="Estimate your puppy's final adult weight, maturity timeline, and track physical development milestones across all breed sizes."
        />

        {/* Workstation Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* Controls Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-brand-400" />
                <span>Puppy Details</span>
              </h2>

              {/* Unit Switcher */}
              <div className="flex items-center bg-themeDark-800 p-1 rounded-xl border border-purple-900/50">
                <button
                  type="button"
                  onClick={() => {
                    if (unit === 'kg') {
                      setCurrentWeight(Math.round(currentWeight * 2.20462));
                      setUnit('lbs');
                    }
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    unit === 'lbs'
                      ? 'bg-brand-600 text-white shadow-md'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  lbs
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (unit === 'lbs') {
                      setCurrentWeight(Math.round((currentWeight / 2.20462) * 2) / 2);
                      setUnit('kg');
                    }
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    unit === 'kg'
                      ? 'bg-brand-600 text-white shadow-md'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  kg
                </button>
              </div>
            </div>

            {/* Breed Size Frame Category */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                Expected Breed Size Category
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {[
                  { id: 'toy', label: 'Toy', desc: '< 12 lbs' },
                  { id: 'small', label: 'Small', desc: '12-25 lbs' },
                  { id: 'medium', label: 'Medium', desc: '25-50 lbs' },
                  { id: 'large', label: 'Large', desc: '50-90 lbs' },
                  { id: 'giant', label: 'Giant', desc: '> 90 lbs' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBreedCategory(item.id)}
                    className={`p-2.5 rounded-xl text-center border transition-all ${
                      breedCategory === item.id
                        ? 'bg-brand-600/30 border-brand-500 text-white'
                        : 'bg-themeDark-800/60 border-purple-900/40 text-purple-300 hover:border-purple-700'
                    }`}
                  >
                    <div className="text-xs font-bold">{item.label}</div>
                    <div className="text-[10px] text-purple-400 mt-0.5">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Current Age in Weeks Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <span>Current Age (Weeks)</span>
                <span className="text-2xl font-black text-brand-400">
                  {ageWeeks} weeks
                  <span className="text-xs text-purple-400 font-normal ml-2">
                    (~{(ageWeeks / 4.33).toFixed(1)} months)
                  </span>
                </span>
              </div>
              <input
                type="range"
                min="4"
                max="52"
                step="1"
                value={ageWeeks}
                onChange={(e) => setAgeWeeks(Number(e.target.value))}
                className="w-full accent-brand-500 h-2 bg-themeDark-700 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-purple-400">
                <span>4 wks (Weaning)</span>
                <span>16 wks (4 mo)</span>
                <span>26 wks (6 mo)</span>
                <span>52 wks (1 yr)</span>
              </div>
            </div>

            {/* Current Weight Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <span>Current Weight</span>
                <span className="text-2xl font-black text-brand-400">
                  {currentWeight} {unit}
                </span>
              </div>
              <input
                type="range"
                min={unit === 'lbs' ? 1 : 0.5}
                max={unit === 'lbs' ? 100 : 45}
                step={unit === 'lbs' ? 0.5 : 0.2}
                value={currentWeight}
                onChange={(e) => setCurrentWeight(Number(e.target.value))}
                className="w-full accent-brand-500 h-2 bg-themeDark-700 rounded-lg cursor-pointer"
              />
            </div>

            {/* Gender Switch */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-purple-300 uppercase tracking-wider">Gender</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    gender === 'male'
                      ? 'bg-brand-600/30 border-brand-500 text-white'
                      : 'bg-themeDark-800/60 border-purple-900/40 text-purple-300'
                  }`}
                >
                  <div className="font-bold text-sm">Male (Dog)</div>
                  <div className="text-[10px] text-purple-400">Typically larger frame</div>
                </button>
                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    gender === 'female'
                      ? 'bg-brand-600/30 border-brand-500 text-white'
                      : 'bg-themeDark-800/60 border-purple-900/40 text-purple-300'
                  }`}
                >
                  <div className="font-bold text-sm">Female (Bitch)</div>
                  <div className="text-[10px] text-purple-400">Slightly more compact</div>
                </button>
              </div>
            </div>
          </div>

          {/* Results Summary Card */}
          <div className="lg:col-span-6 space-y-6">
            {/* Projected Adult Weight Hero */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 border border-brand-500/30 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
                <span className="text-xs font-black uppercase tracking-wider text-purple-300">Predicted Adult Size</span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  {prediction.progressPercent}% of Adult Size
                </span>
              </div>

              {/* Projected Weight Value */}
              <div className="py-6 text-center">
                <div className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-white to-purple-200">
                  {unit === 'lbs' ? prediction.adultLbs : prediction.adultKg}
                  <span className="text-2xl font-bold text-brand-400 ml-2">{unit}</span>
                </div>
                <p className="text-xs sm:text-sm text-purple-300 mt-2 font-medium">
                  Expected Range: {unit === 'lbs' ? prediction.rangeLbs : prediction.rangeKg}
                </p>
              </div>

              {/* Visual Progress Bar */}
              <div className="space-y-2 pt-2 pb-4">
                <div className="flex justify-between text-xs font-semibold text-purple-300">
                  <span>Growth Progress ({ageWeeks} weeks)</span>
                  <span className="text-brand-400">{prediction.progressPercent}%</span>
                </div>
                <div className="w-full bg-themeDark-800 rounded-full h-3 border border-purple-900/50 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-600 via-purple-500 to-brand-400 rounded-full transition-all duration-500"
                    style={{ width: `${prediction.progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Remaining Stats */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-purple-900/40">
                <div className="p-3.5 rounded-2xl bg-themeDark-800/80 border border-purple-800/50">
                  <div className="text-xs text-purple-400">Remaining to Gain</div>
                  <div className="text-lg font-black text-white mt-0.5">
                    +{unit === 'lbs' ? `${prediction.remainingLbs} lbs` : `${prediction.remainingKg} kg`}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-themeDark-800/80 border border-purple-800/50">
                  <div className="text-xs text-purple-400">Full Maturity Age</div>
                  <div className="text-lg font-black text-white mt-0.5">
                    ~{prediction.fullMaturityMonths} Months
                  </div>
                </div>
              </div>
            </div>

            {/* Pediatric Growth Timeline Card */}
            <div className="glass-purple-card rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-400" />
                <span>Puppy Development Milestones</span>
              </h3>
              <div className="space-y-3">
                {prediction.timeline.map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 p-3 rounded-2xl border transition-all ${
                      item.completed
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                        : 'bg-themeDark-800/40 border-purple-900/30 text-purple-300'
                    }`}
                  >
                    <div className="mt-0.5">
                      {item.completed ? (
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-purple-500/50 flex items-center justify-center text-[10px] text-purple-400 font-bold">
                          {item.week}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 text-xs">
                      <div className="font-bold flex items-center justify-between">
                        <span>Week {item.week}</span>
                        {item.completed && <span className="text-[10px] uppercase font-black text-emerald-400">Passed</span>}
                      </div>
                      <div className="text-[11px] text-purple-400 mt-0.5">{item.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Nutritional Guidance Card */}
        <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Bone className="w-5 h-5 text-brand-400" />
            <span>Essential Growth & Nutrition Guidelines by Breed Size</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-themeDark-800/60 border border-purple-900/40 space-y-2">
              <h4 className="text-sm font-bold text-brand-300">Toy & Small Breeds</h4>
              <p className="text-xs text-purple-300">
                Reach adult size fast (9 to 10 months). High metabolic rate requires energy-dense puppy kibble with 3-4 small meals daily to prevent hypoglycemia.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-themeDark-800/60 border border-purple-900/40 space-y-2">
              <h4 className="text-sm font-bold text-brand-300">Medium Breeds</h4>
              <p className="text-xs text-purple-300">
                Balanced steady growth curve. Usually finish skeletal growth around 12 months. Transition to adult formulation between 12-14 months of age.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-themeDark-800/60 border border-purple-900/40 space-y-2">
              <h4 className="text-sm font-bold text-brand-300">Large & Giant Breeds</h4>
              <p className="text-xs text-purple-300">
                Continue growing until 18 to 24 months! Require strict Large Breed Puppy food with controlled calcium (0.8-1.2%) and phosphorus to prevent developmental orthopedic disease (hip dysplasia, osteochondrosis).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
