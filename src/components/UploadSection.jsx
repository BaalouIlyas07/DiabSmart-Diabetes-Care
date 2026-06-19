import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, User, Mail, Loader2, CheckCircle2, AlertTriangle, X, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import axios from 'axios';
import { API_CONFIG } from '../config';
import { useAuth } from './AuthContext';

export function UploadSection({ addToast }) {
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const onDrop = useCallback((accepted) => {
    if (accepted.length > 0) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    multiple: false,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      addToast('Veuillez joindre un fichier d\'analyse.', 'error');
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('nom', user.nom);
      formData.append('email', user.email);
      formData.append('role', user.role);
      formData.append('file', file);

      const response = await axios.post(API_CONFIG.WEBHOOK_SUBMIT, formData, {
        // Ne PAS mettre Content-Type manuellement — axios ajoute le boundary automatiquement
        timeout: 120000, // 2 min — le pipeline n8n (OCR + LLM) peut prendre du temps
      });

      setResult(response.data);
      if (user.role === 'guest') {
        sessionStorage.setItem(`diabsmart_analysis_uploaded_${user.email}`, 'true');
      } else {
        localStorage.setItem(`diabsmart_analysis_uploaded_${user.email}`, 'true');
      }
      addToast('Analyse terminée avec succès !', 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Erreur de connexion au serveur médical. Veuillez réessayer.';
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4">
      <div className="text-center mb-10 animate-fade-in-up">
        <span className="inline-block px-4 py-1.5 rounded-full bg-diab-100 text-diab-700 text-sm font-semibold mb-4">ANALYSE IA</span>
        <h2 className="font-display text-3xl md:text-4xl font-bold text-medical-text mb-3">
          Soumettre une <span className="gradient-text">analyse</span>
        </h2>
        <p className="text-medical-muted max-w-xl mx-auto">Téléchargez votre bilan sanguin et recevez un diagnostic intelligent en quelques secondes.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-medical-border p-6 md:p-8 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        {/* Identité utilisateur (lecture seule) */}
        <div className="flex items-center gap-3 mb-6 p-4 rounded-xl bg-medical-bg/70 border border-medical-border/60">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-diab-500 to-emerald-500 flex items-center justify-center shrink-0">
            <User className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-medical-text truncate">{user.nom}</p>
            <p className="text-xs text-medical-muted truncate">{user.email} • <span className={`font-medium ${user.role === 'guest' ? 'text-slate-500' : 'text-emerald-600'}`}>{user.role === 'guest' ? 'Invité' : 'Utilisateur'}</span></p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* File Upload */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-medical-text mb-2">
              <FileText className="w-4 h-4 text-diab-500" /> Résultat d'analyse
            </label>
            <div {...getRootProps()} className={`upload-zone rounded-xl p-8 text-center cursor-pointer ${isDragActive ? 'drag-over' : ''} ${file ? 'border-emerald-400 bg-emerald-50/30' : ''}`}>
              <input {...getInputProps()} id="input-file" />
              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                  <div>
                    <p className="font-semibold text-medical-text">{file.name}</p>
                    <p className="text-xs text-medical-muted">{(file.size / 1024).toFixed(1)} Ko</p>
                  </div>
                  <button type="button" onClick={e => { e.stopPropagation(); setFile(null); }} className="p-1 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div>
                  <Upload className="w-10 h-10 text-diab-400 mx-auto mb-3" />
                  <p className="font-medium text-medical-text">{isDragActive ? 'Déposez le fichier ici...' : 'Glissez-déposez votre fichier ici'}</p>
                  <p className="text-sm text-medical-muted mt-1">ou cliquez pour sélectionner (image ou PDF)</p>
                </div>
              )}
            </div>
          </div>
          {/* Submit */}
          <button
            id="btn-submit"
            type="submit" disabled={loading}
            className="w-full btn-gradient py-4 rounded-xl text-white font-semibold flex items-center justify-center gap-3 text-sm"
          >
            {loading ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Analyse par l'IA Mistral en cours...</>
            ) : (
              <><Sparkles className="w-5 h-5" /> Lancer l'analyse IA</>
            )}
          </button>
        </form>
      </div>

      {/* Error display */}
      {error && (
        <div className="mt-6 bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3 animate-fade-in-up">
          <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
          <div><p className="font-semibold text-red-700">Erreur</p><p className="text-sm text-red-600">{error}</p></div>
        </div>
      )}

      {/* Results display */}
      {result && <ResultsDisplay data={result} />}
    </div>
  );
}

function ResultsDisplay({ data }) {
  const diagnostic = data?.Diagnostic || data?.diagnostic || data?.code || '';
  const conseil = data?.Conseil || data?.conseil || data?.advice || '';
  const statut = data?.statut || data?.status || 'Terminé';

  const getDiagnosticColor = (d) => {
    if (!d) return 'bg-gray-100 text-gray-700';
    const lower = d.toLowerCase();
    if (lower.includes('01') || lower.includes('normal')) return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    if (lower.includes('02') || lower.includes('pré')) return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    return 'bg-red-100 text-red-700 border-red-200';
  };

  return (
    <div className="mt-8 space-y-4 animate-fade-in-up">
      <div className="bg-white rounded-2xl shadow-sm border border-medical-border overflow-hidden">
        <div className="bg-gradient-to-r from-diab-600 to-diab-700 px-6 py-4">
          <h3 className="text-white font-display font-bold text-lg flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" /> Résultats de l'Analyse
          </h3>
        </div>
        <div className="p-6 space-y-5">
          {/* Status */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-medical-muted w-24">Statut</span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-sm font-semibold">{statut}</span>
          </div>
          {/* Diagnostic */}
          {diagnostic && (
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-medical-muted w-24">Diagnostic</span>
              <span className={`px-4 py-1.5 rounded-full text-sm font-bold border ${getDiagnosticColor(diagnostic)}`}>{diagnostic}</span>
            </div>
          )}
          {/* Conseil */}
          {conseil && (
            <div className="bg-gradient-to-r from-emerald-50 to-diab-50 rounded-xl p-5 border border-emerald-200/50">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span className="font-semibold text-emerald-700 text-sm">Conseil Nutritionnel</span>
              </div>
              <div className="text-medical-text text-sm leading-relaxed markdown-content">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{conseil}</ReactMarkdown>
              </div>
            </div>
          )}
          {/* Raw JSON (collapsible) */}
          <details className="group">
            <summary className="cursor-pointer text-xs text-medical-muted hover:text-diab-600 font-medium flex items-center gap-1">
              <span className="group-open:rotate-90 transition-transform">▶</span> Voir les données brutes
            </summary>
            <pre className="mt-2 bg-gray-50 rounded-xl p-4 text-xs text-medical-muted overflow-auto max-h-64 border">
              {JSON.stringify(data, null, 2)}
            </pre>
          </details>
        </div>
      </div>
    </div>
  );
}
