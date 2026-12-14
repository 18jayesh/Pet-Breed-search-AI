import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, HelpCircle, Sparkles } from 'lucide-react';
import { fetchCmsBootstrap } from '../services/api';
import { CmsContext, useCms } from './cmsStore';
import { parseSchemaForHead } from '../utils/jsonLd';

function upsertHeadMeta(selector, createAttr, content) {
  if (!content) return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    Object.entries(createAttr).forEach(([k, v]) => el.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertJsonLdScript(id, jsonText) {
  const existingNodes = document.querySelectorAll(`[data-wimpb-schema="${id}"], #${id}`);
  existingNodes.forEach((node) => node.remove());

  const parsed = parseSchemaForHead(jsonText);
  if (parsed.kind === 'empty') return;

  if (parsed.kind === 'jsonld' && parsed.items.length > 0) {
    // Preserve @graph array as single object if array came from multiple blocks, or inject each block
    if (parsed.items.length === 1) {
      const script = document.createElement('script');
      script.id = id;
      script.type = 'application/ld+json';
      script.setAttribute('data-wimpb-schema', id);
      script.textContent = JSON.stringify(parsed.items[0]);
      document.head.appendChild(script);
    } else {
      parsed.items.forEach((item, idx) => {
        const script = document.createElement('script');
        script.id = idx === 0 ? id : `${id}-${idx}`;
        script.type = 'application/ld+json';
        script.setAttribute('data-wimpb-schema', id);
        script.textContent = JSON.stringify(item);
        document.head.appendChild(script);
      });
    }
    return;
  }

  if (parsed.kind === 'html') {
    injectManagedSnippet(`schema-${id}`, parsed.formatted, document.head);
  }
}

function injectManagedSnippet(containerId, htmlText, targetParent) {
  const existing = document.querySelectorAll(`[data-wimpb-managed="${containerId}"]`);
  existing.forEach((node) => node.remove());

  const clean = (htmlText || '').trim();
  if (!clean || !targetParent) return;

  const template = document.createElement('template');
  template.innerHTML = clean;
  Array.from(template.content.childNodes).forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const tag = node.tagName.toLowerCase();
      if (tag === 'script') {
        const s = document.createElement('script');
        Array.from(node.attributes).forEach((a) => s.setAttribute(a.name, a.value));
        s.textContent = node.textContent;
        s.setAttribute('data-wimpb-managed', containerId);
        targetParent.appendChild(s);
      } else {
        const clone = node.cloneNode(true);
        clone.setAttribute('data-wimpb-managed', containerId);
        targetParent.appendChild(clone);
      }
    }
  });
}

