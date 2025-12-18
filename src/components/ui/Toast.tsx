'use client';

import { cn } from '@/lib/utils';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
    id: string;
    type: ToastType;
    message: string;
}

interface ToastContextValue {
    showToast: (type: ToastType, message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
}

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const showToast = (type: ToastType, message: string) => {
        const id = Math.random().toString(36).slice(2);
        setToasts((prev) => [...prev, { id, type, message }]);
    };

    const removeToast = (id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}

            {/* Toast 容器 */}
            <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
                {toasts.map((toast) => (
                    <ToastItem
                        key={toast.id}
                        toast={toast}
                        onClose={() => removeToast(toast.id)}
                    />
                ))}
            </div>
        </ToastContext.Provider>
    );
}

function ToastItem({ toast, onClose }: { toast: Toast; onClose: () => void }) {
    useEffect(() => {
        const timer = setTimeout(onClose, 4000);
        return () => clearTimeout(timer);
    }, [onClose]);

    const Icon = {
        success: CheckCircle,
        error: AlertCircle,
        info: Info,
    }[toast.type];

    return (
        <div
            className={cn(
                'flex items-center gap-3 min-w-[300px] p-4 rounded-xl shadow-lg',
                'animate-in slide-in-from-right-5 fade-in duration-200',
                'bg-slate-800 border border-slate-700',
            )}
        >
            <Icon
                className={cn(
                    'w-5 h-5 flex-shrink-0',
                    toast.type === 'success' && 'text-emerald-400',
                    toast.type === 'error' && 'text-red-400',
                    toast.type === 'info' && 'text-blue-400',
                )}
            />
            <p className="flex-1 text-sm text-white">{toast.message}</p>
            <button
                onClick={onClose}
                className="p-1 rounded text-slate-400 hover:text-white transition-colors"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    );
}

