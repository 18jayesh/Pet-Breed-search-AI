import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Dna,
  HelpCircle,
  Sparkles,
  Users,
} from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

const SEO_TITLE = 'Cat Genetics Calculator: Predict Kitten Coat Colors';
const SEO_DESCRIPTION =
  'Use this cat genetics calculator to predict kitten coat colors from both parents. See possible colors, patterns and calico odds for your whole litter.';

const WHAT_IT_PREDICTS = [
  { label: 'Base color', desc: 'black, chocolate, cinnamon or orange (also called red or ginger)' },
  { label: 'Shade', desc: 'dense colors, or diluted versions like blue (grey), cream and lilac' },
  { label: 'Pattern', desc: 'solid or tabby' },
  { label: 'Mixed colors', desc: 'tortoiseshell and calico' },
  { label: 'White', desc: 'white patches or an all-white coat' },
  { label: 'Pointed coats and fur length', desc: 'Siamese-style points, plus long or short hair' },
];

const HOW_TO_USE_STEPS = [
  {
    step: '01',
    title: "Pick the mother's coat.",
    desc: 'Choose her color and pattern, such as black tabby, tortoiseshell or cream.',
  },
  {
    step: '02',
    title: "Pick the father's coat.",
    desc: 'Choose his color and pattern the same way.',
  },
  {
    step: '03',
    title: 'Add hidden genes if you know them.',
    desc: "A cat can carry a gene it doesn't show, like dilute or long hair. Results from a DNA test or a known pedigree make the prediction sharper.",
  },
  {
    step: '04',
    title: 'Run the calculation.',
    desc: 'The tool combines every gene from both parents.',
  },
  {
    step: '05',
    title: 'Read the results.',
    desc: "You'll see each possible kitten coat, its chance as a percentage, and whether it appears in male kittens, female kittens or both.",
  },
];

const GENES_TABLE = [
  {
    gene: 'Orange (O)',
    controls: 'Orange vs. black-based color',
    inheritance: "Carried on the X chromosome, so it's linked to sex",
    example: 'Ginger, tortoiseshell',
  },
  {
    gene: 'Brown (B)',
    controls: 'Shade of black pigment',
    inheritance: 'Black is dominant over chocolate, and chocolate over cinnamon',
    example: 'Chocolate Persian',
  },
  {
    gene: 'Dilute (D)',
    controls: 'Softens color',
    inheritance: 'Recessive: a kitten needs two copies',
    example: 'Black → blue, orange → cream',
  },
  {
    gene: 'Agouti (A)',
    controls: 'Tabby or solid coat',
    inheritance: 'Tabby is dominant over solid',
    example: 'Brown tabby vs. solid black',
  },
  {
    gene: 'White Spotting (S)',
    controls: 'White patches',
    inheritance: 'Dominant, and the amount of white varies',
    example: 'Bicolor, calico',
  },
  {
    gene: 'Dominant White (W)',
    controls: 'All-white coat',
    inheritance: 'Dominant, and it hides every other color gene',
    example: 'White cat carrying hidden colors',
  },
  {
    gene: 'Colorpoint (C)',
    controls: 'Darker face, ears, legs and tail',
    inheritance: 'Recessive',
    example: 'Siamese-style points',
  },
  {
    gene: 'Long Hair (L)',
    controls: 'Fur length',
    inheritance: 'Short hair is dominant, long hair recessive',
    example: 'Long-haired kitten from two short-haired carriers',
  },
];

const WHO_USES_LIST = [
  {
    title: 'Pet owners expecting kittens:',
    desc: 'Get a realistic idea of what the litter might look like before it arrives.',
  },
  {
    title: 'Breeders planning pairings:',
    desc: 'Compare possible matings and see which one gives the best chance of a wanted color, such as blue or lilac.',
  },
  {
    title: 'Breeders working toward breed standards:',
    desc: 'Check which colors a pairing could produce before registering kittens. Registries such as the CFA, TICA, GCCF and FIFe each accept different colors for each breed.',
  },
  {
    title: 'Students and teachers:',
    desc: 'Practise cat Punnett squares and sex-linked inheritance with real examples instead of worksheets.',
  },
  {
    title: 'Curious cat lovers:',
    desc: 'Find out why a rescue cat looks the way it does.',
  },
];

