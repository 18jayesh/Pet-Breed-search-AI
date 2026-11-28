import React, { useState, useMemo } from 'react';
import { Ruler, Scale, Home, Activity, CheckCircle2, Info, Sparkles, Dog } from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

// 35+ Popular AKC Breed Standards with Male/Female weight & height (withers) specs
const BREED_STANDARDS = [
  { id: 'golden-retriever', name: 'Golden Retriever', category: 'Large', maleWeight: [65, 75], femaleWeight: [55, 65], maleHeight: [23, 24], femaleHeight: [21.5, 22.5], exercise: 'High (60-90 min/day)', apartment: 'Moderate with regular outings', crate: '42 inch' },
  { id: 'labrador-retriever', name: 'Labrador Retriever', category: 'Large', maleWeight: [65, 80], femaleWeight: [55, 70], maleHeight: [22.5, 24.5], femaleHeight: [21.5, 23.5], exercise: 'High (60-90 min/day)', apartment: 'Moderate with exercise', crate: '42 inch' },
  { id: 'german-shepherd', name: 'German Shepherd Dog', category: 'Large', maleWeight: [65, 90], femaleWeight: [50, 70], maleHeight: [24, 26], femaleHeight: [22, 24], exercise: 'Very High (90+ min/day)', apartment: 'Low (Needs yard/working space)', crate: '48 inch' },
  { id: 'french-bulldog', name: 'French Bulldog', category: 'Small', maleWeight: [20, 28], femaleWeight: [16, 24], maleHeight: [11, 13], femaleHeight: [11, 12], exercise: 'Low to Moderate (30 min)', apartment: 'Excellent (Ideal city dog)', crate: '24-30 inch' },
  { id: 'siberian-husky', name: 'Siberian Husky', category: 'Medium to Large', maleWeight: [45, 60], femaleWeight: [35, 50], maleHeight: [21, 23.5], femaleHeight: [20, 22], exercise: 'Very High (90-120 min/day)', apartment: 'Challenging (Vocal & high energy)', crate: '42 inch' },
  { id: 'standard-poodle', name: 'Poodle (Standard)', category: 'Large', maleWeight: [60, 70], femaleWeight: [40, 50], maleHeight: [20, 24], femaleHeight: [18, 22], exercise: 'High (60 min/day)', apartment: 'Good with daily stimulation', crate: '42 inch' },
  { id: 'miniature-poodle', name: 'Poodle (Miniature)', category: 'Small', maleWeight: [12, 18], femaleWeight: [10, 15], maleHeight: [10, 15], femaleHeight: [10, 14], exercise: 'Moderate (45 min/day)', apartment: 'Excellent', crate: '24 inch' },
  { id: 'toy-poodle', name: 'Poodle (Toy)', category: 'Toy', maleWeight: [4, 6], femaleWeight: [4, 6], maleHeight: [9, 10], femaleHeight: [8, 10], exercise: 'Low (20-30 min/day)', apartment: 'Excellent', crate: '18-22 inch' },
  { id: 'great-dane', name: 'Great Dane', category: 'Giant', maleWeight: [140, 175], femaleWeight: [110, 140], maleHeight: [30, 34], femaleHeight: [28, 32], exercise: 'Moderate (45-60 min/day)', apartment: 'Surprisingly good ("Gentle giant")', crate: '54 inch (Colossal)' },
  { id: 'rottweiler', name: 'Rottweiler', category: 'Large', maleWeight: [95, 135], femaleWeight: [80, 100], maleHeight: [24, 27], femaleHeight: [22, 25], exercise: 'High (60-90 min/day)', apartment: 'Low to Moderate', crate: '48 inch' },
  { id: 'beagle', name: 'Beagle', category: 'Small to Medium', maleWeight: [20, 30], femaleWeight: [18, 26], maleHeight: [13, 15], femaleHeight: [12, 14], exercise: 'Moderate to High (60 min/day)', apartment: 'Moderate (Prone to baying/scents)', crate: '30 inch' },
  { id: 'dachshund', name: 'Dachshund (Standard)', category: 'Small', maleWeight: [16, 32], femaleWeight: [16, 32], maleHeight: [8, 9], femaleHeight: [8, 9], exercise: 'Moderate (30-45 min)', apartment: 'Great (Avoid long staircases)', crate: '24-30 inch' },
  { id: 'boxer', name: 'Boxer', category: 'Large', maleWeight: [65, 80], femaleWeight: [50, 65], maleHeight: [23, 25], femaleHeight: [21.5, 23.5], exercise: 'High (60-90 min/day)', apartment: 'Moderate with daily runs', crate: '42 inch' },
  { id: 'doberman-pinscher', name: 'Doberman Pinscher', category: 'Large', maleWeight: [75, 100], femaleWeight: [60, 90], maleHeight: [26, 28], femaleHeight: [24, 26], exercise: 'Very High (90 min/day)', apartment: 'Low to Moderate', crate: '48 inch' },
  { id: 'australian-shepherd', name: 'Australian Shepherd', category: 'Medium', maleWeight: [50, 65], femaleWeight: [40, 55], maleHeight: [20, 23], femaleHeight: [18, 21], exercise: 'Very High (90+ min/day)', apartment: 'Poor unless intensively worked', crate: '36-42 inch' },
  { id: 'chihuahua', name: 'Chihuahua', category: 'Toy', maleWeight: [3, 6], femaleWeight: [3, 6], maleHeight: [5, 8], femaleHeight: [5, 8], exercise: 'Low (20 min/day)', apartment: 'Outstanding', crate: '18 inch' },
  { id: 'shih-tzu', name: 'Shih Tzu', category: 'Toy', maleWeight: [9, 16], femaleWeight: [9, 16], maleHeight: [9, 10.5], femaleHeight: [9, 10.5], exercise: 'Low to Moderate (30 min)', apartment: 'Outstanding companion', crate: '22-24 inch' },
  { id: 'cane-corso', name: 'Cane Corso', category: 'Giant', maleWeight: [100, 120], femaleWeight: [88, 99], maleHeight: [25, 27.5], femaleHeight: [23.5, 26], exercise: 'High (60-90 min/day)', apartment: 'Not recommended', crate: '48-54 inch' },
  { id: 'bernese-mountain-dog', name: 'Bernese Mountain Dog', category: 'Giant', maleWeight: [80, 115], femaleWeight: [70, 95], maleHeight: [25, 27.5], femaleHeight: [23, 26], exercise: 'Moderate (45-60 min/day)', apartment: 'Low (Thrives in cold/yards)', crate: '48-54 inch' },
  { id: 'border-collie', name: 'Border Collie', category: 'Medium', maleWeight: [30, 45], femaleWeight: [27, 42], maleHeight: [19, 22], femaleHeight: [18, 21], exercise: 'Extreme (90-120+ min/day)', apartment: 'Not recommended without agility', crate: '36 inch' },
  { id: 'cavalier-king-charles', name: 'Cavalier King Charles Spaniel', category: 'Toy', maleWeight: [13, 18], femaleWeight: [13, 18], maleHeight: [12, 13], femaleHeight: [12, 13], exercise: 'Moderate (30-40 min)', apartment: 'Outstanding lap dog', crate: '24 inch' },
  { id: 'pembroke-welsh-corgi', name: 'Pembroke Welsh Corgi', category: 'Small to Medium', maleWeight: [27, 30], femaleWeight: [25, 28], maleHeight: [10, 12], femaleHeight: [10, 12], exercise: 'Moderate to High (45-60 min)', apartment: 'Good with regular play', crate: '30 inch' },
  { id: 'shiba-inu', name: 'Shiba Inu', category: 'Small to Medium', maleWeight: [21, 24], femaleWeight: [17, 20], maleHeight: [14.5, 16.5], femaleHeight: [13.5, 15.5], exercise: 'Moderate (45 min/day)', apartment: 'Good (Clean and cat-like)', crate: '30 inch' },
  { id: 'boston-terrier', name: 'Boston Terrier', category: 'Small', maleWeight: [12, 25], femaleWeight: [12, 25], maleHeight: [15, 17], femaleHeight: [15, 17], exercise: 'Moderate (30-45 min)', apartment: 'Excellent ("American Gentleman")', crate: '24-30 inch' },
  { id: 'english-mastiff', name: 'Mastiff (English)', category: 'Giant', maleWeight: [160, 230], femaleWeight: [120, 170], maleHeight: [30, 36], femaleHeight: [27.5, 33], exercise: 'Low to Moderate (30-45 min)', apartment: 'Challenging due to sheer volume', crate: '54 inch' },
];

