import { getAuthUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { NextRequest } from 'next/server';

// 获取单词本列表
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return Response.json(
        { success: false, error: '请先登录' },
        { status: 401 }
      );
    }
    
    const wordbooks = await prisma.wordbook.findMany({
      where: { userId: user.id },
      include: {
        _count: {
          select: { words: true },
        },
      },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' },
      ],
    });
    
    // 转换格式
    const result = wordbooks.map((wb: { id: string; name: string; description: string | null; isDefault: boolean; createdAt: Date; updatedAt: Date; _count: { words: number } }) => ({
      id: wb.id,
      name: wb.name,
      description: wb.description,
      isDefault: wb.isDefault,
      wordCount: wb._count.words,
      createdAt: wb.createdAt.toISOString(),
      updatedAt: wb.updatedAt.toISOString(),
    }));
    
    return Response.json({
      success: true,
      data: { wordbooks: result },
    });
  } catch (error) {
    console.error('Get wordbooks error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

// 创建单词本
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return Response.json(
        { success: false, error: '请先登录' },
        { status: 401 }
      );
    }
    
    const { name, description } = await request.json();
    
    if (!name || !name.trim()) {
      return Response.json(
        { success: false, error: '请输入单词本名称' },
        { status: 400 }
      );
    }
    
    // 检查名称是否重复
    const existing = await prisma.wordbook.findFirst({
      where: {
        userId: user.id,
        name: name.trim(),
      },
    });
    
    if (existing) {
      return Response.json(
        { success: false, error: '单词本名称已存在' },
        { status: 400 }
      );
    }
    
    const wordbook = await prisma.wordbook.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        userId: user.id,
      },
    });
    
    return Response.json({
      success: true,
      data: {
        wordbook: {
          id: wordbook.id,
          name: wordbook.name,
          description: wordbook.description,
          isDefault: wordbook.isDefault,
          wordCount: 0,
          createdAt: wordbook.createdAt.toISOString(),
          updatedAt: wordbook.updatedAt.toISOString(),
        },
      },
    });
  } catch (error) {
    console.error('Create wordbook error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

