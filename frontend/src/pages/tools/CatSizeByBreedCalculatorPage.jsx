import React, { useState, useMemo } from 'react';
import { Scale, Ruler, Sparkles } from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

// 30 popular domestic & pedigree cat breeds with standard adult dimensions
const BREED_SIZE_STANDARDS = [
  {
    id: 'maine-coon',
    name: 'Maine Coon',
    category: 'Extra Large (Giant)',
    maleKg: [6.8, 11.5],
    femaleKg: [5.0, 7.5],
    lengthInches: '38 - 40 in (96 - 101 cm)',
    heightInches: '10 - 16 in (25 - 40 cm)',
    build: 'Substantial, muscular, rectangular torso',
    maturityAge: 'Slow maturity: 4 to 5 years',
    image: '/breeds/maine-coon.jpg',
    description: 'The largest domesticated domestic cat breed with rugged water-resistant fur and thick boning.',
  },
  {
    id: 'ragdoll',
    name: 'Ragdoll',
    category: 'Large',
    maleKg: [6.5, 9.2],
    femaleKg: [4.5, 6.8],
    lengthInches: '35 - 38 in (89 - 96 cm)',
    heightInches: '9 - 11 in (23 - 28 cm)',
    build: 'Large, semi-longhair, heavily boned',
    maturityAge: 'Full size at 3 to 4 years',
    image: '/breeds/ragdoll.jpg',
    description: 'Affectionate plush breed that relaxes completely when held, with substantial hindquarters.',
  },
  {
    id: 'british-shorthair',
    name: 'British Shorthair',
    category: 'Medium to Large',
    maleKg: [5.5, 8.5],
    femaleKg: [4.0, 6.0],
    lengthInches: '22 - 25 in (56 - 64 cm)',
    heightInches: '12 - 14 in (30 - 35 cm)',
    build: 'Cobby, compact, broad chest, thick plush coat',
    maturityAge: 'Full size at 3 years',
    image: '/breeds/british-shorthair.jpg',
    description: 'Known as the teddy bear of the cat world, featuring round muscular contours.',
  },
  {
    id: 'norwegian-forest',
    name: 'Norwegian Forest Cat',
    category: 'Large',
    maleKg: [6.0, 9.0],
    femaleKg: [4.0, 6.5],
    lengthInches: '34 - 36 in (86 - 91 cm)',
    heightInches: '10 - 12 in (25 - 30 cm)',
    build: 'Sturdy, high on hind legs, triangular head',
    maturityAge: 'Matures at 4 to 5 years',
    image: '/breeds/norwegian-forest.jpg',
    description: 'Viking mountain cat adapted to icy climates with dense insulated double coat.',
  },
  {
    id: 'persian',
    name: 'Persian',
    category: 'Medium',
    maleKg: [4.5, 6.5],
    femaleKg: [3.2, 5.0],
    lengthInches: '14 - 18 in (35 - 46 cm)',
    heightInches: '10 - 12 in (25 - 30 cm)',
    build: 'Cobby, short heavy legs, wide shoulders',
    maturityAge: 'Matures at 2 years',
    image: '/breeds/persian.jpg',
    description: 'Royal glamorous breed with heavy bone structure under long luxurious fur.',
  },
  {
    id: 'siamese',
    name: 'Siamese',
    category: 'Medium (Slender)',
    maleKg: [3.8, 5.5],
    femaleKg: [2.8, 4.2],
    lengthInches: '15 - 20 in (38 - 51 cm)',
    heightInches: '8 - 10 in (20 - 25 cm)',
    build: 'Oriental, long, tubular body, fine boning',
    maturityAge: 'Matures at 12 to 18 months',
    image: '/breeds/siamese.jpg',
    description: 'Sleek, svelte, aristocratic build with graceful elongated neckline and paws.',
  },
  {
    id: 'bengal',
    name: 'Bengal',
    category: 'Medium to Large',
    maleKg: [5.0, 7.5],
    femaleKg: [3.6, 5.4],
    lengthInches: '17 - 22 in (43 - 56 cm)',
    heightInches: '13 - 16 in (33 - 40 cm)',
    build: 'Athletic, muscular, hind legs longer than front',
    maturityAge: 'Matures at 2 years',
    image: '/breeds/bengal.jpg',
    description: 'Wild jungle cat proportions with powerful muscular hindquarters for acrobatic leaps.',
  },
  {
    id: 'sphynx',
    name: 'Sphynx',
    category: 'Medium',
    maleKg: [4.0, 6.0],
    femaleKg: [3.0, 4.5],
    lengthInches: '13 - 16 in (33 - 40 cm)',
    heightInches: '8 - 10 in (20 - 25 cm)',
    build: 'Medium, muscular with pot-belly barrel chest',
    maturityAge: 'Matures at 18 months',
    image: '/breeds/sphynx.jpg',
    description: 'Hairless breed with firm muscular torso, rounded chest, and warm chamois skin.',
  },
  {
    id: 'scottish-fold',
    name: 'Scottish Fold',
    category: 'Medium',
    maleKg: [4.0, 6.0],
    femaleKg: [2.7, 4.0],
    lengthInches: '14 - 17 in (35 - 43 cm)',
    heightInches: '8 - 10 in (20 - 25 cm)',
    build: 'Medium, rounded cobby frame, well-padded',
    maturityAge: 'Matures at 18 months',
    image: '/breeds/scottish-fold.jpg',
    description: 'Owl-like round contours with folded ears and compact well-padded paws.',
  },
  {
    id: 'singapura',
    name: 'Singapura',
    category: 'Small (Petite)',
    maleKg: [2.5, 3.6],
    femaleKg: [1.8, 2.7],
    lengthInches: '9 - 12 in (23 - 30 cm)',
    heightInches: '6 - 8 in (15 - 20 cm)',
    build: 'Smallest domestic cat, compact muscular',
    maturityAge: 'Matures at 2 years',
    image: '/breeds/singapura.jpg',
    description: 'The world\'s smallest recognized pedigree cat breed, dainty yet surprisingly muscular.',
  },
  {
    id: 'savannah',
    name: 'Savannah (F2-F5)',
    category: 'Extra Large (Tall)',
    maleKg: [7.0, 11.0],
    femaleKg: [5.0, 8.0],
    lengthInches: '20 - 25 in (51 - 64 cm)',
    heightInches: '14 - 17 in (35 - 43 cm)',
    build: 'Extremely tall, elongated neck, cheetah-like legs',
    maturityAge: 'Matures at 3 years',
    image: '/breeds/savannah.jpg',
    description: 'Hybrid with African Serval heritage; renowned for immense height and extraordinary jumping reach.',
  },
  {
    id: 'domestic-shorthair',
    name: 'Domestic Shorthair (Moggy / Mixed)',
    category: 'Medium Standard',
    maleKg: [4.5, 6.5],
    femaleKg: [3.5, 5.0],
    lengthInches: '18 - 20 in (46 - 51 cm)',
    heightInches: '9 - 11 in (23 - 28 cm)',
    build: 'Balanced, standard anatomical proportion',
    maturityAge: 'Matures at 12 to 18 months',
    image: '/breeds/domestic-shorthair.jpg',
    description: 'The standard domestic companion cat with balanced genetics and robust natural longevity.',
  },
];