const QUICK_RULES = [
  "Sons get their color from their mother. A male kitten's X chromosome, and so its orange or black color, always comes from the mother.",
  'Two orange parents have only orange-based kittens: red or cream, never black or tortoiseshell.',
  "Two long-haired parents can't have a short-haired kitten.",
  'Two dilute parents have only dilute kittens: blue, cream, lilac and similar shades.',
  'A white parent can hide anything. Dominant white covers the colors underneath, so its kittens can surprise you.',
  'A tabby kitten needs at least one tabby parent, though orange cats can be misleading because they always look striped.',
];

const LIMITATIONS = [
  {
    title: 'Hidden genes change the odds.',
    desc: 'If a parent carries dilute, chocolate or long hair without showing it, the results will differ unless you enter it.',
  },
  {
    title: 'Each kitten is a new roll of the dice.',
    desc: "A 25% chance doesn't mean exactly one kitten in four will have that coat.",
  },
  {
    title: "Fine details aren't predicted.",
    desc: 'The exact amount of white, the shape of tabby stripes and how deep a color looks depend on many smaller genes.',
  },
  {
    title: 'Color says nothing about breed.',
    desc: "Coat color is a physical trait, not a breed, so a calculator can't tell you a cat's breed.",
  },
  {
    title: 'DNA tests give the best inputs.',
    desc: 'For breeding decisions, a feline coat color DNA test from a veterinary genetics lab confirms which genes each parent really carries.',
  },
];

const FAQ_ITEMS = [
  {
    question: '1. Can a genetics calculator for kittens tell me exactly what my kittens will look like?',
    answer:
      'No. It shows which colors are possible and the probability for each. Each kitten receives a random mix of genes from both parents. Littermates can look very different, and the actual litter may not match the calculated percentages.',
  },
  {
    question: '2. Why are calico cats almost always female?',
    answer:
      'Calico and tortoiseshell coats require both the orange and black versions of a gene located on the X chromosome. Females have two X chromosomes and can carry both versions, whereas males typically have only one. Male calicos usually possess an extra X chromosome and are typically sterile.',
  },
  {
    question: "3. What if I don't know my cat's hidden genes?",
    answer:
      'Start with the colors you can see and leave the hidden genes blank. Then, run the calculator again while adding potential carrier genes to see how the results change. For breeding decisions, a DNA test for coat color will provide you with definitive answers.',
  },
  {
    question: '4. Can two orange cats produce a calico or a black kitten?',
    answer:
      'No. When both parents are orange, every kitten inherits only orange-based genes. The kittens will be red or cream (cream if both parents carry the dilution gene) and may have white patches, but they will not be black, tortoiseshell, or calico.',
  },
  {
    question: '5. Can two long-haired cats produce a short-haired kitten?',
    answer:
      'No. Long hair is a recessive trait, so two long-haired cats possess only long-hair genes. However, two short-haired cats can produce a long-haired kitten if both parents carry the gene for long hair.',
  },
  {
    question: "6. Can this calculator analyze my cat's breed?",
    answer:
      "No. The cat color calculator predicts coat color and pattern, not breed. Many colors appear across various breeds as well as in mixed-breed cats. To determine a cat's breed background, you would need a breed DNA test.",
  },
  {
    question: "7. Does the father's color matter for male kittens?",
    answer:
      "For orange and black, no. A male kitten inherits his X chromosome—and with it, his orange or black coloration—from his mother. The father also carries other genes that are passed on to his offspring, such as 'dilute' (a lighter shade of color), 'tabby' (striped or spotted patterns), white spotting, and long hair.",
  },
];