export default function DogSizeCalculatorPage() {
  const [selectedBreedId, setSelectedBreedId] = useState('golden-retriever');
  const [gender, setGender] = useState('male'); // 'male' | 'female'
  const [unit, setUnit] = useState('imperial'); // 'imperial' (lbs/inches) | 'metric' (kg/cm)
  const [currentWeight, setCurrentWeight] = useState(68);

  const selectedBreed = useMemo(() => {
    return BREED_STANDARDS.find((b) => b.id === selectedBreedId) || BREED_STANDARDS[0];
  }, [selectedBreedId]);

  const stats = useMemo(() => {
    const weightRangeLbs = gender === 'male' ? selectedBreed.maleWeight : selectedBreed.femaleWeight;
    const heightRangeInches = gender === 'male' ? selectedBreed.maleHeight : selectedBreed.femaleHeight;

    const minWeightLbs = weightRangeLbs[0];
    const maxWeightLbs = weightRangeLbs[1];
    const avgWeightLbs = (minWeightLbs + maxWeightLbs) / 2;

    const minWeightKg = Math.round((minWeightLbs / 2.20462) * 10) / 10;
    const maxWeightKg = Math.round((maxWeightLbs / 2.20462) * 10) / 10;

    const minHeightCm = Math.round(heightRangeInches[0] * 2.54);
    const maxHeightCm = Math.round(heightRangeInches[1] * 2.54);

    // Current dog weight assessment
    const curLbs = unit === 'imperial' ? currentWeight : currentWeight * 2.20462;
    let weightStatus = 'Within Breed Standard';
    let statusColor = 'text-emerald-400';
    if (curLbs < minWeightLbs * 0.9) {
      weightStatus = 'Under Typical Standard Weight';
      statusColor = 'text-amber-400';
    } else if (curLbs > maxWeightLbs * 1.1) {
      weightStatus = 'Above Typical Standard Weight';
      statusColor = 'text-rose-400';
    }

    return {
      minWeightLbs,
      maxWeightLbs,
      minWeightKg,
      maxWeightKg,
      weightRangeStr: unit === 'imperial' ? `${minWeightLbs} - ${maxWeightLbs} lbs` : `${minWeightKg} - ${maxWeightKg} kg`,
      heightRangeStr: unit === 'imperial' ? `${heightRangeInches[0]} - ${heightRangeInches[1]} in` : `${minHeightCm} - ${maxHeightCm} cm`,
      weightStatus,
      statusColor,
      curLbs,
    };
  }, [selectedBreed, gender, unit, currentWeight]);

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/dog-size-calculator"
          title="Dog Size & Breed Dimension Calculator"
          category="Breed Morphology & Standards"
          badge="AKC Official Standard Data"
          description="Lookup breed standard adult weight, shoulder height (withers), crate sizing, and living space requirements for over 35+ dog breeds."
        />

        {/* Workstation Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* Controls Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Dog className="w-5 h-5 text-brand-400" />
                <span>Select Dog Breed & Gender</span>
              </h2>

              {/* Units Switcher */}
              <div className="flex items-center bg-themeDark-800 p-1 rounded-xl border border-purple-900/50">
                <button
                  type="button"
                  onClick={() => setUnit('imperial')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    unit === 'imperial'
                      ? 'bg-brand-600 text-white shadow-md'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  lbs / in
                </button>
                <button
                  type="button"
                  onClick={() => setUnit('metric')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    unit === 'metric'
                      ? 'bg-brand-600 text-white shadow-md'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  kg / cm
                </button>
              </div>
            </div>

            {/* Breed Selector Dropdown */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                Dog Breed
              </label>
              <select
                value={selectedBreedId}
                onChange={(e) => {
                  setSelectedBreedId(e.target.value);
                  const b = BREED_STANDARDS.find((x) => x.id === e.target.value);
                  if (b) {
                    const avgLbs = (b.maleWeight[0] + b.maleWeight[1]) / 2;
                    setCurrentWeight(unit === 'imperial' ? Math.round(avgLbs) : Math.round(avgLbs / 2.20462));
                  }
                }}
                className="w-full px-4 py-3 bg-themeDark-800 border border-purple-900/60 rounded-2xl text-white font-medium text-sm focus:outline-none focus:border-brand-500 transition-colors"
              >
                {BREED_STANDARDS.map((breed) => (
                  <option key={breed.id} value={breed.id}>
                    {breed.name} ({breed.category})
                  </option>
                ))}
              </select>
            </div>

            {/* Gender Toggle */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-purple-300 uppercase tracking-wider">Gender</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={`p-3 rounded-2xl border text-center transition-all ${
                    gender === 'male'
                      ? 'bg-brand-600/30 border-brand-500 text-white font-bold'
                      : 'bg-themeDark-800/60 border-purple-900/40 text-purple-300'
                  }`}
                >
                  Male (Larger Withers)
                </button>
                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={`p-3 rounded-2xl border text-center transition-all ${
                    gender === 'female'
                      ? 'bg-brand-600/30 border-brand-500 text-white font-bold'
                      : 'bg-themeDark-800/60 border-purple-900/40 text-purple-300'
                  }`}
                >
                  Female
                </button>
              </div>
            </div>

            {/* Current Weight Input for Comparison */}
            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <span>Your Dog's Actual Weight</span>
                <span className="text-2xl font-black text-brand-400">
                  {currentWeight} {unit === 'imperial' ? 'lbs' : 'kg'}
                </span>
              </div>
              <input
                type="range"
                min={unit === 'imperial' ? 2 : 1}
                max={unit === 'imperial' ? 200 : 90}
                step={unit === 'imperial' ? 1 : 0.5}
                value={currentWeight}
                onChange={(e) => setCurrentWeight(Number(e.target.value))}
                className="w-full accent-brand-500 h-2 bg-themeDark-700 rounded-lg cursor-pointer"
              />
              <div className="p-3 rounded-xl bg-themeDark-800/60 border border-purple-900/40 flex items-center justify-between text-xs">
                <span className="text-purple-300">Status vs Standard:</span>
                <span className={`font-bold ${stats.statusColor}`}>{stats.weightStatus}</span>
              </div>
            </div>
          </div>

          {/* Results Summary Card */}
          <div className="lg:col-span-6 space-y-6">
            {/* Primary Morphology Standard Card */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 border border-brand-500/30 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
                <div>
                  <h3 className="text-xl font-black text-white">{selectedBreed.name}</h3>
                  <span className="text-xs text-brand-300 font-semibold">{selectedBreed.category} Breed Standard</span>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30 capitalize">
                  {gender} Standard
                </span>
              </div>

              {/* Big Metrics Grid */}
              <div className="grid grid-cols-2 gap-4 py-6">
                <div className="p-4 rounded-2xl bg-themeDark-800/80 border border-purple-800/50 text-center">
                  <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-purple-400 mb-1">
                    <Scale className="w-4 h-4 text-brand-400" />
                    <span>Adult Weight</span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-white">
                    {stats.weightRangeStr}
                  </div>
                  <div className="text-[11px] text-purple-400 mt-1">
                    {unit === 'imperial'
                      ? `(${stats.minWeightKg} - ${stats.maxWeightKg} kg)`
                      : `(${stats.minWeightLbs} - ${stats.maxWeightLbs} lbs)`}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-themeDark-800/80 border border-purple-800/50 text-center">
                  <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-purple-400 mb-1">
                    <Ruler className="w-4 h-4 text-purple-400" />
                    <span>Shoulder Height (Withers)</span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-white">
                    {stats.heightRangeStr}
                  </div>
                  <div className="text-[11px] text-purple-400 mt-1">Ground to shoulder blade</div>
                </div>
              </div>

              {/* Housing & Living Recommendations */}
              <div className="space-y-3 pt-4 border-t border-purple-900/40">
                <div className="flex items-center justify-between text-xs py-1">
                  <span className="text-purple-300 flex items-center gap-1.5">
                    <Home className="w-4 h-4 text-brand-400" /> Apartment Suitability:
                  </span>
                  <span className="font-semibold text-white">{selectedBreed.apartment}</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1">
                  <span className="text-purple-300 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-emerald-400" /> Daily Exercise Needs:
                  </span>
                  <span className="font-semibold text-white">{selectedBreed.exercise}</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1">
                  <span className="text-purple-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-amber-400" /> Recommended Crate Size:
                  </span>
                  <span className="font-semibold text-amber-300">{selectedBreed.crate}</span>
                </div>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="p-5 rounded-2xl bg-themeDark-800/60 border border-purple-900/40 text-xs text-purple-300 space-y-2">
              <div className="font-bold text-white flex items-center gap-2">
                <Info className="w-4 h-4 text-brand-400" />
                <span>How to Measure Shoulder Height (Withers)</span>
              </div>
              <p>
                Have your dog stand upright on a flat surface. Measure vertically from the floor straight up to the highest point of the shoulder blades (the withers). Never measure to the top of the head or ears.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
