'use client';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toast';
import { wordsApi } from '@/hooks/useApi';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/ui';
import { useWordStore } from '@/stores/word';
import { useState } from 'react';

type ExportScope = 'all' | 'wordbook' | 'favorite';

export function ExportModal() {
    const { isExportModalOpen, closeExportModal } = useUIStore();
    const { wordbooks, currentWordbookId } = useWordStore();
    const { showToast } = useToast();

    const [scope, setScope] = useState<ExportScope>('wordbook');
    const [selectedWordbookId, setSelectedWordbookId] = useState(currentWordbookId || '');
    const [filename, setFilename] = useState(`my_words_${new Date().toISOString().split('T')[0]}`);
    const [isExporting, setIsExporting] = useState(false);

    const handleExport = async () => {
        setIsExporting(true);

        try {
            const res = await wordsApi.exportWords({
                scope,
                wordbookId: scope === 'wordbook' ? selectedWordbookId : undefined,
            });

            if (res.data.success) {
                const words = res.data.data.words;

                if (words.length === 0) {
                    showToast('info', '没有可导出的单词');
                    setIsExporting(false);
                    return;
                }

                // 创建并下载文件
                const content = words.join('\n');
                const blob = new Blob([content], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);

                const a = document.createElement('a');
                a.href = url;
                a.download = `${filename}.txt`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);

                showToast('success', `成功导出 ${words.length} 个单词`);
                closeExportModal();
            }
        } catch {
            showToast('error', '导出失败');
        } finally {
            setIsExporting(false);
        }
    };

    const wordbookOptions = wordbooks.map(wb => ({
        value: wb.id,
        label: `${wb.name} (${wb.wordCount})`
    }));

    const scopeOptions: { value: ExportScope; label: string }[] = [
        { value: 'all', label: '全部单词' },
        { value: 'wordbook', label: '当前单词本' },
        { value: 'favorite', label: '仅收藏的单词' },
    ];

    return (
        <Modal
            isOpen={isExportModalOpen}
            onClose={closeExportModal}
            title="导出单词"
            className="max-w-md"
        >
            <div className="space-y-4">
                {/* 导出范围 */}
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-3">
                        导出范围
                    </label>
                    <div className="space-y-2">
                        {scopeOptions.map((option) => (
                            <label
                                key={option.value}
                                className={cn(
                                    'flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors',
                                    scope === option.value
                                        ? 'bg-emerald-500/10 border border-emerald-500/30'
                                        : 'bg-slate-800/30 border border-transparent hover:bg-slate-800/50'
                                )}
                            >
                                <input
                                    type="radio"
                                    name="scope"
                                    value={option.value}
                                    checked={scope === option.value}
                                    onChange={(e) => setScope(e.target.value as ExportScope)}
                                    className="w-4 h-4 text-emerald-500 border-slate-600 bg-slate-800 focus:ring-emerald-400"
                                />
                                <span className="text-slate-300">{option.label}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* 选择单词本（仅当选择当前单词本时显示） */}
                {scope === 'wordbook' && (
                    <Select
                        label="选择单词本"
                        value={selectedWordbookId}
                        onChange={(e) => setSelectedWordbookId(e.target.value)}
                        options={wordbookOptions}
                    />
                )}

                {/* 文件名 */}
                <Input
                    label="文件名"
                    value={filename}
                    onChange={(e) => setFilename(e.target.value)}
                    placeholder="输入文件名"
                />

                <p className="text-sm text-slate-500">
                    📝 导出格式：TXT，每行一个单词
                </p>

                <div className="flex gap-3 pt-2">
                    <Button variant="ghost" onClick={closeExportModal} className="flex-1">
                        取消
                    </Button>
                    <Button onClick={handleExport} isLoading={isExporting} className="flex-1">
                        导出
                    </Button>
                </div>
            </div>
        </Modal>
    );
}