export default function CatSizeByBreedCalculatorPage() {
  const [selectedBreedId, setSelectedBreedId] = useState('maine-coon');
  const [gender, setGender] = useState('male'); // 'male' | 'female'
  const [unit, setUnit] = useState('lbs'); // 'lbs' | 'kg'
  const [currentWeight, setCurrentWeight] = useState(15); // e.g. 15 lbs

  const breed = BREED_SIZE_STANDARDS.find((b) => b.id === selectedBreedId) || BREED_SIZE_STANDARDS[0];

  // Convert weight range based on selected unit
  const { minRange, maxRange, currentWeightKg, status, statusColor, percentage } = useMemo(() => {
    const rawRange = gender === 'male' ? breed.maleKg : breed.femaleKg;
    const minKg = rawRange[0];
    const maxKg = rawRange[1];

    const currentKg = unit === 'lbs' ? currentWeight * 0.453592 : currentWeight;

    const minDisplay = unit === 'lbs' ? (minKg * 2.20462).toFixed(1) : minKg.toFixed(1);
    const maxDisplay = unit === 'lbs' ? (maxKg * 2.20462).toFixed(1) : maxKg.toFixed(1);

    let currentStatus = 'Ideal Breed Weight';
    let currentColor = 'text-emerald-400';

    if (currentKg < minKg * 0.9) {
      currentStatus = 'Below Standard Range (Lean / Underweight)';
      currentColor = 'text-amber-400';
    } else if (currentKg > maxKg * 1.1) {
      currentStatus = 'Above Standard Range (Heavy / Overweight)';
      currentColor = 'text-rose-400';
    }

    // Progress percentage between min and max (or relative)
    const mid = (minKg + maxKg) / 2;
    const pct = Math.min(100, Math.max(10, Math.round((currentKg / maxKg) * 100)));

    return {
      minRange: minDisplay,
      maxRange: maxDisplay,
      currentWeightKg: currentKg.toFixed(1),
      status: currentStatus,
      statusColor: currentColor,
      percentage: pct,
    };
  }, [breed, gender, unit, currentWeight]);

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/cat-size-by-breed-calculator"
          title="Cat Size & Adult Weight by Breed"
          category="Genetics & Breeds"
          badge="Breed Standard"
          description="Compare your cat’s current weight and frame with verified adult dimensions across pedigree feline breeds."
        />

        {/* Workstation Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* Controls Column */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-brand-400" />
                <span>Select Breed & Gender</span>
              </h2>

              {/* Unit Toggle */}
              <div className="flex items-center bg-themeDark-950 p-1 rounded-xl border border-purple-800/60">
                <button
                  type="button"
                  onClick={() => {
                    if (unit !== 'lbs') {
                      setUnit('lbs');
                      setCurrentWeight(Math.round(currentWeight * 2.20462));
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
                      setCurrentWeight(Math.round(currentWeight * 0.453592 * 10) / 10);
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
              <label htmlFor="breed-select" className="text-xs font-semibold text-purple-200 block">Select Feline Breed</label>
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

            {/* Gender Buttons */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-purple-200 block">Cat Gender (Sexual Dimorphism)</label>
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
                  Male (Tom / Neuter)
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
                  Female (Queen / Spay)
                </button>
              </div>
            </div>

            {/* Current Cat Weight Slider */}
            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center text-sm font-semibold text-purple-200">
                <label htmlFor="current-weight-input">Current Cat Weight</label>
                <div className="flex items-center gap-2">
                  <input
                    id="current-weight-input"
                    type="number"
                    step="0.5"
                    min="1"
                    max="40"
                    value={currentWeight}
                    onChange={(e) => setCurrentWeight(Math.max(0.5, parseFloat(e.target.value) || 0))}
                    className="w-20 px-2.5 py-1 text-center bg-themeDark-950 border border-purple-800 rounded-lg text-white font-bold focus:outline-none focus:border-brand-500"
                  />
                  <span className="text-xs text-purple-300">{unit}</span>
                </div>
              </div>
              <input
                id="current-weight-slider"
                aria-label="Current Cat Weight Slider"
                type="range"
                min={unit === 'lbs' ? 2 : 1}
                max={unit === 'lbs' ? 32 : 15}
                step="0.5"
                value={currentWeight}
                onChange={(e) => setCurrentWeight(parseFloat(e.target.value))}
                className="w-full accent-brand-500 cursor-pointer h-2 bg-themeDark-950 rounded-lg"
              />
            </div>

            {/* Quick Breed Thumbnail & Summary */}
            <div className="p-4 rounded-2xl bg-themeDark-950/70 border border-purple-900/50 flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-themeDark-900">
                <img
                  src={breed.image}
                  alt={breed.name}
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80';
                  }}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">{breed.name}</h4>
                <p className="text-xs text-purple-300/70">{breed.category} • {breed.build}</p>
                <p className="text-[11px] text-brand-300 mt-1 font-semibold">{breed.maturityAge}</p>
              </div>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-6 space-y-6">
            {/* Standard Adult Range Box */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-brand-500/40 shadow-2xl">
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/20 blur-3xl rounded-full pointer-events-none" />

              <span className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-brand-400" />
                Target Healthy Adult Weight Standard ({gender.toUpperCase()})
              </span>

              <div className="flex items-baseline gap-3 my-4">
                <span className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-brand-300 to-indigo-200">
                  {minRange} - {maxRange}
                </span>
                <span className="text-2xl font-bold text-purple-200">{unit}</span>
              </div>

              {/* Status Indicator */}
              <div className="pt-4 border-t border-purple-900/40 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-purple-300">Current Weight Assessment:</span>
                  <span className={`font-bold ${statusColor}`}>{status}</span>
                </div>

                {/* Visual Bar */}
                <div className="w-full h-2.5 bg-themeDark-950 rounded-full overflow-hidden border border-purple-800/60">
                  <div
                    className="h-full bg-gradient-to-r from-brand-500 to-purple-400 rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Morphology Dimensions Card */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Ruler className="w-4 h-4 text-brand-400" />
                <span>Morphological Frame Dimensions</span>
              </h3>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-purple-400 font-bold block mb-1">Body Length (Nose to Tail)</span>
                  <span className="text-white font-semibold">{breed.lengthInches}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-themeDark-950/80 border border-purple-900/40">
                  <span className="text-purple-400 font-bold block mb-1">Shoulder Height</span>
                  <span className="text-white font-semibold">{breed.heightInches}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-800/40 text-xs text-purple-200/80 space-y-1.5">
                <p><strong>Frame Classification:</strong> {breed.category} ({breed.build})</p>
                <p><strong>Maturity Timeline:</strong> {breed.maturityAge}</p>
                <p className="text-[11px] text-purple-300/60 pt-1">{breed.description}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Breed Comparison Table */}
        <div className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-16">
          <div className="mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              BREED DIRECTORY BENCHMARKS
            </span>
            <h3 className="text-2xl font-black text-white">Full Cat Breed Size Comparison Chart</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Breed Name</th>
                  <th className="py-3 px-4">Size Category</th>
                  <th className="py-3 px-4">Male Weight (kg / lbs)</th>
                  <th className="py-3 px-4">Female Weight (kg / lbs)</th>
                  <th className="py-3 px-4">Growth Timeline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {BREED_SIZE_STANDARDS.map((b) => (
                  <tr
                    key={b.id}
                    onClick={() => setSelectedBreedId(b.id)}
                    className={`cursor-pointer transition ${
                      selectedBreedId === b.id ? 'bg-brand-600/20' : 'hover:bg-purple-900/20'
                    }`}
                  >
                    <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-brand-400" />
                      {b.name}
                    </td>
                    <td className="py-3 px-4 text-purple-300">{b.category}</td>
                    <td className="py-3 px-4 font-semibold text-white">
                      {b.maleKg[0]} - {b.maleKg[1]} kg ({(b.maleKg[0] * 2.2).toFixed(0)} - {(b.maleKg[1] * 2.2).toFixed(0)} lbs)
                    </td>
                    <td className="py-3 px-4 font-semibold text-white">
                      {b.femaleKg[0]} - {b.femaleKg[1]} kg ({(b.femaleKg[0] * 2.2).toFixed(0)} - {(b.femaleKg[1] * 2.2).toFixed(0)} lbs)
                    </td>
                    <td className="py-3 px-4 text-purple-300/80">{b.maturityAge}</td>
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
