import { NextRequest } from 'next/server';
import { verifyToken } from './jwt';
import prisma from './prisma';

export async function getAuthUser(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  const token = authHeader.substring(7);
  const payload = verifyToken(token);
  
  if (!payload) {
    return null;
  }
  
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      avatarUrl: true,
      playbackSpeed: true,
      autoPlay: true,
      accentType: true,
      theme: true,
      fontSize: true,
      mustChangePassword: true,
    },
  });
  
  return user;
}

export function requireAuth(handler: (request: NextRequest, user: NonNullable<Awaited<ReturnType<typeof getAuthUser>>>) => Promise<Response>) {
  return async (request: NextRequest) => {
    const user = await getAuthUser(request);
    
    if (!user) {
      return Response.json(
        { success: false, error: '请先登录' },
        { status: 401 }
      );
    }
    
    return handler(request, user);
  };
}

export type AuthUser = NonNullable<Awaited<ReturnType<typeof getAuthUser>>>;

