import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, ChevronDown, HelpCircle, User } from 'lucide-react';
import { fetchPublicBlogBySlug } from '../services/api';

function renderInlineFormatting(text) {
  // Parse safe **bold** and [label](url) links without raw HTML injection
  const tokens = [];
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={key++} className="font-bold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (href.startsWith('/')) {
          tokens.push(
            <Link key={key++} to={href} className="text-brand-400 hover:underline font-semibold">
              {label}
            </Link>
          );
        } else if (href.startsWith('http://') || href.startsWith('https://')) {
          tokens.push(
            <a
              key={key++}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-400 hover:underline font-semibold"
            >
              {label}
            </a>
          );
        } else {
          tokens.push(label);
        }
      }
    }
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

function ArticleBody({ content }) {
  const blocks = (content || '').split(/\n\s*\n/);
  return (
    <div className="space-y-4 text-sm sm:text-base text-purple-100/85 leading-relaxed">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith('### ')) {
          return (
            <h3 key={idx} className="text-lg sm:text-xl font-bold text-white pt-3">
              {renderInlineFormatting(trimmed.slice(4))}
            </h3>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h2 key={idx} className="text-xl sm:text-2xl font-black text-white pt-4">
              {renderInlineFormatting(trimmed.slice(3))}
            </h2>
          );
        }

        const lines = trimmed.split('\n');
        if (lines.every((l) => l.trim().startsWith('- ') || l.trim().startsWith('* '))) {
          return (
            <ul key={idx} className="list-disc pl-6 space-y-2">
              {lines.map((l, li) => (
                <li key={li}>{renderInlineFormatting(l.trim().slice(2))}</li>
              ))}
            </ul>
          );
        }
        if (lines.every((l) => /^\d+\.\s/.test(l.trim()))) {
          return (
            <ol key={idx} className="list-decimal pl-6 space-y-2">
              {lines.map((l, li) => (
                <li key={li}>{renderInlineFormatting(l.trim().replace(/^\d+\.\s/, ''))}</li>
              ))}
            </ol>
          );
        }

        return <p key={idx}>{renderInlineFormatting(trimmed)}</p>;
      })}
    </div>
  );
}

export default function BlogDetailPage() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetchPublicBlogBySlug(slug);
        if (active) setBlog(res.blog);
      } catch (err) {
        if (active) setError(err.message || 'Article not found.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!blog) return;
    document.title = blog.seo_title || `${blog.title} | What Is My Pet Breed`;
    const metaDesc = document.head.querySelector('meta[name="description"]');
    if (metaDesc && (blog.meta_description || blog.excerpt)) {
      metaDesc.setAttribute('content', blog.meta_description || blog.excerpt);
    }

    const existing = document.getElementById('wimpb-blog-schema');
    if (existing) existing.remove();
    if (blog.schema_json?.trim()) {
      try {
        const parsed = JSON.parse(blog.schema_json);
        const s = document.createElement('script');
        s.id = 'wimpb-blog-schema';
        s.type = 'application/ld+json';
        s.textContent = JSON.stringify(parsed);
        document.head.appendChild(s);
      } catch {
        // Ignore invalid schema
      }
    }
    return () => {
      const el = document.getElementById('wimpb-blog-schema');
      if (el) el.remove();
    };
  }, [blog]);

  if (loading) {
    return (
      <div className="min-h-screen bg-themeDark-950 text-white py-20 px-4">
        <div className="max-w-3xl mx-auto h-96 rounded-3xl bg-themeDark-900/70 animate-pulse" />
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen bg-themeDark-950 text-white py-20 px-4">
        <div className="max-w-xl mx-auto rounded-3xl bg-themeDark-900 border border-purple-900/50 p-10 text-center space-y-4">
          <h1 className="text-2xl font-black">Article Not Found</h1>
          <p className="text-sm text-purple-200/75">{error || 'This blog post may have been moved.'}</p>
          <Link
            to="/blogs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Blogs
          </Link>
        </div>
      </div>
    );
  }

  const faqs = Array.isArray(blog.faqs) ? blog.faqs : [];
  const cta = blog.cta_banner?.enabled ? blog.cta_banner : null;

  return (
    <article className="min-h-screen bg-themeDark-950 text-white py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <Link
          to="/blogs"
          className="inline-flex items-center gap-2 text-xs font-bold text-brand-400 hover:text-brand-300 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to All Blogs
        </Link>

        <header className="space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-brand-500/15 border border-brand-400/30 text-xs font-bold text-brand-300">
            {blog.category || 'Pet Care'}
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            {blog.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-purple-300/70">
            <span className="inline-flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" /> {blog.author_name}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(blog.published_at || blog.created_at).toLocaleDateString()}
            </span>
          </div>
          {blog.cover_image && (
            <div className="aspect-video w-full rounded-3xl overflow-hidden border border-purple-900/50">
              <img src={blog.cover_image} alt={blog.title} className="w-full h-full object-cover" />
            </div>
          )}
        </header>

        <div className="rounded-3xl bg-themeDark-900/75 border border-purple-900/40 p-6 sm:p-10">
          <ArticleBody content={blog.content} />
        </div>

        {/* Blog-specific FAQs */}
        {faqs.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-brand-400" />
              Frequently Asked Questions
            </h2>
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-themeDark-900/80 border border-purple-900/40 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between px-5 py-3.5 text-left text-sm font-bold text-white"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-brand-400 transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-purple-200/80 border-t border-purple-900/30 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Blog-specific CTA Banner */}
        {cta && cta.heading && (
          <section className="rounded-3xl bg-gradient-to-r from-brand-700/40 to-purple-900/60 border border-brand-500/40 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-lg font-black text-white">{cta.heading}</h3>
              {cta.subheading && <p className="text-xs text-purple-100/80">{cta.subheading}</p>}
            </div>
            {cta.buttonText && (
              <Link
                to={cta.buttonUrl || '/tools'}
                className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shrink-0"
              >
                {cta.buttonText}
              </Link>
            )}
          </section>
        )}
      </div>
    </article>
  );
}
