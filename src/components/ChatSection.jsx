import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Send, Bot, User, Loader2, Plus, MessageSquare, Clock, PanelLeftOpen, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import axios from 'axios';
import { API_CONFIG } from '../config';
import { useAuth } from './AuthContext';

// ============================================
// DiabSmart — Section Chat (Architecture ChatGPT)
// Sidebar (sessions groupées) + Main Chat
// ============================================

// ──────────────────────────────────────────────
// Utilitaire : regroupe le tableau plat par session_id
// ──────────────────────────────────────────────
function groupHistoryBySession(historyData, sanitize) {
  if (!Array.isArray(historyData) || historyData.length === 0) return [];

  const sessionMap = new Map();

  historyData.forEach(item => {
    const sid = item.session_id || 'default';

    if (!sessionMap.has(sid)) {
      sessionMap.set(sid, {
        sessionId: sid,
        date: null,
        title: '',
        messages: [],
      });
    }

    const session = sessionMap.get(sid);

    // Ajouter le message du patient
    if (item.message_patient) {
      const cleaned = sanitize(item.message_patient);
      // Le titre = le tout premier message_patient de la session
      if (!session.title) {
        session.title = cleaned.length > 50 ? cleaned.substring(0, 50) + '…' : cleaned;
      }
      session.messages.push({ role: 'user', content: cleaned });
    }

    // Ajouter la réponse IA
    if (item.reponse_ia) {
      session.messages.push({ role: 'ai', content: sanitize(item.reponse_ia) });
    }

    // Garder la date la plus récente de la session
    if (item.date_message) {
      session.date = item.date_message;
    }
  });

  // Convertir la Map en tableau, trié du plus récent au plus ancien
  return [...sessionMap.values()].sort((a, b) => {
    if (!a.date && !b.date) return 0;
    if (!a.date) return 1;
    if (!b.date) return -1;
    return new Date(b.date) - new Date(a.date);
  });
}

// ──────────────────────────────────────────────
// Utilitaire : regrouper les sessions par catégorie de date
// ──────────────────────────────────────────────
function categorizeSessions(sessions) {
  if (sessions.length === 0) return [];

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);
  const monthAgo = new Date(today);
  monthAgo.setDate(monthAgo.getDate() - 30);

  const categories = [
    { label: "Aujourd'hui", items: [] },
    { label: 'Hier', items: [] },
    { label: '7 derniers jours', items: [] },
    { label: '30 derniers jours', items: [] },
    { label: 'Plus ancien', items: [] },
  ];

  let hasAnyDate = false;

  sessions.forEach(s => {
    if (s.date) {
      hasAnyDate = true;
      const d = new Date(s.date);
      if (d >= today) categories[0].items.push(s);
      else if (d >= yesterday) categories[1].items.push(s);
      else if (d >= weekAgo) categories[2].items.push(s);
      else if (d >= monthAgo) categories[3].items.push(s);
      else categories[4].items.push(s);
    } else {
      categories[4].items.push(s);
    }
  });

  // Si aucune date trouvée, renvoyer une seule catégorie
  if (!hasAnyDate) {
    return [{ label: 'Conversations', items: sessions }];
  }

  return categories.filter(c => c.items.length > 0);
}

