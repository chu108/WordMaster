import { signToken } from '@/lib/jwt';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION = 10 * 60 * 1000; // 10分钟

export async function POST(request: NextRequest) {
  try {
    const { email, password, rememberMe } = await request.json();
    
    // 验证输入
    if (!email || !password) {
      return Response.json(
        { success: false, error: '请输入邮箱和密码' },
        { status: 400 }
      );
    }
    
    // 查找用户
    const user = await prisma.user.findUnique({
      where: { email },
    });
    
    if (!user) {
      return Response.json(
        { success: false, error: '该邮箱未注册' },
        { status: 400 }
      );
    }
    
    // 检查账号是否被锁定
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingMinutes = Math.ceil(
        (user.lockedUntil.getTime() - Date.now()) / 60000
      );
      return Response.json(
        { 
          success: false, 
          error: `登录失败次数过多，请${remainingMinutes}分钟后再试` 
        },
        { status: 429 }
      );
    }
    
    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      // 增加登录失败次数
      const loginAttempts = user.loginAttempts + 1;
      const shouldLock = loginAttempts >= MAX_LOGIN_ATTEMPTS;
      
      await prisma.user.update({
        where: { id: user.id },
        data: {
          loginAttempts,
          lockedUntil: shouldLock ? new Date(Date.now() + LOCK_DURATION) : null,
        },
      });
      
      if (shouldLock) {
        return Response.json(
          { success: false, error: '登录失败次数过多，请10分钟后再试' },
          { status: 429 }
        );
      }
      
      const remainingAttempts = MAX_LOGIN_ATTEMPTS - loginAttempts;
      return Response.json(
        { success: false, error: `密码错误，还可尝试${remainingAttempts}次` },
        { status: 400 }
      );
    }
    
    // 重置登录失败次数
    await prisma.user.update({
      where: { id: user.id },
      data: {
        loginAttempts: 0,
        lockedUntil: null,
      },
    });
    
    // 生成 JWT（记住我则30天，否则7天）
    const expiresIn = rememberMe ? '30d' : '7d';
    const token = signToken({ userId: user.id, email: user.email }, expiresIn);
    
    return Response.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          avatarUrl: user.avatarUrl,
          playbackSpeed: user.playbackSpeed,
          autoPlay: user.autoPlay,
          accentType: user.accentType,
          theme: user.theme,
          fontSize: user.fontSize,
          mustChangePassword: user.mustChangePassword,
        },
        token,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

