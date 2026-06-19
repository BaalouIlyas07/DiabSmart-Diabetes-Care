// ============================================
// DiabSmart — Configuration
// Remplacez ces URLs par vos webhooks n8n réels
// ============================================

export const API_CONFIG = {
  // Le proxy Vite redirige /api/n8n/* → http://localhost:5678/*
  //
  // ⚠️ Le toggle du workflow doit être ON (vert) dans n8n !
  // Si vous testez : remplacez 'webhook' par 'webhook-test'
  //                  et cliquez "Listen for test event" sur le nœud Webhook

  // POST multipart/form-data (upload d'analyse)
  WEBHOOK_SUBMIT: '/api/n8n/webhook/diab/smartt',

  // POST application/json (chat assistant)
  WEBHOOK_CHAT: '/api/n8n/webhook/diab/chat',

  // POST application/json (connexion utilisateur)
  WEBHOOK_LOGIN: '/api/n8n/webhook/diab/login',

  // POST application/json (création de compte)
  WEBHOOK_REGISTER: '/api/n8n/webhook/diab/register',

  // POST application/json (historique du chat)
  WEBHOOK_CHAT_HISTORY: '/api/n8n/webhook/diab/chat-history',

  // POST application/json (dashboard — historique des analyses)
  WEBHOOK_DASHBOARD: '/api/n8n/webhook/diab/dashboard',
};
