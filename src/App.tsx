import React, { useState, useEffect } from 'react';
import { CMSProvider, useCMS } from './context/CMSContext';
import { Nav } from './components/Nav';
import { MultiStepForm } from './components/MultiStepForm';
import { PDFGenerator } from './components/PDFGenerator';
import { StaffDashboard } from './components/StaffDashboard';
import { CMSAdmin } from './components/CMSAdmin';
import { supabase } from './lib/supabase';
import { Submission } from './types';
import { Shield, Users, Heart, Lock, ArrowRight, Phone, Mail, MapPin, ChevronDown, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function AppContent() {
  const { config, loading } = useCMS();
  const [showForm, setShowForm] = useState(false);
  const [showStaff, setShowStaff] = useState(false);
  const [showCMS, setShowCMS] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successRef, setSuccessRef] = useState('');
  const [staffToken, setStaffToken] = useState<string | null>(null);
  const [staffUser, setStaffUser] = useState<any>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [loginEmail, setLoginEmail] = useState('demo@rishtanawishta.com');
  const [loginPassword, setLoginPassword] = useState('password123');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Auth check on load
  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setStaffToken(session.access_token);
        setStaffUser(session.user);
      }
    };
    checkSession();
  }, []);

  const openSubmit = () => setShowForm(true);
  const openStaff = () => {
    if (staffToken) {
      setShowStaff(true);
    } else {
      setShowLogin(true);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPassword,
    });

    if (error) {
      setLoginError(error.message);
    } else if (data.session) {
      setStaffToken(data.session.access_token);
      setStaffUser(data.user);
      setShowLogin(false);
      setShowStaff(true);
    }
    setLoginLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setStaffToken(null);
    setStaffUser(null);
    setShowStaff(false);
  };

  const handleSuccess = (ref: string) => {
    setSuccessRef(ref);
    setShowSuccess(true);
    setShowForm(false);
    setTimeout(() => setShowSuccess(false), 6500);
  };

  const openCMS = () => {
    if (!staffToken) {
      setShowLogin(true);
    } else {
      setShowCMS(true);
    }
  };

  // Contact form state
  const [contactForm, setContactForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [contactSubmitting, setContactSubmitting] = useState(false);

  const submitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitting(true);
    try {
      await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...contactForm, type: 'website-enquiry' })
      });
      alert('Thank you. Our team will contact you within 24 hours.');
      setContactForm({ name: '', phone: '', email: '', message: '' });
    } catch {
      alert('Please contact us directly on WhatsApp.');
    }
    setContactSubmitting(false);
  };

  const contact = config.contact || { whatsapp: '', email: '', phone: '', location: '' };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#f8f1e3]"><div className="text-[#0f2c59] font-serif tracking-widest">RISHTA NAWISHTA</div></div>;
  }

  return (
    <div className="min-h-screen bg-[#f8f1e3] text-[#1f2937] pattern-bg">
      <Nav onOpenSubmit={openSubmit} onOpenStaff={openStaff} />

      {/* HERO */}
      <div className="pt-20 relative">
        <div className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
          <div className="inline-block px-4 py-1 text-xs tracking-[3px] bg-white text-[#c5a46e] rounded-full mb-6 border border-[#d4c3a3]">EST. 2014 • ISLAMABAD</div>
          
          <h1 className="text-[72px] md:text-[82px] leading-[1.05] font-serif tracking-[-2.5px] text-[#0f2c59] mb-6">
            {config.heroHeadline || "Private, Respectful Matrimonial Matchmaking"}
          </h1>
          
          <p className="max-w-[620px] mx-auto text-xl text-[#4b5563] mb-10">
            {config.heroText}
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            <button onClick={openSubmit} className="btn-primary text-base px-10">Submit Confidential Profile</button>
            <a href="#how" className="btn-outline text-base px-8">How It Works</a>
            <a href={`https://wa.me/${contact.whatsapp?.replace(/\s/g, '') || '923219876543'}`} target="_blank" className="flex items-center gap-2 px-8 py-4 border border-[#0f2c59] rounded-full text-sm hover:bg-[#0f2c59] hover:text-white transition">
              <Phone size={17} /> WhatsApp
            </a>
          </div>
          <div className="mt-4 text-xs text-[#6b7280] tracking-wide">{config.optionalLine}</div>
        </div>

        {/* Elegant visual area */}
        <div className="relative h-[340px] flex items-center justify-center border-t border-[#d4c3a3] bg-white overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(#d4c3a3_0.6px,transparent_1px)] bg-[length:5px_5px] opacity-30" />
          <div className="relative z-10 max-w-5xl px-6 flex flex-col md:flex-row gap-9 items-center">
            <div className="flex-1 text-center md:text-left">
              <div className="uppercase tracking-[4px] text-xs text-[#c5a46e] mb-3">DIGNITY • PRIVACY • CARE</div>
              <div className="text-3xl font-serif text-[#0f2c59]">Families. Not profiles.<br />Alliances. Not matches.</div>
            </div>
            <div className="flex-1 flex justify-center">
              <div className="relative">
                <img src={config.heroImage || "/images/hero-family.jpg"} alt="Family" className="rounded-2xl shadow-xl w-[380px] object-cover h-[240px]" />
                <div className="absolute -bottom-4 -right-4 bg-white p-4 rounded-xl shadow border text-xs max-w-[210px]">
                  "Our team personally ensures every introduction respects family values and cultural traditions."
                  <div className="mt-2 text-[#c5a46e] font-medium">— Senior Matchmaker</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TRUST BANNER */}
      <div className="privacy-banner py-5 text-center text-sm tracking-wider">
        <div className="max-w-4xl mx-auto px-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-1">
          <div className="flex items-center gap-2"><Shield size={15} /> {config.trustText1}</div>
          <div className="opacity-60">•</div>
          <div>{config.trustText2}</div>
        </div>
      </div>

      {/* PRIVACY PROMISE */}
      <div id="privacy" className="max-w-6xl mx-auto px-6 pt-20 pb-16">
        <div className="text-center mb-9">
          <div className="uppercase text-xs tracking-[3px] text-[#c5a46e]">OUR COMMITMENT</div>
          <div className="text-5xl font-serif tracking-tight text-[#0f2c59] mt-2">Privacy Promise</div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {(config.privacyCards || []).map((card: any, index: number) => {
            const Icon = [Shield, Users, Heart, Lock][index] || Shield;
            return (
              <div key={index} className="premium-card p-7">
                <div className="w-12 h-12 bg-[#f8f1e3] rounded-2xl flex items-center justify-center mb-6">
                  <Icon className="text-[#c5a46e]" size={24} />
                </div>
                <div className="text-xl font-serif text-[#0f2c59] mb-3 leading-tight">{card.title}</div>
                <div className="text-[#4b5563] text-[15px] leading-snug">{card.desc}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div id="how" className="bg-white py-16 border-y border-[#d4c3a3]">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-10">
            <div className="uppercase tracking-[3px] text-xs text-[#c5a46e]">A HUMAN, RESPECTFUL PROCESS</div>
            <div className="text-5xl font-serif text-[#0f2c59] mt-3 tracking-[-1px]">How It Works</div>
          </div>

          <div className="space-y-5 max-w-4xl mx-auto">
            {(config.howSteps || []).map((step: any, idx: number) => (
              <div key={idx} className="flex gap-8 items-start border-l-2 border-[#c5a46e] pl-8 py-2 group">
                <div className="w-9 h-9 flex-shrink-0 rounded-full bg-[#0f2c59] text-white flex items-center justify-center text-sm font-medium mt-0.5">{step.number}</div>
                <div className="flex-1">
                  <div className="text-2xl font-serif text-[#0f2c59] mb-1.5 group-hover:text-[#c5a46e] transition">{step.title}</div>
                  <div className="text-[#4b5563] leading-relaxed pr-6">{step.desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-10">
            <button onClick={openSubmit} className="btn-gold inline-flex items-center gap-3 text-base px-9">Begin Your Confidential Submission <ArrowRight /></button>
          </div>
        </div>
      </div>

      {/* PARENTS / GUARDIANS */}
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <div className="text-[#c5a46e] tracking-[2px] text-sm">FOR FAMILIES</div>
        <div className="text-4xl font-serif tracking-tight text-[#0f2c59] mt-3 mb-4">Parents &amp; Guardians Welcome</div>
        <p className="text-lg text-[#4b5563] max-w-md mx-auto">Trusted family members and community elders are encouraged to submit profiles on behalf of their loved ones. The process remains equally private and dignified.</p>
      </div>

      {/* PDF / PREVIEW TEASER */}
      <div className="bg-[#0f2c59] text-white py-12">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="uppercase text-[#c5a46e] text-xs tracking-[2.5px]">INTERNAL TOOLS</div>
          <div className="text-3xl font-serif tracking-tight mt-2">Confidential PDF Profiles</div>
          <p className="mt-3 text-[#c5a46e]/90 max-w-md mx-auto">Staff generate beautifully formatted, reference-numbered PDF profiles containing all details, preferences, consent status, and notes for secure internal records.</p>
          <button onClick={openStaff} className="mt-6 px-8 py-3 rounded-full border border-[#c5a46e] text-[#c5a46e] inline-flex items-center gap-2 text-sm hover:bg-white hover:text-[#0f2c59]">Access Staff Dashboard</button>
        </div>
      </div>

      {/* MULTI-STEP FORM CTA */}
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <div className="text-[#c5a46e] uppercase tracking-[3px] text-xs mb-2">START HERE</div>
        <div className="text-6xl font-serif text-[#0f2c59] leading-none tracking-[-1.5px] mb-5">Submit Your<br />Confidential Profile</div>
        <p className="text-[#4b5563] mb-9 max-w-md mx-auto">The entire process is private. No public listing. No data sharing without consent.</p>
        <button onClick={openSubmit} className="btn-primary text-lg px-14 py-4">Begin Submission • Takes 8–12 minutes</button>
      </div>

      {/* TESTIMONIALS */}
      <div className="bg-white py-14 border-y">
        <div className="max-w-4xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-6">
            {(config.testimonials || []).map((t: any, i: number) => (
              <div key={i} className="premium-card p-8">
                <div className="text-[#0f2c59] text-lg leading-tight">“{t.quote}”</div>
                <div className="mt-7 text-sm text-[#6b7280]">— {t.name}<br />{t.relation}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div id="faq" className="max-w-3xl mx-auto px-6 py-20">
        <div className="text-center mb-10">
          <div className="text-[#c5a46e] tracking-[3px] uppercase text-xs">QUESTIONS &amp; ANSWERS</div>
          <div className="text-5xl tracking-tight font-serif text-[#0f2c59] mt-2">Frequently Asked</div>
        </div>

        <div className="space-y-3">
          {(config.faqs || []).map((faq: any, idx: number) => (
            <details key={idx} className="premium-card group">
              <summary className="accordion-header flex justify-between items-center px-7 py-5 cursor-pointer text-lg font-medium text-[#0f2c59]">
                {faq.q}
                <ChevronDown className="group-open:rotate-180 transition text-[#c5a46e]" />
              </summary>
              <div className="px-7 pb-7 text-[#4b5563] leading-relaxed border-t pt-5">{faq.a}</div>
            </details>
          ))}
        </div>
      </div>

      {/* CONTACT + FOOTER */}
      <div id="contact" className="bg-[#0f2c59] text-white pt-16 pb-8">
        <div className="max-w-5xl mx-auto px-6 grid md:grid-cols-12 gap-x-8 gap-y-12">
          <div className="md:col-span-5">
            <div className="font-serif text-4xl tracking-tight mb-3">Let’s Begin<br />a Conversation</div>
            <div className="text-[#c5a46e] max-w-[270px]">Our team responds personally within one business day.</div>
            
            <div className="mt-10 space-y-4 text-sm">
              <a href={`https://wa.me/${contact.whatsapp?.replace(/\s/g,'')}`} target="_blank" className="flex items-center gap-3 hover:text-[#c5a46e] transition"><Phone size={18} /> WhatsApp: {contact.whatsapp}</a>
              <a href={`mailto:${contact.email}`} className="flex items-center gap-3 hover:text-[#c5a46e] transition"><Mail size={18} /> {contact.email}</a>
              <div className="flex items-center gap-3"><MapPin size={18} /> {contact.location} — {(contact as any).address || "F-8 Markaz"}</div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="md:col-span-7">
            <div className="bg-white/5 p-8 rounded-2xl">
              <div className="uppercase text-xs tracking-widest text-[#c5a46e] mb-4">GENERAL ENQUIRY</div>
              <form onSubmit={submitEnquiry} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input value={contactForm.name} onChange={e => setContactForm({ ...contactForm, name: e.target.value })} required placeholder="Your Name" className="elegant-input bg-white text-[#1f2937]" />
                <input value={contactForm.phone} onChange={e => setContactForm({ ...contactForm, phone: e.target.value })} required placeholder="Mobile Number" className="elegant-input bg-white text-[#1f2937]" />
                <input type="email" value={contactForm.email} onChange={e => setContactForm({ ...contactForm, email: e.target.value })} required placeholder="Email" className="elegant-input bg-white text-[#1f2937]" />
                <textarea value={contactForm.message} onChange={e => setContactForm({ ...contactForm, message: e.target.value })} required placeholder="How can we help your family?" rows={3} className="elegant-input bg-white text-[#1f2937] md:col-span-2" />
                <button type="submit" disabled={contactSubmitting} className="btn-gold md:col-span-2 mt-1 justify-center">
                  {contactSubmitting ? "Sending..." : "Send Private Enquiry"}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="mt-16 border-t border-white/15 pt-8 px-6 text-center text-xs text-white/60 max-w-4xl mx-auto">
          {config.footerPrivacy}
          <div className="mt-4 text-[10px]">© {new Date().getFullYear()} Rishta Nawishta (Bond &amp; Beyond). All rights reserved. Strictly private matrimonial facilitation.</div>
          <button onClick={openCMS} className="mt-4 text-[#c5a46e] hover:underline text-[10px] tracking-widest">STAFF: EDIT WEBSITE CONTENT</button>
        </div>
      </div>

      {/* Floating WhatsApp */}
      <a href={`https://wa.me/${contact.whatsapp?.replace(/\s/g, '')}`} target="_blank" className="fixed bottom-8 right-6 z-50 bg-[#25D366] hover:bg-[#128C7E] text-white p-4 rounded-full shadow-xl flex items-center justify-center">
        <Phone size={23} />
      </a>

      {/* Modals */}
      <AnimatePresence>
        {showForm && (
          <MultiStepForm onClose={() => setShowForm(false)} onSuccess={handleSuccess} />
        )}

        {showStaff && staffToken && (
          <StaffDashboard onLogout={handleLogout} token={staffToken} />
        )}

        {showCMS && staffToken && (
          <CMSAdmin onClose={() => setShowCMS(false)} />
        )}

        {showLogin && (
          <div className="fixed inset-0 bg-black/70 z-[110] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl p-8 w-full max-w-sm">
              <div className="font-serif text-2xl text-[#0f2c59] mb-1">Staff Access</div>
              <div className="text-xs text-[#6b7280] mb-6">Sign in with your authorized credentials</div>

              <form onSubmit={handleLogin}>
                <input type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} placeholder="Email" className="elegant-input w-full mb-3" />
                <input type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} placeholder="Password" className="elegant-input w-full mb-4" />
                
                {loginError && <div className="text-red-600 text-xs mb-3">{loginError}</div>}
                
                <button type="submit" disabled={loginLoading} className="btn-primary w-full">
                  {loginLoading ? "Signing in..." : "Sign In as Staff"}
                </button>
              </form>
              <div className="text-center mt-5 text-xs text-[#6b7280]">Demo: demo@rishtanawishta.com / password123</div>
              <button onClick={() => setShowLogin(false)} className="mt-4 w-full text-xs">Cancel</button>
            </div>
          </div>
        )}

        {showSuccess && (
          <div className="fixed inset-0 bg-black/80 z-[120] flex items-center justify-center">
            <div className="bg-white rounded-3xl px-10 py-9 text-center max-w-md">
              <div className="text-6xl mb-3">✓</div>
              <div className="text-3xl font-serif text-[#0f2c59]">Profile Submitted Successfully</div>
              <div className="my-5 text-[#c5a46e] text-xl tracking-widest font-mono">{successRef}</div>
              <div className="text-[#4b5563]">Our team will review your confidential submission within 48 hours and contact you privately.</div>
              <button onClick={() => setShowSuccess(false)} className="mt-7 text-sm underline">Close</button>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function App() {
  return (
    <CMSProvider>
      <AppContent />
    </CMSProvider>
  );
}

export default App;