export default function CatCoatColorCalculatorPage() {
  // Sire (Father) attributes
  const [sireColor, setSireColor] = useState('black');
  const [sirePattern, setSirePattern] = useState('tabby');
  const [sireWhite, setSireWhite] = useState('none');
  const [sireFur, setSireFur] = useState('short');
  const [sireCarriesDilute, setSireCarriesDilute] = useState(false);
  const [sireCarriesPointed, setSireCarriesPointed] = useState(false);
  const [sireCarriesLongHair, setSireCarriesLongHair] = useState(false);

  // Dam (Mother) attributes
  const [damColor, setDamColor] = useState('tortie');
  const [damPattern, setDamPattern] = useState('tabby');
  const [damWhite, setDamWhite] = useState('some');
  const [damFur, setDamFur] = useState('short');
  const [damCarriesDilute, setDamCarriesDilute] = useState(false);
  const [damCarriesPointed, setDamCarriesPointed] = useState(false);
  const [damCarriesLongHair, setDamCarriesLongHair] = useState(false);

  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [highlightResult, setHighlightResult] = useState(false);

  const calculatorRef = useRef(null);
  const resultsRef = useRef(null);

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

  const litterProbabilities = useMemo(() => {
    const sireIsRed = sireColor === 'red' || sireColor === 'cream';
    const damIsRed = damColor === 'red' || damColor === 'cream';
    const damIsTortie = damColor === 'tortie' || damColor === 'calico-dilute';

    const sireIsDilute = sireColor === 'blue' || sireColor === 'cream';
    const damIsDilute = damColor === 'blue' || damColor === 'cream' || damColor === 'calico-dilute';

    // Exact Mendelian Dilute (dd) probability factoring expressed + hidden carrier alleles
    let diluteProbability = 0;
    if (sireIsDilute && damIsDilute) {
      diluteProbability = 1.0;
    } else if (sireIsDilute && damCarriesDilute) {
      diluteProbability = 0.5;
    } else if (damIsDilute && sireCarriesDilute) {
      diluteProbability = 0.5;
    } else if (!sireIsDilute && !damIsDilute && sireCarriesDilute && damCarriesDilute) {
      diluteProbability = 0.25;
    }

    // Tabby (A) probability
    const tabbyProbability =
      sirePattern === 'tabby' && damPattern === 'tabby'
        ? 0.75
        : sirePattern === 'tabby' || damPattern === 'tabby'
          ? 0.5
          : 0.0;

    // Colorpoint (c^s) recessive probability
    const sirePointed = sirePattern === 'pointed';
    const damPointed = damPattern === 'pointed';
    let pointedProbability = 0;
    if (sirePointed && damPointed) pointedProbability = 1.0;
    else if (sirePointed && damCarriesPointed) pointedProbability = 0.5;
    else if (damPointed && sireCarriesPointed) pointedProbability = 0.5;
    else if (!sirePointed && !damPointed && sireCarriesPointed && damCarriesPointed) pointedProbability = 0.25;

    // Long Hair (l) recessive probability
    const sireLong = sireFur === 'long';
    const damLong = damFur === 'long';
    let longHairProbability = 0;
    if (sireLong && damLong) longHairProbability = 1.0;
    else if (sireLong && damCarriesLongHair) longHairProbability = 0.5;
    else if (damLong && sireCarriesLongHair) longHairProbability = 0.5;
    else if (!sireLong && !damLong && sireCarriesLongHair && damCarriesLongHair) longHairProbability = 0.25;

    // White Spotting (S)
    let whiteLabel = 'No White Spotting';
    const hasWhiteSpotting = sireWhite !== 'none' || damWhite !== 'none';
    if (sireWhite === 'high' || damWhite === 'high') {
      whiteLabel = 'High White (Bicolor / Harlequin / Van)';
    } else if (sireWhite === 'some' || damWhite === 'some') {
      whiteLabel = 'Low-to-Medium White (Tuxedo, Paws, Calico)';
    }

    const dominantWhiteActive = sireColor === 'white' || damColor === 'white';

    // Male Kittens (XY) inherit single X from Dam
    const maleOutcomes = [];
    if (damIsRed) {
      maleOutcomes.push({
        color: diluteProbability >= 0.5 ? 'Red or Cream (Dilute)' : 'Red / Ginger Orange',
        pattern: 'Tabby (Orange masks solid)',
        chance: 100,
        swatch: '#f97316',
        genotype: 'X(O) Y (Hemizygous Orange)',
      });
    } else if (damIsTortie) {
      maleOutcomes.push({
        color: diluteProbability >= 0.5 ? 'Red or Cream' : 'Red / Ginger',
        pattern: 'Tabby (Orange masks solid)',
        chance: 50,
        swatch: '#f97316',
        genotype: 'X(O) Y (Inherited mother’s Orange X)',
      });
      maleOutcomes.push({
        color: diluteProbability >= 0.5 ? 'Black or Blue / Grey' : 'Black / Brown',
        pattern: tabbyProbability >= 0.5 ? 'Tabby (or Solid)' : 'Solid (or Tabby)',
        chance: 50,
        swatch: '#334155',
        genotype: 'X(o) Y (Inherited mother’s Non-Orange X)',
      });
    } else {
      maleOutcomes.push({
        color: diluteProbability >= 0.5 ? 'Black or Blue / Grey' : 'Black / Dark Brown',
        pattern: tabbyProbability >= 0.5 ? 'Tabby' : 'Solid Self Coat',
        chance: 100,
        swatch: '#1e293b',
        genotype: 'X(o) Y (Hemizygous Non-Orange)',
      });
    }

    // Female Kittens (XX) inherit 1 X from Sire and 1 X from Dam
    const femaleOutcomes = [];
    const tortieLabel = hasWhiteSpotting ? 'Tortoiseshell or Calico' : 'Tortoiseshell';

    if (sireIsRed) {
      if (damIsRed) {
        femaleOutcomes.push({
          color: diluteProbability >= 0.5 ? 'Red or Cream' : 'Red / Ginger',
          pattern: 'Tabby (Orange masks solid)',
          chance: 100,
          swatch: '#ea580c',
          genotype: 'X(O) X(O) (Homozygous Orange Female)',
        });
      } else if (damIsTortie) {
        femaleOutcomes.push({
          color: diluteProbability >= 0.5 ? `${tortieLabel} / Dilute` : tortieLabel,
          pattern: tabbyProbability >= 0.5 ? 'Torbie (Patched Tabby)' : 'Tortoiseshell',
          chance: 50,
          swatch: '#b45309',
          genotype: 'X(O) X(o) (Heterozygous)',
        });
        femaleOutcomes.push({
          color: diluteProbability >= 0.5 ? 'Red or Cream' : 'Red / Ginger',
          pattern: 'Tabby (Orange masks solid)',
          chance: 50,
          swatch: '#f97316',
          genotype: 'X(O) X(O) (Homozygous Orange)',
        });
      } else {
        femaleOutcomes.push({
          color: diluteProbability >= 0.5 ? `${tortieLabel} / Blue-Cream` : tortieLabel,
          pattern: tabbyProbability >= 0.5 ? 'Torbie (Tabby Calico)' : 'Classic Tortoiseshell',
          chance: 100,
          swatch: '#d97706',
          genotype: 'X(O) X(o) (100% Tortoiseshell / Calico)',
        });
      }
    } else {
      if (damIsRed) {
        femaleOutcomes.push({
          color: diluteProbability >= 0.5 ? `${tortieLabel} / Blue-Cream` : tortieLabel,
          pattern: tabbyProbability >= 0.5 ? 'Torbie (Tabby Calico)' : 'Classic Tortoiseshell',
          chance: 100,
          swatch: '#d97706',
          genotype: 'X(O) X(o) (Heterozygous)',
        });
      } else if (damIsTortie) {
        femaleOutcomes.push({
          color: diluteProbability >= 0.5 ? `${tortieLabel} / Dilute` : tortieLabel,
          pattern: tabbyProbability >= 0.5 ? 'Torbie' : 'Tortoiseshell',
          chance: 50,
          swatch: '#b45309',
          genotype: 'X(O) X(o)',
        });
        femaleOutcomes.push({
          color: diluteProbability >= 0.5 ? 'Black or Blue / Grey' : 'Black / Dark Brown',
          pattern: tabbyProbability >= 0.5 ? 'Tabby' : 'Solid',
          chance: 50,
          swatch: '#1e293b',
          genotype: 'X(o) X(o) (Homozygous Non-Orange)',
        });
      } else {
        femaleOutcomes.push({
          color: diluteProbability >= 0.5 ? 'Black or Blue / Grey' : 'Black / Brown',
          pattern: tabbyProbability >= 0.5 ? 'Tabby' : 'Solid',
          chance: 100,
          swatch: '#1e293b',
          genotype: 'X(o) X(o) (Homozygous Non-Orange)',
        });
      }
    }

    return {
      maleOutcomes,
      femaleOutcomes,
      whiteLabel,
      dominantWhiteActive,
      tabbyProbability: Math.round(tabbyProbability * 100),
      diluteProbability: Math.round(diluteProbability * 100),
      pointedProbability: Math.round(pointedProbability * 100),
      longHairProbability: Math.round(longHairProbability * 100),
    };
  }, [
    sireColor,
    sirePattern,
    sireWhite,
    sireFur,
    sireCarriesDilute,
    sireCarriesPointed,
    sireCarriesLongHair,
    damColor,
    damPattern,
    damWhite,
    damFur,
    damCarriesDilute,
    damCarriesPointed,
    damCarriesLongHair,
  ]);

  const scrollToCalculator = () => {
    calculatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCalculateClick = () => {
    setHighlightResult(true);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(() => setHighlightResult(false), 900);
  };

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/cat-coat-color-calculator"
          title="Cat Genetics Calculator: Predict Your Kittens' Coat Colors"
          category="Genetics & Breeds"
          badge="Punnett Square Simulator"
          description="Are you curious about what your kittens might look like? Select the coat colors of the mother and father cats, and this feline genetics calculator will show the potential colors and patterns of their kittens, along with the probability for each. It is a useful tool for pet owners expecting a litter, breeders planning matings, and students learning about feline genetics."
        />

        {/* Genetics Parents Configurator */}
        <div
          id="cat-coat-calculator-workstation"
          ref={calculatorRef}
          className="space-y-8 mb-16 scroll-mt-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Dam (Mother) Card */}
            <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
                <div>
                  <span className="text-[10px] uppercase font-black tracking-wider text-pink-400 block">
                    Mother (XX Female)
                  </span>
                  <h2 className="text-xl font-bold text-white">Mother&apos;s Coat</h2>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-pink-500/20 text-pink-300 border border-pink-500/30">
                  XX Chromosomes
                </span>
              </div>

              <div className="space-y-2">
                <label htmlFor="dam-color-select" className="text-xs font-semibold text-purple-200 block">
                  Mother Base Coat Color
                </label>
                <select
                  id="dam-color-select"
                  value={damColor}
                  onChange={(e) => setDamColor(e.target.value)}
                  className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="tortie">Tortoiseshell / Calico (Oo)</option>
                  <option value="calico-dilute">Dilute Tortie / Calico / Blue-Cream (Oo dd)</option>
                  <option value="black">Black / Chocolate / Cinnamon (oo)</option>
                  <option value="blue">Blue / Lilac (oo dd)</option>
                  <option value="red">Orange / Red / Ginger (OO)</option>
                  <option value="cream">Cream (OO dd)</option>
                  <option value="white">Dominant White (W — masks underlying color)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="dam-pattern-select" className="text-xs font-semibold text-purple-200 block">
                    Pattern
                  </label>
                  <select
                    id="dam-pattern-select"
                    value={damPattern}
                    onChange={(e) => setDamPattern(e.target.value)}
                    className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="tabby">Tabby / Torbie</option>
                    <option value="solid">Solid (No stripes)</option>
                    <option value="pointed">Colorpoint (Siamese-style)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="dam-white-select" className="text-xs font-semibold text-purple-200 block">
                    White Spotting (S)
                  </label>
                  <select
                    id="dam-white-select"
                    value={damWhite}
                    onChange={(e) => setDamWhite(e.target.value)}
                    className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="some">White Patches (Calico / Tuxedo)</option>
                    <option value="none">No White Patches</option>
                    <option value="high">High White (Bicolor / Van)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="dam-fur-select" className="text-xs font-semibold text-purple-200 block">
                  Fur Length
                </label>
                <select
                  id="dam-fur-select"
                  value={damFur}
                  onChange={(e) => setDamFur(e.target.value)}
                  className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="short">Short Hair (Dominant L)</option>
                  <option value="long">Long Hair (Recessive ll)</option>
                </select>
              </div>

              {/* Hidden Carrier Genes */}
              <div className="pt-3 border-t border-purple-900/40 space-y-2">
                <span className="text-xs font-bold text-purple-200 block">
                  Hidden Genes Mother Carries (Optional)
                </span>
                <div className="flex flex-wrap gap-3 text-xs text-purple-200/90">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={damCarriesDilute}
                      onChange={(e) => setDamCarriesDilute(e.target.checked)}
                      className="accent-brand-500 rounded"
                    />
                    <span>Carries Dilute (d)</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={damCarriesPointed}
                      onChange={(e) => setDamCarriesPointed(e.target.checked)}
                      className="accent-brand-500 rounded"
                    />
                    <span>Carries Colorpoint (cˢ)</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={damCarriesLongHair}
                      onChange={(e) => setDamCarriesLongHair(e.target.checked)}
                      className="accent-brand-500 rounded"
                    />
                    <span>Carries Long Hair (l)</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Sire (Father) Card */}
            <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
                <div>
                  <span className="text-[10px] uppercase font-black tracking-wider text-blue-400 block">
                    Father (XY Male)
                  </span>
                  <h2 className="text-xl font-bold text-white">Father&apos;s Coat</h2>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  XY Chromosomes
                </span>
              </div>

              <div className="space-y-2">
                <label htmlFor="sire-color-select" className="text-xs font-semibold text-purple-200 block">
                  Father Base Coat Color
                </label>
                <select
                  id="sire-color-select"
                  value={sireColor}
                  onChange={(e) => setSireColor(e.target.value)}
                  className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="black">Black / Chocolate / Cinnamon (oY)</option>
                  <option value="blue">Blue / Lilac (oY dd)</option>
                  <option value="red">Orange / Red / Ginger (OY)</option>
                  <option value="cream">Cream (OY dd)</option>
                  <option value="white">Dominant White (W — masks underlying color)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="sire-pattern-select" className="text-xs font-semibold text-purple-200 block">
                    Pattern
                  </label>
                  <select
                    id="sire-pattern-select"
                    value={sirePattern}
                    onChange={(e) => setSirePattern(e.target.value)}
                    className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="tabby">Tabby</option>
                    <option value="solid">Solid (No stripes)</option>
                    <option value="pointed">Colorpoint (Siamese-style)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="sire-white-select" className="text-xs font-semibold text-purple-200 block">
                    White Spotting (S)
                  </label>
                  <select
                    id="sire-white-select"
                    value={sireWhite}
                    onChange={(e) => setSireWhite(e.target.value)}
                    className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="none">No White Patches</option>
                    <option value="some">White Patches (Tuxedo, Mitted)</option>
                    <option value="high">High White (Bicolor / Van)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="sire-fur-select" className="text-xs font-semibold text-purple-200 block">
                  Fur Length
                </label>
                <select
                  id="sire-fur-select"
                  value={sireFur}
                  onChange={(e) => setSireFur(e.target.value)}
                  className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="short">Short Hair (Dominant L)</option>
                  <option value="long">Long Hair (Recessive ll)</option>
                </select>
              </div>

              {/* Hidden Carrier Genes */}
              <div className="pt-3 border-t border-purple-900/40 space-y-2">
                <span className="text-xs font-bold text-purple-200 block">
                  Hidden Genes Father Carries (Optional)
                </span>
                <div className="flex flex-wrap gap-3 text-xs text-purple-200/90">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sireCarriesDilute}
                      onChange={(e) => setSireCarriesDilute(e.target.checked)}
                      className="accent-brand-500 rounded"
                    />
                    <span>Carries Dilute (d)</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sireCarriesPointed}
                      onChange={(e) => setSireCarriesPointed(e.target.checked)}
                      className="accent-brand-500 rounded"
                    />
                    <span>Carries Colorpoint (cˢ)</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sireCarriesLongHair}
                      onChange={(e) => setSireCarriesLongHair(e.target.checked)}
                      className="accent-brand-500 rounded"
                    />
                    <span>Carries Long Hair (l)</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={handleCalculateClick}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Calculate Kitten Colors</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Prediction Results by Gender */}
          <div
            ref={resultsRef}
            className={`space-y-8 rounded-3xl transition-all duration-300 ${
              highlightResult ? 'ring-2 ring-brand-400/60 p-2' : ''
            }`}
          >
            {litterProbabilities.dominantWhiteActive && (
              <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-start gap-3 text-xs sm:text-sm text-amber-100">
                <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <p>
                  <strong>Dominant White (W) selected:</strong> Because Dominant White masks every other color gene,
                  kittens that inherit W will be all-white while hiding underlying orange/black colors; kittens without
                  W will express the hidden base colors below.
                </p>
              </div>
            )}

            <div className="text-center max-w-xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
                PUNNETT SQUARE OUTCOMES
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-white">Projected Offspring Kittens</h3>
              <p className="text-xs text-purple-200/70 mt-1">
                Because the Orange gene sits on the X chromosome, male and female kittens inherit different color odds.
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
                  <span className="text-xs text-blue-300 font-semibold">Inherit X from Mother</span>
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

            {/* Genetic Modifiers Summary */}
            <div className="glass-purple-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <Dna className="w-4 h-4 text-brand-400" />
                <span>Coat Pattern, Dilute, Pointed &amp; Fur Length Probabilities</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/40 space-y-1">
                  <span className="text-purple-400 font-bold block">Tabby (A) Probability</span>
                  <span className="text-xl font-black text-white">~{litterProbabilities.tabbyProbability}%</span>
                  <p className="text-[11px] text-purple-300/60">Dominant over solid (masked on orange cats).</p>
                </div>

                <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/40 space-y-1">
                  <span className="text-purple-400 font-bold block">Dilute (dd) Chance</span>
                  <span className="text-xl font-black text-white">{litterProbabilities.diluteProbability}%</span>
                  <p className="text-[11px] text-purple-300/60">Black → Blue, Orange → Cream.</p>
                </div>

                <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/40 space-y-1">
                  <span className="text-purple-400 font-bold block">Colorpoint (cˢcˢ) Chance</span>
                  <span className="text-xl font-black text-white">{litterProbabilities.pointedProbability}%</span>
                  <p className="text-[11px] text-purple-300/60">Recessive Siamese-style points.</p>
                </div>

                <div className="p-4 rounded-2xl bg-themeDark-950/80 border border-purple-900/40 space-y-1">
                  <span className="text-purple-400 font-bold block">Long Hair (ll) / White</span>
                  <span className="text-xl font-black text-white">{litterProbabilities.longHairProbability}% long</span>
                  <p className="text-[11px] text-purple-300/60">{litterProbabilities.whiteLabel}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* WHAT IS A CAT COAT COLOR CALCULATOR? */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">Overview</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">What Is a Cat Coat Color Calculator?</h2>
          <p className="text-sm sm:text-base text-purple-200/85 leading-relaxed">
            A cat coat color calculator is a tool that predicts the coat color of kittens based on the genes of both
            parents. Each kitten inherits one copy of the genes determining coat color from each parent. This tool
            analyzes all possible combinations and presents the results as simple percentages.
          </p>
          <p className="text-sm font-bold text-white">It can help you predict:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {WHAT_IT_PREDICTS.map((item) => (
              <div
                key={item.label}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 text-xs sm:text-sm"
              >
                <strong className="text-brand-300">{item.label}:</strong>{' '}
                <span className="text-purple-100">{item.desc}</span>
              </div>
            ))}
          </div>
        </section>

        {/* HOW TO USE THE KITTEN COLOR CALCULATOR */}
        <section className="mb-14 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Step-by-Step
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">How to Use the Kitten Color Calculator</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {HOW_TO_USE_STEPS.map((item) => (
              <div key={item.step} className="glass-purple-card rounded-2xl p-5 space-y-2.5">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-brand-600/20 border border-brand-500/40 text-brand-300 font-black text-xs">
                  {item.step}
                </span>
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="text-xs text-purple-200/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="glass-purple-card rounded-2xl p-5 border border-emerald-500/30 flex items-start gap-3 text-xs sm:text-sm text-emerald-200">
            <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <p>
              <strong>Tip:</strong> If you&apos;re unsure about a hidden gene, run it twice: once with the gene and once
              without. Comparing the two shows you the full range of possibilities.
            </p>
          </div>
        </section>

        {/* THE GENES BEHIND YOUR KITTENS' COLORS */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              Feline Loci Guide
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">The Genes Behind Your Kittens&apos; Colors</h2>
            <p className="text-xs sm:text-sm text-purple-200/80 mt-2 leading-relaxed">
              A cat&apos;s coat isn&apos;t controlled by one gene. Several genes work together, and some can hide others
              completely. This table shows the main ones a cat color genetics calculator looks at.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Gene</th>
                  <th className="py-3 px-4">What It Controls</th>
                  <th className="py-3 px-4">How It&apos;s Passed On</th>
                  <th className="py-3 px-4">Example</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {GENES_TABLE.map((row) => (
                  <tr key={row.gene} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-bold text-white whitespace-nowrap">{row.gene}</td>
                    <td className="py-3 px-4 text-purple-100">{row.controls}</td>
                    <td className="py-3 px-4 text-purple-200/80">{row.inheritance}</td>
                    <td className="py-3 px-4 text-brand-300 font-medium">{row.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs sm:text-sm text-amber-100">
            <strong className="text-amber-300">Good to know:</strong> Orange cats almost always show tabby stripes,
            even when their genes say &ldquo;solid.&rdquo; The orange gene masks the solid/tabby gene, which is why
            ginger cats rarely look plain.
          </div>
        </section>

        {/* CALICO CAT PUNNETT SQUARE: A WORKED EXAMPLE */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">
              Worked Example
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Calico Cat Punnett Square: A Worked Example
            </h2>
            <p className="text-sm text-purple-200/85 leading-relaxed">
              A Punnett square is a simple grid that shows every gene combination two parents can pass on. Here&apos;s
              a cat Punnett square for a black father and a tortoiseshell mother:
            </p>
            <ul className="text-xs sm:text-sm text-purple-100 space-y-1 pt-1">
              <li>
                • <strong className="text-pink-300">Mother (tortoiseshell):</strong> one orange X (X<sup>O</sup>) and
                one black X (X<sup>o</sup>)
              </li>
              <li>
                • <strong className="text-blue-300">Father (black):</strong> one black X (X<sup>o</sup>) and one Y
              </li>
            </ul>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-purple-300 font-bold">
                  <th className="py-3 px-4">Mother \ Father</th>
                  <th className="py-3 px-4 text-blue-300">
                    Father: X<sup>o</sup>
                  </th>
                  <th className="py-3 px-4 text-blue-300">Father: Y</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-100">
                <tr>
                  <td className="py-3.5 px-4 font-bold text-pink-300 whitespace-nowrap">
                    Mother: X<sup>O</sup>
                  </td>
                  <td className="py-3.5 px-4 bg-themeDark-950/60">
                    <strong>
                      X<sup>O</sup> X<sup>o</sup>:
                    </strong>{' '}
                    tortoiseshell female
                  </td>
                  <td className="py-3.5 px-4 bg-themeDark-950/40">
                    <strong>
                      X<sup>O</sup> Y:
                    </strong>{' '}
                    orange male
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-bold text-pink-300 whitespace-nowrap">
                    Mother: X<sup>o</sup>
                  </td>
                  <td className="py-3.5 px-4 bg-themeDark-950/40">
                    <strong>
                      X<sup>o</sup> X<sup>o</sup>:
                    </strong>{' '}
                    black female
                  </td>
                  <td className="py-3.5 px-4 bg-themeDark-950/60">
                    <strong>
                      X<sup>o</sup> Y:
                    </strong>{' '}
                    black male
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="p-5 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-2">
            <h3 className="text-sm font-bold text-white">What this tells you:</h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-purple-200/85">
              <li>• Each box is a 25% chance for every kitten.</li>
              <li>• Female kittens: 50% tortoiseshell, 50% black.</li>
              <li>• Male kittens: 50% orange, 50% black.</li>
              <li>
                • If either parent carries the white spotting gene, the tortoiseshell kittens can be born calico
                (tortoiseshell with white).
              </li>
            </ul>
          </div>
        </section>

        {/* WHY CALICO AND TORTOISESHELL CATS ARE ALMOST ALWAYS FEMALE */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-3">
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Why Calico and Tortoiseshell Cats Are Almost Always Female
          </h2>
          <p className="text-sm sm:text-base text-purple-200/80 leading-relaxed">
            The orange gene sits on the X chromosome. Females have two X chromosomes, so they can carry orange on one
            and black on the other. Early in development, one X switches off at random in each patch of skin, which
            creates the patchy coat. Males usually have only one X, so they are either orange or black, not both. Rare
            male calicos usually have an extra X chromosome (XXY) and are normally sterile.
          </p>
        </section>

        {/* WHO USES A CAT GENETICS GENERATOR? & QUICK RULES */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-600/20 border border-brand-500/40 text-brand-300 text-xs font-bold uppercase tracking-wider">
              <Users className="w-3.5 h-3.5" />
              <span>Who It Helps</span>
            </div>
            <h2 className="text-2xl font-black text-white">Who Uses a Cat Genetics Generator?</h2>
            <div className="space-y-3">
              {WHO_USES_LIST.map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-xl bg-themeDark-950/75 border border-purple-900/40 text-xs sm:text-sm"
                >
                  <strong className="text-brand-300">{item.title}</strong>{' '}
                  <span className="text-purple-200/80">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-5">
            <h2 className="text-2xl font-black text-white">
              Quick Rules That Answer Most &ldquo;What Will My Kittens Look Like?&rdquo; Questions
            </h2>
            <ul className="space-y-3 text-xs sm:text-sm text-purple-100">
              {QUICK_RULES.map((rule) => (
                <li key={rule} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* WHAT A CAT COLOR CALCULATOR CAN'T TELL YOU */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-black text-white">What a Cat Color Calculator Can&apos;t Tell You</h2>
          <p className="text-sm text-purple-200/80">
            A kitten color calculator gives you probabilities, not promises. Keep these limits in mind:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {LIMITATIONS.map((item) => (
              <div
                key={item.title}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1"
              >
                <h3 className="text-sm font-bold text-brand-300">{item.title}</h3>
                <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">{item.desc}</p>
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

        {/* FINAL CTA */}
        <section className="glass-purple-card rounded-3xl p-8 sm:p-12 text-center space-y-5 max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-4xl font-black text-white">Ready to see your litter&apos;s possibilities?</h2>
          <p className="text-sm sm:text-base text-purple-200/80 max-w-xl mx-auto leading-relaxed">
            Pick the parents&apos; coats and get your kitten color predictions in seconds.
          </p>
          <div>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Try the Cat Color Calculator</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