// ============================================
// Composant principal
// ============================================
export function ChatSection({ addToast }) {
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sessions groupées par session_id
  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const userName = user?.nom || 'Utilisateur';
  const userEmail = user?.email || '';
  const isGuest = user?.role === 'guest';

  // ── Nettoyage des templates n8n ──
  const sanitize = (text) => {
    if (!text || typeof text !== 'string') return text;
    return text
      .replace(/\{\{\s*\$json\.nom\s*\}\}/gi, userName)
      .replace(/\{\{\s*\$json\.name\s*\}\}/gi, userName)
      .replace(/\{\{\s*\$json\.email\s*\}\}/gi, userEmail)
      .replace(/\{\{\s*\$\([^)]*\)\.[^}]*\.nom\s*\}\}/gi, userName)
      .replace(/\{\{\s*\$\([^)]*\)\.[^}]*\.email\s*\}\}/gi, userEmail)
      .replace(/\{\{\s*\$json\.[a-zA-Z_]+\s*\}\}/g, '')
      .replace(/\{\{\s*\$\([^)]*\)\.[^}]*\}\}/g, '');
  };

  // ── Message de bienvenue ──
  const getWelcomeMessage = () => {
    if (isGuest) {
      return {
        role: 'ai',
        content: `Bonjour **${userName}** ! 👋 Je suis l'assistant médical DiabSmart. Comment puis-je vous aider aujourd'hui ?\n\nVous pouvez me poser des questions sur :\n\n📊 Vos résultats d'analyse\n💊 Vos traitements\n🥗 Conseils nutritionnels\n🏃 Mode de vie et activité physique`,
      };
    }
    return {
      role: 'ai',
      content: `Bonjour **${userName}** ! 👋 Je suis l'assistant médical DiabSmart.${userEmail ? ` Je suis connecté à votre dossier (**${userEmail}**).` : ''}\n\nComment puis-je vous aider aujourd'hui ?\n\nVous pouvez me poser des questions sur :\n\n📊 Vos résultats d'analyse\n💊 Vos traitements\n🥗 Conseils nutritionnels\n🏃 Mode de vie et activité physique`,
    };
  };

  // ── Auto-scroll ──
  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => { scrollToBottom(); }, [messages, loading]);

  // ── Sessions groupées par date (pour la sidebar) ──
  const categorized = useMemo(() => categorizeSessions(sessions), [sessions]);

  // ══════════════════════════════════════════════
  // Chargement initial de l'historique
  // ══════════════════════════════════════════════
  useEffect(() => {
    const fetchHistory = async () => {
      if (initialized || !user?.email) return;

      try {
        const response = await axios.post(API_CONFIG.WEBHOOK_CHAT_HISTORY, {
          email: user.email,
        });

        const rawHistory = response.data;

        if (Array.isArray(rawHistory) && rawHistory.length > 0) {
          const grouped = groupHistoryBySession(rawHistory, sanitize);
          setSessions(grouped);
        }

        // Par défaut, commencer une nouvelle discussion à l'ouverture
        setMessages([getWelcomeMessage()]);
        setCurrentSessionId(null);
      } catch (err) {
        console.error("Erreur lors de la récupération de l'historique:", err);
        setMessages([getWelcomeMessage()]);
        setCurrentSessionId(null);
      } finally {
        setInitialized(true);
      }
    };

    fetchHistory();
  }, [initialized, user]);

  // Initialiser les invités directement
  useEffect(() => {
    if (!initialized && user && isGuest) {
      setMessages([getWelcomeMessage()]);
      setCurrentSessionId(null);
      setInitialized(true);
    }
  }, [initialized, user, isGuest]);

  // ══════════════════════════════════════════════
  // Actions
  // ══════════════════════════════════════════════

  // ── Nouvelle discussion ──
  const handleNewDiscussion = () => {
    setMessages([getWelcomeMessage()]);
    setCurrentSessionId(null);
    setSidebarOpen(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  // ── Clic sur une session dans la sidebar ──
  const handleSelectSession = (session) => {
    setCurrentSessionId(session.sessionId);
    setMessages(session.messages);
    setSidebarOpen(false);
  };

  // ── Envoi de message ──
  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    const hasUploaded = isGuest
      ? sessionStorage.getItem(`diabsmart_analysis_uploaded_${userEmail}`) === 'true'
      : localStorage.getItem(`diabsmart_analysis_uploaded_${userEmail}`) === 'true';
    const hasHistory = sessions.length > 0;

    // Pour l'invité : doit toujours uploader avant de parler au chat
    if (isGuest && !hasUploaded) {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          role: 'ai',
          content: `⚠️ En tant qu'invité, vous devez toujours uploader votre analyse médicale dans l'onglet Analyse avant de pouvoir parler au chat.`
        }]);
        setLoading(false);
      }, 1000);
      return;
    }

    // Pour l'utilisateur connecté : peut parler s'il a déjà uploadé OU s'il a un historique
    if (!isGuest && !hasUploaded && !hasHistory) {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          role: 'ai',
          content: `⚠️ Veuillez d'abord uploader votre analyse médicale dans l'onglet Analyse pour lancer votre première discussion avec l'assistant.`
        }]);
        setLoading(false);
      }, 1000);
      return;
    }

    try {
      const response = await axios.post(API_CONFIG.WEBHOOK_CHAT, {
        email: user?.email,
        message: userMsg,
        // Réutiliser le session_id actuel pour continuer la même session côté n8n
        ...(currentSessionId && { session_id: currentSessionId }),
      }, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000,
      });

      const rawResponse =
        response.data?.reponse ||
        response.data?.response ||
        response.data?.message ||
        JSON.stringify(response.data);

      const aiResponse = sanitize(rawResponse);
      setMessages(prev => [...prev, { role: 'ai', content: aiResponse }]);

      // Mettre à jour le session_id si le backend en renvoie un nouveau
      if (response.data?.session_id) {
        setCurrentSessionId(response.data.session_id);
      }
    } catch (err) {
      const errorMsg = 'Erreur de connexion au serveur médical. Veuillez réessayer.';
      setMessages(prev => [...prev, { role: 'ai', content: `⚠️ ${errorMsg}` }]);
      addToast(errorMsg, 'error');
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  // ══════════════════════════════════════════════
  // RENDER
  // ══════════════════════════════════════════════
  return (
    <div className="max-w-6xl mx-auto px-2 sm:px-4 animate-fade-in-up">
      <div
        className="bg-white rounded-2xl shadow-sm border border-medical-border overflow-hidden flex relative"
        style={{ height: 'calc(100vh - 160px)' }}
      >
        {/* ====== SIDEBAR OVERLAY (mobile) ====== */}
        <div
          className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-30 md:hidden transition-opacity duration-300 ${
            sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          onClick={() => setSidebarOpen(false)}
        />

        <aside
          className={`
            absolute top-0 left-0 h-full z-40
            bg-white
            border-r border-medical-border
            flex flex-col
            transition-all duration-300 ease-in-out
            overflow-x-hidden
            group
            
            /* Mobile */
            w-[280px]
            ${sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
            
            /* Desktop */
            md:translate-x-0 md:w-[68px] hover:md:w-[280px] md:shadow-[1px_0_10px_rgba(0,0,0,0.02)] hover:md:shadow-2xl
          `}
        >
          <div className="px-3 pt-5 pb-3 shrink-0 flex flex-col items-start w-[280px]">
            <div className="flex items-center w-full mb-4 md:pl-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-diab-500 to-emerald-500 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-sm text-medical-text ml-3 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
                DiabSmart
              </span>
              <button
                onClick={() => setSidebarOpen(false)}
                className="md:hidden ml-auto w-8 h-8 rounded-lg hover:bg-black/5 flex items-center justify-center text-medical-muted transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Bouton Nouvelle discussion */}
            <button
              id="btn-new-discussion"
              onClick={handleNewDiscussion}
              className={`flex items-center gap-2.5 p-3 md:p-2 group-hover:md:p-3 rounded-xl border text-sm font-medium transition-all active:scale-[0.98] w-[256px] md:w-[44px] group-hover:md:w-[256px] md:mx-auto group-hover:md:mx-0 overflow-hidden ${
                currentSessionId === null
                  ? 'border-diab-300 bg-diab-50 text-diab-700 shadow-sm'
                  : 'border-medical-border/80 bg-transparent hover:bg-diab-50/50 text-medical-text hover:shadow-sm hover:border-diab-300'
              }`}
            >
              <Plus className="w-5 h-5 md:w-4 md:h-4 shrink-0 text-diab-500 md:ml-1 group-hover:md:ml-0 transition-all" />
              <span className="opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
                Nouvelle discussion
              </span>
            </button>
          </div>

          {/* Liste des sessions */}
          <div className="flex-1 overflow-y-auto px-2 pb-3 chat-scroll w-[280px] opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            {!isGuest && sessions.length > 0 ? (
              categorized.map(({ label, items }) => (
                <div key={label} className="mb-2">
                  <p className="text-[11px] font-semibold text-medical-muted/70 uppercase tracking-wider px-3 py-2">
                    {label}
                  </p>
                  {items.map(session => {
                    const isActive = currentSessionId === session.sessionId;
                    const msgCount = session.messages.filter(m => m.role === 'user').length;
                    return (
                      <button
                        key={session.sessionId}
                        onClick={() => handleSelectSession(session)}
                        title={session.title}
                        className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all mb-0.5 group/btn relative ${
                          isActive
                            ? 'bg-medical-bg shadow-sm border border-diab-200 text-medical-text'
                            : 'text-medical-muted hover:bg-medical-bg/70 hover:text-medical-text border border-transparent'
                        }`}
                      >
                        {/* Barre active */}
                        {isActive && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-diab-500 rounded-r-full" />
                        )}
                        <div className="flex items-start gap-2.5">
                          <MessageSquare
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isActive ? 'text-diab-500' : 'text-medical-muted/40 group-hover/btn:text-medical-muted'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium text-[13px] leading-snug">
                              {session.title || 'Discussion'}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              {session.date && (
                                <span className="text-[11px] text-medical-muted/50 flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {new Date(session.date).toLocaleDateString('fr-FR', {
                                    day: 'numeric',
                                    month: 'short',
                                  })}
                                </span>
                              )}
                              <span className="text-[11px] text-medical-muted/40">
                                {msgCount} msg
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))
            ) : !isGuest ? (
              <div className="flex flex-col items-center justify-center h-full px-4 py-12">
                <div className="w-12 h-12 rounded-xl bg-diab-100/60 flex items-center justify-center mb-3">
                  <MessageSquare className="w-6 h-6 text-diab-300" />
                </div>
                <p className="text-xs text-medical-muted text-center leading-relaxed">
                  Vos conversations passées apparaîtront ici.
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full px-4 py-12">
                <p className="text-xs text-medical-muted text-center leading-relaxed">
                  Connectez-vous pour sauvegarder vos conversations.
                </p>
              </div>
            )}
          </div>

          {/* Footer sidebar */}
          <div className="border-t border-medical-border/50 p-3 shrink-0 bg-transparent w-[280px]">
            <div className="flex items-center gap-2.5 md:pl-1">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-diab-400 to-emerald-400 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0 flex-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <p className="text-xs font-semibold text-medical-text truncate">{userName}</p>
                <p className="text-[11px] text-medical-muted truncate">
                  {isGuest ? 'Invité' : userEmail}
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* ====== MAIN CHAT ====== */}
        <main className="flex-1 flex flex-col min-w-0 md:ml-[68px] relative z-10 bg-medical-bg/30">
          {/* Chat Header (Épuré) */}
          <div className="border-b border-medical-border px-4 sm:px-6 py-3.5 flex items-center gap-3 shrink-0 bg-white/80 backdrop-blur-md">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden w-9 h-9 rounded-lg hover:bg-black/5 flex items-center justify-center text-medical-muted transition-colors shrink-0"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>

            <div className="w-8 h-8 rounded-full bg-diab-100 flex items-center justify-center shrink-0 border border-diab-200">
              <Bot className="w-4 h-4 text-diab-600" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-medical-text font-display font-semibold text-sm sm:text-base">
                Assistant DiabSmart
              </h3>
              <p className="text-medical-muted text-[11px] truncate mt-0.5">
                {userName}
                {!isGuest && ` (${userEmail})`}
                {' • '}
                {isGuest ? 'Invité' : 'Utilisateur'}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-100">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-medium text-emerald-700 hidden sm:inline">Actif</span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 chat-scroll bg-gray-50/50">
            {messages.map((msg, i) => (
              <ChatBubble key={`${currentSessionId || 'new'}-${i}`} message={msg} index={i} />
            ))}
            {loading && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-medical-border p-3 sm:p-4 bg-white shrink-0">
            <form onSubmit={handleSend} className="flex items-center gap-2 sm:gap-3">
              <input
                ref={inputRef}
                id="chat-input"
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Écrivez votre message..."
                disabled={loading}
                className="flex-1 px-4 py-3 rounded-xl border border-medical-border bg-medical-bg/50 text-medical-text placeholder:text-medical-muted/50 focus:outline-none focus:ring-2 focus:ring-diab-500/30 focus:border-diab-500 transition-all disabled:opacity-50 text-sm"
              />
              <button
                id="btn-chat-send"
                type="submit"
                disabled={loading || !input.trim()}
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl btn-gradient flex items-center justify-center text-white shrink-0 disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}

// ============================================
// Sous-composants
// ============================================

function ChatBubble({ message, index }) {
  const isAI = message.role === 'ai';
  return (
    <div
      className={`flex gap-3 animate-fade-in-up ${isAI ? '' : 'justify-end'}`}
      style={{ animationDelay: `${Math.min(index * 0.03, 0.5)}s` }}
    >
      {isAI && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-diab-500 to-emerald-500 flex items-center justify-center shrink-0 mt-1">
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}
      <div className={`max-w-[85%] sm:max-w-[80%] px-4 py-3 ${isAI ? 'chat-bubble-ai' : 'chat-bubble-user'}`}>
        <div className={`text-sm leading-relaxed ${isAI ? 'markdown-content' : ''}`}>
          {isAI ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
          ) : (
            message.content
          )}
        </div>
      </div>
      {!isAI && (
        <div className="w-8 h-8 rounded-full bg-diab-100 flex items-center justify-center shrink-0 mt-1">
          <User className="w-4 h-4 text-diab-600" />
        </div>
      )}
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-3 animate-fade-in-up">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-diab-500 to-emerald-500 flex items-center justify-center shrink-0">
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="chat-bubble-ai px-5 py-4">
        <div className="flex items-center gap-2">
          <div className="typing-indicator flex gap-1.5">
            <span /><span /><span />
          </div>
          <span className="text-xs text-medical-muted ml-1">DiabSmart écrit...</span>
        </div>
      </div>
    </div>
  );
}
