import React, { useState, useEffect } from 'react';
import { Stethoscope, FileText, MessageCircle, BarChart3, Menu, X, LogOut, UserCircle2 } from 'lucide-react';
import { useAuth } from './AuthContext';

export function Header({ activeTab, setActiveTab }) {
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'home', label: 'Accueil', icon: Stethoscope },
    { id: 'analyse', label: 'Analyse', icon: FileText },
    ...(user?.role === 'guest' ? [] : [{ id: 'dashboard', label: 'Dashboard', icon: BarChart3 }]),
    { id: 'chat', label: 'Assistant Chat', icon: MessageCircle },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass shadow-lg shadow-diab-900/5 py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between">
        {/* Logo */}
        <button 
          onClick={() => { setActiveTab('home'); setMobileMenuOpen(false); }}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-diab-500 to-emerald-500 flex items-center justify-center shadow-md shadow-diab-500/20 group-hover:shadow-lg group-hover:shadow-diab-500/30 transition-shadow">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-display text-xl font-bold text-medical-text tracking-tight">
              Diab<span className="gradient-text">Smart</span>
            </span>
          </div>
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-diab-600 text-white shadow-md shadow-diab-600/20'
                    : 'text-medical-muted hover:text-medical-text hover:bg-white/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* User info + Logout (Desktop) */}
        <div className="hidden md:flex items-center gap-3">
          {user && (
            <>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/60 border border-medical-border/50">
                <UserCircle2 className="w-4 h-4 text-diab-500" />
                <div className="text-xs">
                  <span className="font-semibold text-medical-text">{user?.nom || 'Utilisateur'}</span>
                  <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                    user.role === 'guest' 
                      ? 'bg-slate-100 text-slate-600' 
                      : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {user.role === 'guest' ? 'Invité' : 'Utilisateur'}
                  </span>
                </div>
              </div>
              <button
                id="btn-logout"
                onClick={logout}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-red-500 hover:bg-red-50 hover:text-red-600 transition-all"
                title="Se déconnecter"
              >
                <LogOut className="w-3.5 h-3.5" />
                Déconnexion
              </button>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-lg hover:bg-white/60 transition-colors"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 glass shadow-lg animate-fade-in-down">
          <nav className="max-w-6xl mx-auto px-4 py-3 flex flex-col gap-1">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-diab-600 text-white'
                      : 'text-medical-muted hover:text-medical-text hover:bg-white/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
            {/* Mobile user info + logout */}
            {user && (
              <>
                <div className="h-px bg-medical-border/50 my-2" />
                <div className="flex items-center gap-2 px-4 py-2">
                  <UserCircle2 className="w-4 h-4 text-diab-500" />
                  <span className="text-sm font-medium text-medical-text">{user?.nom || 'Utilisateur'}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                    user.role === 'guest' 
                      ? 'bg-slate-100 text-slate-600' 
                      : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {user.role === 'guest' ? 'Invité' : 'Utilisateur'}
                  </span>
                </div>
                <button
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  Se déconnecter
                </button>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
