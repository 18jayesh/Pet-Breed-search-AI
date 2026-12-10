import React from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Cat,
  Coffee,
  Dog,
  FolderTree,
  Info,
  Mail,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useCms } from '../context/cmsStore';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const { globalSettings } = useCms();
  const coffeeUrl =
    globalSettings?.buy_me_coffee_url || 'https://buymeacoffee.com/whatismypetbreed';

  return (
    <footer className="border-t border-purple-900/40 bg-themeDark-950 py-14 text-sm text-purple-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-purple-900/40">
          {/* Brand Summary */}
          <div className="space-y-4">
            <Link
              to="/"
              className="inline-flex items-center bg-white rounded-2xl px-3.5 py-2 shadow-md hover:opacity-95 transition"
            >
              <img
                src="/logo.png"
                alt="What Is My Pet Breed"
                className="h-11 w-auto object-contain"
              />
            </Link>
            <p className="text-xs text-purple-300/65 leading-relaxed">
              Instant dog and cat breed identification powered by Google Gemini vision AI, plus 15
              free veterinary-referenced pet care calculators.
            </p>
            <a
              href={coffeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 text-amber-200 text-xs font-bold transition"
            >
              <Coffee className="w-4 h-4 text-amber-300" />
              <span>Buy me a coffee</span>
            </a>
          </div>

          {/* Scanners & Tools */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">
              Scanners &amp; Tools
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/ai-cat-breed-identifier" className="flex items-center gap-1.5 hover:text-white transition">
                  <Cat className="w-3.5 h-3.5 text-brand-400" /> Cat Breed Scanner
                </Link>
              </li>
              <li>
                <Link to="/ai-dog-breed-identifier" className="flex items-center gap-1.5 hover:text-white transition">
                  <Dog className="w-3.5 h-3.5 text-brand-400" /> Dog Breed Scanner
                </Link>
              </li>
              <li>
                <Link to="/tools" className="flex items-center gap-1.5 hover:text-white transition">
                  <Wrench className="w-3.5 h-3.5 text-brand-400" /> All 15 Pet Calculators
                </Link>
              </li>
              <li>
                <Link
                  to="/tools/dog-age-calculator"
                  className="hover:text-white transition text-purple-300/75"
                >
                  Dog Age Calculator
                </Link>
              </li>
              <li>
                <Link
                  to="/tools/cat-age-calculator"
                  className="hover:text-white transition text-purple-300/75"
                >
                  Cat Age Calculator
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">
              Resources
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/about" className="flex items-center gap-1.5 hover:text-white transition">
                  <Info className="w-3.5 h-3.5 text-brand-400" /> About Us
                </Link>
              </li>
              <li>
                <Link to="/blogs" className="flex items-center gap-1.5 hover:text-white transition">
                  <BookOpen className="w-3.5 h-3.5 text-brand-400" /> Pet Care Blogs
                </Link>
              </li>
              <li>
                <Link to="/contact" className="flex items-center gap-1.5 hover:text-white transition">
                  <Mail className="w-3.5 h-3.5 text-brand-400" /> Contact Us
                </Link>
              </li>
              <li>
                <Link to="/sitemap" className="flex items-center gap-1.5 hover:text-white transition">
                  <FolderTree className="w-3.5 h-3.5 text-brand-400" /> Sitemap
                </Link>
              </li>
            </ul>
          </div>

          {/* Privacy & Disclaimer */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">
              Privacy &amp; Safety
            </h4>
            <p className="text-xs text-purple-300/60 leading-relaxed mb-3">
              What Is My Pet Breed visual breed predictions are algorithmic estimates using
              morphological features. Not a substitute for veterinary DNA testing or medical advice.
            </p>
            <div className="flex items-center gap-2 text-xs text-purple-200/80">
              <ShieldCheck className="w-4 h-4 text-brand-400 shrink-0" />
              <span>Images never saved on disk</span>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-purple-300/50">
          <p>© {CURRENT_YEAR} What Is My Pet Breed. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/sitemap" className="hover:text-white transition">
              HTML Sitemap
            </Link>
            <span>•</span>
            <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">
              XML Sitemap
            </a>
            <span>•</span>
            <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">
              robots.txt
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
