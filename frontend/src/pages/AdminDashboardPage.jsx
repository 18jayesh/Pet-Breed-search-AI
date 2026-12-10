import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Code2,
  ExternalLink,
  FileText,
  FolderTree,
  Globe,
  KeyRound,
  LogOut,
  Mail,
  Megaphone,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useCms } from '../context/cmsStore';
import RichBlogEditor from '../components/admin/RichBlogEditor';
import SeoFilesManager from '../components/admin/SeoFilesManager';
import {
  adminCreateBlog,
  adminDeleteBlog,
  adminDeleteMessage,
  adminFetchBlogs,
  adminFetchGlobal,
  adminFetchMessages,
  adminFetchPages,
  adminFetchSeoFiles,
  adminLogout,
  adminUpdateBlog,
  adminUpdateGlobal,
  adminUpdateMessageStatus,
  adminUpdatePage,
  fetchCurrentAdmin,
  updateAdminAccount,
} from '../services/api';

const EMPTY_CTA = {
  enabled: false,
  badge: '',
  heading: '',
  subheading: '',
  buttonText: '',
  buttonUrl: '/',
};

const EMPTY_BLOG = {
  id: null,
  title: '',
  slug: '',
  category: 'Pet Care',
  author_name: 'What Is My Pet Breed Editorial',
  cover_image: '',
  excerpt: '',
  content: '',
  seo_title: '',
  meta_description: '',
  schema_json: '',
  faqs: [],
  cta_banner: { ...EMPTY_CTA },
  published: true,
};

