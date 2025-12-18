'use client';

import { Header } from '@/components/layout/Header';
import { WordDetail } from '@/components/word/WordDetail';
import { WordList } from '@/components/word/WordList';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 flex overflow-hidden">
        {/* 单词详情区域 */}
        <div className="flex-1 flex flex-col bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
          <WordDetail />
        </div>

        {/* 单词列表侧边栏（在大屏幕显示） */}
        <div className="hidden lg:flex">
          <WordList />
        </div>
      </main>
    </div>
  );
}
