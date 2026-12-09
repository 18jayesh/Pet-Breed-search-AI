import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  Dna,
  HelpCircle,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import ToolHeader from '../../components/ToolHeader';

const SEO_TITLE = 'Dog Color Genetics Calculator: Predict Puppy Coat Colors';
const SEO_DESCRIPTION =
  'Use this dog color genetics calculator to predict puppy coat colors from sire and dam. See odds of black, chocolate, blue, merle and more, with health alerts.';

const HOW_TO_USE_STEPS = [
  {
    step: '01',
    title: 'Choose your input mode.',
    desc: 'Pick Color Mode if you only know what the parents look like. Pick DNA Mode if you have genetic test results.',
  },
  {
    step: '02',
    title: "Enter the sire's details.",
    desc: 'Select his coat color, or his genotype for each gene, such as Bb or Dd.',
  },
  {
    step: '03',
    title: "Enter the dam's details.",
    desc: "Do the same for the mother. Mark any colors she's known to carry, even if they don't show.",
  },
  {
    step: '04',
    title: 'Read the results.',
    desc: "You'll see every possible puppy color with its percentage, plus any health alerts for this pairing.",
  },
];

const SEVEN_GENES = [
  {
    gene: 'E – Extension',
    does: 'Switches black pigment on or off in the coat',
    creates: 'Recessive e/e (with Kb) gives recessive yellow. Dominant EM gives the black mask.',
  },
  {
    gene: 'K – Dominant black',
    does: 'Decides whether the coat is solid black, brindle or patterned',
    creates: 'Dominant black (Kb) and brindle (Kbr). Unique to dogs. The recessive form (Ky) allows Agouti to function.',
  },
  {
    gene: 'A – Agouti',
    does: 'Controls where yellow and black appear on the body',
    creates: 'Dominant yellow (sable), recessive black (a/a), and banded and black-and-tan patterns.',
  },
  {
    gene: 'B – Brown',
    does: 'Turns black pigment brown',
    creates: 'Recessive b/b lightens black to brown. Does not affect Agouti yellow. It is called chocolate or liver.',
  },
  {
    gene: 'D – Dilution',
    does: 'Softens pigment to a paler shade',
    creates: 'Recessive d/d dilutes black to blue, grey, or slate. Brown plus dilution gives lilac (isabella).',
  },
  {
    gene: 'M – Merle',
    does: 'Creates a patchy, marbled coat',
    creates: 'Dominant gene that produces a mottled, washed-out coat. Known as "dapple" in Dachshunds.',
  },
  {
    gene: 'S – White spotting',
    does: 'Adds white areas to the coat',
    creates: 'Four versions: S (no white), si (Irish, white undersides), sp (piebald, random spots), sw (extreme, nearly all white).',
  },
];

const GENE_ORDER_STEPS = [
  {
    title: 'E first.',
    desc: 'If a puppy gets two e copies, it will be yellow or red, whatever the other genes say.',
  },
  {
    title: 'Then K.',
    desc: 'One dominant black (KB) copy makes the coat solid. Brindle (kbr) adds stripes. Only ky/ky lets the A gene show its pattern.',
  },
  {
    title: 'Then A.',
    desc: 'Sable, tan points or recessive black appear here.',
  },
  {
    title: 'Then B and D.',
    desc: 'These change the shade, for example black to chocolate, blue or lilac.',
  },
  {
    title: 'Finally M and S.',
    desc: 'Merle and white spotting are added on top of the base color.',
  },
];

const EXAMPLE_DD_ROWS = [
  { genotype: 'DD', chance: '25%', coat: 'Black' },
  { genotype: 'Dd', chance: '50%', coat: 'Black (carries blue)' },
  { genotype: 'dd', chance: '25%', coat: 'Blue' },
];

const MODE_COMPARISON_ROWS = [
  {
    aspect: 'What you enter',
    colorMode: "The parents' visible coat colors",
    dnaMode: 'Genotypes from a dog DNA test',
  },
  {
    aspect: 'Best for',
    colorMode: 'Curious owners and quick checks',
    dnaMode: 'Breeders planning a litter',
  },
  {
    aspect: 'Hidden carriers',
    colorMode: 'Shown as possibilities',
    dnaMode: 'Shown exactly',
  },
  {
    aspect: 'Precision',
    colorMode: 'Wider range of possible results',
    dnaMode: 'Narrower, more reliable odds',
  },
  {
    aspect: 'Health alerts',
    colorMode: 'Based on visible merle',
    dnaMode: 'Based on confirmed merle status',
  },
];

