import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  FileCode2,
  FolderTree,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminFetchSeoFiles, adminUpdateSeoFiles } from '../../services/api';

const EMPTY_ENTRY = {
  title: '',
  path: '',
  section: 'Custom Links',
  changefreq: 'weekly',
  priority: '0.8',
  enabled: true,
};

export default function SeoFilesManager({
  initialEntries = [],
  initialRobotsTxt = '',
  initialLiveItems = [],
  onSynced,
}) {
  const [entries, setEntries] = useState(initialEntries);
  const [robotsTxt, setRobotsTxt] = useState(initialRobotsTxt);
  const [liveItems, setLiveItems] = useState(initialLiveItems);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    adminFetchSeoFiles()
      .then((res) => {
        if (!active) return;
        setEntries(res.sitemapEntries || []);
        setRobotsTxt(res.robotsTxt || '');
        setLiveItems(res.liveItems || []);
      })
      .catch(() => {
        // Fallback to initial props if request fails
      });
    return () => {
      active = false;
    };
  }, []);

  const addEntry = () => {
    setEntries((prev) => [
      ...prev,
      { ...EMPTY_ENTRY, id: `custom-${Date.now()}` },
    ]);
  };

  const updateEntry = (idx, field, val) => {
    setEntries((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  };

  const removeEntry = (idx) => {
    setEntries((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const cleaned = entries.filter((item) => item.title.trim() && item.path.trim());
      const res = await adminUpdateSeoFiles({
        sitemapEntries: cleaned,
        robotsTxt,
      });
      setEntries(res.sitemapEntries || []);
      setRobotsTxt(res.robotsTxt || robotsTxt);
      setLiveItems(res.liveItems || []);
      if (onSynced) onSynced(res);
      toast.success(res.message || 'Sitemap & robots.txt synced!');
    } catch (err) {
      toast.error(err.message || 'Failed to save sitemap & robots.txt.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header Bar */}
      <div className="rounded-3xl bg-themeDark-900/85 border border-purple-900/50 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <FolderTree className="w-5 h-5 text-brand-400" />
            Sitemap &amp; Robots.txt Manager
          </h2>
          <p className="text-xs text-purple-200/75 mt-1">
            Any custom links, blog posts, or page slugs updated here automatically sync to both{' '}
            <code>/sitemap.xml</code> and the live frontend <code>/sitemap</code> page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/sitemap"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white transition"
          >
            <ExternalLink className="w-3.5 h-3.5" /> View Frontend /sitemap
          </Link>
          <a
            href="/api/v1/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white transition"
          >
            <FileCode2 className="w-3.5 h-3.5 text-brand-300" /> View XML
          </a>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-60 text-white text-xs font-bold shadow transition"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Syncing...' : 'Save Sitemap & Robots.txt'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Custom Sitemap Entries */}
        <div className="lg:col-span-7 rounded-3xl bg-themeDark-900/85 border border-purple-900/50 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Custom Sitemap Links</h3>
              <p className="text-xs text-purple-300/70">
                Add extra URLs or featured links shown on the frontend <code>/sitemap</code> page &amp; XML.
              </p>
            </div>
            <button
              type="button"
              onClick={addEntry}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600/25 hover:bg-brand-600/40 border border-brand-500/40 text-brand-200 text-xs font-bold transition"
            >
              <Plus className="w-3.5 h-3.5" /> Add Sitemap URL
            </button>
          </div>

          {entries.length === 0 ? (
            <div className="rounded-2xl bg-themeDark-950/70 border border-dashed border-purple-800/60 p-6 text-center text-xs text-purple-300/70">
              No custom sitemap links added yet. All 23 built-in website pages &amp; published blogs
              are already synced automatically below! Click <strong>Add Sitemap URL</strong> to
              add custom entries.
            </div>
          ) : (
            <div className="space-y-3">
              {entries.map((entry, idx) => (
                <div
                  key={entry.id || idx}
                  className="rounded-2xl bg-themeDark-950/80 border border-purple-900/50 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={entry.enabled !== false}
                        onChange={(e) => updateEntry(idx, 'enabled', e.target.checked)}
                        className="rounded border-purple-700 text-brand-600"
                      />
                      <span>Visible in Sitemap</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => removeEntry(idx)}
                      className="text-red-400 hover:text-red-300 text-xs inline-flex items-center gap-1 font-bold"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={entry.title}
                      onChange={(e) => updateEntry(idx, 'title', e.target.value)}
                      placeholder="Link Title (e.g. Dog Nutrition Guide)"
                      className="px-3 py-2 rounded-lg bg-themeDark-900 border border-purple-800/60 text-xs text-white focus:border-brand-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      value={entry.path}
                      onChange={(e) => updateEntry(idx, 'path', e.target.value)}
                      placeholder="/dog-nutrition-guide"
                      className="px-3 py-2 rounded-lg bg-themeDark-900 border border-purple-800/60 text-xs text-white focus:border-brand-500 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={entry.section || 'Custom Links'}
                      onChange={(e) => updateEntry(idx, 'section', e.target.value)}
                      placeholder="Section Name"
                      className="px-3 py-2 rounded-lg bg-themeDark-900 border border-purple-800/60 text-xs text-white"
                    />
                    <select
                      value={entry.changefreq || 'weekly'}
                      onChange={(e) => updateEntry(idx, 'changefreq', e.target.value)}
                      className="px-3 py-2 rounded-lg bg-themeDark-900 border border-purple-800/60 text-xs text-white"
                    >
                      <option value="daily">daily</option>
                      <option value="weekly">weekly</option>
                      <option value="monthly">monthly</option>
                      <option value="yearly">yearly</option>
                    </select>
                    <input
                      type="text"
                      value={entry.priority || '0.8'}
                      onChange={(e) => updateEntry(idx, 'priority', e.target.value)}
                      placeholder="0.8"
                      className="px-3 py-2 rounded-lg bg-themeDark-900 border border-purple-800/60 text-xs text-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* robots.txt Editor */}
        <div className="lg:col-span-5 rounded-3xl bg-themeDark-900/85 border border-purple-900/50 p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">robots.txt Editor</h3>
            <a
              href="/api/v1/robots.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-bold text-brand-400 hover:underline"
            >
              Open Live robots.txt
            </a>
          </div>
          <p className="text-xs text-purple-300/70">
            Paste or update your custom <code>robots.txt</code> rules below. Saved directly in
            PostgreSQL and served at <code>/robots.txt</code>.
          </p>
          <textarea
            rows={11}
            value={robotsTxt}
            onChange={(e) => setRobotsTxt(e.target.value)}
            placeholder={'User-agent: *\nAllow: /\n\nDisallow: /admin\nSitemap: https://whatismypetbreed.com/sitemap.xml'}
            className="w-full px-4 py-3 rounded-2xl bg-themeDark-950 border border-purple-800/60 text-xs font-mono text-emerald-300 focus:border-brand-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Live Synced URLs Table */}
      <div className="rounded-3xl bg-themeDark-900/85 border border-purple-900/50 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            Live Synced URLs ({liveItems.length}) — Shown on Frontend &amp; XML Sitemap
          </h3>
        </div>
        <div className="max-h-72 overflow-y-auto rounded-2xl border border-purple-900/50">
          <table className="w-full text-left text-xs">
            <thead className="bg-themeDark-950 text-purple-200 sticky top-0">
              <tr>
                <th className="px-4 py-2.5">Title</th>
                <th className="px-4 py-2.5">Path</th>
                <th className="px-4 py-2.5">Section</th>
                <th className="px-4 py-2.5">Source</th>
                <th className="px-4 py-2.5">Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-900/30 bg-themeDark-950/50 text-purple-100/85">
              {liveItems.map((u) => (
                <tr key={u.path} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-2 font-semibold text-white">{u.title}</td>
                  <td className="px-4 py-2 font-mono text-[11px] text-brand-300">{u.path}</td>
                  <td className="px-4 py-2">{u.section}</td>
                  <td className="px-4 py-2">
                    <span className="px-2 py-0.5 rounded-full bg-purple-900/60 text-[10px] font-bold">
                      {u.source}
                    </span>
                  </td>
                  <td className="px-4 py-2 font-mono">{u.priority}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </form>
  );
}
