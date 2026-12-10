import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  Cat,
  CheckCircle2,
  ChevronDown,
  Dna,
  Dog,
  Eye,
  HelpCircle,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import PetScanner from '../components/PetScanner';
import { CAT_BREEDS } from '../data/breedsData';

const SEO_TITLE = 'Cat Breed Identifier by Picture | AI Cat Identifier';
const SEO_DESCRIPTION =
  'What breed is my cat? Upload a photo to our AI cat breed identifier to compare 70+ breeds and get a confidence score, breed profile and care tips. No sign-up.';

const HERO_TRUST_POINTS = [
  'No sign-up and no app to download',
  'Works with purebred cats, mixed breeds and kittens',
  'Your photo is never stored',
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: "Upload your cat's photo.",
    description:
      'Drag and drop a picture or browse your phone or computer. JPG, JPEG, PNG and WEBP files up to 5 MB all work.',
  },
  {
    step: '02',
    title: 'Let the AI study the image.',
    description:
      'The cat identifier checks facial shape, ear set, eye colour, coat texture, body proportions and colour patterns.',
  },
  {
    step: '03',
    title: "See your cat's breed.",
    description:
      'View the closest breed match, the confidence score, personality traits, and grooming and care tips.',
  },
];

const FEATURES_LOOKED_AT = [
  {
    feature: 'Ears',
    checks: 'Size, shape, tufts at the tips',
    clue: 'Lynx-like ear tufts point towards a Maine Coon',
  },
  {
    feature: 'Face shape',
    checks: 'Round, flat or wedge-shaped head',
    clue: 'Full, round cheeks suggest a British Shorthair',
  },
  {
    feature: 'Eyes',
    checks: 'Colour and shape',
    clue: 'Bright blue eyes with darker points suggest a Siamese',
  },
  {
    feature: 'Coat markings',
    checks: 'Spots, stripes, points, solid colour',
    clue: 'Wild-looking rosettes suggest a Bengal',
  },
  {
    feature: 'Coat type',
    checks: 'Short, long, dense or silky',
    clue: 'A thick ruff around the neck fits long-haired breeds',
  },
  {
    feature: 'Body',
    checks: 'Size and build',
    clue: 'A large, long body fits bigger breeds',
  },
];

const RESULT_INCLUDES = [
  {
    title: 'Breed match',
    description: 'The breed your cat looks most like.',
  },
  {
    title: 'Confidence score',
    description:
      'A percentage that reflects lighting, angle and mixed-breed traits, so you know how sure the result is.',
  },
  {
    title: 'Breed profile',
    description: 'Origin, average lifespan, typical size and adult weight.',
  },
  {
    title: 'Personality insights',
    description: 'Energy level, how social the breed tends to be, and how it fits with families.',
  },
  {
    title: 'Care and grooming tips',
    description: 'Shedding, coat care, daily exercise and diet pointers.',
  },
];

const PHOTO_TIPS = [
  "Take the photo front-on, with your cat's face looking at the camera",
  'Use good, soft light, like daylight near a window',
  'Make sure the ears and eyes are easy to see',
  'Show one cat per photo',
  'Avoid heavy filters, blur or deep shadows',
  'Try a second photo from another angle if the confidence score is low',
];

const PHOTO_VS_DNA_ROWS = [
  {
    aspect: 'What it uses',
    photo: 'A picture of your cat',
    dna: 'A cheek swab sample',
  },
  {
    aspect: 'Speed',
    photo: 'Seconds',
    dna: 'Usually several weeks',
  },
  {
    aspect: 'What it tells you',
    photo: 'Which breed your cat looks like',
    dna: "Your cat's genetic ancestry",
  },
  {
    aspect: 'Best for',
    photo: 'Quick curiosity, new or rescue cats, learning breed traits',
    dna: 'Detailed ancestry and genetic health screening',
  },
  {
    aspect: 'Effort',
    photo: 'Upload one photo',
    dna: 'Order a kit, take a sample, post it back',
  },
];

