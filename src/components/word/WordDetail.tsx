'use client';

import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { wordsApi } from '@/hooks/useApi';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth';
import { useUIStore } from '@/stores/ui';
import { useWordStore } from '@/stores/word';
import type { WordDefinition } from '@/types';
import {
    ChevronDown,
    PenLine,
    Search,
    Star,
    Trash2,
    Volume2
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export function WordDetail() {
    const { selectedWord, updateWord, removeWord, setSelectedWord } = useWordStore();
    const { playbackSpeed, accentType, autoPlay, setPlaybackSpeed } = useUIStore();
    const { isAuthenticated } = useAuthStore();
    const { showToast } = useToast();

    const [isPlaying, setIsPlaying] = useState(false);
    const [editingNote, setEditingNote] = useState(false);
    const [noteText, setNoteText] = useState('');
    const [showSpeedMenu, setShowSpeedMenu] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // 自动播放
    useEffect(() => {
        if (selectedWord && autoPlay && selectedWord.isQueried) {
            playAudio();
        }
    }, [selectedWord?.id]);

    const playAudio = () => {
        if (!selectedWord) return;

        const audioUrl = accentType === 'us' ? selectedWord.audioUs : selectedWord.audioUk;
        if (!audioUrl) {
            // 尝试另一个发音
            const fallbackUrl = accentType === 'us' ? selectedWord.audioUk : selectedWord.audioUs;
            if (!fallbackUrl) {
                showToast('info', '暂无发音');
                return;
            }
            playAudioUrl(fallbackUrl);
            return;
        }

        playAudioUrl(audioUrl);
    };

    const playAudioUrl = (url: string) => {
        if (audioRef.current) {
            audioRef.current.pause();
        }

        const audio = new Audio(url);
        audio.playbackRate = playbackSpeed;
        audioRef.current = audio;

        audio.onplay = () => setIsPlaying(true);
        audio.onended = () => setIsPlaying(false);
        audio.onerror = () => {
            setIsPlaying(false);
            showToast('error', '播放失败');
        };

        audio.play();
    };

    const handleToggleFavorite = async () => {
        if (!selectedWord) return;

        try {
            const newValue = !selectedWord.isFavorite;
            await wordsApi.updateWord(selectedWord.id, { isFavorite: newValue });
            updateWord(selectedWord.id, { isFavorite: newValue });
            showToast('success', newValue ? '已添加到收藏' : '已取消收藏');
        } catch {
            showToast('error', '操作失败');
        }
    };

    const handleDelete = async () => {
        if (!selectedWord) return;

        if (!confirm('确定要删除这个单词吗？')) return;

        try {
            await wordsApi.deleteWord(selectedWord.id);
            removeWord(selectedWord.id);
            setSelectedWord(null);
            showToast('success', '单词已删除');
        } catch {
            showToast('error', '删除失败');
        }
    };

    const handleSaveNote = async () => {
        if (!selectedWord) return;

        try {
            await wordsApi.updateWord(selectedWord.id, { note: noteText });
            updateWord(selectedWord.id, { note: noteText });
            setEditingNote(false);
            showToast('success', '笔记已保存');
        } catch {
            showToast('error', '保存失败');
        }
    };

    const startEditNote = () => {
        setNoteText(selectedWord?.note || '');
        setEditingNote(true);
    };

    // 未选中单词的空状态
    if (!selectedWord) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-20 h-20 rounded-2xl bg-slate-800/50 flex items-center justify-center mb-6">
                    <Search className="w-10 h-10 text-slate-500" />
                </div>
                <h2 className="text-xl font-semibold text-slate-300 mb-2">
                    输入单词开始学习
                </h2>
                <p className="text-slate-500">
                    在上方搜索框输入英文单词，开始你的学习之旅
                </p>
            </div>
        );
    }

    // 未查询过的单词
    if (!selectedWord.isQueried) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <h2 className="text-3xl font-bold text-white mb-4">{selectedWord.word}</h2>
                <p className="text-slate-400 mb-6">点击下方按钮查询单词详情</p>
                <Button onClick={() => {
                    // 触发查询
                    wordsApi.lookupAndSave({ word: selectedWord.word }).then(res => {
                        if (res.data.success) {
                            updateWord(selectedWord.id, res.data.data.word);
                            setSelectedWord(res.data.data.word);
                        }
                    });
                }}>
                    查询详情
                </Button>
            </div>
        );
    }

    const definitions = selectedWord.definitions as WordDefinition[] | null;
    const examples = selectedWord.examples as string[] | null;

    return (
        <div className="flex-1 overflow-auto p-6 md:p-8">
            <div className="max-w-2xl mx-auto">
                {/* 单词标题 */}
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
                    {selectedWord.word}
                </h1>

                {/* 音标和发音 */}
                <div className="space-y-3 mb-8">
                    {/* 美式发音 */}
                    {(selectedWord.phoneticUs || selectedWord.audioUs) && (
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => selectedWord.audioUs && playAudioUrl(selectedWord.audioUs)}
                                disabled={!selectedWord.audioUs}
                                className={cn(
                                    'p-2.5 rounded-xl transition-all',
                                    selectedWord.audioUs
                                        ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                                        : 'bg-slate-800 text-slate-500 cursor-not-allowed',
                                    isPlaying && 'animate-pulse'
                                )}
                            >
                                <Volume2 className="w-5 h-5" />
                            </button>
                            <span className="text-slate-300 font-medium">US</span>
                            <span className="text-slate-400">{selectedWord.phoneticUs || selectedWord.phonetic}</span>
                        </div>
                    )}

                    {/* 英式发音 */}
                    {(selectedWord.phoneticUk || selectedWord.audioUk) && (
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => selectedWord.audioUk && playAudioUrl(selectedWord.audioUk)}
                                disabled={!selectedWord.audioUk}
                                className={cn(
                                    'p-2.5 rounded-xl transition-all',
                                    selectedWord.audioUk
                                        ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30'
                                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                )}
                            >
                                <Volume2 className="w-5 h-5" />
                            </button>
                            <span className="text-slate-300 font-medium">UK</span>
                            <span className="text-slate-400">{selectedWord.phoneticUk || selectedWord.phonetic}</span>
                        </div>
                    )}

                    {/* 播放速度 */}
                    <div className="relative inline-block">
                        <button
                            onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-400 hover:text-slate-300 bg-slate-800/50 rounded-lg transition-colors"
                        >
                            <span>播放速度: {playbackSpeed}x</span>
                            <ChevronDown className="w-4 h-4" />
                        </button>

                        {showSpeedMenu && (
                            <div className="absolute top-full left-0 mt-1 py-1 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-10">
                                {[0.5, 0.75, 1.0, 1.25, 1.5].map((speed) => (
                                    <button
                                        key={speed}
                                        onClick={() => {
                                            setPlaybackSpeed(speed);
                                            setShowSpeedMenu(false);
                                        }}
                                        className={cn(
                                            'block w-full px-4 py-1.5 text-left text-sm',
                                            speed === playbackSpeed
                                                ? 'text-emerald-400 bg-emerald-500/10'
                                                : 'text-slate-300 hover:bg-slate-700'
                                        )}
                                    >
                                        {speed}x
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* 分割线 */}
                <div className="h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent mb-8" />

                {/* 释义 */}
                {definitions && definitions.length > 0 && (
                    <div className="mb-8">
                        <h3 className="flex items-center gap-2 text-lg font-semibold text-white mb-4">
                            <span className="text-xl">📖</span> 释义
                        </h3>
                        <div className="space-y-3">
                            {definitions.map((def, index) => (
                                <div key={index} className="flex gap-3">
                                    <span className="shrink-0 px-2 py-0.5 text-xs font-medium text-emerald-400 bg-emerald-500/20 rounded">
                                        {def.partOfSpeech}
                                    </span>
                                    <p className="text-slate-300">{def.definition}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* 例句 */}
                {examples && examples.length > 0 && (
                    <div className="mb-8">
                        <h3 className="flex items-center gap-2 text-lg font-semibold text-white mb-4">
                            <span className="text-xl">📝</span> 例句
                        </h3>
                        <div className="space-y-3">
                            {examples.slice(0, 3).map((example, index) => (
                                <p key={index} className="text-slate-400 italic pl-4 border-l-2 border-slate-700">
                                    {example}
                                </p>
                            ))}
                        </div>
                    </div>
                )}

                {/* 分割线 */}
                <div className="h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent mb-8" />

                {/* 笔记 */}
                <div className="mb-8">
                    <h3 className="flex items-center gap-2 text-lg font-semibold text-white mb-4">
                        <span className="text-xl">💭</span> 我的笔记
                    </h3>

                    {editingNote ? (
                        <div className="space-y-3">
                            <textarea
                                value={noteText}
                                onChange={(e) => setNoteText(e.target.value)}
                                placeholder="添加你的学习笔记..."
                                className="w-full h-24 px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 resize-none"
                            />
                            <div className="flex gap-2">
                                <Button size="sm" onClick={handleSaveNote}>保存</Button>
                                <Button size="sm" variant="ghost" onClick={() => setEditingNote(false)}>取消</Button>
                            </div>
                        </div>
                    ) : (
                        <div
                            onClick={startEditNote}
                            className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50 cursor-pointer hover:bg-slate-800/50 transition-colors"
                        >
                            {selectedWord.note ? (
                                <p className="text-slate-300 whitespace-pre-wrap">{selectedWord.note}</p>
                            ) : (
                                <p className="text-slate-500">点击添加笔记...</p>
                            )}
                        </div>
                    )}
                </div>

                {/* 操作按钮 */}
                <div className="flex items-center justify-center gap-3">
                    <Button
                        variant={selectedWord.isFavorite ? 'primary' : 'outline'}
                        onClick={handleToggleFavorite}
                    >
                        <Star className={cn('w-4 h-4', selectedWord.isFavorite && 'fill-current')} />
                        {selectedWord.isFavorite ? '已收藏' : '收藏'}
                    </Button>

                    <Button variant="outline" onClick={startEditNote}>
                        <PenLine className="w-4 h-4" />
                        笔记
                    </Button>

                    <Button variant="danger" onClick={handleDelete}>
                        <Trash2 className="w-4 h-4" />
                        删除
                    </Button>
                </div>
            </div>
        </div>
    );
}

