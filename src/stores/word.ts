import type { Word, Wordbook } from '@/types';
import { create } from 'zustand';

interface WordState {
  // 单词列表
  words: Word[];
  wordbooks: Wordbook[];
  currentWordbookId: string | null;
  
  // 当前选中的单词
  selectedWord: Word | null;
  
  // 搜索和筛选
  searchQuery: string;
  showFavoritesOnly: boolean;
  
  // 加载状态
  isLoading: boolean;
  isSearching: boolean;
  
  // 设置
  setWords: (words: Word[]) => void;
  addWord: (word: Word) => void;
  updateWord: (id: string, updates: Partial<Word>) => void;
  removeWord: (id: string) => void;
  
  setWordbooks: (wordbooks: Wordbook[]) => void;
  addWordbook: (wordbook: Wordbook) => void;
  updateWordbook: (id: string, updates: Partial<Wordbook>) => void;
  removeWordbook: (id: string) => void;
  
  setCurrentWordbookId: (id: string | null) => void;
  setSelectedWord: (word: Word | null) => void;
  setSearchQuery: (query: string) => void;
  setShowFavoritesOnly: (show: boolean) => void;
  setLoading: (loading: boolean) => void;
  setSearching: (searching: boolean) => void;
  
  // 获取过滤后的单词列表
  getFilteredWords: () => Word[];
  
  // 重置状态
  reset: () => void;
}

export const useWordStore = create<WordState>((set, get) => ({
  words: [],
  wordbooks: [],
  currentWordbookId: null,
  selectedWord: null,
  searchQuery: '',
  showFavoritesOnly: false,
  isLoading: false,
  isSearching: false,
  
  setWords: (words) => set({ words }),
  
  addWord: (word) => set((state) => ({ 
    words: [word, ...state.words] 
  })),
  
  updateWord: (id, updates) => set((state) => ({
    words: state.words.map((w) => w.id === id ? { ...w, ...updates } : w),
    selectedWord: state.selectedWord?.id === id 
      ? { ...state.selectedWord, ...updates } 
      : state.selectedWord,
  })),
  
  removeWord: (id) => set((state) => ({
    words: state.words.filter((w) => w.id !== id),
    selectedWord: state.selectedWord?.id === id ? null : state.selectedWord,
  })),
  
  setWordbooks: (wordbooks) => set({ wordbooks }),
  
  addWordbook: (wordbook) => set((state) => ({
    wordbooks: [...state.wordbooks, wordbook],
  })),
  
  updateWordbook: (id, updates) => set((state) => ({
    wordbooks: state.wordbooks.map((wb) => 
      wb.id === id ? { ...wb, ...updates } : wb
    ),
  })),
  
  removeWordbook: (id) => set((state) => ({
    wordbooks: state.wordbooks.filter((wb) => wb.id !== id),
    currentWordbookId: state.currentWordbookId === id ? null : state.currentWordbookId,
  })),
  
  setCurrentWordbookId: (id) => set({ currentWordbookId: id }),
  setSelectedWord: (word) => set({ selectedWord: word }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setShowFavoritesOnly: (show) => set({ showFavoritesOnly: show }),
  setLoading: (loading) => set({ isLoading: loading }),
  setSearching: (searching) => set({ isSearching: searching }),
  
  getFilteredWords: () => {
    const { words, currentWordbookId, searchQuery, showFavoritesOnly } = get();
    
    return words.filter((word) => {
      // 按单词本筛选
      if (currentWordbookId && word.wordbookId !== currentWordbookId) {
        return false;
      }
      
      // 按收藏筛选
      if (showFavoritesOnly && !word.isFavorite) {
        return false;
      }
      
      // 按搜索词筛选
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return word.word.toLowerCase().includes(query);
      }
      
      return true;
    });
  },
  
  reset: () => set({
    words: [],
    wordbooks: [],
    currentWordbookId: null,
    selectedWord: null,
    searchQuery: '',
    showFavoritesOnly: false,
    isLoading: false,
    isSearching: false,
  }),
}));

