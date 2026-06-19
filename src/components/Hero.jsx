import React from 'react';
import { ArrowRight, Activity, Brain, ShieldCheck } from 'lucide-react';

export function Hero({ onNavigate }) {
  return (
    <section className="relative min-h-[92vh] flex items-center overflow-hidden hero-pattern">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-diab-400/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 pt-24 pb-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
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
              <button onClick={() => onNavigate('analyse')} className="btn-gradient px-8 py-3.5 rounded-xl text-white font-semibold text-sm flex items-center gap-2 shadow-lg">
                Analyser mon bilan <ArrowRight className="w-4 h-4" />
              </button>
              <button onClick={() => onNavigate('chat')} className="px-8 py-3.5 rounded-xl bg-white text-medical-text font-semibold text-sm flex items-center gap-2 shadow-sm border border-medical-border hover:border-diab-300 hover:shadow-md transition-all">
                Parler à l'assistant
              </button>
            </div>
            <div className="flex gap-8 pt-4 animate-fade-in-up" style={{ animationDelay: '0.45s' }}>
              {[{ value: '99.2%', label: 'Précision OCR' },{ value: '<10s', label: "Temps d'analyse" },{ value: '24/7', label: 'Disponibilité' }].map((stat, i) => (
                <div key={i}><div className="text-2xl font-bold gradient-text">{stat.value}</div><div className="text-xs text-medical-muted mt-1">{stat.label}</div></div>
              ))}
            </div>
          </div>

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
                {[{ l:'Glycémie à jeun', v:'1.05 g/L ✓', c:'text-emerald-300' },{ l:'HbA1c', v:'6.8% ⚠', c:'text-yellow-300' },{ l:'Cholestérol LDL', v:'1.20 g/L ✓', c:'text-emerald-300' }].map((r,i)=>(
                  <React.Fragment key={i}>
                    <div className="flex justify-between items-center"><span className="text-sm text-white/80">{r.l}</span><span className={`text-sm font-bold ${r.c}`}>{r.v}</span></div>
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
