'use client';

import { cn } from '@/lib/utils';

interface SwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
    disabled?: boolean;
}

export function Switch({ checked, onChange, label, disabled }: SwitchProps) {
    return (
        <label className={cn(
            'inline-flex items-center gap-3 cursor-pointer',
            disabled && 'opacity-50 cursor-not-allowed'
        )}>
            <div
                role="switch"
                aria-checked={checked}
                tabIndex={0}
                onClick={() => !disabled && onChange(!checked)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        !disabled && onChange(!checked);
                    }
                }}
                className={cn(
                    'relative w-11 h-6 rounded-full transition-colors duration-200',
                    'focus:outline-none focus:ring-2 focus:ring-emerald-400/50',
                    checked ? 'bg-emerald-500' : 'bg-slate-700'
                )}
            >
                <div
                    className={cn(
                        'absolute top-1 w-4 h-4 rounded-full bg-white shadow-md transition-transform duration-200',
                        checked ? 'translate-x-6' : 'translate-x-1'
                    )}
                />
            </div>
            {label && (
                <span className="text-slate-300">{label}</span>
            )}
        </label>
    );
}

