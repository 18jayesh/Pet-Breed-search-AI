import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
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
  Search,
  Sparkles,
  Trash2,
  Wrench,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useCms } from '../context/cmsStore';
import RichBlogEditor from '../components/admin/RichBlogEditor';
import SeoFilesManager from '../components/admin/SeoFilesManager';
import { getJsonLdStatusInfo, parseJsonLdInput } from '../utils/jsonLd';
import './AdminDashboard.css';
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

function JsonLdStatus({ value }) {
  if (!value?.trim()) return null;
  const info = getJsonLdStatusInfo(value);
  if (info.status === 'empty') return null;
  const isWarn = info.status === 'warn';
  return (
    <p className={`admin-json-status ${isWarn ? 'is-invalid' : 'is-valid'}`} role="status">
      {isWarn ? (
        <AlertCircle className="mr-1 inline h-3.5 w-3.5" />
      ) : (
        <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />
      )}
      {info.message}
    </p>
  );
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { refreshCms } = useCms();

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pages');

  // Pages & Tools SEO state
  const [pages, setPages] = useState([]);
  const [selectedPageKey, setSelectedPageKey] = useState('');
  const [pageForm, setPageForm] = useState(null);
  const [savingPage, setSavingPage] = useState(false);
  const [toolsCategoryFilter, setToolsCategoryFilter] = useState('all');
  const [seoListSearch, setSeoListSearch] = useState('');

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

  const isToolEntry = (page) => (page?.route_path || '').startsWith('/tools/');
  const corePages = pages.filter((p) => !isToolEntry(p));
  const toolPages = pages.filter((p) => isToolEntry(p));

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSeoListSearch('');
    if (tabId === 'pages' && corePages.length > 0) {
      const stillInCore = corePages.some((p) => p.page_key === selectedPageKey);
      if (!stillInCore) handleSelectPage(corePages[0].page_key);
    } else if (tabId === 'tools-seo' && toolPages.length > 0) {
      const stillInTools = toolPages.some((p) => p.page_key === selectedPageKey);
      if (!stillInTools) handleSelectPage(toolPages[0].page_key);
    }
  };

  const handleSavePage = async (e) => {
    e.preventDefault();
    if (!pageForm || savingPage) return;
    let schemaJson;
    try {
      schemaJson = parseJsonLdInput(pageForm.schema_json, 'Page Schema JSON-LD');
    } catch (err) {
      toast.error(err.message);
      return;
    }
    setSavingPage(true);
    try {
      const cleanFaqs = (pageForm.faqs || []).filter(
        (f) => f.question.trim() && f.answer.trim()
      );
      const res = await adminUpdatePage(pageForm.page_key, {
        slug: pageForm.slug || '',
        seo_title: pageForm.seo_title || '',
        meta_description: pageForm.meta_description || '',
        schema_json: schemaJson,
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
    let globalSchemaJson;
    try {
      globalSchemaJson = parseJsonLdInput(
        globalForm.global_schema_json,
        'Global Schema JSON-LD'
      );
    } catch (err) {
      toast.error(err.message);
      return;
    }
    setSavingGlobal(true);
    try {
      const res = await adminUpdateGlobal({
        ...globalForm,
        global_schema_json: globalSchemaJson,
      });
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
    let schemaJson;
    try {
      schemaJson = parseJsonLdInput(blogForm.schema_json, 'Blog Schema JSON-LD');
    } catch (err) {
      toast.error(err.message);
      return;
    }
    setSavingBlog(true);
    try {
      const cleanFaqs = (blogForm.faqs || []).filter(
        (f) => f.question.trim() && f.answer.trim()
      );
      const payload = {
        ...blogForm,
        slug: blogForm.slug || slugify(blogForm.title),
        schema_json: schemaJson,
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
    { id: 'pages', label: 'Pages SEO, FAQs, CTA & Schema', navLabel: 'Pages & SEO', icon: FileText },
    { id: 'tools-seo', label: 'Tools SEO, FAQs, CTA & Schema', navLabel: 'Tools SEO', icon: Wrench },
    { id: 'global', label: 'Global Code & Schema', navLabel: 'Global settings', icon: Code2 },
    { id: 'blogs', label: `Blogs (${blogs.length})`, navLabel: 'Blog posts', icon: BookOpen },
    { id: 'seo-files', label: 'Sitemap & Robots.txt', navLabel: 'Sitemap & robots', icon: FolderTree },
    { id: 'messages', label: `Messages${unreadCount ? ` (${unreadCount})` : ''}`, navLabel: 'Messages', icon: Mail },
    { id: 'security', label: 'Account & Security', navLabel: 'Account & security', icon: KeyRound },
  ];

  const isToolsTab = activeTab === 'tools-seo';
  const baseSeoPages = isToolsTab ? toolPages : corePages;
  const filteredSeoPages = baseSeoPages.filter((p) => {
    if (isToolsTab && toolsCategoryFilter !== 'all') {
      const key = (p.page_key || '').toLowerCase();
      const isCat = key.includes('cat') || key.includes('kitten');
      if (toolsCategoryFilter === 'cat' && !isCat) return false;
      if (toolsCategoryFilter === 'dog' && isCat) return false;
    }
    const q = seoListSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (p.page_name || '').toLowerCase().includes(q) ||
      (p.route_path || '').toLowerCase().includes(q) ||
      (p.slug || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="admin-dashboard">
      <div className="admin-shell">
        <aside className="admin-sidebar">
          <Link to="/" className="admin-brand">
            <img
              src="/logo.png"
              alt="What Is My Pet Breed"
              className="admin-brand-logo"
            />
            <span className="admin-brand-caption">Admin workspace</span>
          </Link>

          <div className="admin-nav-caption">Workspace</div>
          <nav className="admin-nav" aria-label="Admin sections">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`admin-nav-link ${active ? 'is-active' : ''}`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.navLabel}</span>
                  {tab.id === 'pages' && <span className="admin-nav-count">{corePages.length}</span>}
                  {tab.id === 'tools-seo' && <span className="admin-nav-count">{toolPages.length}</span>}
                  {tab.id === 'messages' && unreadCount > 0 && (
                    <span className="admin-nav-count">{unreadCount}</span>
                  )}
                  {tab.id === 'blogs' && <span className="admin-nav-count">{blogs.length}</span>}
                </button>
              );
            })}
          </nav>

          <div className="admin-sidebar-footer">
            <span className="admin-user-avatar">
              {(admin?.name || admin?.email || 'A').slice(0, 1).toUpperCase()}
            </span>
            <span className="admin-user-details">
              <strong>{admin?.name || 'Administrator'}</strong>
              <span>{admin?.email}</span>
            </span>
          </div>
        </aside>

        <div className="admin-main">
          <header className="admin-header">
            <div>
              <div className="admin-header-eyebrow">What Is My Pet Breed · Admin</div>
              <h1>{tabs.find((tab) => tab.id === activeTab)?.label}</h1>
              <p>Manage your site content, search appearance, and account settings.</p>
            </div>
            <div className="admin-header-actions">
              <Link
                to="/"
                target="_blank"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" /> View live site
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-bold transition"
              >
                <LogOut className="w-3.5 h-3.5" /> Logout
              </button>
            </div>
          </header>

          <main className="admin-content">

        {/* TAB 1 & TAB 2: PAGES & SEO / TOOLS SEO */}
        {(activeTab === 'pages' || activeTab === 'tools-seo') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Mobile Page/Tool Selector */}
            <div className="lg:hidden space-y-2">
              {isToolsTab && (
                <div className="flex gap-1.5">
                  {[
                    { id: 'all', label: `All (${toolPages.length})` },
                    { id: 'cat', label: 'Cat Tools' },
                    { id: 'dog', label: 'Dog Tools' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setToolsCategoryFilter(f.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                        toolsCategoryFilter === f.id
                          ? 'bg-brand-600 text-white'
                          : 'bg-themeDark-900 text-purple-200 border border-purple-900/50'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              )}
              <select
                value={selectedPageKey}
                onChange={(e) => handleSelectPage(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-themeDark-900 border border-purple-800/60 text-sm text-white"
              >
                {filteredSeoPages.map((p) => (
                  <option key={p.page_key} value={p.page_key}>
                    {p.page_name} ({p.route_path})
                  </option>
                ))}
              </select>
            </div>

            {/* Desktop Page/Tool Sidebar */}
            <aside className="hidden lg:block lg:col-span-4 rounded-3xl bg-themeDark-900/85 border border-purple-900/50 p-3.5 max-h-[78vh] overflow-y-auto space-y-2.5">
              <div className="px-1 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300/80">
                    {isToolsTab ? 'Calculator Tools' : 'Core Website Pages'}
                  </span>
                  <span className="text-[11px] font-bold text-brand-400">
                    {filteredSeoPages.length}
                  </span>
                </div>

                {isToolsTab && (
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'cat', label: 'Cat' },
                      { id: 'dog', label: 'Dog' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setToolsCategoryFilter(f.id)}
                        className={`py-1.5 rounded-lg text-[11px] font-bold transition ${
                          toolsCategoryFilter === f.id
                            ? 'bg-brand-600 text-white shadow'
                            : 'bg-themeDark-950/70 text-purple-200/80 hover:text-white border border-purple-900/40'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                )}

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-purple-300/50 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={seoListSearch}
                    onChange={(e) => setSeoListSearch(e.target.value)}
                    placeholder={isToolsTab ? 'Search tools...' : 'Search pages...'}
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-themeDark-950/80 border border-purple-900/50 text-xs text-white placeholder-purple-300/40 focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                {filteredSeoPages.map((p) => (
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
                {filteredSeoPages.length === 0 && (
                  <p className="text-xs text-purple-300/60 px-2 py-4 text-center">
                    No matching {isToolsTab ? 'tools' : 'pages'} found.
                  </p>
                )}
              </div>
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
                  <JsonLdStatus value={pageForm.schema_json} label="Page Schema JSON-LD" />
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
              <JsonLdStatus value={globalForm.global_schema_json} label="Global Schema JSON-LD" />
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
                  <JsonLdStatus value={blogForm.schema_json} label="Blog Schema JSON-LD" />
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
          </main>
        </div>
      </div>
    </div>
  );
}
