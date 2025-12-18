import { getAuthUser } from '@/lib/auth';
import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return Response.json(
        { success: false, error: '未登录' },
        { status: 401 }
      );
    }
    
    return Response.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error('Get user error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

