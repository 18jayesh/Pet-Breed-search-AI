import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Cat,
  ChevronDown,
  Coffee,
  Dog,
  Home,
  Info,
  Mail,
  Menu,
  Wrench,
  X,
} from 'lucide-react';
import { useCms } from '../context/cmsStore';

export default function Navbar() {
  const location = useLocation();
  const [mobileMenuPath, setMobileMenuPath] = useState(null);
  const [resourcesPath, setResourcesPath] = useState(null);
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(true);
  const dropdownRef = useRef(null);
  const { globalSettings } = useCms();

  const mobileMenuOpen = mobileMenuPath === location.pathname;
  const resourcesOpen = resourcesPath === location.pathname;

  const setMobileMenuOpen = (val) => {
    setMobileMenuPath((prev) => {
      const next = typeof val === 'function' ? val(prev === location.pathname) : val;
      return next ? location.pathname : null;
    });
  };
  const setResourcesOpen = (val) => {
    setResourcesPath((prev) => {
      const next = typeof val === 'function' ? val(prev === location.pathname) : val;
      return next ? location.pathname : null;
    });
  };

  const coffeeUrl =
    globalSettings?.buy_me_coffee_url || 'https://buymeacoffee.com/whatismypetbreed';

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const isResourcesActive = ['/contact', '/about', '/blogs'].some((p) =>
    location.pathname.startsWith(p)
  );

  // Close desktop dropdown on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setResourcesPath(null);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setResourcesPath(null);
        setMobileMenuPath(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const resourceItems = [
    {
      label: 'Contact Us',
      to: '/contact',
      icon: Mail,
      desc: 'Questions, feedback, or tool requests',
    },
    {
      label: 'About Us',
      to: '/about',
      icon: Info,
      desc: 'Our privacy-first AI pet care mission',
    },
    {
      label: 'Blogs',
      to: '/blogs',
      icon: BookOpen,
      desc: 'Breed guides, nutrition & care tips',
    },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="h-16 sm:h-[74px] flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex items-center shrink-0 focus:outline-none group"
            aria-label="What Is My Pet Breed Home"
          >
            <img
              src="/logo.png"
              alt="What Is My Pet Breed"
              className="h-11 sm:h-13 md:h-14 w-auto max-w-[165px] sm:max-w-[205px] object-contain transition-transform duration-200 group-hover:scale-[1.02]"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5" aria-label="Main Navigation">
            <Link
              to="/"
              className={`px-3.5 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-all ${
                isActive('/')
                  ? 'bg-brand-50 text-brand-700 shadow-sm ring-1 ring-brand-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </Link>

            <Link
              to="/tools"
              className={`px-3.5 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-all ${
                isActive('/tools')
                  ? 'bg-brand-50 text-brand-700 shadow-sm ring-1 ring-brand-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Wrench className="w-4 h-4" />
              <span>All Tools</span>
              <span className="ml-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-brand-100 text-brand-700">
                15
              </span>
            </Link>

            {/* Resources Dropdown (Contact Us, About Us, Blogs) */}
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => setResourcesOpen(true)}
              onMouseLeave={() => setResourcesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setResourcesOpen((prev) => !prev)}
                aria-expanded={resourcesOpen}
                aria-haspopup="true"
                className={`px-3.5 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-all ${
                  isResourcesActive || resourcesOpen
                    ? 'bg-brand-50 text-brand-700 shadow-sm ring-1 ring-brand-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span>Resources</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    resourcesOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {resourcesOpen && (
                <div className="absolute left-0 top-full pt-2 w-72 z-50">
                  <div className="rounded-2xl bg-white border border-slate-200 shadow-xl shadow-slate-900/10 p-2 space-y-1">
                    {resourceItems.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.to);
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setResourcesOpen(false)}
                          className={`flex items-start gap-3 p-3 rounded-xl transition-all ${
                            active
                              ? 'bg-brand-50 text-brand-700'
                              : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div
                            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                              active
                                ? 'bg-brand-600 text-white'
                                : 'bg-slate-100 text-brand-600'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-900">{item.label}</div>
                            <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Buy Me a Coffee External Link */}
            <a
              href={coffeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 transition-all"
            >
              <Coffee className="w-4 h-4 text-amber-600" />
              <span>Buy me a coffee</span>
            </a>
          </nav>

          {/* Right Action CTAs (Desktop & Tablet) + Mobile Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/ai-cat-breed-identifier"
              className={`hidden sm:flex px-3.5 md:px-4 py-2 rounded-full text-xs font-bold transition shadow-sm items-center gap-1.5 ${
                isActive('/ai-cat-breed-identifier')
                  ? 'bg-brand-700 text-white ring-2 ring-brand-300'
                  : 'bg-brand-600 hover:bg-brand-700 text-white'
              }`}
            >
              <Cat className="w-3.5 h-3.5" />
              <span>Scan Cat Breed</span>
            </Link>

            <Link
              to="/ai-dog-breed-identifier"
              className={`hidden sm:flex px-3.5 md:px-4 py-2 rounded-full text-xs font-bold border transition items-center gap-1.5 ${
                isActive('/ai-dog-breed-identifier')
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'text-slate-700 hover:text-brand-600 border-slate-200 hover:border-brand-300 bg-white'
              }`}
            >
              <Dog className="w-3.5 h-3.5" />
              <span>Dog Scanner</span>
            </Link>

            {/* Mobile Menu Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 shadow-2xl max-h-[calc(100vh-4rem)] overflow-y-auto animate-fade-in">
          <div className="px-4 py-4 space-y-2">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                isActive('/')
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </Link>

            <Link
              to="/tools"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition ${
                isActive('/tools')
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-3">
                <Wrench className="w-4 h-4" />
                <span>All Tools</span>
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-brand-100 text-brand-700">
                15
              </span>
            </Link>

            {/* Mobile Resources Accordion */}
            <div className="rounded-xl border border-slate-200/80 overflow-hidden bg-slate-50/70">
              <button
                type="button"
                onClick={() => setMobileResourcesOpen((prev) => !prev)}
                className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-slate-800"
                aria-expanded={mobileResourcesOpen}
              >
                <span>Resources</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 transition-transform ${
                    mobileResourcesOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {mobileResourcesOpen && (
                <div className="px-2 pb-2 space-y-1 border-t border-slate-200/70 pt-1.5 bg-white">
                  {resourceItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                          isActive(item.to)
                            ? 'bg-brand-50 text-brand-700 font-semibold'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <Icon className="w-4 h-4 text-brand-600" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <a
              href={coffeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition"
            >
              <Coffee className="w-4 h-4 text-amber-600" />
              <span>Buy me a coffee</span>
            </a>

            <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Link
                to="/ai-cat-breed-identifier"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white shadow-sm transition"
              >
                <Cat className="w-4 h-4" />
                <span>Scan Cat Breed</span>
              </Link>
              <Link
                to="/ai-dog-breed-identifier"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition"
              >
                <Dog className="w-4 h-4 text-brand-600" />
                <span>Dog Scanner</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
