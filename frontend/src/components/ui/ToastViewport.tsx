// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useToast } from '../../hooks/useAppContext';

export function ToastViewport() {
  const { toasts, dismissToast } = useToast();

  return (
    <div className="toast-viewport" role="region" aria-label="Notifications" aria-live="polite">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.variant === 'success'
              ? CheckCircle2
              : toast.variant === 'error'
                ? XCircle
                : toast.variant === 'warning'
                  ? AlertTriangle
                  : Info;

          return (
            <motion.div
              key={toast.id}
              className={`toast-item ${toast.variant}`}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
            >
              <Icon size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 600, fontSize: '0.88rem' }}>{toast.title}</p>
                {toast.description ? (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {toast.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-icon btn-xs"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
