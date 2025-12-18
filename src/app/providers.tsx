'use client';

import { AuthModal } from '@/components/auth/AuthModal';
import { ToastProvider } from '@/components/ui/Toast';
import { ExportModal } from '@/components/word/ExportModal';
import { ImportModal } from '@/components/word/ImportModal';
import { useAuthStore } from '@/stores/auth';
import { type ReactNode, useEffect } from 'react';

export function Providers({ children }: { children: ReactNode }) {
    const { setLoading } = useAuthStore();

    // 初始化时完成加载状态
    useEffect(() => {
        setLoading(false);
    }, [setLoading]);

    return (
        <ToastProvider>
            {children}
            <AuthModal />
            <ImportModal />
            <ExportModal />
        </ToastProvider>
    );
}

