import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// ============================================
// DiabSmart — Contexte d'Authentification
// Gère le state utilisateur (role, email, nom)
// et persiste les données dans localStorage
// ============================================

const AuthContext = createContext(null);

const STORAGE_KEY = 'diabsmart_user';

/**
 * Charge la session utilisateur depuis localStorage.
 * Retourne null si aucune session n'est enregistrée.
 */
function loadSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Validation minimale
    if (parsed && parsed.role && parsed.email) return parsed;
    return null;
  } catch {
    return null;
  }
}

/**
 * Sauvegarde la session utilisateur dans localStorage.
 */
function saveSession(user) {
  if (user) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadSession());

  // Synchronise localStorage à chaque changement de user
  useEffect(() => {
    saveSession(user);
  }, [user]);

  /**
   * Connexion en tant qu'invité.
   * @param {{ nom: string, email: string }} data
   */
  const loginAsGuest = useCallback(({ nom, email }) => {
    localStorage.removeItem(`diabsmart_analysis_uploaded_${email}`);
    sessionStorage.removeItem(`diabsmart_analysis_uploaded_${email}`);
    setUser({ role: 'guest', nom, email });
  }, []);

  /**
   * Connexion utilisateur (login ou inscription).
   * @param {{ nom: string, email: string }} data
   */
  const loginAsUser = useCallback(({ nom, email }) => {
    setUser({ role: 'user', nom, email });
  }, []);

  /**
   * Déconnexion — efface le state et le localStorage.
   */
  const logout = useCallback(() => {
    if (user?.email) {
      localStorage.removeItem(`diabsmart_analysis_uploaded_${user.email}`);
      sessionStorage.removeItem(`diabsmart_analysis_uploaded_${user.email}`);
    }
    setUser(null);
  }, [user]);

  const value = {
    user,
    isAuthenticated: !!user,
    loginAsGuest,
    loginAsUser,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook pour accéder au contexte d'authentification.
 * @returns {{ user: { role: string, email: string, nom: string } | null, isAuthenticated: boolean, loginAsGuest: Function, loginAsUser: Function, logout: Function }}
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un <AuthProvider>');
  }
  return context;
}
