import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Coffee, Mail, MessageSquare, Send, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { submitContactForm } from '../services/api';
import { useCms } from '../context/cmsStore';

export default function ContactPage() {
  const { globalSettings } = useCms();
  const coffeeUrl =
    globalSettings?.buy_me_coffee_url || 'https://buymeacoffee.com/whatismypetbreed';

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      await submitContactForm(form);
      setSubmitted(true);
      toast.success('Message sent! Thank you for contacting What Is My Pet Breed.');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error(err.message || 'Could not send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-themeDark-950 text-white py-14 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-500/15 border border-brand-400/30 text-xs font-bold uppercase tracking-wider text-brand-300">
            <Mail className="w-3.5 h-3.5" />
            Contact Us
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">Get in Touch</h1>
          <p className="text-sm sm:text-base text-purple-200/80">
            Have a question about our AI breed scanner, want to suggest a new dog or cat
            calculator, or noticed a bug? Send us a message below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Form */}
          <div className="lg:col-span-7 rounded-3xl bg-themeDark-900/90 border border-purple-800/40 p-6 sm:p-8 shadow-2xl">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h2 className="text-2xl font-black text-white">Message Received!</h2>
                <p className="text-sm text-purple-200/80 max-w-md mx-auto">
                  Thank you for writing to What Is My Pet Breed. Our team reads every inquiry and
                  will get back to you as soon as possible.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold transition"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-purple-200/80 mb-2">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Alex Morgan"
                      className="w-full px-4 py-3 rounded-xl bg-themeDark-950 border border-purple-800/60 focus:border-brand-500 focus:outline-none text-sm text-white placeholder-purple-300/30"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-purple-200/80 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="alex@example.com"
                      className="w-full px-4 py-3 rounded-xl bg-themeDark-950 border border-purple-800/60 focus:border-brand-500 focus:outline-none text-sm text-white placeholder-purple-300/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-purple-200/80 mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={form.subject}
                    onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                    placeholder="Feedback on Dog Calorie Calculator / Breed Suggestion"
                    className="w-full px-4 py-3 rounded-xl bg-themeDark-950 border border-purple-800/60 focus:border-brand-500 focus:outline-none text-sm text-white placeholder-purple-300/30"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-purple-200/80 mb-2">
                    Message
                  </label>
                  <textarea
                    rows={5}
                    required
                    minLength={10}
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Write your question, suggestion, or details here..."
                    className="w-full px-4 py-3 rounded-xl bg-themeDark-950 border border-purple-800/60 focus:border-brand-500 focus:outline-none text-sm text-white placeholder-purple-300/30 resize-y"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-60 text-white text-sm font-bold shadow-lg flex items-center justify-center gap-2 transition"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Sending Message...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Info Sidebar */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl bg-themeDark-900/80 border border-purple-900/50 p-6 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-brand-500/15 border border-brand-500/30 flex items-center justify-center text-brand-400">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">What We Can Help With</h3>
              <ul className="space-y-2.5 text-xs text-purple-200/80">
                <li>• Requesting a new dog or cat care calculator</li>
                <li>• Reporting an issue with image scanning or unit conversions</li>
                <li>• Shelter, rescue, or educational partnerships</li>
                <li>• General feedback on breed profiles and guides</li>
              </ul>
              <div className="pt-2 border-t border-purple-900/40 flex items-start gap-2.5 text-xs text-amber-200/90">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Note: For urgent pet health emergencies, chocolate ingestion, or dosing advice,
                  please contact a licensed veterinarian immediately instead of using this form.
                </span>
              </div>
            </div>

            <div className="rounded-3xl bg-gradient-to-br from-amber-500/15 to-purple-900/40 border border-amber-400/30 p-6 space-y-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Coffee className="w-4 h-4 text-amber-400" />
                Support Free Pet Tools
              </h3>
              <p className="text-xs text-purple-100/80 leading-relaxed">
                What Is My Pet Breed keeps every AI scan and calculator 100% free with zero
                paywalls. If these tools helped you, consider buying us a coffee!
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <a
                  href={coffeeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition"
                >
                  <Coffee className="w-4 h-4" />
                  <span>Buy me a coffee</span>
                </a>
                <Link
                  to="/blogs"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition"
                >
                  Read Our Blogs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