const BREEDER_HEALTH_ALERTS = [
  {
    title: 'Merle × merle:',
    desc: 'Breeding two dogs that possess any of the merle variants may produce "double merle" offspring (homozygous) which may be prone to health problems. Double merle dogs may have auditory, ophthalmologic, skeletal, and other defects. In the UK, from 1st January 2013, the Kennel Club will no longer accept the registration of any puppies for any breed that have two merle (dappled) coloured parents.',
  },
  {
    title: 'Hidden merle:',
    desc: "Some merle dogs show very little pattern. If you're not sure, a DNA test before breeding is the safest option.",
  },
  {
    title: 'Extreme white:',
    desc: 'Extreme white can be linked to deafness or heart murmurs.',
  },
  {
    title: 'Dilution:',
    desc: 'The blue and lilac colors are linked to alopecia in some breeds.',
  },
  {
    title: 'Breed rules:',
    desc: 'Some kennel clubs don\'t register colors that aren\'t traditional in a breed. In the UK, for example, the Kennel Club will not accept the registration of any merle dogs with immediate effect, except in those breeds where the colour is well established. Check your breed club\'s rules before you plan a litter for a "rare" color.',
  },
];

const WHY_USE_POINTS = [
  {
    title: 'It covers seven key color genes.',
    desc: 'E, K, A, B, D, M and S are all included, so you see patterns as well as base colors.',
  },
  {
    title: 'It works with or without DNA results.',
    desc: "Start with the parents' colors, then switch to genotypes when you have test results.",
  },
  {
    title: 'It shows the odds for every outcome.',
    desc: 'You see every possible color with a clear percentage, not just the most likely one.',
  },
  {
    title: 'It warns you about risky pairings.',
    desc: 'Merle-to-merle and extreme white matings are flagged before you plan a litter.',
  },
  {
    title: "It speaks breeders' language.",
    desc: 'Common names such as chocolate, liver, blue, isabella, dapple and sable are mapped to the right genes.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'How accurate is a dog coat color calculator?',
    answer:
      'The odds are mathematically correct for the genes you enter. Accuracy depends on your input: results based on DNA tests are much more reliable than results based on looks. Some rare genes and modifiers aren\'t modeled, so treat results as a strong guide, not a promise.',
  },
  {
    question: 'Can two black dogs have chocolate or yellow puppies?',
    answer:
      'Yes. If both parents carry a hidden brown (b) or yellow (e) gene, some puppies can inherit two copies and show that color. This is why "black × black" litters sometimes surprise owners.',
  },
  {
    question: 'Do I need a DNA test to use the calculator?',
    answer:
      "No. You can enter coat colors only. If you're planning to breed, though, a DNA test shows which hidden genes each parent carries and gives you far more precise odds.",
  },
  {
    question: 'Can the calculator predict merle and brindle?',
    answer:
      'Yes. Merle is controlled by the M gene and brindle by the K gene, and both are included. The calculator also warns you when a pairing could produce double merle puppies.',
  },
  {
    question: 'Does it work for mixed breeds and doodles?',
    answer:
      'Yes, because color genes work the same way in all dogs. For mixed breeds, DNA Mode works best, since looks can hide a lot of genes.',
  },
  {
    question: "Can a puppy's coat color change as it grows?",
    answer:
      "Yes, the shade can change. Some puppies lighten, darken or develop greying as they mature, even though their color genes stay the same. The calculator predicts genetic color, not the exact adult shade.",
  },
  {
    question: 'Why is breeding two merle dogs risky?',
    answer:
      'Each puppy has a 1 in 4 chance of getting two merle copies. These double merle dogs have a higher risk of deafness and eye problems. Most responsible breeders pair a merle with a non-merle dog instead.',
  },
];

// Cross two diploid allele pairs like ['D','d'] x ['D','d']
function crossAlleles(p1, p2, sortKeyFn) {
  const counts = {};
  for (const a1 of p1) {
    for (const a2 of p2) {
      const pair = sortKeyFn(a1, a2);
      const key = pair.join('/');
      counts[key] = (counts[key] || 0) + 0.25;
    }
  }
  return Object.entries(counts).map(([key, prob]) => ({ key, prob }));
}

function parseGenotypePair(str) {
  return str.split('/');
}

function sortOrder(order) {
  return (a, b) => (order.indexOf(a) <= order.indexOf(b) ? [a, b] : [b, a]);
}

