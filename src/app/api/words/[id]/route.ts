import { getAuthUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { NextRequest } from 'next/server';

// 获取单词详情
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
    
    const word = await prisma.word.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });
    
    if (!word) {
      return Response.json(
        { success: false, error: '单词不存在' },
        { status: 404 }
      );
    }
    
    return Response.json({
      success: true,
      data: { word },
    });
  } catch (error) {
    console.error('Get word error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

// 更新单词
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
    const updates = await request.json();
    
    // 确认单词属于当前用户
    const existingWord = await prisma.word.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });
    
    if (!existingWord) {
      return Response.json(
        { success: false, error: '单词不存在' },
        { status: 404 }
      );
    }
    
    const word = await prisma.word.update({
      where: { id },
      data: updates,
    });
    
    return Response.json({
      success: true,
      data: { word },
    });
  } catch (error) {
    console.error('Update word error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

// 删除单词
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
    
    // 确认单词属于当前用户
    const existingWord = await prisma.word.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });
    
    if (!existingWord) {
      return Response.json(
        { success: false, error: '单词不存在' },
        { status: 404 }
      );
    }
    
    await prisma.word.delete({
      where: { id },
    });
    
    return Response.json({
      success: true,
      message: '单词已删除',
    });
  } catch (error) {
    console.error('Delete word error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

