import { getAuthUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { NextRequest } from 'next/server';

// 获取单词列表
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return Response.json(
        { success: false, error: '请先登录' },
        { status: 401 }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const wordbookId = searchParams.get('wordbookId');
    const favorite = searchParams.get('favorite');
    
    const words = await prisma.word.findMany({
      where: {
        userId: user.id,
        ...(wordbookId && { wordbookId }),
        ...(favorite === 'true' && { isFavorite: true }),
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    
    return Response.json({
      success: true,
      data: { words },
    });
  } catch (error) {
    console.error('Get words error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

// 添加单词
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return Response.json(
        { success: false, error: '请先登录' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { word, wordbookId, ...wordData } = body;
    
    if (!word) {
      return Response.json(
        { success: false, error: '请输入单词' },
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
    
    // 检查单词是否已存在
    const existingWord = await prisma.word.findFirst({
      where: {
        userId: user.id,
        word: word.toLowerCase().trim(),
        wordbookId: targetWordbookId,
      },
    });
    
    if (existingWord) {
      return Response.json(
        { success: false, error: '该单词已存在', data: { word: existingWord } },
        { status: 400 }
      );
    }
    
    // 创建单词
    const newWord = await prisma.word.create({
      data: {
        word: word.toLowerCase().trim(),
        userId: user.id,
        wordbookId: targetWordbookId,
        ...wordData,
      },
    });
    
    return Response.json({
      success: true,
      data: { word: newWord },
    });
  } catch (error) {
    console.error('Add word error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