function classifyPuppy({ e, k, a, b, d, m, s }) {
  const isRecessiveYellow = e === 'e/e';
  const isBrown = b === 'b/b';
  const isDilute = d === 'd/d';
  const isDoubleMerle = m === 'M/M';
  const isMerle = m === 'M/m';
  const isExtremeWhite = s === 'sw/sw';
  const hasWhite = s !== 'S/S';

  let baseShade = 'Black';
  let swatch = '#0f172a';
  if (isBrown && isDilute) {
    baseShade = 'Isabella / Lilac';
    swatch = '#a8a29e';
  } else if (isBrown) {
    baseShade = 'Chocolate / Liver';
    swatch = '#78350f';
  } else if (isDilute) {
    baseShade = 'Blue / Slate';
    swatch = '#475569';
  }

  let name = baseShade;
  let patternDesc = '';

  if (isRecessiveYellow) {
    name = isDilute ? 'Pale Cream / Champagne (e/e d/d)' : 'Yellow / Red / Golden (e/e)';
    swatch = '#eab308';
    patternDesc = isMerle || isDoubleMerle ? 'Hidden / ghost merle possible' : 'Recessive yellow (overrides K & A)';
  } else {
    const kAlleles = k.split('/');
    const hasKB = kAlleles.includes('KB');
    const hasKbr = kAlleles.includes('kbr');

    if (hasKB) {
      patternDesc = 'Solid (Dominant Black KB)';
    } else if (hasKbr) {
      patternDesc = 'Brindle (kbr)';
    } else {
      const aAlleles = a.split('/');
      if (aAlleles.includes('Ay')) {
        patternDesc = `Sable / Fawn with ${baseShade.toLowerCase()} overlay (Ay)`;
        swatch = '#d97706';
      } else if (aAlleles.includes('at')) {
        name = `${baseShade} & Tan Points`;
        patternDesc = 'Tan points (eyebrows, muzzle, paws)';
      } else {
        patternDesc = 'Recessive self / solid (a/a)';
      }
    }

    if (isDoubleMerle) {
      name = 'Double Merle (M/M — High Health Risk)';
      patternDesc = 'Excessive white; auditory/eye defect risk';
      swatch = '#f8fafc';
    } else if (isMerle) {
      name = baseShade === 'Black' ? 'Blue Merle (Black Merle)' : `${baseShade} Merle`;
      patternDesc = `${patternDesc} + Merle dappled`;
      swatch = isBrown ? '#92400e' : '#64748b';
    }
  }

  if (isExtremeWhite && !isDoubleMerle) {
    patternDesc = `${patternDesc} • Extreme white (sw/sw)`;
  } else if (hasWhite && !isDoubleMerle) {
    const whiteText = s.includes('sp') ? 'Piebald white' : s.includes('si') ? 'Irish white markings' : 'White spotting';
    patternDesc = `${patternDesc} • ${whiteText}`;
  }

  return {
    key: `${name}|${patternDesc}`,
    name,
    pattern: patternDesc,
    swatch,
    isDoubleMerle,
    isExtremeWhite,
    isDilute,
  };
}

