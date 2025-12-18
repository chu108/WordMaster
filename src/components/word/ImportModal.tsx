'use client';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toast';
import { wordsApi } from '@/hooks/useApi';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/ui';
import { useWordStore } from '@/stores/word';
import { CheckCircle, FileText, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';

export function ImportModal() {
    const { isImportModalOpen, closeImportModal } = useUIStore();
    const { wordbooks, currentWordbookId, setLoading } = useWordStore();
    const { showToast } = useToast();

    const [selectedWordbookId, setSelectedWordbookId] = useState(currentWordbookId || '');
    const [file, setFile] = useState<File | null>(null);
    const [isImporting, setIsImporting] = useState(false);
    const [progress, setProgress] = useState(0);
    const [result, setResult] = useState<{
        total: number;
        success: number;
        skipped: number;
        skippedWords: string[];
    } | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            if (!selectedFile.name.endsWith('.txt')) {
                showToast('error', '请选择 TXT 格式的文件');
                return;
            }
            setFile(selectedFile);
            setResult(null);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) {
            if (!droppedFile.name.endsWith('.txt')) {
                showToast('error', '请选择 TXT 格式的文件');
                return;
            }
            setFile(droppedFile);
            setResult(null);
        }
    };

    const handleImport = async () => {
        if (!file) {
            showToast('error', '请先选择文件');
            return;
        }

        setIsImporting(true);
        setProgress(0);

        try {
            // 读取文件内容
            const text = await file.text();
            const words = text
                .split('\n')
                .map(line => line.trim())
                .filter(line => line && /^[a-zA-Z\-']+$/.test(line));

            if (words.length === 0) {
                showToast('error', '文件中没有有效的单词');
                setIsImporting(false);
                return;
            }

            if (words.length > 1000) {
                showToast('error', '每次最多导入1000个单词');
                setIsImporting(false);
                return;
            }

            // 模拟进度
            const progressInterval = setInterval(() => {
                setProgress(p => Math.min(p + 10, 90));
            }, 200);

            // 调用API导入
            const res = await wordsApi.importWords({
                words,
                wordbookId: selectedWordbookId || undefined,
            });

            clearInterval(progressInterval);
            setProgress(100);

            if (res.data.success) {
                setResult(res.data.data);
                showToast('success', `成功导入 ${res.data.data.success} 个单词`);
            }
        } catch (error) {
            showToast('error', '导入失败');
        } finally {
            setIsImporting(false);
        }
    };

    const handleClose = () => {
        closeImportModal();
        setFile(null);
        setResult(null);
        setProgress(0);
    };

    const wordbookOptions = wordbooks.map(wb => ({
        value: wb.id,
        label: `${wb.name} (${wb.wordCount})`
    }));

    return (
        <Modal
            isOpen={isImportModalOpen}
            onClose={handleClose}
            title="批量导入单词"
            className="max-w-md"
        >
            {result ? (
                // 导入结果
                <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/20 flex items-center justify-center">
                        <CheckCircle className="w-8 h-8 text-emerald-400" />
                    </div>

                    <h3 className="text-xl font-semibold text-white mb-4">导入完成</h3>

                    <div className="space-y-2 text-left mb-6 p-4 bg-slate-800/50 rounded-xl">
                        <p className="text-slate-300">
                            总计: <span className="text-white font-medium">{result.total}</span> 个单词
                        </p>
                        <p className="text-emerald-400">
                            ✓ 成功: <span className="font-medium">{result.success}</span> 个
                        </p>
                        {result.skipped > 0 && (
                            <p className="text-yellow-400">
                                ⊘ 跳过: <span className="font-medium">{result.skipped}</span> 个 (已存在)
                            </p>
                        )}
                    </div>

                    {result.skippedWords.length > 0 && (
                        <div className="text-left mb-6">
                            <p className="text-sm text-slate-400 mb-2">跳过的单词:</p>
                            <div className="flex flex-wrap gap-2">
                                {result.skippedWords.map((word, i) => (
                                    <span key={i} className="px-2 py-1 text-sm bg-slate-800 text-slate-300 rounded">
                                        {word}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    <Button onClick={handleClose} className="w-full">
                        关闭
                    </Button>
                </div>
            ) : isImporting ? (
                // 导入进度
                <div className="text-center py-8">
                    <div className="w-full h-2 bg-slate-800 rounded-full mb-4 overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <p className="text-slate-300">正在导入... {progress}%</p>
                </div>
            ) : (
                // 选择文件
                <>
                    <div className="mb-4">
                        <Select
                            label="选择导入到"
                            value={selectedWordbookId}
                            onChange={(e) => setSelectedWordbookId(e.target.value)}
                            options={[
                                { value: '', label: '默认单词本' },
                                ...wordbookOptions
                            ]}
                        />
                    </div>

                    {/* 文件上传区域 */}
                    <div
                        onDrop={handleDrop}
                        onDragOver={(e) => e.preventDefault()}
                        onClick={() => fileInputRef.current?.click()}
                        className={cn(
                            'relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors',
                            file
                                ? 'border-emerald-500 bg-emerald-500/10'
                                : 'border-slate-700 hover:border-slate-600'
                        )}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".txt"
                            onChange={handleFileSelect}
                            className="hidden"
                        />

                        {file ? (
                            <div className="flex items-center justify-center gap-3">
                                <FileText className="w-8 h-8 text-emerald-400" />
                                <div className="text-left">
                                    <p className="text-white font-medium">{file.name}</p>
                                    <p className="text-sm text-slate-400">
                                        {(file.size / 1024).toFixed(1)} KB
                                    </p>
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setFile(null);
                                    }}
                                    className="p-1 hover:bg-slate-700 rounded"
                                >
                                    <X className="w-4 h-4 text-slate-400" />
                                </button>
                            </div>
                        ) : (
                            <>
                                <Upload className="w-12 h-12 text-slate-500 mx-auto mb-3" />
                                <p className="text-slate-300 mb-1">点击或拖拽文件到这里</p>
                                <p className="text-sm text-slate-500">支持 .txt 格式，最多1000个单词</p>
                            </>
                        )}
                    </div>

                    {/* TXT格式说明 */}
                    <div className="mt-4 p-3 bg-slate-800/50 rounded-lg">
                        <p className="text-sm text-slate-400 mb-2">📝 TXT格式说明：每行一个单词</p>
                        <pre className="text-xs text-slate-500 font-mono">
                            hello{'\n'}world{'\n'}pronunciation
                        </pre>
                    </div>

                    <div className="mt-6 flex gap-3">
                        <Button variant="ghost" onClick={handleClose} className="flex-1">
                            取消
                        </Button>
                        <Button onClick={handleImport} disabled={!file} className="flex-1">
                            开始导入
                        </Button>
                    </div>
                </>
            )}
        </Modal>
    );
}

