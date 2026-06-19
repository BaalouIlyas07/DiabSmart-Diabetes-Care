import React, { useState, useCallback } from 'react';
import { AuthProvider, useAuth } from './components/AuthContext';
import { AuthScreen } from './components/AuthScreen';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { UploadSection } from './components/UploadSection';
import { Dashboard } from './components/Dashboard';
import { ChatSection } from './components/ChatSection';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/Toast';

function AppContent() {
  const { isAuthenticated, user } = useAuth();
  const [activeTab, setActiveTab] = useState('home');
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Si non authentifié → afficher l'écran d'auth
  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  const isGuest = user?.role === 'guest';

  // App principale (utilisateur identifié)
  return (
    <div className="min-h-screen bg-medical-bg">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      
      {activeTab === 'home' && (
        <main>
          <Hero onNavigate={setActiveTab} />
          <FeaturesPreview onNavigate={setActiveTab} isGuest={isGuest} />
        </main>
      )}
      
      {activeTab === 'analyse' && (
        <main className="pt-24 pb-16">
          <UploadSection addToast={addToast} />
        </main>
      )}
      
      {activeTab === 'dashboard' && !isGuest && (
        <main className="pt-24 pb-16">
          <Dashboard />
        </main>
      )}

      {activeTab === 'chat' && (
        <main className="pt-24 pb-16">
          <ChatSection addToast={addToast} />
        </main>
      )}
      
      <Footer />
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

// ========================================
// Features Preview Section (Home page)
// ========================================
function FeaturesPreview({ onNavigate, isGuest }) {
  return (
    <section className="py-20 px-4" id="features">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16 animate-fade-in-up">
          <span className="inline-block px-4 py-1.5 rounded-full bg-diab-100 text-diab-700 text-sm font-semibold mb-4 tracking-wide">
            NOS SERVICES
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-medical-text mb-4">
            Une plateforme complète pour votre <span className="gradient-text">santé</span>
          </h2>
          <p className="text-medical-muted max-w-2xl mx-auto text-lg">
            DiabSmart combine l'intelligence artificielle et l'expertise médicale pour vous offrir 
            un suivi personnalisé et fiable.
          </p>
        </div>

        <div className={`grid ${isGuest ? 'md:grid-cols-2 max-w-4xl' : 'md:grid-cols-3'} gap-8 mx-auto`}>
          {/* Card: Analyse */}
          <div 
            onClick={() => onNavigate('analyse')}
            className="group relative bg-white rounded-2xl p-8 shadow-sm border border-medical-border card-hover cursor-pointer overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-diab-100 to-transparent rounded-bl-full opacity-60 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-diab-500 to-diab-700 flex items-center justify-center mb-6 shadow-lg shadow-diab-500/20">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="font-display text-xl font-bold text-medical-text mb-3">Analyse IA de Bilans Sanguins</h3>
              <p className="text-medical-muted leading-relaxed mb-4">
                Téléchargez votre bilan sanguin et notre IA l'analyse en quelques secondes 
                grâce à l'OCR pour un diagnostic personnalisé.
              </p>
              <span className="inline-flex items-center text-diab-600 font-semibold text-sm group-hover:gap-2 transition-all">
                Commencer l'analyse
                <svg className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </div>
          </div>

          {/* Card: Dashboard */}
          {!isGuest && (
            <div 
              onClick={() => onNavigate('dashboard')}
              className="group relative bg-white rounded-2xl p-8 shadow-sm border border-medical-border card-hover cursor-pointer overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-sky-100 to-transparent rounded-bl-full opacity-60 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-sky-500 to-diab-700 flex items-center justify-center mb-6 shadow-lg shadow-sky-500/20">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13h4v8H3zM10 8h4v13h-4zM17 3h4v18h-4z" />
                  </svg>
                </div>
                <h3 className="font-display text-xl font-bold text-medical-text mb-3">Tableau de Bord</h3>
                <p className="text-medical-muted leading-relaxed mb-4">
                  Visualisez l'évolution de votre glycémie et HbA1c 
                  avec des graphiques interactifs et un suivi détaillé.
                </p>
                <span className="inline-flex items-center text-sky-600 font-semibold text-sm group-hover:gap-2 transition-all">
                  Voir mon dashboard
                  <svg className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </div>
          )}

          {/* Card: Chat */}
          <div 
            onClick={() => onNavigate('chat')}
            className="group relative bg-white rounded-2xl p-8 shadow-sm border border-medical-border card-hover cursor-pointer overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-emerald-100 to-transparent rounded-bl-full opacity-60 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/20">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h3 className="font-display text-xl font-bold text-medical-text mb-3">Assistant Médical IA</h3>
              <p className="text-medical-muted leading-relaxed mb-4">
                Posez vos questions à notre assistant virtuel intelligent 
                pour des réponses personnalisées et contextualisées.
              </p>
              <span className="inline-flex items-center text-emerald-600 font-semibold text-sm group-hover:gap-2 transition-all">
                Discuter avec l'assistant
                <svg className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </div>
          </div>
        </div>

        {/* Trust badges */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: '🔒', label: 'Données sécurisées', sub: 'Chiffrement AES-256' },
            { icon: '⚡', label: 'Analyse rapide', sub: 'Résultats en < 10s' },
            { icon: '🤖', label: 'IA Mistral', sub: 'Modèle de pointe' },
            { icon: '📋', label: 'Suivi complet', sub: 'Historique médical' },
          ].map((badge, i) => (
            <div key={i} className="text-center p-4 rounded-xl bg-white/60 border border-medical-border/50">
              <div className="text-2xl mb-2">{badge.icon}</div>
              <div className="font-semibold text-sm text-medical-text">{badge.label}</div>
              <div className="text-xs text-medical-muted mt-0.5">{badge.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default App;
