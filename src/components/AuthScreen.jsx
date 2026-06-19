import React, { useState, useRef } from 'react';
import {
  UserCircle2,
  LogIn,
  UserPlus,
  ArrowRight,
  ArrowLeft,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  Stethoscope,
  Zap,
  Bot,
  ClipboardList,
  Activity,
  Brain,
  FileText,
  BarChart3,
  MessageCircle,
  Upload,
  Search,
  HeartPulse,
  CheckCircle2,
  Star,
  ChevronDown,
} from 'lucide-react';
import axios from 'axios';
import { API_CONFIG } from '../config';
import { useAuth } from './AuthContext';

// ============================================
// DiabSmart — Landing Page + Authentification
// Page complète avant connexion
// ============================================

export function AuthScreen() {
  const [mode, setMode] = useState(null); // null = landing, 'guest'|'login'|'register' = form
  const authRef = useRef(null);
  const servicesRef = useRef(null);

  const scrollToAuth = (selectedMode) => {
    if (selectedMode === 'login' || selectedMode === 'register' || selectedMode === 'guest') {
      // Navigate to standalone form page
      setMode(selectedMode);
      window.scrollTo({ top: 0 });
    } else {
      // Scroll to auth choice section
      setMode(null);
      setTimeout(() => {
        authRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    }
  };

  const scrollToServices = () => {
    servicesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ═══════════════════════════════════════
  // STANDALONE FORM PAGE (separate screen)
  // ═══════════════════════════════════════
  if (mode !== null) {
    return (
      <div className="min-h-screen bg-medical-bg flex flex-col relative overflow-hidden">
        {/* Decorative background blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-10 w-80 h-80 bg-diab-400/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-diab-300/5 rounded-full blur-3xl" />
        </div>

        {/* Header minimal */}
        <header className="relative z-10 px-6 py-5">
          <div className="max-w-6xl mx-auto flex items-center gap-2.5">
            <button onClick={() => setMode(null)} className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-diab-500 to-emerald-500 flex items-center justify-center shadow-md shadow-diab-500/20">
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              <span className="font-display text-xl font-bold text-medical-text tracking-tight">
                Diab<span className="gradient-text">Smart</span>
              </span>
            </button>
          </div>
        </header>

        {/* Centered form */}
        <main className="relative z-10 flex-1 flex items-center justify-center px-4 pb-12">
          <div className="w-full max-w-5xl">
            <FormScreen mode={mode} onBack={() => setMode(null)} onSwitchMode={setMode} />
          </div>
        </main>

        {/* Footer minimal */}
        <footer className="relative z-10 text-center pb-6 px-4">
          <p className="text-xs text-medical-muted">
            © {new Date().getFullYear()} DiabSmart — Plateforme d'analyse médicale par IA.
            <br />
            <span className="text-medical-muted/60">⚠️ DiabSmart ne remplace pas un avis médical professionnel.</span>
          </p>
        </footer>
      </div>
    );
  }

  // ═══════════════════════════════════════
  // LANDING PAGE (mode === null)
  // ═══════════════════════════════════════
  return (
    <div className="min-h-screen bg-medical-bg relative overflow-x-hidden">
      {/* ═══════ STICKY HEADER ═══════ */}
      <LandingHeader onLogin={() => scrollToAuth('login')} onRegister={() => scrollToAuth('register')} />

      {/* ═══════ HERO SECTION ═══════ */}
      <HeroSection onGetStarted={() => scrollToAuth(null)} onDiscover={scrollToServices} />

      {/* ═══════ STATS BAR ═══════ */}
      <StatsBar />

      {/* ═══════ Decorative wave ═══════ */}
      <WaveDivider color1="#EFF6FF" color2="#F0F7FF" flip={false} />

      {/* ═══════ SERVICES ═══════ */}
      <div ref={servicesRef} className="relative">
        <div className="absolute -top-10 right-8 w-52 h-52 bg-diab-300/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-4 w-40 h-40 bg-emerald-300/8 rounded-full blur-3xl pointer-events-none" />
        <ServicesSection />
      </div>

      {/* ═══════ Decorative dots band ═══════ */}
      <DotsDivider />

      {/* ═══════ HOW IT WORKS ═══════ */}
      <div className="relative">
        <div className="absolute top-10 left-10 w-44 h-44 bg-sky-300/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-56 h-56 bg-diab-200/10 rounded-full blur-3xl pointer-events-none" />
        <HowItWorksSection />
      </div>

      {/* ═══════ Decorative wave ═══════ */}
      <WaveDivider color1="#F0F7FF" color2="#EFF6FF" flip={true} />

      {/* ═══════ WHY DIABSMART ═══════ */}
      <div className="relative">
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-72 h-72 bg-emerald-200/10 rounded-full blur-3xl pointer-events-none" />
        <WhyDiabSmartSection />
      </div>

      {/* ═══════ Decorative dots band ═══════ */}
      <DotsDivider />

      {/* ═══════ AUTH SECTION ═══════ */}
      <div ref={authRef} className="relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-diab-200/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-200/10 rounded-full blur-3xl pointer-events-none" />
        <AuthChoiceSection onSelect={setMode} />
      </div>

      {/* ═══════ FOOTER ═══════ */}
      <LandingFooter />
    </div>
  );
}


// ============================================
// LANDING HEADER (sticky floating pill)
// ============================================
function LandingHeader({ onLogin, onRegister }) {
  const [scrolled, setScrolled] = useState(false);

  React.useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToId = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'glass shadow-lg shadow-diab-900/5 py-3' 
        : 'bg-white/60 backdrop-blur-md border-b border-diab-900/10 shadow-md shadow-diab-900/15 py-4'
    }`}>
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <button onClick={scrollToTop} className="flex items-center gap-2.5 group focus:outline-none">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-diab-500 to-emerald-500 flex items-center justify-center shadow-md shadow-diab-500/20 group-hover:scale-105 transition-transform">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <span className="font-display text-xl font-bold text-medical-text tracking-tight">
            Diab<span className="gradient-text">Smart</span>
          </span>
        </button>

        {/* CTA buttons + Nos services */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          <button 
            onClick={() => scrollToId('services')} 
            className="hidden sm:inline-block text-sm font-semibold text-medical-muted hover:text-diab-600 transition-colors focus:outline-none px-2 py-1"
          >
            Nos services
          </button>
          <button
            onClick={onLogin}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-medical-muted hover:text-medical-text hover:bg-white/60 transition-all focus:outline-none"
          >
            <LogIn className="w-4 h-4" />
            Connexion
          </button>
          <button
            onClick={onRegister}
            className="btn-gradient px-4 sm:px-5 py-2.5 rounded-xl text-white text-sm font-semibold flex items-center gap-1.5 shadow-md focus:outline-none"
          >
            Commencer
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}


// ============================================
// DECORATIVE DIVIDERS
// ============================================
function WaveDivider({ color1 = '#EFF6FF', color2 = '#F0F7FF', flip = false }) {
  return (
    <div className={`w-full overflow-hidden leading-[0] ${flip ? 'rotate-180' : ''}`} style={{ margin: '-1px 0' }}>
      <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-full h-10 md:h-16">
        <defs>
          <linearGradient id={`wave-grad-${flip ? 'b' : 'a'}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.08" />
            <stop offset="50%" stopColor="#10B981" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <path
          d="M0,40 C180,80 360,0 540,40 C720,80 900,0 1080,40 C1260,80 1440,20 1440,40 L1440,80 L0,80 Z"
          fill={`url(#wave-grad-${flip ? 'b' : 'a'})`}
        />
        <path
          d="M0,50 C200,20 400,70 600,40 C800,10 1000,60 1200,35 C1320,20 1440,45 1440,50 L1440,80 L0,80 Z"
          fill={color2}
          fillOpacity="0.4"
        />
      </svg>
    </div>
  );
}

function DotsDivider() {
  return (
    <div className="flex items-center justify-center gap-3 py-6">
      <div className="h-px flex-1 max-w-[120px] bg-gradient-to-r from-transparent to-diab-300/30" />
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-diab-300/40" />
        <div className="w-2 h-2 rounded-full bg-diab-400/50" />
        <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-diab-500 to-emerald-500 shadow-sm shadow-diab-500/20" />
        <div className="w-2 h-2 rounded-full bg-emerald-400/50" />
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-300/40" />
      </div>
      <div className="h-px flex-1 max-w-[120px] bg-gradient-to-l from-transparent to-emerald-300/30" />
    </div>
  );
}


// ============================================
// HERO SECTION
// ============================================
function HeroSection({ onGetStarted, onDiscover }) {
  return (
    <section className="relative min-h-[88vh] flex items-center overflow-hidden hero-pattern">
      {/* Decorative blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-80 h-80 bg-diab-400/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-diab-300/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 pt-28 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left column — text */}
          <div className="space-y-8">
            <div className="animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-diab-200/50 mb-6">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-sm font-medium text-diab-700">Propulsé par l'IA Mistral</span>
              </div>
              <h1 className="hero-title font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-medical-text leading-tight">
                L'Intelligence Artificielle au service de votre{' '}
                <span className="gradient-text">Diabète</span>
              </h1>
            </div>

            <p className="text-lg text-medical-muted leading-relaxed max-w-xl animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
              Analysez vos bilans sanguins en quelques secondes grâce à la reconnaissance optique (OCR)
              et recevez un diagnostic intelligent avec des conseils nutritionnels personnalisés.
            </p>

            <div className="flex flex-wrap gap-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
              <button onClick={onGetStarted} className="btn-gradient px-8 py-3.5 rounded-xl text-white font-semibold text-sm flex items-center gap-2 shadow-lg">
                Commencer gratuitement <ArrowRight className="w-4 h-4" />
              </button>
              <button onClick={onDiscover} className="px-8 py-3.5 rounded-xl bg-white text-medical-text font-semibold text-sm flex items-center gap-2 shadow-sm border border-medical-border hover:border-diab-300 hover:shadow-md transition-all">
                Découvrir nos services <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-8 pt-4 animate-fade-in-up" style={{ animationDelay: '0.45s' }}>
              {[
                { value: '99.2%', label: 'Précision OCR' },
                { value: '<10s', label: "Temps d'analyse" },
                { value: '24/7', label: 'Disponibilité' },
              ].map((stat, i) => (
                <div key={i}>
                  <div className="text-2xl font-bold gradient-text">{stat.value}</div>
                  <div className="text-xs text-medical-muted mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right column — visual */}
          <HeroVisual />
        </div>
      </div>
    </section>
  );
}

function HeroVisual() {
  return (
    <div className="hidden lg:flex justify-center animate-fade-in" style={{ animationDelay: '0.3s' }}>
      <div className="relative">
        <div className="w-[420px] h-[480px] rounded-3xl bg-gradient-to-br from-diab-600 via-diab-700 to-diab-900 shadow-2xl shadow-diab-900/30 overflow-hidden relative">
          <div className="absolute inset-0 opacity-10">
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5"/></pattern></defs>
              <rect width="100%" height="100%" fill="url(#grid)"/>
            </svg>
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-white">
            <div className="relative mb-8">
              <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-white/15 flex items-center justify-center animate-pulse-soft">
                  <Activity className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>
            <div className="w-full bg-white/10 rounded-2xl p-5 backdrop-blur-sm border border-white/10">
              <div className="text-xs font-medium text-white/60 uppercase tracking-wider mb-3">Résultat d'Analyse</div>
              <div className="space-y-3">
                {[
                  { l: 'Glycémie à jeun', v: '1.05 g/L ✓', c: 'text-emerald-300' },
                  { l: 'HbA1c', v: '6.8% ⚠', c: 'text-yellow-300' },
                  { l: 'Cholestérol LDL', v: '1.20 g/L ✓', c: 'text-emerald-300' },
                ].map((r, i) => (
                  <React.Fragment key={i}>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-white/80">{r.l}</span>
                      <span className={`text-sm font-bold ${r.c}`}>{r.v}</span>
                    </div>
                    {i < 2 && <div className="w-full h-px bg-white/10" />}
                  </React.Fragment>
                ))}
              </div>
            </div>
            <div className="mt-5 px-4 py-2 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-medium">
              Diagnostic: D-03 — Pré-diabète
            </div>
          </div>
        </div>
        {/* Floating cards */}
        <div className="absolute -bottom-4 -left-6 glass rounded-2xl px-5 py-3 shadow-lg animate-float" style={{ animationDelay: '1s' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center"><ShieldCheck className="w-5 h-5 text-emerald-600" /></div>
            <div><div className="text-xs font-bold text-medical-text">Données sécurisées</div><div className="text-xs text-medical-muted">Chiffrement bout en bout</div></div>
          </div>
        </div>
        <div className="absolute -top-3 -right-6 glass rounded-2xl px-5 py-3 shadow-lg animate-float" style={{ animationDelay: '2s' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-diab-100 flex items-center justify-center"><Brain className="w-5 h-5 text-diab-600" /></div>
            <div><div className="text-xs font-bold text-medical-text">IA Mistral</div><div className="text-xs text-medical-muted">Analyse avancée</div></div>
          </div>
        </div>
      </div>
    </div>
  );
}


// ============================================
// STATS BAR
// ============================================
function StatsBar() {
  const stats = [
    { icon: HeartPulse, value: '10 000+', label: 'Analyses réalisées', color: 'text-rose-500' },
    { icon: Brain, value: 'Mistral IA', label: 'Modèle de pointe', color: 'text-diab-500' },
    { icon: ShieldCheck, value: 'AES-256', label: 'Chiffrement sécurisé', color: 'text-emerald-500' },
    { icon: Zap, value: '<10 sec', label: 'Résultat instantané', color: 'text-amber-500' },
  ];

  return (
    <section className="relative -mt-8 z-20 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="glass rounded-2xl shadow-xl shadow-diab-900/5 border border-white/40 p-6 md:p-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s, i) => {
              const Icon = s.icon;
              return (
                <div key={i} className="text-center">
                  <div className="flex justify-center mb-2">
                    <Icon className={`w-6 h-6 ${s.color}`} />
                  </div>
                  <div className="font-display text-xl font-bold text-medical-text">{s.value}</div>
                  <div className="text-xs text-medical-muted mt-1">{s.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}


// ============================================
// SERVICES SECTION
// ============================================
function ServicesSection() {
  const services = [
    {
      icon: FileText,
      title: 'Analyse IA de Bilans Sanguins',
      description: 'Téléchargez votre bilan sanguin (image ou PDF) et notre IA Mistral l\'analyse en quelques secondes grâce à la reconnaissance optique (OCR). Recevez un diagnostic automatique, des valeurs interprétées et des conseils nutritionnels personnalisés.',
      features: ['OCR intelligent', 'Diagnostic automatique', 'Conseils nutritionnels'],
      gradient: 'from-diab-500 to-diab-700',
      shadowColor: 'shadow-diab-500/20',
      accentBg: 'bg-diab-50',
      accentText: 'text-diab-600',
      accentBorder: 'border-diab-200',
    },
    {
      icon: BarChart3,
      title: 'Tableau de Bord Interactif',
      description: 'Visualisez l\'évolution de vos analyses sanguines avec des graphiques interactifs. Suivez votre glycémie à jeun et votre HbA1c dans le temps, et consultez votre historique complet d\'analyses en un coup d\'œil.',
      features: ['Graphiques dynamiques', 'Suivi glycémie & HbA1c', 'Historique complet'],
      gradient: 'from-sky-500 to-diab-700',
      shadowColor: 'shadow-sky-500/20',
      accentBg: 'bg-sky-50',
      accentText: 'text-sky-600',
      accentBorder: 'border-sky-200',
    },
    {
      icon: MessageCircle,
      title: 'Assistant Médical IA',
      description: 'Posez vos questions à notre assistant virtuel intelligent. Il accède à votre dossier médical pour vous fournir des réponses personnalisées, contextualisées et basées sur vos analyses sanguines.',
      features: ['Chat en temps réel', 'Réponses contextuelles', 'Accès au dossier médical'],
      gradient: 'from-emerald-500 to-emerald-700',
      shadowColor: 'shadow-emerald-500/20',
      accentBg: 'bg-emerald-50',
      accentText: 'text-emerald-600',
      accentBorder: 'border-emerald-200',
    },
  ];

  return (
    <section className="py-14 px-4" id="services">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-10 animate-fade-in-up">
          <span className="inline-block px-4 py-1.5 rounded-full bg-diab-100 text-diab-700 text-sm font-semibold mb-4 tracking-wide">
            NOS SERVICES
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-medical-text mb-4">
            Une plateforme complète pour votre <span className="gradient-text">santé</span>
          </h2>
          <p className="text-medical-muted max-w-2xl mx-auto text-lg leading-relaxed">
            DiabSmart combine l'intelligence artificielle et l'expertise médicale pour vous offrir
            un suivi personnalisé et fiable de votre diabète.
          </p>
        </div>

        {/* Service cards */}
        <div className="grid md:grid-cols-3 gap-8">
          {services.map((s, i) => {
            const Icon = s.icon;
            return (
              <div
                key={i}
                className="group relative bg-white rounded-2xl p-8 shadow-sm border border-medical-border card-hover overflow-hidden"
              >
                {/* Decorative corner */}
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${s.gradient} opacity-[0.06] rounded-bl-full group-hover:opacity-[0.12] transition-opacity`} />

                <div className="relative z-10">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${s.gradient} flex items-center justify-center mb-6 shadow-lg ${s.shadowColor}`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>

                  <h3 className="font-display text-xl font-bold text-medical-text mb-3">{s.title}</h3>
                  <p className="text-medical-muted text-sm leading-relaxed mb-5">{s.description}</p>

                  {/* Feature tags */}
                  <div className="flex flex-wrap gap-2">
                    {s.features.map((f, j) => (
                      <span key={j} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium ${s.accentBg} ${s.accentText} border ${s.accentBorder}`}>
                        <CheckCircle2 className="w-3 h-3" />
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}


// ============================================
// HOW IT WORKS
// ============================================
function HowItWorksSection() {
  const steps = [
    {
      step: '01',
      icon: Upload,
      title: 'Téléchargez votre bilan',
      description: 'Prenez en photo ou uploadez votre bilan sanguin au format image (JPG, PNG) ou PDF. Notre système accepte tous les formats courants.',
      gradient: 'from-diab-500 to-diab-600',
    },
    {
      step: '02',
      icon: Search,
      title: 'L\'IA analyse vos résultats',
      description: 'Notre intelligence artificielle Mistral extrait les données via OCR, les interprète et génère un diagnostic complet en moins de 10 secondes.',
      gradient: 'from-sky-500 to-diab-600',
    },
    {
      step: '03',
      icon: HeartPulse,
      title: 'Recevez vos recommandations',
      description: 'Obtenez un diagnostic clair, des explications détaillées de chaque valeur et des conseils nutritionnels personnalisés adaptés à votre profil.',
      gradient: 'from-emerald-500 to-emerald-600',
    },
  ];

  return (
    <section className="py-14 px-4 relative overflow-hidden" id="how-it-works">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-10">
          <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-sm font-semibold mb-4 tracking-wide">
            COMMENT ÇA MARCHE
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-medical-text mb-4">
            Trois étapes <span className="gradient-text">simples</span>
          </h2>
          <p className="text-medical-muted max-w-xl mx-auto text-lg">
            De l'upload de votre bilan à vos recommandations personnalisées, tout est automatisé.
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connecting line (desktop) */}
          <div className="hidden md:block absolute top-24 left-[17%] right-[17%] h-0.5 bg-gradient-to-r from-diab-300 via-sky-300 to-emerald-300 opacity-40" />

          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="relative text-center">
                {/* Step number circle */}
                <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${s.gradient} flex items-center justify-center mx-auto mb-6 shadow-xl shadow-diab-500/10 relative z-10`}>
                  <Icon className="w-9 h-9 text-white" />
                </div>
                <div className="text-xs font-bold text-diab-400 uppercase tracking-widest mb-2">Étape {s.step}</div>
                <h3 className="font-display text-lg font-bold text-medical-text mb-3">{s.title}</h3>
                <p className="text-sm text-medical-muted leading-relaxed max-w-xs mx-auto">{s.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}


// ============================================
// WHY DIABSMART
// ============================================
function WhyDiabSmartSection() {
  const reasons = [
    { icon: Brain, title: 'IA de pointe', desc: 'Propulsé par le modèle Mistral, reconnu pour sa précision et sa rapidité d\'analyse.', color: 'text-diab-500', bg: 'bg-diab-50' },
    { icon: ShieldCheck, title: 'Sécurité maximale', desc: 'Vos données médicales sont protégées par un chiffrement AES-256 de bout en bout.', color: 'text-emerald-500', bg: 'bg-emerald-50' },
    { icon: Zap, title: 'Résultats instantanés', desc: 'Recevez votre diagnostic en moins de 10 secondes, disponible 24h/24, 7j/7.', color: 'text-amber-500', bg: 'bg-amber-50' },
    { icon: ClipboardList, title: 'Suivi longitudinal', desc: 'Suivez l\'évolution de vos valeurs dans le temps avec des graphiques interactifs.', color: 'text-sky-500', bg: 'bg-sky-50' },
    { icon: Bot, title: 'Assistant intelligent', desc: 'Posez vos questions et recevez des réponses contextualisées basées sur votre dossier.', color: 'text-purple-500', bg: 'bg-purple-50' },
    { icon: HeartPulse, title: 'Conseils personnalisés', desc: 'Des recommandations nutritionnelles et de mode de vie adaptées à votre situation.', color: 'text-rose-500', bg: 'bg-rose-50' },
  ];

  return (
    <section className="py-14 px-4" id="why-diabsmart">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <span className="inline-block px-4 py-1.5 rounded-full bg-sky-100 text-sky-700 text-sm font-semibold mb-4 tracking-wide">
            POURQUOI DIABSMART
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-medical-text mb-4">
            Bien plus qu'un simple <span className="gradient-text">outil d'analyse</span>
          </h2>
          <p className="text-medical-muted max-w-xl mx-auto text-lg">
            Une solution complète, sécurisée et intelligente pour le suivi de votre diabète.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {reasons.map((r, i) => {
            const Icon = r.icon;
            return (
              <div key={i} className="group bg-white rounded-2xl p-6 border border-medical-border/50 shadow-sm card-hover">
                <div className={`w-12 h-12 rounded-xl ${r.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className={`w-6 h-6 ${r.color}`} />
                </div>
                <h3 className="font-display text-base font-bold text-medical-text mb-2">{r.title}</h3>
                <p className="text-sm text-medical-muted leading-relaxed">{r.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}


// ============================================
// AUTH CHOICE SECTION (embedded in page)
// ============================================
function AuthChoiceSection({ onSelect }) {
  const parcours = [
    {
      id: 'guest',
      icon: UserCircle2,
      title: 'Continuer en tant qu\'invité',
      description: 'Accédez rapidement à nos services sans créer de compte. Vos données restent locales.',
      gradient: 'from-slate-500 to-slate-700',
      shadowColor: 'shadow-slate-500/20',
      accent: 'text-slate-600',
      badge: 'Accès rapide',
      badgeBg: 'bg-slate-100 text-slate-600',
    },
    {
      id: 'login',
      icon: LogIn,
      title: 'Se connecter',
      description: 'Retrouvez votre dossier médical et votre historique d\'analyses en toute sécurité.',
      gradient: 'from-diab-500 to-diab-700',
      shadowColor: 'shadow-diab-500/20',
      accent: 'text-diab-600',
      badge: 'Recommandé',
      badgeBg: 'bg-diab-100 text-diab-700',
    },
    {
      id: 'register',
      icon: UserPlus,
      title: 'Créer un compte',
      description: 'Inscrivez-vous pour bénéficier d\'un suivi complet et d\'un historique médical personnalisé.',
      gradient: 'from-emerald-500 to-emerald-700',
      shadowColor: 'shadow-emerald-500/20',
      accent: 'text-emerald-600',
      badge: 'Nouveau',
      badgeBg: 'bg-emerald-100 text-emerald-700',
    },
  ];

  return (
    <section className="py-14 px-4 bg-gradient-to-b from-transparent via-diab-50/40 to-medical-bg" id="auth-section">
      <div className="max-w-4xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-diab-200/50 mb-6">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm font-medium text-diab-700">Plateforme sécurisée</span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-medical-text mb-4">
            Prêt à commencer <span className="gradient-text">votre suivi</span> ?
          </h2>
          <p className="text-lg text-medical-muted max-w-2xl mx-auto leading-relaxed">
            Choisissez comment vous souhaitez accéder à DiabSmart.
            <br className="hidden sm:block" />
            C'est gratuit et sécurisé.
          </p>
        </div>

        {/* 3 choice cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {parcours.map((p, i) => {
            const Icon = p.icon;
            return (
              <button
                key={p.id}
                id={`btn-auth-${p.id}`}
                onClick={() => onSelect(p.id)}
                className="group relative bg-white rounded-2xl p-7 shadow-sm border border-medical-border card-hover text-left overflow-hidden focus:outline-none focus:ring-2 focus:ring-diab-500/30"
              >
                {/* Decorative corner blob */}
                <div className={`absolute top-0 right-0 w-28 h-28 bg-gradient-to-bl ${p.gradient} opacity-[0.06] rounded-bl-full group-hover:opacity-[0.12] transition-opacity`} />

                <div className="relative z-10">
                  {/* Badge */}
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mb-5 ${p.badgeBg}`}>
                    {p.badge}
                  </span>

                  {/* Icon */}
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${p.gradient} flex items-center justify-center mb-5 shadow-lg ${p.shadowColor}`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>

                  {/* Text */}
                  <h3 className="font-display text-lg font-bold text-medical-text mb-2">
                    {p.title}
                  </h3>
                  <p className="text-sm text-medical-muted leading-relaxed mb-5">
                    {p.description}
                  </p>

                  {/* CTA */}
                  <span className={`inline-flex items-center ${p.accent} font-semibold text-sm group-hover:gap-2 transition-all`}>
                    Commencer
                    <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Trust badges */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {[
            { icon: ShieldCheck, label: 'Données sécurisées', sub: 'Chiffrement AES-256', color: 'text-emerald-500' },
            { icon: Zap, label: 'Analyse rapide', sub: 'Résultats en < 10s', color: 'text-amber-500' },
            { icon: Bot, label: 'IA Mistral', sub: 'Modèle de pointe', color: 'text-diab-500' },
            { icon: ClipboardList, label: 'Suivi complet', sub: 'Historique médical', color: 'text-blue-500' },
          ].map((badge, i) => {
            const BadgeIcon = badge.icon;
            return (
              <div key={i} className="text-center p-3 rounded-xl bg-white/60 border border-medical-border/50">
                <div className="flex justify-center mb-1">
                  <BadgeIcon className={`w-5 h-5 ${badge.color}`} />
                </div>
                <div className="font-semibold text-xs text-medical-text">{badge.label}</div>
                <div className="text-[10px] text-medical-muted mt-0.5">{badge.sub}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}


// ============================================
// LANDING FOOTER
// ============================================
function LandingFooter() {
  return (
    <footer className="bg-diab-900 text-white py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-3 gap-12 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-diab-400 to-emerald-400 flex items-center justify-center">
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              <span className="font-display text-xl font-bold">
                Diab<span className="text-emerald-400">Smart</span>
              </span>
            </div>
            <p className="text-sm text-white/60 leading-relaxed max-w-xs">
              Plateforme d'analyse médicale propulsée par l'intelligence artificielle pour le suivi personnalisé du diabète.
            </p>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-display font-bold text-sm uppercase tracking-wider text-white/80 mb-4">Nos Services</h4>
            <ul className="space-y-2.5 text-sm text-white/50">
              <li className="flex items-center gap-2"><FileText className="w-3.5 h-3.5" /> Analyse IA de bilans sanguins</li>
              <li className="flex items-center gap-2"><BarChart3 className="w-3.5 h-3.5" /> Tableau de bord interactif</li>
              <li className="flex items-center gap-2"><MessageCircle className="w-3.5 h-3.5" /> Assistant médical IA</li>
              <li className="flex items-center gap-2"><HeartPulse className="w-3.5 h-3.5" /> Conseils nutritionnels</li>
            </ul>
          </div>

          {/* Sécurité */}
          <div>
            <h4 className="font-display font-bold text-sm uppercase tracking-wider text-white/80 mb-4">Sécurité & Confiance</h4>
            <ul className="space-y-2.5 text-sm text-white/50">
              <li className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Chiffrement AES-256</li>
              <li className="flex items-center gap-2"><Lock className="w-3.5 h-3.5 text-emerald-400" /> Données protégées (RGPD)</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Aucune revente de données</li>
            </ul>
          </div>
        </div>

        {/* Divider + bottom */}
        <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/40">
            © {new Date().getFullYear()} DiabSmart — Plateforme d'analyse médicale par IA.
          </p>
          <p className="text-xs text-white/30 flex items-center gap-1.5">
            <AlertCircle className="w-3 h-3" />
            DiabSmart ne remplace pas un avis médical professionnel.
          </p>
        </div>
      </div>
    </footer>
  );
}


// ============================================
// FORM SCREEN — Formulaires dynamiques
// (Inchangé fonctionnellement)
// ============================================
function FormScreen({ mode, onBack, onSwitchMode }) {
  const { loginAsGuest, loginAsUser } = useAuth();

  const [form, setForm] = useState({ nom: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const configs = {
    guest: {
      title: 'Accès Invité',
      subtitle: 'Entrez vos informations pour accéder rapidement aux services DiabSmart.',
      icon: UserCircle2,
      gradient: 'from-slate-500 to-slate-700',
      shadowColor: 'shadow-slate-500/20',
      btnLabel: 'Continuer en tant qu\'invité',
      btnClass: 'bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800',
      fields: ['nom', 'email'],
    },
    login: {
      title: 'Connexion',
      subtitle: 'Connectez-vous pour accéder à votre dossier médical et votre historique.',
      icon: LogIn,
      gradient: 'from-diab-500 to-diab-700',
      shadowColor: 'shadow-diab-500/20',
      btnLabel: 'Se connecter',
      btnClass: '',
      fields: ['email', 'password'],
    },
    register: {
      title: 'Créer un compte',
      subtitle: 'Inscrivez-vous pour un suivi complet et personnalisé de votre santé.',
      icon: UserPlus,
      gradient: 'from-emerald-500 to-emerald-700',
      shadowColor: 'shadow-emerald-500/20',
      btnLabel: 'Créer mon compte',
      btnClass: 'bg-gradient-to-r from-emerald-500 to-emerald-700 hover:from-emerald-600 hover:to-emerald-800',
      fields: ['nom', 'email', 'password'],
    },
  };

  const config = configs[mode];
  const Icon = config.icon;

  const validate = () => {
    const errs = {};
    if (config.fields.includes('nom') && !form.nom.trim()) {
      errs.nom = 'Le nom est requis.';
    }
    if (config.fields.includes('email')) {
      if (!form.email.trim()) {
        errs.email = 'L\'email est requis.';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
        errs.email = 'Adresse email invalide.';
      }
    }
    if (config.fields.includes('password') && !form.password.trim()) {
      errs.password = 'Le mot de passe est requis.';
    }
    if (config.fields.includes('password') && form.password.length > 0 && form.password.length < 6) {
      errs.password = 'Minimum 6 caractères.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setApiError(null);

    try {
      if (mode === 'guest') {
        // Parcours invité — pas de vérification backend
        loginAsGuest({ nom: form.nom.trim(), email: form.email.trim() });

      } else if (mode === 'login') {
        // ── Connexion : vraie requête vers le backend ──
        const response = await axios.post(API_CONFIG.WEBHOOK_LOGIN, {
          email: form.email.trim(),
          password: form.password,
        }, {
          headers: { 'Content-Type': 'application/json' },
          timeout: 15000,
        });

        // ── Vérification stricte de la réponse ──
        if (response.data?.status === 'success') {
          const nom = response.data?.nom
            || response.data?.name
            || form.email.split('@')[0];

          loginAsUser({ nom, email: response.data?.email || form.email.trim() });
        } else {
          setApiError(response.data?.message || 'Email ou mot de passe incorrect.');
        }

      } else if (mode === 'register') {
        // ── Inscription : vraie requête vers le backend ──
        const registerPayload = {
          nom: form.nom.trim(),
          email: form.email.trim(),
          password: form.password,
        };
        
        console.log("URL appelée :", "/api/n8n/webhook/diab/register");
        console.log("Payload :", registerPayload);

        const response = await axios.post(API_CONFIG.WEBHOOK_REGISTER, registerPayload, {
          headers: { 'Content-Type': 'application/json' },
          timeout: 15000,
        });

        // Vérification stricte de la réponse
        if (response.data?.status === 'success') {
          setSuccessMessage('Compte créé avec succès ! Redirection vers la connexion...');
          // Redirige vers le formulaire de login après 1.5s
          setTimeout(() => {
            onSwitchMode('login');
          }, 1500);
        } else {
          setApiError(response.data?.message || 'Erreur lors de la création du compte.');
        }
      }
    } catch (err) {
      // Erreur réseau ou rejet du backend (401, 409, 500, etc.)
      if (mode === 'login') {
        const serverMsg = err.response?.data?.message || err.response?.data?.error;
        setApiError(serverMsg || 'Email ou mot de passe incorrect.');
      } else if (mode === 'register') {
        const serverMsg = err.response?.data?.message || err.response?.data?.error;
        setApiError(serverMsg || 'Erreur lors de la création du compte. Cet email est peut-être déjà utilisé.');
      } else {
        setApiError('Erreur de connexion au serveur. Veuillez réessayer.');
      }
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    // Efface l'erreur du champ en cours de frappe
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="max-w-md mx-auto animate-fade-in-up">
      {/* Back button */}
      <button
        id="btn-auth-back"
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-medium text-medical-muted hover:text-medical-text transition-colors mb-8 group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Retour aux choix
      </button>

      {/* Form card */}
      <div className="bg-white rounded-2xl shadow-lg shadow-diab-900/5 border border-medical-border p-8 relative overflow-hidden">
        {/* Decorative corner */}
        <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${config.gradient} opacity-[0.05] rounded-bl-full`} />

        <div className="relative z-10">
          {/* Icon + Title */}
          <div className="text-center mb-8">
            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${config.gradient} flex items-center justify-center mx-auto mb-5 shadow-lg ${config.shadowColor}`}>
              <Icon className="w-8 h-8 text-white" />
            </div>
            <h2 className="font-display text-2xl font-bold text-medical-text mb-2">
              {config.title}
            </h2>
            <p className="text-sm text-medical-muted leading-relaxed">
              {config.subtitle}
            </p>
          </div>

          {/* Success banner */}
          {successMessage && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 animate-fade-in-up">
              <svg className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <div>
                <p className="text-sm font-semibold text-emerald-700">Inscription réussie</p>
                <p className="text-xs text-emerald-600 mt-0.5">{successMessage}</p>
              </div>
            </div>
          )}

          {/* API Error banner */}
          {apiError && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 animate-fade-in-up">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-700">{mode === 'register' ? 'Échec de l\'inscription' : 'Échec de connexion'}</p>
                <p className="text-xs text-red-600 mt-0.5">{apiError}</p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Nom */}
            {config.fields.includes('nom') && (
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-medical-text mb-2">
                  <User className="w-4 h-4 text-diab-500" /> Nom complet
                </label>
                <input
                  id="auth-nom"
                  type="text"
                  value={form.nom}
                  onChange={e => updateField('nom', e.target.value)}
                  placeholder="Jean Dupont"
                  className={`w-full px-4 py-3 rounded-xl border bg-medical-bg/50 text-medical-text placeholder:text-medical-muted/50 focus:outline-none focus:ring-2 focus:ring-diab-500/30 focus:border-diab-500 transition-all ${errors.nom ? 'border-red-400 focus:ring-red-500/30 focus:border-red-500' : 'border-medical-border'}`}
                />
                {errors.nom && <p className="text-xs text-red-500 mt-1.5 ml-1">{errors.nom}</p>}
              </div>
            )}

            {/* Email */}
            {config.fields.includes('email') && (
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-medical-text mb-2">
                  <Mail className="w-4 h-4 text-diab-500" /> Adresse Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={form.email}
                  onChange={e => updateField('email', e.target.value)}
                  placeholder="jean.dupont@email.com"
                  className={`w-full px-4 py-3 rounded-xl border bg-medical-bg/50 text-medical-text placeholder:text-medical-muted/50 focus:outline-none focus:ring-2 focus:ring-diab-500/30 focus:border-diab-500 transition-all ${errors.email ? 'border-red-400 focus:ring-red-500/30 focus:border-red-500' : 'border-medical-border'}`}
                />
                {errors.email && <p className="text-xs text-red-500 mt-1.5 ml-1">{errors.email}</p>}
              </div>
            )}

            {/* Mot de passe */}
            {config.fields.includes('password') && (
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-medical-text mb-2">
                  <Lock className="w-4 h-4 text-diab-500" /> Mot de passe
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => updateField('password', e.target.value)}
                    placeholder="••••••••"
                    className={`w-full px-4 py-3 pr-12 rounded-xl border bg-medical-bg/50 text-medical-text placeholder:text-medical-muted/50 focus:outline-none focus:ring-2 focus:ring-diab-500/30 focus:border-diab-500 transition-all ${errors.password ? 'border-red-400 focus:ring-red-500/30 focus:border-red-500' : 'border-medical-border'}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-medical-muted hover:text-medical-text transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-500 mt-1.5 ml-1">{errors.password}</p>}
              </div>
            )}

            {/* Submit button */}
            <button
              id="btn-auth-submit"
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 rounded-xl text-white font-semibold flex items-center justify-center gap-2 text-sm transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none ${config.btnClass || 'btn-gradient'}`}
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Chargement...
                </>
              ) : (
                <>
                  {config.btnLabel}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Separator + switch link */}
          <div className="mt-6 pt-6 border-t border-medical-border/50 text-center space-y-3">
            {mode === 'guest' && (
              <p className="text-xs text-medical-muted">
                Vous avez un compte ?{' '}
                <button type="button" onClick={() => onSwitchMode('login')} className="text-diab-600 font-semibold hover:underline">Connectez-vous</button>
              </p>
            )}
            {mode === 'login' && (
              <>
                <p className="text-xs text-medical-muted">
                  Pas encore de compte ?{' '}
                  <button type="button" onClick={() => onSwitchMode('register')} className="text-emerald-600 font-semibold hover:underline">Inscrivez-vous</button>
                </p>
                <div className="flex items-center justify-center gap-2 py-1">
                  <div className="h-[1px] bg-medical-border/60 flex-1 max-w-[60px]" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-medical-muted/50">Ou</span>
                  <div className="h-[1px] bg-medical-border/60 flex-1 max-w-[60px]" />
                </div>
                <p className="text-xs text-medical-muted">
                  <button type="button" onClick={() => onSwitchMode('guest')} className="text-diab-600 font-semibold hover:underline">
                    Continuer en tant qu'invité
                  </button>
                </p>
              </>
            )}
            {mode === 'register' && (
              <p className="text-xs text-medical-muted">
                Déjà un compte ?{' '}
                <button type="button" onClick={() => onSwitchMode('login')} className="text-diab-600 font-semibold hover:underline">Connectez-vous</button>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Security note */}
      <div className="mt-6 flex items-center justify-center gap-2 text-xs text-medical-muted">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
        <span>Vos données sont protégées et ne quittent jamais votre appareil.</span>
      </div>
    </div>
  );
}