function slugify(text) {
  return (text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function FaqListEditor({ faqs = [], onChange }) {
  const addFaq = () => onChange([...faqs, { question: '', answer: '' }]);
  const updateFaq = (idx, field, val) => {
    const next = faqs.map((item, i) => (i === idx ? { ...item, [field]: val } : item));
    onChange(next);
  };
  const removeFaq = (idx) => onChange(faqs.filter((_, i) => i !== idx));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase tracking-wider text-purple-200">
          Page FAQs ({faqs.length})
        </label>
        <button
          type="button"
          onClick={addFaq}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600/20 hover:bg-brand-600/35 border border-brand-500/40 text-brand-300 text-xs font-bold transition"
        >
          <Plus className="w-3.5 h-3.5" /> Add FAQ
        </button>
      </div>

      {faqs.length === 0 ? (
        <p className="text-xs text-purple-300/60 bg-themeDark-950/60 border border-dashed border-purple-900/60 rounded-xl p-4">
          No custom FAQs added yet. Added FAQs appear in an accordion and auto-generate FAQPage JSON-LD schema.
        </p>
      ) : (
        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-themeDark-950/70 border border-purple-900/50 p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-brand-400">FAQ #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => removeFaq(idx)}
                  className="text-red-400 hover:text-red-300 p-1"
                  aria-label="Remove FAQ"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={faq.question}
                onChange={(e) => updateFaq(idx, 'question', e.target.value)}
                placeholder="Question"
                className="w-full px-3 py-2 rounded-lg bg-themeDark-900 border border-purple-800/50 text-xs text-white focus:border-brand-500 focus:outline-none"
              />
              <textarea
                rows={2}
                value={faq.answer}
                onChange={(e) => updateFaq(idx, 'answer', e.target.value)}
                placeholder="Answer"
                className="w-full px-3 py-2 rounded-lg bg-themeDark-900 border border-purple-800/50 text-xs text-white focus:border-brand-500 focus:outline-none"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CtaBannerEditor({ value = EMPTY_CTA, onChange, title = 'CTA Banner' }) {
  const cta = { ...EMPTY_CTA, ...value };
  const setField = (field, val) => onChange({ ...cta, [field]: val });

  return (
    <div className="rounded-2xl bg-themeDark-950/70 border border-purple-900/50 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-purple-200 flex items-center gap-1.5">
          <Megaphone className="w-3.5 h-3.5 text-amber-400" />
          {title}
        </span>
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-white cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(cta.enabled)}
            onChange={(e) => setField('enabled', e.target.checked)}
            className="rounded border-purple-700 text-brand-600 focus:ring-brand-500"
          />
          <span>Enabled</span>
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          value={cta.badge}
          onChange={(e) => setField('badge', e.target.value)}
          placeholder="Badge (e.g. Free AI Tool)"
          className="px-3 py-2 rounded-lg bg-themeDark-900 border border-purple-800/50 text-xs text-white focus:border-brand-500 focus:outline-none"
        />
        <input
          type="text"
          value={cta.heading}
          onChange={(e) => setField('heading', e.target.value)}
          placeholder="CTA Heading"
          className="px-3 py-2 rounded-lg bg-themeDark-900 border border-purple-800/50 text-xs text-white focus:border-brand-500 focus:outline-none"
        />
        <input
          type="text"
          value={cta.buttonText}
          onChange={(e) => setField('buttonText', e.target.value)}
          placeholder="Button Text (e.g. Scan Now)"
          className="px-3 py-2 rounded-lg bg-themeDark-900 border border-purple-800/50 text-xs text-white focus:border-brand-500 focus:outline-none"
        />
        <input
          type="text"
          value={cta.buttonUrl}
          onChange={(e) => setField('buttonUrl', e.target.value)}
          placeholder="Button URL (e.g. /ai-dog-breed-identifier)"
          className="px-3 py-2 rounded-lg bg-themeDark-900 border border-purple-800/50 text-xs text-white focus:border-brand-500 focus:outline-none"
        />
      </div>
      <textarea
        rows={2}
        value={cta.subheading}
        onChange={(e) => setField('subheading', e.target.value)}
        placeholder="CTA Subheading / Description"
        className="w-full px-3 py-2 rounded-lg bg-themeDark-900 border border-purple-800/50 text-xs text-white focus:border-brand-500 focus:outline-none"
      />
    </div>
  );
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { refreshCms } = useCms();

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pages');

  // Pages CMS state
  const [pages, setPages] = useState([]);
  const [selectedPageKey, setSelectedPageKey] = useState('');
  const [pageForm, setPageForm] = useState(null);
  const [savingPage, setSavingPage] = useState(false);

  // Global Code & Schema state
  const [globalForm, setGlobalForm] = useState({
    site_name: 'What Is My Pet Breed',
    global_schema_json: '',
    global_head_code: '',
    global_body_code: '',
    default_cta_banner: { ...EMPTY_CTA },
    buy_me_coffee_url: 'https://buymeacoffee.com/whatismypetbreed',
  });
  const [savingGlobal, setSavingGlobal] = useState(false);

  // Blogs CMS state
  const [blogs, setBlogs] = useState([]);
  const [blogForm, setBlogForm] = useState({ ...EMPTY_BLOG });
  const [blogSlugLocked, setBlogSlugLocked] = useState(false);
  const [blogEditorNonce, setBlogEditorNonce] = useState(0);
  const [savingBlog, setSavingBlog] = useState(false);

  // Contact messages state
  const [messages, setMessages] = useState([]);

  // Sitemap & Robots.txt state
  const [seoFiles, setSeoFiles] = useState({
    sitemapEntries: [],
    robotsTxt: '',
    liveItems: [],
  });

  // Admin account (email & password) state
  const [accountForm, setAccountForm] = useState({
    email: '',
    name: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingAccount, setSavingAccount] = useState(false);

  const loadAllData = useCallback(async () => {
    const [pagesRes, globalRes, blogsRes, msgRes, seoRes] = await Promise.all([
      adminFetchPages(),
      adminFetchGlobal(),
      adminFetchBlogs(),
      adminFetchMessages(),
      adminFetchSeoFiles(),
    ]);

    setSeoFiles({
      sitemapEntries: seoRes.sitemapEntries || [],
      robotsTxt: seoRes.robotsTxt || '',
      liveItems: seoRes.liveItems || [],
    });

    const fetchedPages = pagesRes.pages || [];
    setPages(fetchedPages);
    if (fetchedPages.length > 0) {
      const first = fetchedPages[0];
      setSelectedPageKey((prev) => prev || first.page_key);
      setPageForm((prev) => prev || {
        ...first,
        faqs: Array.isArray(first.faqs) ? first.faqs : [],
        cta_banner: first.cta_banner || { ...EMPTY_CTA },
      });
    }

    if (globalRes.settings) {
      setGlobalForm({
        site_name: globalRes.settings.site_name || 'What Is My Pet Breed',
        global_schema_json: globalRes.settings.global_schema_json || '',
        global_head_code: globalRes.settings.global_head_code || '',
        global_body_code: globalRes.settings.global_body_code || '',
        default_cta_banner: globalRes.settings.default_cta_banner || { ...EMPTY_CTA },
        buy_me_coffee_url:
          globalRes.settings.buy_me_coffee_url || 'https://buymeacoffee.com/whatismypetbreed',
      });
    }

    setBlogs(blogsRes.blogs || []);
    setMessages(msgRes.messages || []);
  }, []);

  useEffect(() => {
    let active = true;
    fetchCurrentAdmin()
      .then(async (res) => {
        if (!active) return;
        if (res?.admin?.role !== 'admin') {
          navigate('/admin/login', { replace: true });
          return;
        }
        setAdmin(res.admin);
        setAccountForm({
          email: res.admin.email || '',
          name: res.admin.name || '',
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        await loadAllData();
      })
      .catch(() => {
        if (active) navigate('/admin/login', { replace: true });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate, loadAllData]);

  const handleSelectPage = (pageKey) => {
    setSelectedPageKey(pageKey);
    const found = pages.find((p) => p.page_key === pageKey);
    if (found) {
      setPageForm({
        ...found,
        faqs: Array.isArray(found.faqs) ? found.faqs : [],
        cta_banner: found.cta_banner || { ...EMPTY_CTA },
      });
    }
  };

  const handleSavePage = async (e) => {
    e.preventDefault();
    if (!pageForm || savingPage) return;
    setSavingPage(true);
    try {
      const cleanFaqs = (pageForm.faqs || []).filter(
        (f) => f.question.trim() && f.answer.trim()
      );
      const res = await adminUpdatePage(pageForm.page_key, {
        slug: pageForm.slug || '',
        seo_title: pageForm.seo_title || '',
        meta_description: pageForm.meta_description || '',
        schema_json: pageForm.schema_json || '',
        faqs: cleanFaqs,
        cta_banner: pageForm.cta_banner || { ...EMPTY_CTA },
      });
      setPages((prev) =>
        prev.map((p) => (p.page_key === res.page.page_key ? res.page : p))
      );
      setPageForm({
        ...res.page,
        faqs: Array.isArray(res.page.faqs) ? res.page.faqs : [],
        cta_banner: res.page.cta_banner || { ...EMPTY_CTA },
      });
      await refreshCms();
      toast.success(`Saved SEO, Schema, FAQs & CTA for ${res.page.page_name}`);
    } catch (err) {
      toast.error(err.message || 'Failed to save page settings.');
    } finally {
      setSavingPage(false);
    }
  };

  const handleSaveGlobal = async (e) => {
    e.preventDefault();
    if (savingGlobal) return;
    setSavingGlobal(true);
    try {
      const res = await adminUpdateGlobal(globalForm);
      if (res.settings) {
        setGlobalForm({
          ...res.settings,
          default_cta_banner: res.settings.default_cta_banner || { ...EMPTY_CTA },
        });
      }
      await refreshCms();
      toast.success('Global Code & Global Schema saved!');
    } catch (err) {
      toast.error(err.message || 'Failed to save global settings.');
    } finally {
      setSavingGlobal(false);
    }
  };

  const handleSaveBlog = async (e) => {
    e.preventDefault();
    if (savingBlog) return;
    setSavingBlog(true);
    try {
      const cleanFaqs = (blogForm.faqs || []).filter(
        (f) => f.question.trim() && f.answer.trim()
      );
      const payload = {
        ...blogForm,
        slug: blogForm.slug || slugify(blogForm.title),
        faqs: cleanFaqs,
      };
      if (blogForm.id) {
        const res = await adminUpdateBlog(blogForm.id, payload);
        setBlogs((prev) => prev.map((b) => (b.id === res.blog.id ? res.blog : b)));
        setBlogForm(res.blog);
        toast.success('Blog post updated!');
      } else {
        const res = await adminCreateBlog(payload);
        setBlogs((prev) => [res.blog, ...prev]);
        setBlogForm(res.blog);
        toast.success('New blog post created!');
      }
    } catch (err) {
      toast.error(err.message || 'Could not save blog post.');
    } finally {
      setSavingBlog(false);
    }
  };

  const handleDeleteBlog = async (id) => {
    try {
      await adminDeleteBlog(id);
      setBlogs((prev) => prev.filter((b) => b.id !== id));
      if (blogForm.id === id) setBlogForm({ ...EMPTY_BLOG });
      toast.success('Blog post deleted.');
    } catch (err) {
      toast.error(err.message || 'Delete failed.');
    }
  };

  const handleMessageStatus = async (id, status) => {
    try {
      const res = await adminUpdateMessageStatus(id, status);
      setMessages((prev) => prev.map((m) => (m.id === id ? res.message : m)));
      toast.success(`Marked as ${status}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteMessage = async (id) => {
    try {
      await adminDeleteMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      toast.success('Message deleted.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleUpdateAccount = async (e) => {
    e.preventDefault();
    if (savingAccount) return;

    if (accountForm.newPassword && accountForm.newPassword !== accountForm.confirmPassword) {
      toast.error('New password and confirmation password do not match.');
      return;
    }

    setSavingAccount(true);
    try {
      const res = await updateAdminAccount({
        email: accountForm.email.trim(),
        name: accountForm.name.trim(),
        currentPassword: accountForm.currentPassword,
        newPassword: accountForm.newPassword || undefined,
      });
      if (res?.admin) {
        setAdmin(res.admin);
        setAccountForm((prev) => ({
          ...prev,
          email: res.admin.email || prev.email,
          name: res.admin.name || prev.name,
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        }));
      }
      toast.success(res?.message || 'Admin account updated!');
    } catch (err) {
      toast.error(err.message || 'Failed to update admin account.');
    } finally {
      setSavingAccount(false);
    }
  };

  const handleLogout = async () => {
    await adminLogout();
    toast.success('Logged out');
    navigate('/admin/login', { replace: true });
  };

  const insertPageSchemaTemplate = () => {
    if (!pageForm) return;
    const template = JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: pageForm.seo_title || pageForm.page_name,
        description: pageForm.meta_description || '',
        url: `https://whatismypetbreed.com/${pageForm.slug || ''}`,
      },
      null,
      2
    );
    setPageForm((p) => ({ ...p, schema_json: template }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-themeDark-950 text-white flex items-center justify-center">
        <div className="text-sm text-purple-200 animate-pulse">Loading Admin CMS Dashboard...</div>
      </div>
    );
  }

  const unreadCount = messages.filter((m) => m.status === 'unread').length;

  const tabs = [
    { id: 'pages', label: 'Pages SEO, FAQs, CTA & Schema', icon: FileText },
    { id: 'global', label: 'Global Code & Schema', icon: Code2 },
    { id: 'blogs', label: `Blogs (${blogs.length})`, icon: BookOpen },
    { id: 'seo-files', label: 'Sitemap & Robots.txt', icon: FolderTree },
    { id: 'messages', label: `Messages${unreadCount ? ` (${unreadCount})` : ''}`, icon: Mail },
    { id: 'security', label: 'Account & Security', icon: KeyRound },
  ];

  return (
    <div className="min-h-screen bg-themeDark-950 text-white py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Admin Header */}
        <div className="rounded-3xl bg-themeDark-900/90 border border-purple-800/40 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-bold text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Role: {admin?.role || 'admin'} • {admin?.email}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              What Is My Pet Breed — Admin CMS
            </h1>
            <p className="text-xs text-purple-200/70">
              Manage per-page SEO, Slugs, FAQs, CTA Banners, JSON-LD Schemas, Global Head/Body Code &amp; Blogs (PostgreSQL).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold transition"
            >
              <ExternalLink className="w-3.5 h-3.5" /> View Live Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-200 text-xs font-bold transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                  active
                    ? 'bg-brand-600 text-white shadow-lg'
                    : 'bg-themeDark-900/80 text-purple-200/80 hover:text-white border border-purple-900/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: PAGES CMS */}
        {activeTab === 'pages' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Mobile Page Selector */}
            <div className="lg:hidden">
              <select
                value={selectedPageKey}
                onChange={(e) => handleSelectPage(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-themeDark-900 border border-purple-800/60 text-sm text-white"
              >
                {pages.map((p) => (
                  <option key={p.page_key} value={p.page_key}>
                    {p.page_name} ({p.route_path})
                  </option>
                ))}
              </select>
            </div>

            {/* Desktop Page Sidebar */}
            <aside className="hidden lg:block lg:col-span-4 rounded-3xl bg-themeDark-900/85 border border-purple-900/50 p-3 max-h-[78vh] overflow-y-auto space-y-1">
              {pages.map((p) => (
                <button
                  key={p.page_key}
                  type="button"
                  onClick={() => handleSelectPage(p.page_key)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl transition ${
                    selectedPageKey === p.page_key
                      ? 'bg-brand-600 text-white shadow'
                      : 'hover:bg-white/5 text-purple-100/80'
                  }`}
                >
                  <div className="text-xs font-bold truncate">{p.page_name}</div>
                  <div className="text-[11px] opacity-70 truncate">{p.route_path}</div>
                </button>
              ))}
            </aside>

            {/* Page Editor */}
            {pageForm && (
              <form
                onSubmit={handleSavePage}
                className="lg:col-span-8 rounded-3xl bg-themeDark-900/85 border border-purple-900/50 p-5 sm:p-7 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-purple-900/40">
                  <div>
                    <h2 className="text-xl font-black text-white">{pageForm.page_name}</h2>
                    <p className="text-xs text-purple-300/70">
                      Canonical Route: <code>{pageForm.route_path}</code>
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={savingPage}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-60 text-white text-xs font-bold shadow transition"
                  >
                    <Save className="w-4 h-4" />
                    <span>{savingPage ? 'Saving...' : 'Save Page Settings'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-purple-200 mb-1.5">
                      Custom Slug
                    </label>
                    <input
                      type="text"
                      value={pageForm.slug}
                      onChange={(e) => setPageForm((p) => ({ ...p, slug: e.target.value }))}
                      placeholder="dog-age-calculator"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-sm text-white focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-purple-200">
                        SEO Title
                      </label>
                      <span className="text-[11px] text-purple-300/60">
                        {(pageForm.seo_title || '').length} chars
                      </span>
                    </div>
                    <input
                      type="text"
                      value={pageForm.seo_title}
                      onChange={(e) => setPageForm((p) => ({ ...p, seo_title: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-sm text-white focus:border-brand-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-purple-200">
                      Meta Description
                    </label>
                    <span className="text-[11px] text-purple-300/60">
                      {(pageForm.meta_description || '').length} chars
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    value={pageForm.meta_description}
                    onChange={(e) =>
                      setPageForm((p) => ({ ...p, meta_description: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-sm text-white focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-purple-200">
                      Page Schema (JSON-LD)
                    </label>
                    <button
                      type="button"
                      onClick={insertPageSchemaTemplate}
                      className="text-[11px] font-bold text-brand-400 hover:text-brand-300"
                    >
                      + Insert WebPage Schema Template
                    </button>
                  </div>
                  <textarea
                    rows={6}
                    value={pageForm.schema_json || ''}
                    onChange={(e) => setPageForm((p) => ({ ...p, schema_json: e.target.value }))}
                    placeholder='{\n  "@context": "https://schema.org",\n  "@type": "WebPage"\n}'
                    className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-xs font-mono text-emerald-300 focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <FaqListEditor
                  faqs={pageForm.faqs}
                  onChange={(nextFaqs) => setPageForm((p) => ({ ...p, faqs: nextFaqs }))}
                />

                <CtaBannerEditor
                  title="Page CTA Banner"
                  value={pageForm.cta_banner}
                  onChange={(nextCta) => setPageForm((p) => ({ ...p, cta_banner: nextCta }))}
                />
              </form>
            )}
          </div>
        )}

        {/* TAB 2: GLOBAL CODE & SCHEMA (MonkeyLinks style) */}
        {activeTab === 'global' && (
          <form
            onSubmit={handleSaveGlobal}
            className="rounded-3xl bg-themeDark-900/85 border border-purple-900/50 p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-purple-900/40">
              <div>
                <h2 className="text-xl font-black text-white flex items-center gap-2">
                  <Globe className="w-5 h-5 text-brand-400" />
                  Global Code &amp; Global Schema Settings
                </h2>
                <p className="text-xs text-purple-200/70">
                  Site-wide JSON-LD schema, &lt;head&gt; analytics/verification snippets, &lt;body&gt; code, and fallback CTA banner injected across public pages.
                </p>
              </div>
              <button
                type="submit"
                disabled={savingGlobal}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-60 text-white text-xs font-bold shadow transition"
              >
                <Save className="w-4 h-4" />
                <span>{savingGlobal ? 'Saving...' : 'Save Global Settings'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-purple-200 mb-1.5">
                  Site Name
                </label>
                <input
                  type="text"
                  value={globalForm.site_name}
                  onChange={(e) => setGlobalForm((p) => ({ ...p, site_name: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-purple-200 mb-1.5">
                  Buy Me a Coffee URL
                </label>
                <input
                  type="url"
                  value={globalForm.buy_me_coffee_url}
                  onChange={(e) =>
                    setGlobalForm((p) => ({ ...p, buy_me_coffee_url: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-purple-200 mb-1.5">
                Global JSON-LD Schema (Applied Site-Wide)
              </label>
              <textarea
                rows={8}
                value={globalForm.global_schema_json}
                onChange={(e) =>
                  setGlobalForm((p) => ({ ...p, global_schema_json: e.target.value }))
                }
                placeholder='{"@context":"https://schema.org","@type":"Organization","name":"What Is My Pet Breed"}'
                className="w-full px-4 py-3 rounded-xl bg-themeDark-950 border border-purple-800/60 text-xs font-mono text-emerald-300 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-purple-200 mb-1.5">
                  Global &lt;head&gt; Code (Google Tag, Meta Verification, etc.)
                </label>
                <textarea
                  rows={6}
                  value={globalForm.global_head_code}
                  onChange={(e) =>
                    setGlobalForm((p) => ({ ...p, global_head_code: e.target.value }))
                  }
                  placeholder='<meta name="google-site-verification" content="..." />'
                  className="w-full px-4 py-3 rounded-xl bg-themeDark-950 border border-purple-800/60 text-xs font-mono text-sky-300 focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-purple-200 mb-1.5">
                  Global &lt;body&gt; Code
                </label>
                <textarea
                  rows={6}
                  value={globalForm.global_body_code}
                  onChange={(e) =>
                    setGlobalForm((p) => ({ ...p, global_body_code: e.target.value }))
                  }
                  placeholder="<!-- Custom body snippet or noscript tag -->"
                  className="w-full px-4 py-3 rounded-xl bg-themeDark-950 border border-purple-800/60 text-xs font-mono text-sky-300 focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <CtaBannerEditor
              title="Default Global CTA Banner (Fallback Across Public Pages)"
              value={globalForm.default_cta_banner}
              onChange={(nextCta) =>
                setGlobalForm((p) => ({ ...p, default_cta_banner: nextCta }))
              }
            />
          </form>
        )}

        {/* TAB 3: BLOGS MANAGER */}
        {activeTab === 'blogs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Blogs List */}
            <aside className="lg:col-span-4 rounded-3xl bg-themeDark-900/85 border border-purple-900/50 p-4 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setBlogForm({ ...EMPTY_BLOG });
                  setBlogSlugLocked(false);
                  setBlogEditorNonce((n) => n + 1);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
              >
                <Plus className="w-4 h-4" /> Write New Blog Post
              </button>

              <div className="space-y-2 max-h-[68vh] overflow-y-auto">
                {blogs.map((post) => (
                  <div
                    key={post.id}
                    className={`p-3 rounded-xl border transition ${
                      blogForm.id === post.id
                        ? 'bg-brand-600/20 border-brand-500/60'
                        : 'bg-themeDark-950/60 border-purple-900/40 hover:border-purple-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setBlogForm({
                          ...post,
                          faqs: Array.isArray(post.faqs) ? post.faqs : [],
                          cta_banner: post.cta_banner || { ...EMPTY_CTA },
                        });
                        setBlogSlugLocked(true);
                        setBlogEditorNonce((n) => n + 1);
                      }}
                      className="w-full text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            post.published
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {post.published ? 'Published' : 'Draft'}
                        </span>
                        <span className="text-[10px] text-purple-300/60">{post.category}</span>
                      </div>
                      <h3 className="text-xs font-bold text-white mt-1.5 line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-[11px] text-purple-300/60 truncate mt-0.5">
                        /blogs/{post.slug}
                      </p>
                    </button>
                  </div>
                ))}
              </div>
            </aside>

            {/* Blog Editor Form */}
            <form
              onSubmit={handleSaveBlog}
              className="lg:col-span-8 rounded-3xl bg-slate-50 border border-slate-200 p-5 sm:p-7 space-y-5 text-slate-900 shadow-2xl"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                    {blogForm.id ? 'Edit blog' : 'Create blog'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Write, review, and publish long-form content from one editor.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {blogForm.id && (
                    <button
                      type="button"
                      onClick={() => handleDeleteBlog(blogForm.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-bold transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={savingBlog}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-xs font-bold shadow transition"
                  >
                    <Save className="w-4 h-4" />
                    <span>{savingBlog ? 'Saving...' : 'Save Blog Post'}</span>
                  </button>
                </div>
              </div>

              {/* Clean Title & Slug Card */}
              <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-sm">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={blogForm.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setBlogForm((p) => ({
                        ...p,
                        title: nextTitle,
                        slug: blogSlugLocked ? p.slug : slugify(nextTitle),
                      }));
                    }}
                    placeholder="How to Identify Mixed-Breed Dogs & Cats"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 focus:border-brand-500 focus:outline-none text-lg sm:text-xl font-bold text-slate-800 placeholder-slate-400"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700">Slug</label>
                    <button
                      type="button"
                      onClick={() => {
                        setBlogSlugLocked(false);
                        setBlogForm((p) => ({ ...p, slug: slugify(p.title) }));
                      }}
                      className="text-[11px] font-bold text-brand-600 hover:text-brand-700"
                    >
                      Sync from title
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={blogForm.slug}
                    onChange={(e) => {
                      setBlogSlugLocked(true);
                      setBlogForm((p) => ({ ...p, slug: e.target.value }));
                    }}
                    placeholder="how-to-identify-mixed-breed-pets"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 focus:border-brand-500 focus:outline-none text-sm text-slate-700 placeholder-slate-400"
                  />
                </div>
              </div>

              {/* Rich Text Visual / HTML / Preview Content Editor */}
              <RichBlogEditor
                value={blogForm.content}
                editorKey={`${blogForm.id || 'new'}-${blogEditorNonce}`}
                onChange={(html) => setBlogForm((p) => ({ ...p, content: html }))}
              />

              {/* Additional Metadata, SEO, Schema, FAQs & CTA Card */}
              <div className="rounded-2xl bg-themeDark-900 border border-purple-900/50 p-5 sm:p-6 space-y-5 text-white">
                <h3 className="text-sm font-black uppercase tracking-wider text-purple-200 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  Publishing, SEO, Schema, FAQs &amp; CTA Settings
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-purple-200 mb-1.5">
                      Category
                    </label>
                    <select
                      value={blogForm.category}
                      onChange={(e) => setBlogForm((p) => ({ ...p, category: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-sm text-white"
                    >
                      <option value="Pet Care">Pet Care</option>
                      <option value="Breed Science">Breed Science</option>
                      <option value="Nutrition">Nutrition</option>
                      <option value="Health & Safety">Health &amp; Safety</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-purple-200 mb-1.5">
                      Author
                    </label>
                    <input
                      type="text"
                      value={blogForm.author_name}
                      onChange={(e) =>
                        setBlogForm((p) => ({ ...p, author_name: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-sm text-white"
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(blogForm.published)}
                        onChange={(e) =>
                          setBlogForm((p) => ({ ...p, published: e.target.checked }))
                        }
                        className="rounded border-purple-700 text-brand-600"
                      />
                      <span>Published on Website</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-purple-200 mb-1.5">
                    Excerpt
                  </label>
                  <textarea
                    rows={2}
                    value={blogForm.excerpt}
                    onChange={(e) => setBlogForm((p) => ({ ...p, excerpt: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-sm text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-purple-200 mb-1.5">
                      SEO Title
                    </label>
                    <input
                      type="text"
                      value={blogForm.seo_title}
                      onChange={(e) => setBlogForm((p) => ({ ...p, seo_title: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-purple-200 mb-1.5">
                      Cover Image URL (Optional)
                    </label>
                    <input
                      type="text"
                      value={blogForm.cover_image}
                      onChange={(e) =>
                        setBlogForm((p) => ({ ...p, cover_image: e.target.value }))
                      }
                      placeholder="/breeds/golden-retriever.jpg"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-sm text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-purple-200 mb-1.5">
                    Meta Description
                  </label>
                  <textarea
                    rows={2}
                    value={blogForm.meta_description}
                    onChange={(e) =>
                      setBlogForm((p) => ({ ...p, meta_description: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-purple-200 mb-1.5">
                    Blog Schema (JSON-LD)
                  </label>
                  <textarea
                    rows={4}
                    value={blogForm.schema_json || ''}
                    onChange={(e) => setBlogForm((p) => ({ ...p, schema_json: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-xs font-mono text-emerald-300"
                  />
                </div>

                <FaqListEditor
                  faqs={blogForm.faqs}
                  onChange={(nextFaqs) => setBlogForm((p) => ({ ...p, faqs: nextFaqs }))}
                />

                <CtaBannerEditor
                  title="Blog Post CTA Banner"
                  value={blogForm.cta_banner}
                  onChange={(nextCta) => setBlogForm((p) => ({ ...p, cta_banner: nextCta }))}
                />
              </div>
            </form>
          </div>
        )}

        {/* TAB: SITEMAP & ROBOTS.TXT */}
        {activeTab === 'seo-files' && (
          <SeoFilesManager
            initialEntries={seoFiles.sitemapEntries}
            initialRobotsTxt={seoFiles.robotsTxt}
            initialLiveItems={seoFiles.liveItems}
            onSynced={(res) =>
              setSeoFiles({
                sitemapEntries: res.sitemapEntries || [],
                robotsTxt: res.robotsTxt || '',
                liveItems: res.liveItems || [],
              })
            }
          />
        )}

        {/* TAB 4: CONTACT MESSAGES */}
        {activeTab === 'messages' && (
          <div className="rounded-3xl bg-themeDark-900/85 border border-purple-900/50 p-6 space-y-4">
            <h2 className="text-xl font-black text-white">Contact Form Submissions</h2>
            {messages.length === 0 ? (
              <p className="text-sm text-purple-200/70">No contact messages submitted yet.</p>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-2xl bg-themeDark-950/80 border border-purple-900/50 p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            msg.status === 'unread'
                              ? 'bg-brand-500/20 text-brand-300'
                              : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          {msg.status}
                        </span>
                        <span className="text-sm font-bold text-white">{msg.subject}</span>
                      </div>
                      <p className="text-xs text-purple-300/75">
                        From <strong>{msg.name}</strong> ({msg.email}) •{' '}
                        {new Date(msg.created_at).toLocaleString()}
                      </p>
                      <p className="text-sm text-purple-100/90 pt-1 whitespace-pre-wrap">
                        {msg.message}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {msg.status !== 'read' && (
                        <button
                          type="button"
                          onClick={() => handleMessageStatus(msg.id, 'read')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold"
                        >
                          Mark Read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(msg.id)}
                        className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-300 text-xs font-bold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: ACCOUNT & SECURITY */}
        {activeTab === 'security' && (
          <form
            onSubmit={handleUpdateAccount}
            className="max-w-xl rounded-3xl bg-themeDark-900/85 border border-purple-900/50 p-6 sm:p-8 space-y-5"
          >
            <div>
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-brand-400" />
                Admin Account &amp; Security
              </h2>
              <p className="text-xs text-purple-200/75 mt-1">
                Update your admin login email, display name, or password. Current password is required to save changes.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-purple-200 mb-1.5">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={accountForm.email}
                  onChange={(e) => setAccountForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-sm text-white focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-purple-200 mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  minLength={2}
                  value={accountForm.name}
                  onChange={(e) => setAccountForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-sm text-white focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-purple-200 mb-1.5">
                Current Password (Required)
              </label>
              <input
                type="password"
                required
                value={accountForm.currentPassword}
                onChange={(e) =>
                  setAccountForm((p) => ({ ...p, currentPassword: e.target.value }))
                }
                placeholder="Enter your current password to verify"
                className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-sm text-white focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div className="pt-2 border-t border-purple-900/40 space-y-4">
              <p className="text-xs text-purple-300/75">
                Leave new password blank if you only want to change your admin email or name. To
                change password, use at least 10 characters with uppercase, lowercase, and a number.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-purple-200 mb-1.5">
                    New Password (Optional)
                  </label>
                  <input
                    type="password"
                    minLength={10}
                    value={accountForm.newPassword}
                    onChange={(e) =>
                      setAccountForm((p) => ({ ...p, newPassword: e.target.value }))
                    }
                    placeholder="Min 10 chars (A-z, 0-9)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-sm text-white focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-purple-200 mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    minLength={10}
                    value={accountForm.confirmPassword}
                    onChange={(e) =>
                      setAccountForm((p) => ({ ...p, confirmPassword: e.target.value }))
                    }
                    placeholder="Re-enter new password"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 text-sm text-white focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingAccount}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-60 text-white text-xs font-bold shadow transition"
            >
              <Save className="w-4 h-4" />
              <span>{savingAccount ? 'Saving Account...' : 'Save Email & Password'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
