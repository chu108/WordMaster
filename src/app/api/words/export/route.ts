import { getAuthUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { NextRequest } from 'next/server';

// 导出单词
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
    const scope = searchParams.get('scope') || 'all'; // all | wordbook | favorite
    const wordbookId = searchParams.get('wordbookId');
    
    let whereClause: Record<string, unknown> = {
      userId: user.id,
    };
    
    if (scope === 'wordbook' && wordbookId) {
      whereClause.wordbookId = wordbookId;
    } else if (scope === 'favorite') {
      whereClause.isFavorite = true;
    }
    
    const words = await prisma.word.findMany({
      where: whereClause,
      select: { word: true },
      orderBy: { createdAt: 'desc' },
    });
    
    const wordList = words.map((w: { word: string }) => w.word);
    
    return Response.json({
      success: true,
      data: { words: wordList },
    });
  } catch (error) {
    console.error('Export words error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