export function CmsProvider({ children }) {
  const [globalSettings, setGlobalSettings] = useState(null);
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshCms = useCallback(async () => {
    try {
      const data = await fetchCmsBootstrap();
      if (data?.globalSettings) setGlobalSettings(data.globalSettings);
      if (Array.isArray(data?.pages)) setPages(data.pages);
    } catch {
      // Fail gracefully without blocking UI
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchCmsBootstrap()
      .then((data) => {
        if (!active) return;
        if (data?.globalSettings) setGlobalSettings(data.globalSettings);
        if (Array.isArray(data?.pages)) setPages(data.pages);
      })
      .catch(() => {
        // Fail gracefully without blocking UI
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const resolvePageForPath = useCallback(
    (pathname) => {
      const cleanPath = pathname.replace(/\/+$/, '') || '/';
      const strippedSlug = cleanPath.replace(/^\/+/, '');
      return (
        pages.find((p) => {
          const route = (p.route_path || '').replace(/\/+$/, '') || '/';
          if (route === cleanPath) return true;
          if (p.slug && (strippedSlug === p.slug || strippedSlug === `tools/${p.slug}`)) {
            return true;
          }
          return false;
        }) || null
      );
    },
    [pages]
  );

  // Sync global head/body code & global JSON-LD schema whenever globalSettings updates
  useEffect(() => {
    if (!globalSettings) return;
    upsertJsonLdScript('wimpb-global-schema', globalSettings.global_schema_json);
    injectManagedSnippet('global-head', globalSettings.global_head_code, document.head);
    injectManagedSnippet('global-body', globalSettings.global_body_code, document.body);
  }, [globalSettings]);

  const value = useMemo(
    () => ({
      globalSettings,
      pages,
      loading,
      refreshCms,
      resolvePageForPath,
    }),
    [globalSettings, pages, loading, refreshCms, resolvePageForPath]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

/**
 * Applies page-level SEO title, meta description, JSON-LD schema,
 * and renders admin-managed CTA Banner + FAQs before the Footer on public pages.
 */
export function CmsPageOverlay() {
  const location = useLocation();
  const { globalSettings, resolvePageForPath } = useCms();
  const [openFaqState, setOpenFaqState] = useState({ path: '', idx: null });

  const openFaqIdx =
    openFaqState.path === location.pathname ? openFaqState.idx : null;

  const isAdminRoute = location.pathname.startsWith('/admin');
  const activePage = useMemo(
    () => (isAdminRoute ? null : resolvePageForPath(location.pathname)),
    [isAdminRoute, location.pathname, resolvePageForPath]
  );

  useEffect(() => {
    if (isAdminRoute) {
      upsertJsonLdScript('wimpb-page-schema', '');
      return;
    }

    if (activePage) {
      if (activePage.seo_title) {
        document.title = activePage.seo_title;
        upsertHeadMeta('meta[property="og:title"]', { property: 'og:title' }, activePage.seo_title);
        upsertHeadMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, activePage.seo_title);
      }
      if (activePage.meta_description) {
        upsertHeadMeta('meta[name="description"]', { name: 'description' }, activePage.meta_description);
        upsertHeadMeta(
          'meta[property="og:description"]',
          { property: 'og:description' },
          activePage.meta_description
        );
      }
      upsertJsonLdScript('wimpb-page-schema', activePage.schema_json);

      // Inject FAQPage schema automatically if admin configured FAQs
      const faqs = Array.isArray(activePage.faqs) ? activePage.faqs : [];
      if (faqs.length > 0) {
        const faqSchema = {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        };
        upsertJsonLdScript('wimpb-faq-schema', JSON.stringify(faqSchema));
      } else {
        upsertJsonLdScript('wimpb-faq-schema', '');
      }
    } else {
      upsertJsonLdScript('wimpb-page-schema', '');
      upsertJsonLdScript('wimpb-faq-schema', '');
    }
  }, [activePage, isAdminRoute]);

  if (isAdminRoute || !activePage) return null;

  const faqs = Array.isArray(activePage.faqs) ? activePage.faqs : [];
  const pageCta = activePage.cta_banner?.enabled ? activePage.cta_banner : null;
  const globalCta = globalSettings?.default_cta_banner?.enabled
    ? globalSettings.default_cta_banner
    : null;
  const activeCta = pageCta || globalCta;

  if (faqs.length === 0 && !activeCta) return null;

  const isExternalCta = activeCta?.buttonUrl?.startsWith('http');

  return (
    <div className="bg-themeDark-950 border-t border-purple-900/30 py-10 space-y-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Dynamic Admin-Managed FAQs */}
        {faqs.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-brand-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Frequently Asked Questions</span>
            </div>
            <div className="space-y-2.5">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-themeDark-900/80 border border-purple-900/40 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenFaqState({
                          path: location.pathname,
                          idx: isOpen ? null : idx,
                        })
                      }
                      className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-white hover:bg-white/[0.02] transition"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-brand-400 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-purple-200/80 leading-relaxed border-t border-purple-900/30 pt-3">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Dynamic Admin-Managed CTA Banner */}
        {activeCta && activeCta.heading && (
          <section className="rounded-3xl bg-gradient-to-r from-brand-700/40 via-purple-900/60 to-amber-500/20 border border-brand-500/40 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
            <div className="space-y-2 max-w-2xl">
              {activeCta.badge && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/20 border border-brand-400/30 text-[11px] font-bold uppercase tracking-wider text-brand-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  {activeCta.badge}
                </span>
              )}
              <h3 className="text-xl sm:text-2xl font-black text-white">{activeCta.heading}</h3>
              {activeCta.subheading && (
                <p className="text-sm text-purple-100/80 leading-relaxed">{activeCta.subheading}</p>
              )}
            </div>
            {activeCta.buttonText && (
              isExternalCta ? (
                <a
                  href={activeCta.buttonUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold shadow-lg transition shrink-0"
                >
                  <span>{activeCta.buttonText}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              ) : (
                <Link
                  to={activeCta.buttonUrl || '/'}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold shadow-lg transition shrink-0"
                >
                  <span>{activeCta.buttonText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )
            )}
          </section>
        )}
      </div>
    </div>
  );
}
