'use client';

import { useToast } from '@/components/ui/Toast';
import { wordsApi } from '@/hooks/useApi';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth';
import { useUIStore } from '@/stores/ui';
import { useWordStore } from '@/stores/word';
import {
    BookOpen,
    Loader2,
    LogOut,
    Search,
    Settings,
    User
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

export function Header() {
    const { user, isAuthenticated, logout } = useAuthStore();
    const { openAuthModal } = useUIStore();
    const { addWord, updateWord, setSelectedWord, words } = useWordStore();
    const { showToast } = useToast();

    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // 点击外部关闭下拉菜单
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // 搜索单词
    const handleSearch = async () => {
        const word = searchQuery.trim().toLowerCase();
        if (!word) return;

        if (!isAuthenticated) {
            openAuthModal('login');
            return;
        }

        setIsSearching(true);

        try {
            const response = await wordsApi.lookupAndSave({ word });
            const result = response.data;

            if (result.success) {
                const wordData = result.data.word;

                if (result.data.isNew) {
                    addWord(wordData);
                    showToast('success', '单词已添加到单词本');
                } else if (result.data.message) {
                    showToast('info', result.data.message);
                    // 更新现有单词
                    updateWord(wordData.id, wordData);
                }

                setSelectedWord(wordData);
                setSearchQuery('');
            }
        } catch (error: unknown) {
            const err = error as { response?: { data?: { error?: string } } };
            showToast('error', err.response?.data?.error || '查询失败');
        } finally {
            setIsSearching(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    const handleLogout = () => {
        logout();
        setShowDropdown(false);
        showToast('success', '已退出登录');
    };

    return (
        <header className="sticky top-0 z-40 w-full border-b border-slate-800/50 bg-slate-950/80 backdrop-blur-xl">
            <div className="flex items-center justify-between h-16 px-4 md:px-6">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2.5 text-white font-bold text-xl">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/25">
                        <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <span className="hidden sm:block bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                        WordMaster
                    </span>
                </Link>

                {/* 搜索框 */}
                <div className="flex-1 max-w-xl mx-4">
                    <div className="relative">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="输入英文单词查询..."
                            className={cn(
                                'w-full pl-11 pr-4 py-2.5 rounded-xl',
                                'bg-slate-800/50 border border-slate-700/50',
                                'text-white placeholder:text-slate-500',
                                'focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400',
                                'transition-all duration-200'
                            )}
                        />
                        <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
                            {isSearching ? (
                                <Loader2 className="w-5 h-5 text-emerald-400 animate-spin" />
                            ) : (
                                <Search className="w-5 h-5 text-slate-400" />
                            )}
                        </div>
                    </div>
                </div>

                {/* 用户区域 */}
                <div className="flex items-center gap-3">
                    {isAuthenticated && user ? (
                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setShowDropdown(!showDropdown)}
                                className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-800 transition-colors"
                            >
                                <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-emerald-400/50">
                                    {user.avatarUrl ? (
                                        <Image
                                            src={user.avatarUrl}
                                            alt="Avatar"
                                            width={36}
                                            height={36}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-emerald-500 flex items-center justify-center text-white font-bold">
                                            {user.email[0].toUpperCase()}
                                        </div>
                                    )}
                                </div>
                            </button>

                            {/* 下拉菜单 */}
                            {showDropdown && (
                                <div className="absolute right-0 mt-2 w-48 py-2 bg-slate-800 border border-slate-700 rounded-xl shadow-xl animate-in fade-in slide-in-from-top-2 duration-200">
                                    <div className="px-4 py-2 border-b border-slate-700">
                                        <p className="text-sm text-white truncate">{user.email}</p>
                                    </div>

                                    <Link
                                        href="/settings"
                                        onClick={() => setShowDropdown(false)}
                                        className="flex items-center gap-2.5 px-4 py-2.5 text-slate-300 hover:text-white hover:bg-slate-700/50 transition-colors"
                                    >
                                        <User className="w-4 h-4" />
                                        <span>个人中心</span>
                                    </Link>

                                    <Link
                                        href="/settings"
                                        onClick={() => setShowDropdown(false)}
                                        className="flex items-center gap-2.5 px-4 py-2.5 text-slate-300 hover:text-white hover:bg-slate-700/50 transition-colors"
                                    >
                                        <Settings className="w-4 h-4" />
                                        <span>设置</span>
                                    </Link>

                                    <div className="my-1 border-t border-slate-700" />

                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center gap-2.5 w-full px-4 py-2.5 text-red-400 hover:text-red-300 hover:bg-slate-700/50 transition-colors"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        <span>退出登录</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button
                            onClick={() => openAuthModal('login')}
                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-medium hover:from-emerald-600 hover:to-teal-600 transition-all shadow-lg shadow-emerald-500/25"
                        >
                            登录 / 注册
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
}

