import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, X, Info } from 'lucide-react';

export function ToastContainer({ toasts, onRemove }) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-sm">
      {toasts.map(toast => (
        <Toast key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
}

function Toast({ toast, onRemove }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setExiting(true);
      setTimeout(() => onRemove(toast.id), 300);
    }, 4700);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  const config = {
    success: {
      icon: CheckCircle2,
      bg: 'bg-emerald-50 border-emerald-200',
      iconColor: 'text-emerald-500',
      textColor: 'text-emerald-800',
    },
    error: {
      icon: AlertTriangle,
      bg: 'bg-red-50 border-red-200',
      iconColor: 'text-red-500',
      textColor: 'text-red-800',
    },
    info: {
      icon: Info,
      bg: 'bg-diab-50 border-diab-200',
      iconColor: 'text-diab-500',
      textColor: 'text-diab-800',
    },
  }[toast.type] || {
    icon: Info,
    bg: 'bg-diab-50 border-diab-200',
    iconColor: 'text-diab-500',
    textColor: 'text-diab-800',
  };

  const Icon = config.icon;

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg ${config.bg} ${
        exiting ? 'animate-toast-out' : 'animate-toast-in'
      }`}
    >
      <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${config.iconColor}`} />
      <p className={`text-sm font-medium flex-1 ${config.textColor}`}>{toast.message}</p>
      <button
        onClick={() => { setExiting(true); setTimeout(() => onRemove(toast.id), 300); }}
        className="p-0.5 rounded hover:bg-black/5 transition-colors"
      >
        <X className="w-4 h-4 text-gray-400" />
      </button>
    </div>
  );
}
