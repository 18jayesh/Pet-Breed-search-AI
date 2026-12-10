import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  ExternalLink,
  FileCode2,
  FolderTree,
  Globe,
  Search,
  Sparkles,
} from 'lucide-react';
import { fetchPublicSitemap } from '../services/api';

const SECTION_ORDER = [
  'Main & Scanners',
  'Cat Calculators',
  'Dog Calculators',
  'Resources',
  'Blog Articles',
  'Custom Page Slugs',
  'Custom Tool Slugs',
  'Custom Links',
];

export default function SitemapPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ totalUrls: 0, generatedAt: '', source: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    fetchPublicSitemap()
      .then((res) => {
        if (!active) return;
        setItems(res.items || []);
        setMeta({
          totalUrls: res.totalUrls || (res.items || []).length,
          generatedAt: res.generatedAt || '',
          source: res.source || 'live',
        });
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load sitemap data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const groupedSections = useMemo(() => {
    const queryText = search.trim().toLowerCase();
    const filtered = queryText
      ? items.filter(
          (item) =>
            (item.title || '').toLowerCase().includes(queryText) ||
            (item.path || '').toLowerCase().includes(queryText) ||
            (item.section || '').toLowerCase().includes(queryText)
        )
      : items;

    const groups = new Map();
    for (const item of filtered) {
      const sec = item.section || 'Other Pages';
      if (!groups.has(sec)) groups.set(sec, []);
      groups.get(sec).push(item);
    }

    const orderedKeys = Array.from(groups.keys()).sort((a, b) => {
      const idxA = SECTION_ORDER.indexOf(a);
      const idxB = SECTION_ORDER.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });

    return orderedKeys.map((key) => ({
      section: key,
      entries: groups.get(key),
    }));
  }, [items, search]);

  return (
    <div className="min-h-screen bg-themeDark-950 text-white py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <section className="rounded-3xl bg-gradient-to-br from-themeDark-900 via-purple-950/60 to-themeDark-900 border border-purple-800/40 p-7 sm:p-10 shadow-2xl space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-500/15 border border-brand-400/30 text-xs font-bold uppercase tracking-wider text-brand-300">
                <FolderTree className="w-3.5 h-3.5" />
                Live Website Sitemap
              </span>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
                What Is My Pet Breed Sitemap
              </h1>
              <p className="text-sm sm:text-base text-purple-100/80 leading-relaxed">
                Complete live directory of all AI pet breed scanners, dog &amp; cat care calculators,
                blog articles, and CMS-managed pages — automatically synced from the backend.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href="/api/v1/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-lg transition"
              >
                <FileCode2 className="w-4 h-4" />
                <span>View XML Sitemap</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="/api/v1/robots.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold transition"
              >
                <Globe className="w-4 h-4 text-brand-300" />
                <span>robots.txt</span>
              </a>
            </div>
          </div>

          {/* Search & Stats */}
          <div className="pt-4 border-t border-purple-900/40 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 text-xs text-purple-200/80">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-themeDark-950 border border-purple-900/60 font-bold">
                <Sparkles className="w-3.5 h-3.5 text-brand-400" />
                {meta.totalUrls} Indexed URLs
              </span>
              {meta.generatedAt && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-themeDark-950 border border-purple-900/60">
                  <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                  Synced: {new Date(meta.generatedAt).toLocaleDateString()}
                </span>
              )}
            </div>

            <div className="relative sm:w-72">
              <Search className="w-4 h-4 text-purple-300/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter sitemap links..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 focus:border-brand-500 focus:outline-none text-xs sm:text-sm text-white placeholder-purple-300/40"
              />
            </div>
          </div>
        </section>

        {/* Body */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-56 rounded-3xl bg-themeDark-900/70 border border-purple-900/40 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl bg-red-500/10 border border-red-500/30 p-6 text-center text-sm text-red-200">
            {error}
          </div>
        ) : groupedSections.length === 0 ? (
          <div className="rounded-3xl bg-themeDark-900/60 border border-purple-900/40 p-10 text-center space-y-2">
            <p className="text-base font-bold text-white">No matching pages found</p>
            <p className="text-xs text-purple-200/70">Try clearing your search filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groupedSections.map((group) => (
              <section
                key={group.section}
                className="rounded-3xl bg-themeDark-900/85 border border-purple-900/50 p-6 space-y-4 shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-purple-900/40 pb-3">
                  <h2 className="text-lg font-black text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-brand-400" />
                    <span>{group.section}</span>
                  </h2>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-brand-500/15 text-brand-300 border border-brand-400/25">
                    {group.entries.length}
                  </span>
                </div>

                <ul className="space-y-2">
                  {group.entries.map((entry) => {
                    const isExternal = entry.path.startsWith('http');
                    return (
                      <li
                        key={entry.path}
                        className="rounded-xl bg-themeDark-950/70 border border-purple-900/40 hover:border-brand-500/50 transition"
                      >
                        {isExternal ? (
                          <a
                            href={entry.path}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-3 px-4 py-3 text-sm group"
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-white group-hover:text-brand-300 truncate">
                                {entry.title}
                              </div>
                              <div className="text-[11px] text-purple-300/60 truncate">
                                {entry.loc}
                              </div>
                            </div>
                            <ExternalLink className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                          </a>
                        ) : (
                          <Link
                            to={entry.path}
                            className="flex items-center justify-between gap-3 px-4 py-3 text-sm group"
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-white group-hover:text-brand-300 truncate">
                                {entry.title}
                              </div>
                              <div className="text-[11px] text-purple-300/60 truncate">
                                {entry.path}
                              </div>
                            </div>
                            <span className="text-[10px] font-mono text-purple-300/60 shrink-0">
                              p:{entry.priority}
                            </span>
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
