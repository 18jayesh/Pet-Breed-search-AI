import React from 'react';
import { Link } from 'react-router-dom';
import {
  Cat,
  CheckCircle2,
  Coffee,
  Database,
  Dog,
  EyeOff,
  HeartHandshake,
  Lock,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useCms } from '../context/cmsStore';

export default function AboutPage() {
  const { globalSettings } = useCms();
  const coffeeUrl =
    globalSettings?.buy_me_coffee_url || 'https://buymeacoffee.com/whatismypetbreed';

  const pillars = [
    {
      icon: EyeOff,
      title: 'Zero Sign-Up Needed',
      description:
        'Open What Is My Pet Breed and start scanning or calculating immediately — no accounts, subscriptions, or email walls.',
    },
    {
      icon: Database,
      title: 'Zero Image Storage',
      description:
        'Uploaded dog and cat photos are processed strictly in volatile RAM and discarded immediately after inference.',
    },
    {
      icon: Lock,
      title: 'EXIF & GPS Stripped',
      description:
        'Camera timestamps, device info, and embedded GPS coordinates are removed automatically before analysis.',
    },
    {
      icon: HeartHandshake,
      title: 'Built for Pet Parents & Rescues',
      description:
        'Designed for curious owners, adopters, and shelter teams looking for fast breed clues and everyday care math.',
    },
  ];

  return (
    <div className="min-h-screen bg-themeDark-950 text-white py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Hero */}
        <section className="rounded-3xl bg-gradient-to-br from-themeDark-900 via-purple-950/60 to-themeDark-900 border border-purple-800/40 p-7 sm:p-12 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/15 border border-brand-400/30 text-xs font-bold uppercase tracking-wider text-brand-300">
                <Sparkles className="w-3.5 h-3.5" />
                About What Is My Pet Breed
              </span>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                Clear Answers for Every Dog &amp; Cat Parent
              </h1>
              <p className="text-sm sm:text-base text-purple-100/80 leading-relaxed">
                What Is My Pet Breed combines multimodal computer vision with veterinary-referenced
                pet care calculators in one fast, free platform. Whether you adopted a mystery mix
                or want to double-check daily calories, age in human years, or puppy growth curves,
                we turn complex pet science into clear answers in seconds.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/ai-cat-breed-identifier"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs sm:text-sm font-bold shadow-lg transition"
                >
                  <Cat className="w-4 h-4" />
                  <span>Try Cat Scanner</span>
                </Link>
                <Link
                  to="/ai-dog-breed-identifier"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs sm:text-sm font-bold transition"
                >
                  <Dog className="w-4 h-4 text-amber-300" />
                  <span>Try Dog Scanner</span>
                </Link>
                <a
                  href={coffeeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-200 text-xs sm:text-sm font-bold transition"
                >
                  <Coffee className="w-4 h-4" />
                  <span>Buy me a coffee</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-center justify-center">
              <div className="bg-white rounded-3xl p-6 shadow-2xl border-4 border-brand-500/30 max-w-xs w-full flex flex-col items-center">
                <img
                  src="/logo.png"
                  alt="What Is My Pet Breed Logo"
                  className="w-full h-auto object-contain"
                />
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs text-purple-200/80">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-themeDark-900 border border-purple-800/60">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> 350+ Dog Breeds
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-themeDark-900 border border-purple-800/60">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> 70+ Cat Breeds
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-themeDark-900 border border-purple-800/60">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> 15 Free Tools
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Privacy & Architecture Pillars */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-brand-400">
                Our Principles
              </span>
              <h2 className="text-2xl sm:text-3xl font-black mt-1">
                Privacy-First Pet Technology
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-themeDark-900 border border-purple-800/50 text-xs text-purple-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Strict In-Memory Processing Policy</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl bg-themeDark-900/80 border border-purple-900/50 space-y-3 hover:border-brand-500/50 transition"
                >
                  <div className="w-11 h-11 rounded-xl bg-brand-500/15 border border-brand-500/30 flex items-center justify-center text-brand-400">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">{item.title}</h3>
                  <p className="text-xs text-purple-200/75 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Links */}
        <section className="rounded-3xl bg-themeDark-900/70 border border-purple-900/40 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <Wrench className="w-5 h-5 text-brand-400" />
              Explore All 15 Free Pet Calculators
            </h3>
            <p className="text-xs sm:text-sm text-purple-200/75">
              From age conversion and daily kcal portions to puppy/kitten growth and coat genetics.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/tools"
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs sm:text-sm font-bold transition"
            >
              Browse All Tools
            </Link>
            <Link
              to="/contact"
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs sm:text-sm font-bold transition"
            >
              Contact Us
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
