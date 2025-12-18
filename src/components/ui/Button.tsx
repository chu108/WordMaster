'use client';

import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { forwardRef, type ButtonHTMLAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', size = 'md', isLoading, disabled, children, ...props }, ref) => {
        return (
            <button
                ref={ref}
                disabled={disabled || isLoading}
                className={cn(
                    'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200',
                    'rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2',
                    'disabled:opacity-50 disabled:cursor-not-allowed',
                    // Variants
                    variant === 'primary' && 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 focus:ring-emerald-400 shadow-lg shadow-emerald-500/25',
                    variant === 'secondary' && 'bg-slate-800 text-white hover:bg-slate-700 focus:ring-slate-500',
                    variant === 'outline' && 'border-2 border-slate-600 text-slate-300 hover:bg-slate-800 focus:ring-slate-500',
                    variant === 'ghost' && 'text-slate-300 hover:bg-slate-800 focus:ring-slate-500',
                    variant === 'danger' && 'bg-red-500 text-white hover:bg-red-600 focus:ring-red-400',
                    // Sizes
                    size === 'sm' && 'px-3 py-1.5 text-sm',
                    size === 'md' && 'px-4 py-2 text-base',
                    size === 'lg' && 'px-6 py-3 text-lg',
                    className
                )}
                {...props}
            >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {children}
            </button>
        );
    }
);

Button.displayName = 'Button';