const WHY_PETVISION_POINTS = [
  {
    title: 'No account, no app.',
    description:
      "You don't need to register, log in or share an email. Just open the site and upload a photo.",
  },
  {
    title: "Your photo isn't stored.",
    description:
      "Images are handled in memory only while they're being analysed, then deleted. Nothing is saved to a database.",
  },
  {
    title: 'Your location stays private.',
    description: 'GPS data and camera timestamps are removed from your photo before the analysis runs.',
  },
  {
    title: 'Honest confidence scores.',
    description: 'Every result shows how sure the AI is, instead of pretending every match is perfect.',
  },
  {
    title: 'Built for cats of every age.',
    description: 'The AI covers 70+ standard and exotic breeds, and handles kittens as well as adult cats.',
  },
];

const WHO_USES_LIST = [
  "New cat owners curious about their kitten's background",
  'People who adopted a rescue cat with an unknown history',
  'Shelter volunteers who want a quick breed estimate for new arrivals',
  'Cat lovers who spot a cat and want to know what it is',
  'Future owners comparing breed traits before they adopt',
];

const FAQ_ITEMS = [
  {
    question: '1. How accurate is the cat breed identifier based on a photo?',
    answer:
      'It provides a good estimate of which breed your cat resembles, but it is not a guaranteed answer. Accuracy depends on the quality of the photo and whether your cat is purebred or of mixed breed. That is why every result comes with a confidence score.',
  },
  {
    question: '2. Can it identify mixed-breed or rescue cats?',
    answer:
      'Yes. For mixed-breed cats, the identifier shows which breed your cat resembles. A lower confidence score often indicates that your cat possesses traits from more than one breed.',
  },
  {
    question: '3. Does the cat identifier work for kittens?',
    answer:
      "Yes, kittens are supported. However, a kitten's coat, eye color, and body shape may change as it grows. For a more definitive match, try again once your cat has matured.",
  },
  {
    question: '4. Is the photo of my cat saved anywhere?',
    answer:
      "No. Your photo is processed only in the device's memory and is subsequently deleted. Location data and camera details are removed before the analysis begins.",
  },
  {
    question: '5. Do I need to sign up or download an app?',
    answer:
      'No. What Is My Pet Breed runs in the web browser on your phone or computer. You do not need an account, password, or email address.',
  },
  {
    question: '6. Why do different photos yield different results?',
    answer:
      'Lighting, the angle, and how much of your cat is visible all affect what the AI can see. A clear, head-on photo taken in good lighting generally provides the most reliable match.',
  },
  {
    question: '7. Can a photo prove that my cat is purebred?',
    answer:
      'No. A breed is defined by parentage as well as appearance; therefore, a photo can only indicate which breed your cat resembles. Confirming that a cat is purebred requires pedigree papers or DNA testing.',
  },
];

