import axios from 'axios';

const DICTIONARY_API_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en';

export interface DictionaryPhonetic {
  text?: string;
  audio?: string;
  sourceUrl?: string;
}

export interface DictionaryDefinition {
  definition: string;
  example?: string;
  synonyms?: string[];
  antonyms?: string[];
}

export interface DictionaryMeaning {
  partOfSpeech: string;
  definitions: DictionaryDefinition[];
}

export interface DictionaryEntry {
  word: string;
  phonetic?: string;
  phonetics: DictionaryPhonetic[];
  meanings: DictionaryMeaning[];
  sourceUrls?: string[];
}

export interface WordDetails {
  word: string;
  phonetic: string | null;
  phoneticUs: string | null;
  phoneticUk: string | null;
  audioUs: string | null;
  audioUk: string | null;
  definitions: Array<{
    partOfSpeech: string;
    definition: string;
  }>;
  examples: string[];
}

export async function lookupWord(word: string): Promise<WordDetails | null> {
  try {
    const response = await axios.get<DictionaryEntry[]>(
      `${DICTIONARY_API_URL}/${encodeURIComponent(word.trim().toLowerCase())}`
    );
    
    const entry = response.data[0];
    if (!entry) return null;
    
    // 提取音标和音频
    let phoneticUs: string | null = null;
    let phoneticUk: string | null = null;
    let audioUs: string | null = null;
    let audioUk: string | null = null;
    
    for (const phonetic of entry.phonetics) {
      if (phonetic.audio) {
        if (phonetic.audio.includes('-us')) {
          phoneticUs = phonetic.text || null;
          audioUs = phonetic.audio;
        } else if (phonetic.audio.includes('-uk') || phonetic.audio.includes('-gb')) {
          phoneticUk = phonetic.text || null;
          audioUk = phonetic.audio;
        } else if (!audioUs) {
          // 默认作为美式发音
          phoneticUs = phonetic.text || null;
          audioUs = phonetic.audio;
        }
      }
    }
    
    // 如果没有找到带音频的音标，使用第一个有文本的音标
    if (!phoneticUs && !phoneticUk) {
      for (const phonetic of entry.phonetics) {
        if (phonetic.text) {
          phoneticUs = phonetic.text;
          break;
        }
      }
    }
    
    // 提取释义
    const definitions: Array<{ partOfSpeech: string; definition: string }> = [];
    const examples: string[] = [];
    
    for (const meaning of entry.meanings) {
      for (const def of meaning.definitions) {
        definitions.push({
          partOfSpeech: meaning.partOfSpeech,
          definition: def.definition,
        });
        if (def.example) {
          examples.push(def.example);
        }
      }
    }
    
    return {
      word: entry.word,
      phonetic: entry.phonetic || phoneticUs || phoneticUk,
      phoneticUs,
      phoneticUk,
      audioUs,
      audioUk,
      definitions,
      examples,
    };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

