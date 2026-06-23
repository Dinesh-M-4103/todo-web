import * as React from 'react';
import { useMomentumStore } from '@/store/useMomentumStore';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, Sparkles, Trophy, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export function ToastContainer() {
  const toasts = useMomentumStore((state) => state.toasts);
  const removeToast = useMomentumStore((state) => state.removeToast);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-full max-w-sm px-4 sm:px-0 pointer-events-none">
      {toasts.map((toast) => {
        const Icon = {
          success: CheckCircle2,
          error: AlertCircle,
          warning: AlertTriangle,
          info: Info,
          xp: Sparkles,
          achievement: Trophy
        }[toast.type];

        return (
          <div
            key={toast.id}
            className={cn(
              "flex items-start gap-3 w-full p-4 rounded-xl border shadow-lg pointer-events-auto transition-all duration-300 animate-in slide-in-from-bottom-5",
              {
                "bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/30 dark:border-emerald-900/50 dark:text-emerald-200": toast.type === 'success',
                "bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-950/30 dark:border-rose-900/50 dark:text-rose-200": toast.type === 'error',
                "bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/30 dark:border-amber-900/50 dark:text-amber-200": toast.type === 'warning',
                "bg-blue-50 border-blue-200 text-blue-900 dark:bg-blue-950/30 dark:border-blue-900/50 dark:text-blue-200": toast.type === 'info',
                // XP Gains (Gold)
                "bg-yellow-50 border-yellow-350 text-yellow-950 dark:bg-yellow-950/20 dark:border-yellow-700/50 dark:text-yellow-200 font-bold border-2 animate-bounce": toast.type === 'xp',
                // Achievements Unlocked (Indigo/Purple)
                "bg-purple-50 border-purple-300 text-purple-900 dark:bg-purple-950/30 dark:border-purple-900/50 dark:text-purple-200 font-bold border-2": toast.type === 'achievement',
              }
            )}
            role="alert"
          >
            {Icon && <Icon className="h-5 w-5 shrink-0 mt-0.5" />}
            
            <div className="flex-1">
              <h3 className="text-sm font-semibold">{toast.title}</h3>
              {toast.description && (
                <p className="text-xs mt-1 opacity-90 font-medium">{toast.description}</p>
              )}
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-current opacity-70 hover:opacity-100 transition-opacity"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Close alert</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
