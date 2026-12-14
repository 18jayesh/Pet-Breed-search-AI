import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, ChevronDown, HelpCircle, User } from 'lucide-react';
import { fetchPublicBlogBySlug } from '../services/api';
import { toEditableHtml } from '../utils/blogContent';
import { parseSchemaForHead } from '../utils/jsonLd';

function ArticleBody({ content }) {
  const safeHtml = toEditableHtml(content);
  return (
    <div
      className="text-sm sm:text-base text-purple-100/85 leading-relaxed [&_h1]:text-3xl [&_h1]:font-black [&_h1]:text-white [&_h1]:mt-6 [&_h1]:mb-3 [&_h2]:text-2xl [&_h2]:font-black [&_h2]:text-white [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-white [&_h3]:mt-5 [&_h3]:mb-2 [&_h4]:text-lg [&_h4]:font-bold [&_h4]:text-white [&_h4]:mt-4 [&_h4]:mb-2 [&_h5]:text-base [&_h5]:font-bold [&_h5]:text-white [&_h5]:mt-3 [&_h5]:mb-1.5 [&_h6]:text-sm [&_h6]:font-bold [&_h6]:uppercase [&_h6]:text-brand-300 [&_h6]:mt-3 [&_h6]:mb-1.5 [&_p]:my-3 [&_strong]:font-bold [&_strong]:text-white [&_b]:font-bold [&_b]:text-white [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-3 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-3 [&_ol]:space-y-1.5 [&_blockquote]:border-l-4 [&_blockquote]:border-brand-500 [&_blockquote]:bg-themeDark-950/60 [&_blockquote]:px-4 [&_blockquote]:py-2.5 [&_blockquote]:rounded-r-xl [&_blockquote]:italic [&_blockquote]:text-purple-200 [&_blockquote]:my-4 [&_pre]:bg-slate-950 [&_pre]:border [&_pre]:border-purple-900/50 [&_pre]:text-emerald-300 [&_pre]:p-4 [&_pre]:rounded-xl [&_pre]:font-mono [&_pre]:text-xs [&_pre]:my-4 [&_pre]:overflow-x-auto [&_a]:text-brand-400 [&_a]:underline hover:[&_a]:text-brand-300 [&_img]:max-w-full [&_img]:rounded-2xl [&_img]:my-4 [&_hr]:border-purple-900/60 [&_hr]:my-6 [&_table]:w-full [&_table]:border-collapse [&_table]:my-4 [&_th]:border [&_th]:border-purple-800/60 [&_th]:bg-themeDark-950 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-white [&_th]:font-bold [&_td]:border [&_td]:border-purple-900/50 [&_td]:px-3 [&_td]:py-2"
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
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

    const existing = document.querySelectorAll('[data-wimpb-blog-schema="true"], #wimpb-blog-schema');
    existing.forEach((el) => el.remove());

    const parsedSchema = parseSchemaForHead(blog.schema_json);
    if (parsedSchema.kind === 'jsonld') {
      parsedSchema.items.forEach((item, idx) => {
        const s = document.createElement('script');
        s.id = idx === 0 ? 'wimpb-blog-schema' : `wimpb-blog-schema-${idx}`;
        s.type = 'application/ld+json';
        s.setAttribute('data-wimpb-blog-schema', 'true');
        s.textContent = JSON.stringify(item);
        document.head.appendChild(s);
      });
    }
    return () => {
      document
        .querySelectorAll('[data-wimpb-blog-schema="true"], #wimpb-blog-schema')
        .forEach((el) => el.remove());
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
