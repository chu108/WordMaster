'use client';

import { useToast } from '@/components/ui/Toast';
import { wordbooksApi, wordsApi } from '@/hooks/useApi';
import { cn, formatDate } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth';
import { useUIStore } from '@/stores/ui';
import { useWordStore } from '@/stores/word';
import type { Word, Wordbook } from '@/types';
import {
    BookOpen,
    ChevronDown,
    Download,
    Loader2,
    Search,
    Star,
    Trash2,
    Upload
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

export function WordList() {
    const {
        words,
        wordbooks,
        currentWordbookId,
        selectedWord,
        searchQuery,
        isLoading,
        setWords,
        setWordbooks,
        setCurrentWordbookId,
        setSelectedWord,
        setSearchQuery,
        removeWord,
        updateWord,
        getFilteredWords,
        setLoading
    } = useWordStore();

    const { openImportModal, openExportModal } = useUIStore();
    const { isAuthenticated } = useAuthStore();
    const { showToast } = useToast();

    const [showWordbookMenu, setShowWordbookMenu] = useState(false);

    // 加载数据
    useEffect(() => {
        if (isAuthenticated) {
            loadData();
        }
    }, [isAuthenticated]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [wordsRes, wordbooksRes] = await Promise.all([
                wordsApi.getWords(),
                wordbooksApi.getWordbooks()
            ]);

            if (wordsRes.data.success) {
                setWords(wordsRes.data.data.words);
            }

            if (wordbooksRes.data.success) {
                setWordbooks(wordbooksRes.data.data.wordbooks);
                // 设置默认单词本
                const defaultWb = wordbooksRes.data.data.wordbooks.find((wb: Wordbook) => wb.isDefault);
                if (defaultWb && !currentWordbookId) {
                    setCurrentWordbookId(defaultWb.id);
                }
            }
        } catch (error) {
            console.error('Load data error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectWord = useCallback(async (word: Word) => {
        setSelectedWord(word);

        // 如果单词未查询过，自动查询
        if (!word.isQueried) {
            try {
                const res = await wordsApi.lookupAndSave({ word: word.word });
                if (res.data.success) {
                    updateWord(word.id, res.data.data.word);
                    setSelectedWord(res.data.data.word);
                }
            } catch {
                // 查询失败静默处理
            }
        }
    }, []);

    const handleToggleFavorite = async (e: React.MouseEvent, word: Word) => {
        e.stopPropagation();
        try {
            const newValue = !word.isFavorite;
            await wordsApi.updateWord(word.id, { isFavorite: newValue });
            updateWord(word.id, { isFavorite: newValue });
        } catch {
            showToast('error', '操作失败');
        }
    };

    const handleDelete = async (e: React.MouseEvent, word: Word) => {
        e.stopPropagation();
        if (!confirm('确定要删除这个单词吗？')) return;

        try {
            await wordsApi.deleteWord(word.id);
            removeWord(word.id);
            if (selectedWord?.id === word.id) {
                setSelectedWord(null);
            }
            showToast('success', '已删除');
        } catch {
            showToast('error', '删除失败');
        }
    };

    const filteredWords = getFilteredWords();
    const currentWordbook = wordbooks.find(wb => wb.id === currentWordbookId);

    if (!isAuthenticated) {
        return (
            <div className="w-80 border-l border-slate-800 bg-slate-900/50 flex flex-col items-center justify-center p-6 text-center">
                <BookOpen className="w-12 h-12 text-slate-600 mb-4" />
                <p className="text-slate-400">登录后查看你的单词本</p>
            </div>
        );
    }

    return (
        <div className="w-80 border-l border-slate-800 bg-slate-900/50 flex flex-col">
            {/* 顶部工具栏 */}
            <div className="p-4 border-b border-slate-800 space-y-3">
                {/* 标题和计数 */}
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-emerald-400" />
                        我的单词本
                    </h2>
                    <span className="px-2 py-0.5 text-sm text-emerald-400 bg-emerald-500/20 rounded-full">
                        {filteredWords.length}
                    </span>
                </div>

                {/* 搜索框 */}
                <div className="relative">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="搜索单词..."
                        className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-800/50 border border-slate-700/50 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/50"
                    />
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                </div>

                {/* 单词本选择和操作 */}
                <div className="flex items-center gap-2">
                    {/* 单词本下拉 */}
                    <div className="relative flex-1">
                        <button
                            onClick={() => setShowWordbookMenu(!showWordbookMenu)}
                            className="w-full flex items-center justify-between px-3 py-2 text-sm bg-slate-800/50 border border-slate-700/50 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors"
                        >
                            <span className="truncate">{currentWordbook?.name || '全部'}</span>
                            <ChevronDown className="w-4 h-4 shrink-0" />
                        </button>

                        {showWordbookMenu && (
                            <div className="absolute top-full left-0 right-0 mt-1 py-1 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-10">
                                <button
                                    onClick={() => {
                                        setCurrentWordbookId(null);
                                        setShowWordbookMenu(false);
                                    }}
                                    className={cn(
                                        'w-full px-3 py-2 text-left text-sm',
                                        !currentWordbookId ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-300 hover:bg-slate-700'
                                    )}
                                >
                                    全部单词
                                </button>
                                {wordbooks.map((wb) => (
                                    <button
                                        key={wb.id}
                                        onClick={() => {
                                            setCurrentWordbookId(wb.id);
                                            setShowWordbookMenu(false);
                                        }}
                                        className={cn(
                                            'w-full px-3 py-2 text-left text-sm',
                                            wb.id === currentWordbookId
                                                ? 'text-emerald-400 bg-emerald-500/10'
                                                : 'text-slate-300 hover:bg-slate-700'
                                        )}
                                    >
                                        {wb.name} ({wb.wordCount})
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* 导入导出按钮 */}
                    <button
                        onClick={openImportModal}
                        className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded-lg transition-colors"
                        title="导入"
                    >
                        <Upload className="w-4 h-4" />
                    </button>
                    <button
                        onClick={openExportModal}
                        className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded-lg transition-colors"
                        title="导出"
                    >
                        <Download className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* 单词列表 */}
            <div className="flex-1 overflow-auto">
                {isLoading ? (
                    <div className="flex items-center justify-center h-32">
                        <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
                    </div>
                ) : filteredWords.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-32 text-slate-500">
                        <p>暂无单词</p>
                        <p className="text-sm mt-1">在上方搜索框输入单词开始学习</p>
                    </div>
                ) : (
                    <div className="p-2 space-y-1">
                        {filteredWords.map((word) => (
                            <div
                                key={word.id}
                                onClick={() => handleSelectWord(word)}
                                className={cn(
                                    'p-3 rounded-xl cursor-pointer transition-all',
                                    'hover:bg-slate-800/70',
                                    selectedWord?.id === word.id
                                        ? 'bg-emerald-500/10 border border-emerald-500/30'
                                        : 'bg-slate-800/30 border border-transparent'
                                )}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-white font-medium truncate">{word.word}</h3>
                                        <p className="text-xs text-slate-500 mt-1">
                                            {formatDate(word.createdAt)}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-1 shrink-0">
                                        <button
                                            onClick={(e) => handleToggleFavorite(e, word)}
                                            className={cn(
                                                'p-1.5 rounded-lg transition-colors',
                                                word.isFavorite
                                                    ? 'text-yellow-400 hover:bg-yellow-500/20'
                                                    : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700'
                                            )}
                                        >
                                            <Star className={cn('w-4 h-4', word.isFavorite && 'fill-current')} />
                                        </button>
                                        <button
                                            onClick={(e) => handleDelete(e, word)}
                                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/20 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

