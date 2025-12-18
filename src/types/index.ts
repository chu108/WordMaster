// 用户类型
export interface User {
  id: string;
  email: string;
  avatarUrl: string | null;
  playbackSpeed: number;
  autoPlay: boolean;
  accentType: 'us' | 'uk';
  theme: 'light' | 'dark' | 'system';
  fontSize: 'small' | 'medium' | 'large';
  mustChangePassword: boolean;
}

// 单词本类型
export interface Wordbook {
  id: string;
  name: string;
  description: string | null;
  isDefault: boolean;
  wordCount?: number;
  createdAt: string;
  updatedAt: string;
}

// 单词定义类型
export interface WordDefinition {
  partOfSpeech: string;
  definition: string;
}

// 单词类型
export interface Word {
  id: string;
  word: string;
  phonetic: string | null;
  phoneticUs: string | null;
  phoneticUk: string | null;
  audioUs: string | null;
  audioUk: string | null;
  definitions: WordDefinition[] | null;
  examples: string[] | null;
  note: string | null;
  isFavorite: boolean;
  isQueried: boolean;
  wordbookId: string;
  createdAt: string;
  updatedAt: string;
}

// API 响应类型
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 登录响应
export interface LoginResponse {
  user: User;
  token: string;
}

// 注册请求
export interface RegisterRequest {
  email: string;
  code: string;
  password: string;
}

// 登录请求
export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

// 导入结果
export interface ImportResult {
  total: number;
  success: number;
  skipped: number;
  skippedWords: string[];
}

