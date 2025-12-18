import { getAuthUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { NextRequest } from 'next/server';

// 获取单词本详情
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return Response.json(
        { success: false, error: '请先登录' },
        { status: 401 }
      );
    }
    
    const { id } = await params;
    
    const wordbook = await prisma.wordbook.findFirst({
      where: {
        id,
        userId: user.id,
      },
      include: {
        _count: {
          select: { words: true },
        },
      },
    });
    
    if (!wordbook) {
      return Response.json(
        { success: false, error: '单词本不存在' },
        { status: 404 }
      );
    }
    
    return Response.json({
      success: true,
      data: {
        wordbook: {
          id: wordbook.id,
          name: wordbook.name,
          description: wordbook.description,
          isDefault: wordbook.isDefault,
          wordCount: wordbook._count.words,
          createdAt: wordbook.createdAt.toISOString(),
          updatedAt: wordbook.updatedAt.toISOString(),
        },
      },
    });
  } catch (error) {
    console.error('Get wordbook error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

// 更新单词本
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return Response.json(
        { success: false, error: '请先登录' },
        { status: 401 }
      );
    }
    
    const { id } = await params;
    const { name, description } = await request.json();
    
    // 确认单词本属于当前用户
    const existing = await prisma.wordbook.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });
    
    if (!existing) {
      return Response.json(
        { success: false, error: '单词本不存在' },
        { status: 404 }
      );
    }
    
    // 检查名称是否重复
    if (name && name.trim() !== existing.name) {
      const duplicate = await prisma.wordbook.findFirst({
        where: {
          userId: user.id,
          name: name.trim(),
          id: { not: id },
        },
      });
      
      if (duplicate) {
        return Response.json(
          { success: false, error: '单词本名称已存在' },
          { status: 400 }
        );
      }
    }
    
    const wordbook = await prisma.wordbook.update({
      where: { id },
      data: {
        ...(name && { name: name.trim() }),
        ...(description !== undefined && { description: description?.trim() || null }),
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
          createdAt: wordbook.createdAt.toISOString(),
          updatedAt: wordbook.updatedAt.toISOString(),
        },
      },
    });
  } catch (error) {
    console.error('Update wordbook error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

// 删除单词本
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return Response.json(
        { success: false, error: '请先登录' },
        { status: 401 }
      );
    }
    
    const { id } = await params;
    
    // 确认单词本属于当前用户
    const existing = await prisma.wordbook.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });
    
    if (!existing) {
      return Response.json(
        { success: false, error: '单词本不存在' },
        { status: 404 }
      );
    }
    
    // 默认单词本不能删除
    if (existing.isDefault) {
      return Response.json(
        { success: false, error: '默认单词本不能删除' },
        { status: 400 }
      );
    }
    
    await prisma.wordbook.delete({
      where: { id },
    });
    
    return Response.json({
      success: true,
      message: '单词本已删除',
    });
  } catch (error) {
    console.error('Delete wordbook error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

