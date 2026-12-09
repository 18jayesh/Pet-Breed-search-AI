import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, Search, User } from 'lucide-react';
import { fetchPublicBlogs } from '../services/api';

const CATEGORIES = ['All', 'Breed Science', 'Pet Care', 'Nutrition', 'Health & Safety'];

export default function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetchPublicBlogs({
          category: category === 'All' ? '' : category,
          q: search.trim(),
        });
        if (active) setBlogs(res.blogs || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to fetch blog articles.');
      } finally {
        if (active) setLoading(false);
      }
    };
    const timer = setTimeout(load, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [category, search]);

  return (
    <div className="min-h-screen bg-themeDark-950 text-white py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-500/15 border border-brand-400/30 text-xs font-bold uppercase tracking-wider text-brand-300">
            <BookOpen className="w-3.5 h-3.5" />
            Pet Care &amp; Breed Blog
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            What Is My Pet Breed Blog
          </h1>
          <p className="text-sm sm:text-base text-purple-200/80">
            Practical, research-backed guides on dog and cat breeds, daily nutrition, puppy &amp;
            kitten growth, coat genetics, and everyday care.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-themeDark-900/70 border border-purple-900/50 rounded-2xl p-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  category === cat
                    ? 'bg-brand-600 text-white shadow'
                    : 'bg-themeDark-950 text-purple-200/75 hover:text-white border border-purple-900/50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative md:w-72">
            <Search className="w-4 h-4 text-purple-300/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-themeDark-950 border border-purple-800/60 focus:border-brand-500 focus:outline-none text-xs sm:text-sm text-white placeholder-purple-300/40"
            />
          </div>
        </div>

        {/* Content Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-72 rounded-3xl bg-themeDark-900/70 border border-purple-900/40 animate-pulse p-6"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl bg-red-500/10 border border-red-500/30 p-6 text-center text-sm text-red-200">
            {error}
          </div>
        ) : blogs.length === 0 ? (
          <div className="rounded-3xl bg-themeDark-900/60 border border-purple-900/40 p-12 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-brand-400 mx-auto" />
            <h2 className="text-xl font-bold text-white">No matching articles found</h2>
            <p className="text-xs sm:text-sm text-purple-200/70">
              Try another keyword or clear your category filter, or add new articles from the Admin
              Dashboard.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((post) => (
              <Link
                key={post.id}
                to={`/blogs/${post.slug}`}
                className="group rounded-3xl bg-themeDark-900/85 border border-purple-900/50 hover:border-brand-500/60 overflow-hidden flex flex-col justify-between transition duration-200 hover:-translate-y-1 shadow-xl"
              >
                <div>
                  {post.cover_image ? (
                    <div className="aspect-video w-full overflow-hidden bg-themeDark-950">
                      <img
                        src={post.cover_image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>
                  ) : (
                    <div className="h-28 w-full bg-gradient-to-r from-brand-700/40 via-purple-800/40 to-amber-500/20 flex items-center px-6 border-b border-purple-900/40">
                      <span className="px-3 py-1 rounded-full bg-themeDark-950/70 border border-brand-400/30 text-[11px] font-bold text-brand-300">
                        {post.category || 'Pet Care'}
                      </span>
                    </div>
                  )}

                  <div className="p-6 space-y-3">
                    {post.cover_image && (
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-brand-500/15 border border-brand-400/30 text-[11px] font-bold text-brand-300">
                        {post.category || 'Pet Care'}
                      </span>
                    )}
                    <h2 className="text-lg font-extrabold text-white group-hover:text-brand-300 transition line-clamp-2">
                      {post.title}
                    </h2>
                    <p className="text-xs text-purple-200/75 leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-purple-900/30 flex items-center justify-between text-[11px] text-purple-300/65">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <User className="w-3 h-3" /> {post.author_name || 'Editorial'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(post.published_at || post.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <span className="text-brand-400 font-bold inline-flex items-center gap-1">
                    Read <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
