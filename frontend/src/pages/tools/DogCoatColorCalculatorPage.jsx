import React, { useState, useMemo } from 'react';
import { Dna, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

export default function DogCoatColorCalculatorPage() {
  // Sire (Father) Loci
  const [sireBase, setSireBase] = useState('black'); // 'black' | 'chocolate' | 'yellow' | 'blue' | 'isabella'
  const [sirePattern, setSirePattern] = useState('solid'); // 'solid' | 'tan-points' | 'sable' | 'brindle' | 'merle'
  const [sireWhite, setSireWhite] = useState('none'); // 'none' | 'irish' | 'piebald'

  // Dam (Mother) Loci
  const [damBase, setDamBase] = useState('chocolate'); // 'black' | 'chocolate' | 'yellow' | 'blue' | 'isabella'
  const [damPattern, setDamPattern] = useState('merle'); // 'solid' | 'tan-points' | 'sable' | 'brindle' | 'merle'
  const [damWhite, setDamWhite] = useState('irish'); // 'none' | 'irish' | 'piebald'

  // Canine Genetics Calculation
  const outcomes = useMemo(() => {
    const doubleMerleRisk = sirePattern === 'merle' && damPattern === 'merle';

    // Base Color Probabilities
    const results = [];

    // Check Recessive Red/Yellow (e/e)
    const sireIsYellow = sireBase === 'yellow';
    const damIsYellow = damBase === 'yellow';

    // Dilute (d/d)
    const sireIsDilute = sireBase === 'blue' || sireBase === 'isabella';
    const damIsDilute = damBase === 'blue' || damBase === 'isabella';
    const diluteProb = (sireIsDilute && damIsDilute) ? 1.0 : (sireIsDilute || damIsDilute) ? 0.5 : 0.15;

    // Chocolate (b/b)
    const sireIsBrown = sireBase === 'chocolate' || sireBase === 'isabella';
    const damIsBrown = damBase === 'chocolate' || damBase === 'isabella';
    const brownProb = (sireIsBrown && damIsBrown) ? 1.0 : (sireIsBrown || damIsBrown) ? 0.5 : 0.15;

    // Yellow / Red (e/e)
    if (sireIsYellow && damIsYellow) {
      // 100% Yellow/Red
      results.push({
        name: 'Yellow / Red / Golden (e/e)',
        pattern: sirePattern === 'merle' || damPattern === 'merle' ? 'Ghost Merle or Clear Red' : 'Solid Red/Yellow',
        chance: 100,
        swatch: '#eab308',
        genotype: 'e/e (Recessive Red - overrides black/brown loci)',
      });
    } else {
      // Black / Brown / Dilute possibilities
      if (sirePattern === 'merle' || damPattern === 'merle') {
        const merleChance = doubleMerleRisk ? 50 : 50;
        results.push({
          name: diluteProb > 0.5 ? 'Blue Merle / Slate' : (brownProb > 0.5 ? 'Red / Chocolate Merle' : 'Classic Blue/Black Merle'),
          pattern: 'Merle Marbled (M/m Heterozygous)',
          chance: merleChance,
          swatch: diluteProb > 0.5 ? '#64748b' : (brownProb > 0.5 ? '#78350f' : '#334155'),
          genotype: 'M/m (Melanophilin Marbled Coat)',
        });
      }

      if (doubleMerleRisk) {
        results.push({
          name: 'Double Merle (High Health Risk: Deafness/Blindness)',
          pattern: 'Excessive White / Defective Eye & Ear Pigment',
          chance: 25,
          swatch: '#f8fafc',
          genotype: 'M/M (Homozygous Merle Lethal / Sublethal)',
        });
      }

      const nonMerleChance = doubleMerleRisk ? 25 : (sirePattern === 'merle' || damPattern === 'merle' ? 50 : 100);

      if (sirePattern === 'tan-points' || damPattern === 'tan-points') {
        results.push({
          name: brownProb > 0.5 ? 'Chocolate & Tan Points' : 'Black & Tan Points (Rottweiler / Doberman)',
          pattern: 'Tan Points (Eyebrows, Muzzle, Paws)',
          chance: Math.round(nonMerleChance * 0.5),
          swatch: brownProb > 0.5 ? '#451a03' : '#1e293b',
          genotype: 'a_t/a_t or a_t/a (Agouti Tan Point Allele)',
        });
        results.push({
          name: brownProb > 0.5 ? 'Solid Chocolate / Liver' : 'Solid Black (Dominant K_B)',
          pattern: 'Solid Self Coat',
          chance: Math.round(nonMerleChance * 0.5),
          swatch: brownProb > 0.5 ? '#78350f' : '#0f172a',
          genotype: 'B/_ or b/b',
        });
      } else {
        results.push({
          name: brownProb > 0.5 ? (diluteProb > 0.5 ? 'Isabella / Lilac (b/b d/d)' : 'Chocolate / Liver (b/b)') : (diluteProb > 0.5 ? 'Blue / Charcoal (B/_ d/d)' : 'Dominant Black (B/_ D/_)'),
          pattern: sirePattern === 'brindle' || damPattern === 'brindle' ? 'Brindle Striping (k_br)' : 'Solid / Self',
          chance: nonMerleChance,
          swatch: brownProb > 0.5 ? (diluteProb > 0.5 ? '#a8a29e' : '#78350f') : (diluteProb > 0.5 ? '#475569' : '#0f172a'),
          genotype: 'K_B or k_y with B/b and D/d loci',
        });
      }
    }

    return { results, doubleMerleRisk };
  }, [sireBase, sirePattern, sireWhite, damBase, damPattern, damWhite]);

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/dog-coat-color-calculator"
          title="Dog Coat Color Genetics Calculator"
          category="Genetics & Breeds"
          badge="Canine Loci Lab"
          description="Simulate canine coat genetics across E, K, A, B, and D loci to predict puppy colors, merle, brindle, and tan points."
        />

        {/* Double Merle Alert if triggered */}
        {outcomes.doubleMerleRisk && (
          <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-200 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm space-y-1">
              <strong className="block text-rose-300 font-black">CRITICAL CANINE BREEDING ADVISORY: DOUBLE MERLE RISK!</strong>
              <p>
                Both Sire and Dam carry the Merle (M) gene. Breeding Merle to Merle results in an average of <strong>25% Double Merle (M/M) puppies</strong>, which suffer from micropthalmia (abnormally small/missing eyes), congenital deafness, and skin cancer risks. Ethical kennel clubs prohibit Merle-to-Merle matings.
              </p>
            </div>
          </div>
        )}

        {/* Parents Configuration Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* Sire Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white">Sire (Father) Genotype</h2>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Canine Sire
              </span>
            </div>

            {/* Sire Base Color */}
            <div className="space-y-2">
              <label htmlFor="sire-dog-color-select" className="text-xs font-semibold text-purple-200 block">Sire Base Pigment (B & D Loci)</label>
              <select
                id="sire-dog-color-select"
                value={sireBase}
                onChange={(e) => setSireBase(e.target.value)}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                <option value="black">Black Eumelanin (B/_ D/_)</option>
                <option value="chocolate">Chocolate / Liver (b/b D/_)</option>
                <option value="yellow">Yellow / Red / Golden (e/e Recessive Red)</option>
                <option value="blue">Blue / Charcoal Dilute (B/_ d/d)</option>
                <option value="isabella">Isabella / Lilac (b/b d/d Double Dilute)</option>
              </select>
            </div>

            {/* Sire Pattern */}
            <div className="space-y-2">
              <label htmlFor="sire-dog-pattern-select" className="text-xs font-semibold text-purple-200 block">Sire Pattern & Markings (K, A, M Loci)</label>
              <select
                id="sire-dog-pattern-select"
                value={sirePattern}
                onChange={(e) => setSirePattern(e.target.value)}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                <option value="solid">Solid Self Color (Dominant Black K_B)</option>
                <option value="tan-points">Tan Points / Tricolor (a_t/a_t)</option>
                <option value="sable">Sable / Fawn with dark tips (A_y)</option>
                <option value="brindle">Brindle Tiger Stripes (k_br)</option>
                <option value="merle">Merle Dappled Pattern (M/m)</option>
              </select>
            </div>
          </div>

          {/* Dam Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <h2 className="text-xl font-bold text-white">Dam (Mother) Genotype</h2>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Canine Dam
              </span>
            </div>

            {/* Dam Base Color */}
            <div className="space-y-2">
              <label htmlFor="dam-dog-color-select" className="text-xs font-semibold text-purple-200 block">Dam Base Pigment (B & D Loci)</label>
              <select
                id="dam-dog-color-select"
                value={damBase}
                onChange={(e) => setDamBase(e.target.value)}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                <option value="chocolate">Chocolate / Liver (b/b D/_)</option>
                <option value="black">Black Eumelanin (B/_ D/_)</option>
                <option value="yellow">Yellow / Red / Golden (e/e Recessive Red)</option>
                <option value="blue">Blue / Charcoal Dilute (B/_ d/d)</option>
                <option value="isabella">Isabella / Lilac (b/b d/d Double Dilute)</option>
              </select>
            </div>

            {/* Dam Pattern */}
            <div className="space-y-2">
              <label htmlFor="dam-dog-pattern-select" className="text-xs font-semibold text-purple-200 block">Dam Pattern & Markings (K, A, M Loci)</label>
              <select
                id="dam-dog-pattern-select"
                value={damPattern}
                onChange={(e) => setDamPattern(e.target.value)}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                <option value="merle">Merle Dappled Pattern (M/m)</option>
                <option value="solid">Solid Self Color (Dominant Black K_B)</option>
                <option value="tan-points">Tan Points / Tricolor (a_t/a_t)</option>
                <option value="sable">Sable / Fawn with dark tips (A_y)</option>
                <option value="brindle">Brindle Tiger Stripes (k_br)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Prediction Results */}
        <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6 mb-16">
          <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block mb-1">
                LITTER COLOR PROBABILITIES
              </span>
              <h3 className="text-2xl font-black text-white">Projected Puppy Coat Colors</h3>
            </div>
            <Dna className="w-6 h-6 text-amber-400" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {outcomes.results.map((res, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl border border-white/20 shadow-inner flex-shrink-0"
                    style={{ backgroundColor: res.swatch }}
                  />
                  <div>
                    <p className="text-sm font-bold text-white">{res.name}</p>
                    <p className="text-xs text-amber-300/80">{res.pattern}</p>
                    <span className="text-[10px] text-purple-400 block mt-0.5">{res.genotype}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-amber-400">{res.chance}%</span>
                  <span className="text-[10px] text-purple-400 block">Probability</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Loci Guide */}
        <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
          <h3 className="text-xl font-bold text-white">Key Canine Coat Color Loci:</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-purple-200/80">
            <div className="p-3.5 rounded-xl bg-themeDark-950 border border-purple-900/40">
              <strong className="text-white block mb-1">E-Locus (Extension)</strong>
              Controls red vs dark eumelanin. Recessive `e/e` turns any dog pure yellow/golden (Golden Retrievers, Yellow Labs).
            </div>
            <div className="p-3.5 rounded-xl bg-themeDark-950 border border-purple-900/40">
              <strong className="text-white block mb-1">K-Locus & A-Locus</strong>
              Dominant `K_B` creates solid black. If a dog is `k_y/k_y`, Agouti alleles express as sable fawn, wolf grey, or tan points.
            </div>
            <div className="p-3.5 rounded-xl bg-themeDark-950 border border-purple-900/40">
              <strong className="text-white block mb-1">B-Locus & D-Locus</strong>
              `b/b` dilutes black pigment to chocolate liver. `d/d` dilutes black to blue/slate, and chocolate to Isabella lilac.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