export default function CatScannerPage() {
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const scannerRef = useRef(null);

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

  const scrollToScanner = () => {
    scannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-themeDark-900 bg-purple-radial text-slate-100">
      {/* 1. HERO SECTION */}
      <section className="pt-12 pb-16 sm:pt-16 sm:pb-24 border-b border-purple-900/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-600/20 border border-brand-500/40 text-brand-300 text-xs font-black uppercase tracking-wider mb-6">
            <Cat className="w-4 h-4 text-brand-400" />
            <span>AI Cat Breed Identifier • 70+ Breeds</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-[1.08]">
            Cat Breed Identifier: Find Out What Breed Your Cat Is From a Picture
          </h1>

          <p className="mt-5 text-base sm:text-lg text-purple-200/80 max-w-3xl mx-auto leading-relaxed">
            Are you wondering, &ldquo;What breed is my cat?&rdquo; Upload a photo, and{' '}
            <strong className="text-white">What Is My Pet Breed</strong> will tell you in seconds. Our AI-powered cat breed
            identifier analyzes your cat&apos;s face, ears, eyes, fur, and body, comparing them against over 70
            different cat breeds. It then displays the closest match, along with a &lsquo;confidence score&rsquo; (an
            indicator of accuracy).
          </p>

          {/* Hero Trust Badges */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-semibold text-emerald-300">
            {HERO_TRUST_POINTS.map((point) => (
              <span
                key={point}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>{point}</span>
              </span>
            ))}
          </div>

          <div className="mt-8">
            <button
              type="button"
              onClick={scrollToScanner}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition-all"
            >
              <span>Identify My Cat&apos;s Breed</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. MAIN DEDICATED CAT SCANNER WORKSTATION (KEPT BELOW HERO) */}
      <section id="ai-cat-breed-identifier-workstation" ref={scannerRef} className="py-12 sm:py-16 -mt-8 scroll-mt-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <PetScanner
            petType="cat"
            samples={CAT_BREEDS.slice(0, 4)}
            title="Cat Breed Scanner Workstation"
            subtitle="Analyzes ear furnishings, facial contours, eye color genetics, and coat patterns."
          />
        </div>
      </section>

      {/* 3. WHAT IS A CAT BREED IDENTIFIER? */}
      <section className="py-12 sm:py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-purple-card rounded-3xl p-7 sm:p-10 space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">
            Overview
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">What Is a Cat Breed Identifier?</h2>
          <p className="text-sm sm:text-base text-purple-200/80 leading-relaxed">
            &lsquo;Cat Breed Identifier&rsquo; is a tool that looks at a photo of a cat to determine what breed it is
            most likely to be. It compares characteristics such as ear shape, face shape, eye color and body markings
            with those of known breeds.
          </p>
          <p className="text-sm sm:text-base text-purple-200/80 leading-relaxed">
            What Is My Pet Breed uses Google Gemini&apos;s vision technology for this task. This tool provides you with a
            possible breed of cat, its confidence percentage, and a brief description of that breed. It&apos;s a quick
            and easy way to learn more about your cat, without any guesswork.
          </p>
        </div>
      </section>

      {/* 4. HOW TO IDENTIFY YOUR CAT'S BREED BY PICTURE */}
      <section className="py-14 sm:py-18 bg-themeDark-950/75 border-y border-purple-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block mb-1">
              3 Simple Steps
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              How to Identify Your Cat&apos;s Breed by Picture
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div key={item.step} className="glass-purple-card rounded-2xl p-6 space-y-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-brand-600/20 border border-brand-500/40 text-brand-300 font-black text-sm">
                  {item.step}
                </span>
                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-purple-200/75 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 glass-purple-card rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-brand-500/30">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-brand-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">
                <strong>Not ready to upload yet?</strong> Try one of the one-click sample cats first (Maine Coon,
                Siamese, Bengal or British Shorthair) and see how the result looks.
              </p>
            </div>
            <button
              type="button"
              onClick={scrollToScanner}
              className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-brand-600 hover:bg-brand-500 text-white transition"
            >
              <span>Try Sample Cats</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 5. WHAT OUR CAT IDENTIFIER LOOKS AT */}
      <section className="py-14 sm:py-18 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-400 mb-1">
            <Eye className="w-3.5 h-3.5" />
            <span>Visual Feature Analysis</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">What Our Cat Identifier Looks At</h2>
          <p className="mt-2 text-sm text-purple-200/75">
            Breeds are recognised by a mix of features, not just one. Here&apos;s what the AI checks in your picture:
          </p>
        </div>

        <div className="glass-purple-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-themeDark-950/80 border-b border-purple-900/50 text-xs uppercase tracking-wider text-brand-300">
                  <th className="py-4 px-5 font-black">Feature</th>
                  <th className="py-4 px-5 font-black">What the AI checks</th>
                  <th className="py-4 px-5 font-black">Example breed clue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-900/30 text-sm">
                {FEATURES_LOOKED_AT.map((row) => (
                  <tr key={row.feature} className="hover:bg-purple-900/20 transition-colors">
                    <td className="py-3.5 px-5 font-bold text-white whitespace-nowrap">{row.feature}</td>
                    <td className="py-3.5 px-5 text-purple-200/80">{row.checks}</td>
                    <td className="py-3.5 px-5 text-brand-300 font-medium">{row.clue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 6. WHAT YOU GET WITH EVERY RESULT & 7. TIPS FOR GETTING THE BEST MATCH */}
      <section className="py-14 sm:py-18 bg-themeDark-950/75 border-y border-purple-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* What You Get With Every Result */}
          <div className="lg:col-span-7 glass-purple-card rounded-3xl p-7 space-y-5">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">
                Detailed Breakdown
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white">What You Get With Every Result</h2>
              <p className="text-sm text-purple-200/80">Each scan gives you more than a breed name:</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {RESULT_INCLUDES.map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-xl bg-themeDark-950/70 border border-purple-900/40 space-y-1"
                >
                  <h3 className="text-sm font-bold text-brand-300">{item.title}:</h3>
                  <p className="text-xs text-purple-200/80 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>

            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed pt-1">
              Knowing your cat&apos;s likely breed can help you plan grooming, play and diet. It can also give better
              questions to ask your vet about traits common in that breed.
            </p>

            <div>
              <button
                type="button"
                onClick={scrollToScanner}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/30 transition"
              >
                <span>Upload Your Cat&apos;s Photo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Tips for Getting the Best Match */}
          <div className="lg:col-span-5 glass-purple-card rounded-3xl p-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold uppercase tracking-wider">
              <Camera className="w-3.5 h-3.5" />
              <span>Photo Checklist</span>
            </div>
            <h2 className="text-2xl font-black text-white">Tips for Getting the Best Match</h2>
            <p className="text-sm text-purple-200/80">
              A clear photo gives the AI more to work with. Before you upload:
            </p>
            <ul className="space-y-3 text-sm text-purple-100">
              {PHOTO_TIPS.map((tip) => (
                <li key={tip} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-1" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 8. MIXED-BREED CATS, TABBIES AND "MOGGIES" */}
      <section className="py-14 sm:py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-purple-card rounded-3xl p-7 sm:p-10 space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-400 block">
            Understanding Mixed Heritage
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Mixed-Breed Cats, Tabbies and &ldquo;Moggies&rdquo;
          </h2>
          <p className="text-sm sm:text-base text-purple-200/80 leading-relaxed">
            Most pet cats are not purebred. In the US and Canada, they are often referred to as &ldquo;Domestic
            Shorthair&rdquo; or &ldquo;Domestic Longhair&rdquo; cats. In the UK and Australia, many people simply call
            them &ldquo;moggies.&rdquo; These cats may still resemble specific breeds.
          </p>
          <p className="text-sm sm:text-base text-purple-200/80 leading-relaxed">
            If your cat is of mixed ancestry, What Is My Pet Breed identifies the breed it most closely resembles. A confidence
            score helps you gauge the strength of that match.
          </p>
          <p className="text-sm sm:text-base text-purple-200/80 leading-relaxed">
            Keep in mind that a color or pattern does not, by itself, constitute a breed. A tabby, a tuxedo cat, or a
            gray cat could belong to any number of breeds—or none at all. That is why the AI analyzes the entire cat,
            rather than focusing solely on its coat color.
          </p>
        </div>
      </section>

      {/* 9. PHOTO IDENTIFIER VS CAT DNA TEST */}
      <section className="py-14 sm:py-18 bg-themeDark-950/75 border-y border-purple-900/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-400 mb-1">
              <Dna className="w-3.5 h-3.5" />
              <span>Side-by-Side Comparison</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Photo Identifier vs Cat DNA Test</h2>
            <p className="mt-2 text-sm text-purple-200/75">
              Both can help you learn about your cat, but they answer different questions.
            </p>
          </div>

          <div className="glass-purple-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-themeDark-950/80 border-b border-purple-900/50 text-xs uppercase tracking-wider text-brand-300">
                    <th className="py-4 px-5 font-black">Comparison</th>
                    <th className="py-4 px-5 font-black">Photo cat breed identifier</th>
                    <th className="py-4 px-5 font-black">Cat DNA test</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-900/30 text-sm">
                  {PHOTO_VS_DNA_ROWS.map((row) => (
                    <tr key={row.aspect} className="hover:bg-purple-900/20 transition-colors">
                      <td className="py-3.5 px-5 font-bold text-white whitespace-nowrap">{row.aspect}</td>
                      <td className="py-3.5 px-5 text-emerald-300 font-medium">{row.photo}</td>
                      <td className="py-3.5 px-5 text-purple-200/80">{row.dna}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-purple-200/75 text-center max-w-3xl mx-auto leading-relaxed">
            A photo can&apos;t confirm a pedigree or your cat&apos;s family tree. If you need that level of detail, a
            DNA test or a registered breeder&apos;s paperwork is the right route.
          </p>
        </div>
      </section>

      {/* 10. WHY USE PETVISION AI? & 11. WHO USES A CAT BREED IDENTIFIER? */}
      <section className="py-14 sm:py-18 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Why Use What Is My Pet Breed */}
        <div className="lg:col-span-7 glass-purple-card rounded-3xl p-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-600/20 border border-brand-500/40 text-brand-300 text-xs font-bold uppercase tracking-wider">
            <Lock className="w-3.5 h-3.5" />
            <span>Private & Free</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">Why Use What Is My Pet Breed?</h2>
          <p className="text-sm text-purple-200/80 leading-relaxed">
            Plenty of cat identifier apps ask you to install something or pay for a subscription before you can scan.
            What Is My Pet Breed keeps it simple.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {WHY_PETVISION_POINTS.map((point) => (
              <div
                key={point.title}
                className="p-4 rounded-xl bg-themeDark-950/70 border border-purple-900/40 space-y-1.5"
              >
                <h3 className="text-sm font-bold text-brand-300">{point.title}</h3>
                <p className="text-xs text-purple-200/75 leading-relaxed">{point.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Who Uses a Cat Breed Identifier? + Dog Breed Lab Callout */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-purple-card rounded-3xl p-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-900/50 border border-purple-700/50 text-purple-200 text-xs font-bold uppercase tracking-wider">
              <Users className="w-3.5 h-3.5 text-brand-400" />
              <span>Made for Cat Lovers</span>
            </div>
            <h2 className="text-2xl font-black text-white">Who Uses a Cat Breed Identifier?</h2>
            <ul className="space-y-2.5 text-sm text-purple-100">
              {WHO_USES_LIST.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-400 flex-shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-purple-card rounded-3xl p-7 space-y-4 border border-amber-500/30">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Dog className="w-3.5 h-3.5" />
              <span>Dog Breed Lab</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">Have a Dog Too? Try the Dog Breed Lab</h2>
            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
              What Is My Pet Breed isn&apos;t just for cats. Switch to the Dog Breed Lab to identify your dog from a photo. It
              covers 350+ dog breeds, including purebreds and mixes, and checks skull shape, ear carriage, muzzle
              length and coat texture.
            </p>
            <Link
              to="/ai-dog-breed-identifier"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs sm:text-sm font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/20 transition"
            >
              <span>Identify My Dog&apos;s Breed</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 12. FREQUENTLY ASKED QUESTIONS */}
      <section className="py-14 sm:py-18 bg-themeDark-950/75 border-y border-purple-900/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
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
        </div>
      </section>

      {/* 13. FINAL CTA & DISCLAIMER */}
      <section className="py-16 sm:py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="glass-purple-card rounded-3xl p-8 sm:p-12 space-y-6">
          <h2 className="text-2xl sm:text-4xl font-black text-white">
            Ready to Find Out What Breed Your Cat Is?
          </h2>
          <p className="text-sm sm:text-base text-purple-200/80 max-w-2xl mx-auto leading-relaxed">
            Upload one clear photo and get your cat&apos;s breed match, confidence score and care tips in seconds. You
            don&apos;t need to sign up.
          </p>
          <div>
            <button
              type="button"
              onClick={scrollToScanner}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-extrabold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-purple-600/35 transition"
            >
              <span>Identify My Cat&apos;s Breed Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="pt-4 border-t border-purple-900/40 flex items-center justify-center gap-2 text-xs text-purple-300/75 max-w-2xl mx-auto">
            <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <p>
              Breed results are AI visual estimates for educational use. They are not a veterinary diagnosis or
              pedigree certification.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
