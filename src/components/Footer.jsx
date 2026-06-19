import React from 'react';
import { Stethoscope } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-diab-900 text-white/70 py-12 mt-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-diab-500 to-emerald-500 flex items-center justify-center">
              <Stethoscope className="w-4 h-4 text-white" />
            </div>
            <span className="font-display text-lg font-bold text-white">
              Diab<span className="text-emerald-400">Smart</span>
            </span>
          </div>
          <p className="text-sm text-center md:text-left">
            © {new Date().getFullYear()} DiabSmart — Plateforme d'analyse médicale par IA.
          </p>

        </div>
        <div className="mt-6 pt-6 border-t border-white/10 text-center">
          <p className="text-xs text-white/40">
            ⚠️ DiabSmart ne remplace pas un avis médical professionnel. Consultez toujours votre médecin traitant.
          </p>
        </div>
      </div>
    </footer>
  );
}