export default function DogCoatColorCalculatorPage() {
  const [mode, setMode] = useState('color'); // 'color' | 'dna'

  // Color Mode state
  const [sireBase, setSireBase] = useState('black');
  const [sirePattern, setSirePattern] = useState('solid');
  const [sireWhite, setSireWhite] = useState('none');
  const [sireCarriesBrown, setSireCarriesBrown] = useState(false);
  const [sireCarriesDilute, setSireCarriesDilute] = useState(false);
  const [sireCarriesYellow, setSireCarriesYellow] = useState(false);

  const [damBase, setDamBase] = useState('chocolate');
  const [damPattern, setDamPattern] = useState('merle');
  const [damWhite, setDamWhite] = useState('irish');
  const [damCarriesBrown, setDamCarriesBrown] = useState(false);
  const [damCarriesDilute, setDamCarriesDilute] = useState(false);
  const [damCarriesYellow, setDamCarriesYellow] = useState(false);

  // DNA Mode state (7 loci)
  const [sireDna, setSireDna] = useState({
    e: 'E/E',
    k: 'KB/ky',
    a: 'at/at',
    b: 'B/b',
    d: 'D/d',
    m: 'm/m',
    s: 'S/S',
  });
  const [damDna, setDamDna] = useState({
    e: 'E/E',
    k: 'KB/ky',
    a: 'at/at',
    b: 'b/b',
    d: 'D/d',
    m: 'M/m',
    s: 'S/si',
  });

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

  // Derive 7-locus genotypes from Color Mode or read directly from DNA Mode
  const activeGenotypes = useMemo(() => {
    if (mode === 'dna') {
      return { sire: sireDna, dam: damDna };
    }

    const toParentLoci = (base, pattern, white, carriesB, carriesD, carriesE) => {
      const e = base === 'yellow' ? 'e/e' : carriesE ? 'E/e' : 'E/E';
      let k = 'KB/ky';
      if (pattern === 'brindle') k = 'kbr/ky';
      else if (pattern === 'tan-points' || pattern === 'sable') k = 'ky/ky';

      let a = 'at/at';
      if (pattern === 'sable') a = 'Ay/at';

      const b = base === 'chocolate' || base === 'isabella' ? 'b/b' : carriesB ? 'B/b' : 'B/B';
      const d = base === 'blue' || base === 'isabella' ? 'd/d' : carriesD ? 'D/d' : 'D/D';
      const m = pattern === 'merle' ? 'M/m' : 'm/m';
      let s = 'S/S';
      if (white === 'irish') s = 'si/si';
      else if (white === 'piebald') s = 'sp/sp';
      else if (white === 'extreme') s = 'sw/sw';

      return { e, k, a, b, d, m, s };
    };

    return {
      sire: toParentLoci(sireBase, sirePattern, sireWhite, sireCarriesBrown, sireCarriesDilute, sireCarriesYellow),
      dam: toParentLoci(damBase, damPattern, damWhite, damCarriesBrown, damCarriesDilute, damCarriesYellow),
    };
  }, [
    mode,
    sireDna,
    damDna,
    sireBase,
    sirePattern,
    sireWhite,
    sireCarriesBrown,
    sireCarriesDilute,
    sireCarriesYellow,
    damBase,
    damPattern,
    damWhite,
    damCarriesBrown,
    damCarriesDilute,
    damCarriesYellow,
  ]);

  const outcomes = useMemo(() => {
    const { sire, dam } = activeGenotypes;

    const eCross = crossAlleles(parseGenotypePair(sire.e), parseGenotypePair(dam.e), sortOrder(['E', 'e']));
    const kCross = crossAlleles(parseGenotypePair(sire.k), parseGenotypePair(dam.k), sortOrder(['KB', 'kbr', 'ky']));
    const aCross = crossAlleles(parseGenotypePair(sire.a), parseGenotypePair(dam.a), sortOrder(['Ay', 'at', 'a']));
    const bCross = crossAlleles(parseGenotypePair(sire.b), parseGenotypePair(dam.b), sortOrder(['B', 'b']));
    const dCross = crossAlleles(parseGenotypePair(sire.d), parseGenotypePair(dam.d), sortOrder(['D', 'd']));
    const mCross = crossAlleles(parseGenotypePair(sire.m), parseGenotypePair(dam.m), sortOrder(['M', 'm']));
    const sCross = crossAlleles(parseGenotypePair(sire.s), parseGenotypePair(dam.s), sortOrder(['S', 'si', 'sp', 'sw']));

    const aggregated = {};
    let doubleMerleProb = 0;
    let extremeWhiteProb = 0;
    let diluteProb = 0;

    for (const eItem of eCross) {
      for (const kItem of kCross) {
        for (const aItem of aCross) {
          for (const bItem of bCross) {
            for (const dItem of dCross) {
              for (const mItem of mCross) {
                for (const sItem of sCross) {
                  const prob =
                    eItem.prob *
                    kItem.prob *
                    aItem.prob *
                    bItem.prob *
                    dItem.prob *
                    mItem.prob *
                    sItem.prob;

                  const info = classifyPuppy({
                    e: eItem.key,
                    k: kItem.key,
                    a: aItem.key,
                    b: bItem.key,
                    d: dItem.key,
                    m: mItem.key,
                    s: sItem.key,
                  });

                  if (info.isDoubleMerle) doubleMerleProb += prob;
                  if (info.isExtremeWhite) extremeWhiteProb += prob;
                  if (info.isDilute) diluteProb += prob;

                  if (!aggregated[info.key]) {
                    aggregated[info.key] = { ...info, prob: 0 };
                  }
                  aggregated[info.key].prob += prob;
                }
              }
            }
          }
        }
      }
    }

    const sortedResults = Object.values(aggregated)
      .sort((x, y) => y.prob - x.prob)
      .map((item) => ({
        ...item,
        chance: Math.round(item.prob * 1000) / 10,
      }))
      .filter((item) => item.chance > 0);

    return {
      results: sortedResults,
      doubleMerleRisk: doubleMerleProb > 0,
      extremeWhiteRisk: extremeWhiteProb > 0,
      diluteRisk: diluteProb > 0,
    };
  }, [activeGenotypes]);

  const scrollToCalculator = () => {
    calculatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePredictClick = () => {
    setHighlightResult(true);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(() => setHighlightResult(false), 900);
  };

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolHeader
          currentToolId="/tools/dog-coat-color-calculator"
          title="Dog Coat Color Genetics Calculator: Predict Your Puppies' Colors"
          category="Genetics & Breeds"
          badge="7 Loci • Color & DNA Mode"
          description="Wondering what color your puppies will be? Enter the sire's and dam's coat colors, or their DNA results, and the What Is My Pet Breed dog color genetics calculator shows the likely coat colors and patterns for the litter, with a percentage for each. It's built for breeders planning a mating and for owners who are simply curious."
        />

        {/* Dynamic Health Alerts */}
        {(outcomes.doubleMerleRisk || outcomes.extremeWhiteRisk || outcomes.diluteRisk) && (
          <div className="mb-8 space-y-3">
            {outcomes.doubleMerleRisk && (
              <div className="p-4 sm:p-5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-100 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm space-y-1">
                  <strong className="block text-rose-300 font-black">HEALTH ALERT: MERLE × MERLE PAIRING</strong>
                  <p>
                    Both parents carry the Merle (M) gene, creating a 25% risk of Double Merle (M/M) puppies that may
                    have hearing loss, eye abnormalities, or skeletal defects. Pair a merle dog with a non-merle dog
                    instead.
                  </p>
                </div>
              </div>
            )}
            {outcomes.extremeWhiteRisk && (
              <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-100 flex items-start gap-3 text-xs sm:text-sm">
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <p>
                  <strong>Extreme White Alert:</strong> Offspring can inherit extreme white (sw/sw), which can be linked
                  to deafness or heart murmurs in some breeds.
                </p>
              </div>
            )}
            {outcomes.diluteRisk && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-100 flex items-start gap-3 text-xs sm:text-sm">
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <p>
                  <strong>Dilution Note (d/d):</strong> Blue and lilac (isabella) coats can be linked to Color Dilution
                  Alopecia in certain breeds.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Calculator Workstation */}
        <div
          id="dog-coat-calculator-workstation"
          ref={calculatorRef}
          className="space-y-8 mb-16 scroll-mt-24"
        >
          {/* Mode Switcher Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 glass-purple-card rounded-2xl p-4">
            <div className="text-xs sm:text-sm text-purple-200">
              <strong className="text-white">Input Mode:</strong> Switch between visible coat colors or exact DNA test
              genotypes across all 7 loci.
            </div>
            <div className="inline-flex p-1 rounded-xl bg-themeDark-950 border border-purple-800/60 text-xs font-bold">
              <button
                type="button"
                onClick={() => setMode('color')}
                className={`px-4 py-2 rounded-lg transition ${
                  mode === 'color' ? 'bg-amber-400 text-slate-950' : 'text-purple-300 hover:text-white'
                }`}
              >
                Color Mode
              </button>
              <button
                type="button"
                onClick={() => setMode('dna')}
                className={`px-4 py-2 rounded-lg transition ${
                  mode === 'dna' ? 'bg-amber-400 text-slate-950' : 'text-purple-300 hover:text-white'
                }`}
              >
                DNA Mode (7 Loci)
              </button>
            </div>
          </div>

          {/* Sire & Dam Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Sire */}
            <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
                <h2 className="text-xl font-bold text-white">Sire (Father)</h2>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {mode === 'color' ? 'Color Mode' : 'DNA Genotypes'}
                </span>
              </div>

              {mode === 'color' ? (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="sire-dog-color-select" className="text-xs font-semibold text-purple-200 block">
                      Sire Coat Color
                    </label>
                    <select
                      id="sire-dog-color-select"
                      value={sireBase}
                      onChange={(e) => setSireBase(e.target.value)}
                      className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                    >
                      <option value="black">Black</option>
                      <option value="chocolate">Chocolate / Liver</option>
                      <option value="yellow">Yellow / Red / Golden</option>
                      <option value="blue">Blue / Slate</option>
                      <option value="isabella">Isabella / Lilac</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label htmlFor="sire-dog-pattern-select" className="text-xs font-semibold text-purple-200 block">
                        Pattern
                      </label>
                      <select
                        id="sire-dog-pattern-select"
                        value={sirePattern}
                        onChange={(e) => setSirePattern(e.target.value)}
                        className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-3 py-2.5 text-xs text-white"
                      >
                        <option value="solid">Solid (KB)</option>
                        <option value="tan-points">Tan Points (at/at)</option>
                        <option value="sable">Sable / Fawn (Ay)</option>
                        <option value="brindle">Brindle (kbr)</option>
                        <option value="merle">Merle / Dapple (M/m)</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="sire-dog-white-select" className="text-xs font-semibold text-purple-200 block">
                        White Spotting (S)
                      </label>
                      <select
                        id="sire-dog-white-select"
                        value={sireWhite}
                        onChange={(e) => setSireWhite(e.target.value)}
                        className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-3 py-2.5 text-xs text-white"
                      >
                        <option value="none">No white (S/S)</option>
                        <option value="irish">Irish white (si/si)</option>
                        <option value="piebald">Piebald (sp/sp)</option>
                        <option value="extreme">Extreme white (sw/sw)</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-purple-900/40 space-y-2">
                    <span className="text-xs font-bold text-purple-200 block">Known Hidden Carriers (Optional)</span>
                    <div className="flex flex-wrap gap-3 text-xs text-purple-200/90">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={sireCarriesBrown}
                          onChange={(e) => setSireCarriesBrown(e.target.checked)}
                          className="accent-amber-400 rounded"
                        />
                        <span>Carries Chocolate (b)</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={sireCarriesDilute}
                          onChange={(e) => setSireCarriesDilute(e.target.checked)}
                          className="accent-amber-400 rounded"
                        />
                        <span>Carries Blue (d)</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={sireCarriesYellow}
                          onChange={(e) => setSireCarriesYellow(e.target.checked)}
                          className="accent-amber-400 rounded"
                        />
                        <span>Carries Yellow (e)</span>
                      </label>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  {[
                    { key: 'e', label: 'E Locus', opts: ['E/E', 'E/e', 'e/e'] },
                    { key: 'k', label: 'K Locus', opts: ['KB/KB', 'KB/ky', 'kbr/ky', 'ky/ky'] },
                    { key: 'a', label: 'A Locus', opts: ['Ay/Ay', 'Ay/at', 'at/at', 'a/a'] },
                    { key: 'b', label: 'B Locus', opts: ['B/B', 'B/b', 'b/b'] },
                    { key: 'd', label: 'D Locus', opts: ['D/D', 'D/d', 'd/d'] },
                    { key: 'm', label: 'M Locus', opts: ['m/m', 'M/m', 'M/M'] },
                    { key: 's', label: 'S Locus', opts: ['S/S', 'S/si', 'S/sp', 'si/si', 'sp/sp', 'sw/sw'] },
                  ].map((locus) => (
                    <div key={locus.key}>
                      <label className="text-[11px] font-bold text-amber-300 block mb-1">{locus.label}</label>
                      <select
                        value={sireDna[locus.key]}
                        onChange={(e) => setSireDna((prev) => ({ ...prev, [locus.key]: e.target.value }))}
                        className="w-full bg-themeDark-950 border border-purple-800 rounded-lg px-2.5 py-2 text-xs text-white"
                      >
                        {locus.opts.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Dam */}
            <div className="lg:col-span-6 glass-purple-card rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-purple-900/40">
                <h2 className="text-xl font-bold text-white">Dam (Mother)</h2>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {mode === 'color' ? 'Color Mode' : 'DNA Genotypes'}
                </span>
              </div>

              {mode === 'color' ? (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="dam-dog-color-select" className="text-xs font-semibold text-purple-200 block">
                      Dam Coat Color
                    </label>
                    <select
                      id="dam-dog-color-select"
                      value={damBase}
                      onChange={(e) => setDamBase(e.target.value)}
                      className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                    >
                      <option value="chocolate">Chocolate / Liver</option>
                      <option value="black">Black</option>
                      <option value="yellow">Yellow / Red / Golden</option>
                      <option value="blue">Blue / Slate</option>
                      <option value="isabella">Isabella / Lilac</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label htmlFor="dam-dog-pattern-select" className="text-xs font-semibold text-purple-200 block">
                        Pattern
                      </label>
                      <select
                        id="dam-dog-pattern-select"
                        value={damPattern}
                        onChange={(e) => setDamPattern(e.target.value)}
                        className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-3 py-2.5 text-xs text-white"
                      >
                        <option value="merle">Merle / Dapple (M/m)</option>
                        <option value="solid">Solid (KB)</option>
                        <option value="tan-points">Tan Points (at/at)</option>
                        <option value="sable">Sable / Fawn (Ay)</option>
                        <option value="brindle">Brindle (kbr)</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="dam-dog-white-select" className="text-xs font-semibold text-purple-200 block">
                        White Spotting (S)
                      </label>
                      <select
                        id="dam-dog-white-select"
                        value={damWhite}
                        onChange={(e) => setDamWhite(e.target.value)}
                        className="w-full bg-themeDark-950 border border-purple-800/80 rounded-xl px-3 py-2.5 text-xs text-white"
                      >
                        <option value="irish">Irish white (si/si)</option>
                        <option value="none">No white (S/S)</option>
                        <option value="piebald">Piebald (sp/sp)</option>
                        <option value="extreme">Extreme white (sw/sw)</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-purple-900/40 space-y-2">
                    <span className="text-xs font-bold text-purple-200 block">Known Hidden Carriers (Optional)</span>
                    <div className="flex flex-wrap gap-3 text-xs text-purple-200/90">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={damCarriesBrown}
                          onChange={(e) => setDamCarriesBrown(e.target.checked)}
                          className="accent-amber-400 rounded"
                        />
                        <span>Carries Chocolate (b)</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={damCarriesDilute}
                          onChange={(e) => setDamCarriesDilute(e.target.checked)}
                          className="accent-amber-400 rounded"
                        />
                        <span>Carries Blue (d)</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={damCarriesYellow}
                          onChange={(e) => setDamCarriesYellow(e.target.checked)}
                          className="accent-amber-400 rounded"
                        />
                        <span>Carries Yellow (e)</span>
                      </label>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  {[
                    { key: 'e', label: 'E Locus', opts: ['E/E', 'E/e', 'e/e'] },
                    { key: 'k', label: 'K Locus', opts: ['KB/KB', 'KB/ky', 'kbr/ky', 'ky/ky'] },
                    { key: 'a', label: 'A Locus', opts: ['Ay/Ay', 'Ay/at', 'at/at', 'a/a'] },
                    { key: 'b', label: 'B Locus', opts: ['B/B', 'B/b', 'b/b'] },
                    { key: 'd', label: 'D Locus', opts: ['D/D', 'D/d', 'd/d'] },
                    { key: 'm', label: 'M Locus', opts: ['m/m', 'M/m', 'M/M'] },
                    { key: 's', label: 'S Locus', opts: ['S/S', 'S/si', 'S/sp', 'si/si', 'sp/sp', 'sw/sw'] },
                  ].map((locus) => (
                    <div key={locus.key}>
                      <label className="text-[11px] font-bold text-amber-300 block mb-1">{locus.label}</label>
                      <select
                        value={damDna[locus.key]}
                        onChange={(e) => setDamDna((prev) => ({ ...prev, [locus.key]: e.target.value }))}
                        className="w-full bg-themeDark-950 border border-purple-800 rounded-lg px-2.5 py-2 text-xs text-white"
                      >
                        {locus.opts.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={handlePredictClick}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-sm font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/25 transition"
            >
              <span>Predict Puppy Colors</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Prediction Results */}
          <div
            ref={resultsRef}
            className={`glass-purple-card rounded-3xl p-6 sm:p-8 space-y-6 transition-all duration-300 ${
              highlightResult ? 'ring-2 ring-amber-400/60' : ''
            }`}
          >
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
                      <p className="text-xs text-amber-300/85">{res.pattern}</p>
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
        </div>

        {/* WHAT IS A DOG COLOR GENETICS CALCULATOR? */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block">Overview</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">What Is a Dog Color Genetics Calculator?</h2>
          <p className="text-sm sm:text-base text-purple-200/85 leading-relaxed">
            A dog color genetics calculator predicts which coat colors puppies can inherit from their parents. Each
            parent passes on one copy of every color gene. The calculator works through all the possible combinations
            and turns them into odds, such as &ldquo;50% black, 25% chocolate, 25% yellow.&rdquo;
          </p>
          <p className="text-sm sm:text-base text-purple-200/80 leading-relaxed">
            It works like a Punnett square, but across several genes at once. The more you know about the parents&apos;
            genes, the more precise the prediction becomes.
          </p>
        </section>

        {/* HOW TO USE THE PUPPY COLOR CALCULATOR */}
        <section className="mb-14 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block mb-1">
              Step-by-Step
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">How to Use the Puppy Color Calculator</h2>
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

        {/* THE 7 GENES BEHIND YOUR DOG'S COAT COLOR */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block mb-1">
              7 Canine Loci
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">The 7 Genes Behind Your Dog&apos;s Coat Color</h2>
            <p className="text-xs sm:text-sm text-purple-200/80 mt-1">
              Dogs make only two pigments: black (eumelanin) and red/yellow (phaeomelanin). A handful of genes decide
              which pigment shows, where it goes and how strong it looks.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-amber-300 font-bold">
                  <th className="py-3 px-4">Gene (locus)</th>
                  <th className="py-3 px-4">What it does</th>
                  <th className="py-3 px-4">Colors and patterns it creates</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {SEVEN_GENES.map((row) => (
                  <tr key={row.gene} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-bold text-white whitespace-nowrap">{row.gene}</td>
                    <td className="py-3 px-4 text-purple-100">{row.does}</td>
                    <td className="py-3 px-4 text-purple-200/85">{row.creates}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* WHICH GENES WIN? & EXAMPLE: TWO BLACK PARENTS CARRYING BLUE */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14 items-start">
          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-5">
            <h2 className="text-2xl font-black text-white">Which Genes Win? The Order That Decides Color</h2>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Some genes can hide others completely. That&apos;s why two dogs that look alike can have very different
              puppies. The calculator checks the genes in this order:
            </p>
            <div className="space-y-3">
              {GENE_ORDER_STEPS.map((item) => (
                <div
                  key={item.title}
                  className="p-3.5 rounded-xl bg-themeDark-950/75 border border-purple-900/40 text-xs sm:text-sm"
                >
                  <strong className="text-amber-300">{item.title}</strong>{' '}
                  <span className="text-purple-100">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 glass-purple-card rounded-3xl p-7 space-y-5">
            <h2 className="text-2xl font-black text-white">Example: Two Black Parents Carrying Blue</h2>
            <p className="text-xs sm:text-sm text-purple-200/80">Here&apos;s how one hidden gene can surprise you:</p>
            <ul className="text-xs sm:text-sm text-purple-100 space-y-1">
              <li>
                • <strong className="text-white">Sire:</strong> solid black, genotype Dd (carries blue)
              </li>
              <li>
                • <strong className="text-white">Dam:</strong> solid black, genotype Dd (carries blue)
              </li>
            </ul>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-purple-800/60 text-amber-300 font-bold">
                    <th className="py-2.5 px-4">Puppy genotype</th>
                    <th className="py-2.5 px-4">Chance</th>
                    <th className="py-2.5 px-4">Coat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-900/30 text-purple-200">
                  {EXAMPLE_DD_ROWS.map((row) => (
                    <tr key={row.genotype}>
                      <td className="py-2.5 px-4 font-bold text-white">{row.genotype}</td>
                      <td className="py-2.5 px-4 font-extrabold text-amber-300">{row.chance}</td>
                      <td className="py-2.5 px-4 text-purple-100">{row.coat}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
              So about 3 in 4 puppies will look black and 1 in 4 will be blue. Neither parent shows the blue color, yet
              both can pass it on. These are odds for each puppy, so a real litter may not split exactly this way.
            </p>

            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 transition"
            >
              <span>Try Your Own Pairing</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* COLOR MODE VS DNA MODE */}
        <section className="glass-purple-card rounded-3xl p-6 sm:p-8 mb-14 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Color Mode vs DNA Mode: Which Should You Use?
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-purple-800/60 text-amber-300 font-bold">
                  <th className="py-3 px-4">Comparison</th>
                  <th className="py-3 px-4">Color Mode</th>
                  <th className="py-3 px-4">DNA Mode</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-purple-200">
                {MODE_COMPARISON_ROWS.map((row) => (
                  <tr key={row.aspect} className="hover:bg-purple-900/20 transition">
                    <td className="py-3 px-4 font-bold text-white whitespace-nowrap">{row.aspect}</td>
                    <td className="py-3 px-4">{row.colorMode}</td>
                    <td className="py-3 px-4 text-emerald-300 font-medium">{row.dnaMode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs sm:text-sm text-purple-200/80">
            If you plan to breed, DNA Mode is the better choice. A dog&apos;s color can hide genes, so the color alone
            can&apos;t tell you everything.
          </p>
        </section>

        {/* HEALTH ALERTS EVERY BREEDER SHOULD KNOW */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5 border border-rose-500/35">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            <h2 className="text-2xl sm:text-3xl font-black text-white">Health Alerts Every Breeder Should Know</h2>
          </div>
          <p className="text-sm text-purple-200/80">
            Some color genes are linked to health problems. The calculator flags these pairings automatically.
          </p>

          <div className="space-y-3">
            {BREEDER_HEALTH_ALERTS.map((alert) => (
              <div
                key={alert.title}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-rose-900/40 flex items-start gap-3 text-xs sm:text-sm"
              >
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <p className="text-purple-100 leading-relaxed">
                  <strong className="text-amber-300">{alert.title}</strong> {alert.desc}
                </p>
              </div>
            ))}
          </div>

          <p className="text-xs text-purple-300/75">
            Health alerts are general guidance only. Talk to your vet or a canine geneticist before making breeding
            decisions.
          </p>
        </section>

        {/* WHY USE THIS DOG COAT COLOR CALCULATOR? */}
        <section className="glass-purple-card rounded-3xl p-7 sm:p-10 mb-14 space-y-5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h2 className="text-2xl sm:text-3xl font-black text-white">Why Use This Dog Coat Color Calculator?</h2>
          </div>
          <p className="text-sm text-purple-200/80">
            Many color tools cover only one breed or two genes. This one is built for a wider range of dogs.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {WHY_USE_POINTS.map((point) => (
              <div
                key={point.title}
                className="p-4 rounded-2xl bg-themeDark-950/75 border border-purple-900/40 space-y-1.5"
              >
                <h3 className="text-sm font-bold text-amber-300">{point.title}</h3>
                <p className="text-xs text-purple-200/80 leading-relaxed">{point.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS */}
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
          <h2 className="text-2xl sm:text-4xl font-black text-white">Plan Your Next Litter With Confidence</h2>
          <p className="text-sm sm:text-base text-purple-200/80 max-w-xl mx-auto leading-relaxed">
            Know the possible colors before the puppies arrive. Enter your sire and dam to see every likely coat color,
            pattern and health alert in seconds.
          </p>
          <div>
            <button
              type="button"
              onClick={scrollToCalculator}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/25 transition"
            >
              <span>Calculate Puppy Coat Colors Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
