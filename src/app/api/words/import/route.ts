import { getAuthUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { NextRequest } from 'next/server';

// 批量导入单词
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return Response.json(
        { success: false, error: '请先登录' },
        { status: 401 }
      );
    }
    
    const { words, wordbookId } = await request.json();
    
    if (!words || !Array.isArray(words) || words.length === 0) {
      return Response.json(
        { success: false, error: '请提供要导入的单词列表' },
        { status: 400 }
      );
    }
    
    if (words.length > 1000) {
      return Response.json(
        { success: false, error: '每次最多导入1000个单词' },
        { status: 400 }
      );
    }
    
    // 如果没有指定单词本，使用默认单词本
    let targetWordbookId = wordbookId;
    
    if (!targetWordbookId) {
      const defaultWordbook = await prisma.wordbook.findFirst({
        where: {
          userId: user.id,
          isDefault: true,
        },
      });
      
      if (!defaultWordbook) {
        return Response.json(
          { success: false, error: '请先创建单词本' },
          { status: 400 }
        );
      }
      
      targetWordbookId = defaultWordbook.id;
    }
    
    // 获取已存在的单词
    const existingWords = await prisma.word.findMany({
      where: {
        userId: user.id,
        wordbookId: targetWordbookId,
        word: {
          in: words.map((w: string) => w.toLowerCase().trim()),
        },
      },
      select: { word: true },
    });
    
    const existingWordSet = new Set(existingWords.map((w: { word: string }) => w.word));
    
    // 过滤出新单词
    const newWords = words
      .map((w: string) => w.toLowerCase().trim())
      .filter((w: string) => w && !existingWordSet.has(w));
    
    // 去重
    const uniqueNewWords = [...new Set(newWords)];
    
    // 批量创建
    if (uniqueNewWords.length > 0) {
      await prisma.word.createMany({
        data: uniqueNewWords.map((word) => ({
          word,
          userId: user.id,
          wordbookId: targetWordbookId,
          isQueried: false,
        })),
      });
    }
    
    const skippedWords = (words as string[]).filter((w: string) => 
      existingWordSet.has(w.toLowerCase().trim())
    );
    
    return Response.json({
      success: true,
      data: {
        total: words.length,
        success: uniqueNewWords.length,
        skipped: skippedWords.length,
        skippedWords: skippedWords.slice(0, 10), // 只返回前10个跳过的单词
      },
    });
  } catch (error) {
    console.error('Import words error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

