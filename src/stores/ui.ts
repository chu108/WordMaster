import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UIState {
  // 弹窗状态
  isAuthModalOpen: boolean;
  authModalTab: 'login' | 'register' | 'forgot';
  isImportModalOpen: boolean;
  isExportModalOpen: boolean;
  isNewWordbookModalOpen: boolean;
  
  // 播放设置
  playbackSpeed: number;
  autoPlay: boolean;
  accentType: 'us' | 'uk';
  
  // 主题设置
  theme: 'light' | 'dark' | 'system';
  fontSize: 'small' | 'medium' | 'large';
  
  // 弹窗控制
  openAuthModal: (tab?: 'login' | 'register' | 'forgot') => void;
  closeAuthModal: () => void;
  setAuthModalTab: (tab: 'login' | 'register' | 'forgot') => void;
  
  openImportModal: () => void;
  closeImportModal: () => void;
  
  openExportModal: () => void;
  closeExportModal: () => void;
  
  openNewWordbookModal: () => void;
  closeNewWordbookModal: () => void;
  
  // 设置控制
  setPlaybackSpeed: (speed: number) => void;
  setAutoPlay: (autoPlay: boolean) => void;
  setAccentType: (type: 'us' | 'uk') => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setFontSize: (size: 'small' | 'medium' | 'large') => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      // 初始状态
      isAuthModalOpen: false,
      authModalTab: 'login',
      isImportModalOpen: false,
      isExportModalOpen: false,
      isNewWordbookModalOpen: false,
      
      playbackSpeed: 1.0,
      autoPlay: false,
      accentType: 'us',
      
      theme: 'system',
      fontSize: 'medium',
      
      // 弹窗控制
      openAuthModal: (tab = 'login') => set({ 
        isAuthModalOpen: true, 
        authModalTab: tab 
      }),
      closeAuthModal: () => set({ isAuthModalOpen: false }),
      setAuthModalTab: (tab) => set({ authModalTab: tab }),
      
      openImportModal: () => set({ isImportModalOpen: true }),
      closeImportModal: () => set({ isImportModalOpen: false }),
      
      openExportModal: () => set({ isExportModalOpen: true }),
      closeExportModal: () => set({ isExportModalOpen: false }),
      
      openNewWordbookModal: () => set({ isNewWordbookModalOpen: true }),
      closeNewWordbookModal: () => set({ isNewWordbookModalOpen: false }),
      
      // 设置控制
      setPlaybackSpeed: (playbackSpeed) => set({ playbackSpeed }),
      setAutoPlay: (autoPlay) => set({ autoPlay }),
      setAccentType: (accentType) => set({ accentType }),
      setTheme: (theme) => set({ theme }),
      setFontSize: (fontSize) => set({ fontSize }),
    }),
    {
      name: 'wordmaster-ui',
      partialize: (state) => ({
        playbackSpeed: state.playbackSpeed,
        autoPlay: state.autoPlay,
        accentType: state.accentType,
        theme: state.theme,
        fontSize: state.fontSize,
      }),
    }
  )
);

