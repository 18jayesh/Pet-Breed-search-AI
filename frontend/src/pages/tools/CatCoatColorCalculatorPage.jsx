import React, { useState, useMemo } from 'react';
import { Dna } from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

export default function CatCoatColorCalculatorPage() {
  // Sire (Father) attributes - Males are XY (only 1 O or o allele)
  const [sireColor, setSireColor] = useState('black'); // 'black' | 'blue' | 'red' | 'cream' | 'chocolate' | 'cinnamon'
  const [sirePattern, setSirePattern] = useState('tabby'); // 'solid' | 'tabby' | 'pointed'
  const [sireWhite, setSireWhite] = useState('none'); // 'none' | 'some' | 'high'

  // Dam (Mother) attributes - Females are XX (can be OO, Oo tortie, or oo non-red)
  const [damColor, setDamColor] = useState('tortie'); // 'black' | 'blue' | 'red' | 'cream' | 'tortie' | 'calico-dilute'
  const [damPattern, setDamPattern] = useState('tabby'); // 'solid' | 'tabby' | 'pointed'
  const [damWhite, setDamWhite] = useState('some'); // 'none' | 'some' | 'high'

  // Feline Genetics Calculation Engine
  const litterProbabilities = useMemo(() => {
    // 1. Sire red status:
    // 'red' or 'cream' -> Sire gives Y to sons (no color) and X(O) to daughters.
    // 'black', 'blue', 'chocolate', 'cinnamon' -> Sire gives Y to sons and X(o) to daughters.
    const sireIsRed = sireColor === 'red' || sireColor === 'cream';

    // 2. Dam red status:
    // 'red' -> OO (gives X(O) to all kittens)
    // 'cream' -> OO (dilute)
    // 'tortie' or 'calico-dilute' -> Oo (gives 50% X(O), 50% X(o))
    // non-red ('black', 'blue', etc.) -> oo (gives X(o) to all kittens)
    const damIsRed = damColor === 'red' || damColor === 'cream';
    const damIsTortie = damColor === 'tortie' || damColor === 'calico-dilute';

    // Dilution status
    const sireIsDilute = sireColor === 'blue' || sireColor === 'cream';
    const damIsDilute = damColor === 'blue' || damColor === 'cream' || damColor === 'calico-dilute';

    // Estimate dilute chance in offspring:
    // If both dilute -> 100% dilute
    // If one dilute -> ~50% if the other carries dilute, or 0% if non-carrier.
    // We display standard probability assuming carrier frequency.
    const diluteProbability = (sireIsDilute && damIsDilute) ? 1.0 : (sireIsDilute || damIsDilute) ? 0.5 : 0.25;

    // Pattern (Agouti):
    // Tabby is dominant (A). If either is tabby, kittens have ~75% chance of tabby.
    const tabbyProbability = (sirePattern === 'tabby' && damPattern === 'tabby')
      ? 0.85
      : (sirePattern === 'tabby' || damPattern === 'tabby')
      ? 0.55
      : 0.1;

    // White Spotting (S gene):
    let whiteLabel = 'No White Spotting';
    if (sireWhite === 'high' || damWhite === 'high') {
      whiteLabel = 'High White (Bicolor / Harlequin / Van)';
    } else if (sireWhite === 'some' || damWhite === 'some') {
      whiteLabel = 'Low-to-Medium White (Tuxedo, Mitted Paws, Locket)';
    }

    // Male Kittens (XY):
    // Sons inherit their single X from the Dam! Sire's color has ZERO impact on sons' red/black status!
    const maleOutcomes = [];
    if (damIsRed) {
      // 100% Red/Cream
      maleOutcomes.push({
        color: diluteProbability >= 0.7 ? 'Cream / Buff' : 'Red / Ginger Orange',
        pattern: tabbyProbability > 0.5 ? 'Tabby Pattern (Ghost or Agouti)' : 'Solid Red',
        chance: 100,
        swatch: '#f97316',
        genotype: 'X(O) Y (Hemizygous Red)',
      });
    } else if (damIsTortie) {
      // 50% Red, 50% Black/Grey
      maleOutcomes.push({
        color: diluteProbability >= 0.5 ? 'Cream (Dilute Red)' : 'Red / Ginger',
        pattern: tabbyProbability > 0.5 ? 'Tabby' : 'Solid',
        chance: 50,
        swatch: '#f97316',
        genotype: 'X(O) Y (Inherited mother\'s Red X)',
      });
      maleOutcomes.push({
        color: diluteProbability >= 0.5 ? 'Blue / Slate Grey' : 'Black / Brown',
        pattern: tabbyProbability > 0.5 ? 'Brown/Grey Tabby' : 'Solid Black/Grey',
        chance: 50,
        swatch: '#334155',
        genotype: 'X(o) Y (Inherited mother\'s Non-red X)',
      });
    } else {
      // 100% Black/Blue/Brown (Non-red)
      maleOutcomes.push({
        color: diluteProbability >= 0.5 ? 'Blue / Grey' : 'Black / Dark Brown',
        pattern: tabbyProbability > 0.5 ? 'Mackerel or Classic Tabby' : 'Solid Self Coat',
        chance: 100,
        swatch: '#1e293b',
        genotype: 'X(o) Y (Hemizygous Non-Red)',
      });
    }

    // Female Kittens (XX):
    // Daughters inherit 1 X from Sire and 1 X from Dam.
    const femaleOutcomes = [];
    if (sireIsRed) {
      // Sire gives X(O)
      if (damIsRed) {
        // X(O) + X(O) = 100% Red/Cream Females
        femaleOutcomes.push({
          color: diluteProbability >= 0.7 ? 'Cream' : 'Red / Ginger',
          pattern: tabbyProbability > 0.5 ? 'Tabby' : 'Solid Red',
          chance: 100,
          swatch: '#ea580c',
          genotype: 'X(O) X(O) (Homozygous Red Female)',
        });
      } else if (damIsTortie) {
        // X(O) + X(O) [50% Red] OR X(O) + X(o) [50% Tortoiseshell/Calico]
        femaleOutcomes.push({
          color: 'Tortoiseshell / Calico (Tri-color)',
          pattern: tabbyProbability > 0.5 ? 'Torbie (Patched Tabby)' : 'Tortoiseshell',
          chance: 50,
          swatch: '#b45309',
          genotype: 'X(O) X(o) (Heterozygous Co-dominant)',
        });
        femaleOutcomes.push({
          color: diluteProbability >= 0.5 ? 'Cream' : 'Red / Ginger',
          pattern: tabbyProbability > 0.5 ? 'Tabby' : 'Solid Red',
          chance: 50,
          swatch: '#f97316',
          genotype: 'X(O) X(O) (Homozygous Red)',
        });
      } else {
        // Sire is Red X(O), Dam is non-red X(o) -> 100% Tortoiseshell / Calico!
        femaleOutcomes.push({
          color: diluteProbability >= 0.5 ? 'Dilute Calico / Blue-Cream' : 'Tortoiseshell / Calico',
          pattern: tabbyProbability > 0.5 ? 'Torbie (Tabby Calico)' : 'Tortoiseshell',
          chance: 100,
          swatch: '#d97706',
          genotype: 'X(O) X(o) (100% Calico/Tortoiseshell Daughters)',
        });
      }
    } else {
      // Sire is non-red X(o)
      if (damIsRed) {
        // Sire gives X(o), Dam gives X(O) -> 100% Tortoiseshell / Calico!
        femaleOutcomes.push({
          color: diluteProbability >= 0.5 ? 'Dilute Calico / Blue-Cream' : 'Tortoiseshell / Calico',
          pattern: tabbyProbability > 0.5 ? 'Torbie (Tabby Calico)' : 'Classic Tortie',
          chance: 100,
          swatch: '#d97706',
          genotype: 'X(O) X(o) (Heterozygous Calico)',
        });
      } else if (damIsTortie) {
        // X(o) + X(O) [50% Tortie] OR X(o) + X(o) [50% Black/Grey]
        femaleOutcomes.push({
          color: diluteProbability >= 0.5 ? 'Dilute Calico' : 'Tortoiseshell / Calico',
          pattern: tabbyProbability > 0.5 ? 'Torbie' : 'Tortoiseshell',
          chance: 50,
          swatch: '#b45309',
          genotype: 'X(O) X(o)',
        });
        femaleOutcomes.push({
          color: diluteProbability >= 0.5 ? 'Blue / Slate Grey' : 'Black / Dark Brown',
          pattern: tabbyProbability > 0.5 ? 'Brown/Grey Tabby' : 'Solid Black',
          chance: 50,
          swatch: '#1e293b',
          genotype: 'X(o) X(o) (Homozygous Non-red)',
        });
      } else {
        // Non-red + Non-red -> 100% Black/Blue/Brown females
        femaleOutcomes.push({
          color: diluteProbability >= 0.5 ? 'Blue / Slate Grey' : 'Black / Brown',
          pattern: tabbyProbability > 0.5 ? 'Tabby Pattern' : 'Solid Black/Grey',
          chance: 100,
          swatch: '#1e293b',
          genotype: 'X(o) X(o) (Homozygous Non-red)',
        });
      }
    }

    return {
      maleOutcomes,
      femaleOutcomes,
      whiteLabel,
      tabbyProbability: Math.round(tabbyProbability * 100),
      diluteProbability: Math.round(diluteProbability * 100),
    };
  }, [sireColor, sirePattern, sireWhite, damColor, damPattern, damWhite]);

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/cat-coat-color-calculator"
          title="Cat Coat Color & Genetics Calculator"
          category="Genetics & Breeds"
          badge="Mendelian Genetics Lab"
          description="Simulate feline coat genetics, X-linked Red alleles, tabby patterns, and dilute genes to predict kitten litter colors."
        />

        {/* Genetics Parents Configurator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* Sire (Father) Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <div>
                <span className="text-[10px] uppercase font-black tracking-wider text-blue-400 block">Father (XY Male)</span>
                <h2 className="text-xl font-bold text-white">Sire Phenotype</h2>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                XY Chromosomes
              </span>
            </div>

            {/* Sire Base Color */}
            <div className="space-y-2">
              <label htmlFor="sire-color-select" className="text-xs font-semibold text-purple-200 block">Sire Base Fur Color</label>
              <select
                id="sire-color-select"
                value={sireColor}
                onChange={(e) => setSireColor(e.target.value)}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                <option value="black">Black / Brown (Eumelanin, Non-red)</option>
                <option value="blue">Blue / Slate Grey (Dilute Black)</option>
                <option value="red">Red / Ginger Orange (Phaeomelanin, X-O)</option>
                <option value="cream">Cream / Buff (Dilute Red, X-O)</option>
                <option value="chocolate">Chocolate / Warm Cinnamon</option>
              </select>
            </div>

            {/* Sire Pattern */}
            <div className="space-y-2">
              <label htmlFor="sire-pattern-select" className="text-xs font-semibold text-purple-200 block">Sire Coat Pattern</label>
              <select
                id="sire-pattern-select"
                value={sirePattern}
                onChange={(e) => setSirePattern(e.target.value)}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                <option value="tabby">Tabby (Mackerel, Classic, or Spotted Stripes)</option>
                <option value="solid">Solid / Self (No visible stripes)</option>
                <option value="pointed">Colorpoint / Siamese Pattern</option>
              </select>
            </div>

            {/* Sire White Spotting */}
            <div className="space-y-2">
              <label htmlFor="sire-white-select" className="text-xs font-semibold text-purple-200 block">Sire White Spotting (S Gene)</label>
              <select
                id="sire-white-select"
                value={sireWhite}
                onChange={(e) => setSireWhite(e.target.value)}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                <option value="none">Solid Color (No White)</option>
                <option value="some">Low White (Tuxedo, White Paws, Locket)</option>
                <option value="high">High White (Bicolor, Harlequin, Van)</option>
              </select>
            </div>
          </div>

          {/* Dam (Mother) Card */}
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
              <div>
                <span className="text-[10px] uppercase font-black tracking-wider text-pink-400 block">Mother (XX Female)</span>
                <h2 className="text-xl font-bold text-white">Dam Phenotype</h2>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-pink-500/20 text-pink-300 border border-pink-500/30">
                XX Chromosomes
              </span>
            </div>

            {/* Dam Base Color */}
            <div className="space-y-2">
              <label htmlFor="dam-color-select" className="text-xs font-semibold text-purple-200 block">Dam Base Fur Color</label>
              <select
                id="dam-color-select"
                value={damColor}
                onChange={(e) => setDamColor(e.target.value)}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                <option value="tortie">Tortoiseshell / Calico (Tri-color Oo)</option>
                <option value="calico-dilute">Dilute Calico / Blue-Cream (Oo dd)</option>
                <option value="black">Black / Brown (oo)</option>
                <option value="blue">Blue / Slate Grey (oo dd)</option>
                <option value="red">Red / Ginger Orange (OO)</option>
                <option value="cream">Cream / Buff (OO dd)</option>
              </select>
            </div>

            {/* Dam Pattern */}
            <div className="space-y-2">
              <label htmlFor="dam-pattern-select" className="text-xs font-semibold text-purple-200 block">Dam Coat Pattern</label>
              <select
                id="dam-pattern-select"
                value={damPattern}
                onChange={(e) => setDamPattern(e.target.value)}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                <option value="tabby">Tabby / Torbie Pattern (Agouti Allele)</option>
                <option value="solid">Solid / Non-Agouti</option>
                <option value="pointed">Colorpoint / Siamese Pointed</option>
              </select>
            </div>

            {/* Dam White Spotting */}
            <div className="space-y-2">
              <label htmlFor="dam-white-select" className="text-xs font-semibold text-purple-200 block">Dam White Spotting (S Gene)</label>
              <select
                id="dam-white-select"
                value={damWhite}
                onChange={(e) => setDamWhite(e.target.value)}
                className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                <option value="some">Low White (Calico / Tuxedo Paws)</option>
                <option value="none">No White Spotting</option>
                <option value="high">High White (Van / Harlequin)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Prediction Results by Gender */}
        <div className="space-y-8 mb-16">
          <div className="text-center max-w-xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              PUNNETT SQUARE OUTCOMES
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-white">Projected Offspring Kittens</h3>
            <p className="text-xs text-purple-200/70 mt-1">
              Because the Red gene is X-linked, male and female kittens inherit completely different color probabilities!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Male Kittens Column */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4 border-t-4 border-blue-500">
              <div className="flex items-center justify-between pb-3 border-b border-purple-900/40">
                <h4 className="text-lg font-bold text-white flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-500" />
                  <span>Male Kittens (XY)</span>
                </h4>
                <span className="text-xs text-blue-300 font-semibold">Inherit X solely from Mother</span>
              </div>

              <div className="space-y-3">
                {litterProbabilities.maleOutcomes.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl border border-white/20 shadow-inner flex-shrink-0"
                        style={{ backgroundColor: item.swatch }}
                      />
                      <div>
                        <p className="text-sm font-bold text-white">{item.color}</p>
                        <p className="text-xs text-purple-300/70">{item.pattern}</p>
                        <span className="text-[10px] text-purple-400 block mt-0.5">{item.genotype}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-black text-brand-300">{item.chance}%</span>
                      <span className="text-[10px] text-purple-400 block">Chance</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Female Kittens Column */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4 border-t-4 border-pink-500">
              <div className="flex items-center justify-between pb-3 border-b border-purple-900/40">
                <h4 className="text-lg font-bold text-white flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-pink-500" />
                  <span>Female Kittens (XX)</span>
                </h4>
                <span className="text-xs text-pink-300 font-semibold">Inherit 1 X from each Parent</span>
              </div>

              <div className="space-y-3">
                {litterProbabilities.femaleOutcomes.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/50 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl border border-white/20 shadow-inner flex-shrink-0"
                        style={{ backgroundColor: item.swatch }}
                      />
                      <div>
                        <p className="text-sm font-bold text-white">{item.color}</p>
                        <p className="text-xs text-purple-300/70">{item.pattern}</p>
                        <span className="text-[10px] text-purple-400 block mt-0.5">{item.genotype}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-black text-brand-300">{item.chance}%</span>
                      <span className="text-[10px] text-purple-400 block">Chance</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Genetic Modifiers Card */}
          <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <Dna className="w-4 h-4 text-brand-400" />
              <span>Secondary Genetic Modifiers & Physical Traits</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/40 space-y-1">
                <span className="text-purple-400 font-bold block">Tabby Pattern Probability</span>
                <span className="text-xl font-black text-white">{litterProbabilities.tabbyProbability}%</span>
                <p className="text-[11px] text-purple-300/60">Agouti (A) gene causes banded tiger or swirl pattern.</p>
              </div>

              <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/40 space-y-1">
                <span className="text-purple-400 font-bold block">Dilute Coat (dd) Chance</span>
                <span className="text-xl font-black text-white">~{litterProbabilities.diluteProbability}%</span>
                <p className="text-[11px] text-purple-300/60">Turns Black to Blue/Grey and Orange to Cream.</p>
              </div>

              <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/40 space-y-1">
                <span className="text-purple-400 font-bold block">White Spotting Distribution</span>
                <span className="text-sm font-black text-white block mt-1">{litterProbabilities.whiteLabel}</span>
                <p className="text-[11px] text-purple-300/60">Piebald (S) gene controls white patches and paws.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Educational Genetics Explanation */}
        <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
          <h3 className="text-xl font-black text-white">Why Are Calico Cats Almost Always Female?</h3>
          <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
            The feline Orange gene (O) is located exclusively on the X chromosome. Because male cats have only one X chromosome (XY), they can only ever express pure Red (O) or pure Non-Red/Black (o). A cat requires <strong>two X chromosomes (XX)</strong> with one O allele and one o allele (Oo) plus cellular X-inactivation (Lyonization) to express both Black and Orange fur patches simultaneously.
          </p>
        </div>
      </div>
    </div>
  );
}
