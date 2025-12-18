import { sendPasswordReset } from '@/lib/email';
import prisma from '@/lib/prisma';
import { generateRandomPassword } from '@/lib/utils';
import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();
    
    if (!email) {
      return Response.json(
        { success: false, error: '请输入邮箱地址' },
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
    
    // 生成新密码
    const newPassword = generateRandomPassword();
    
    // 加密并更新密码
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        mustChangePassword: true,
        loginAttempts: 0,
        lockedUntil: null,
      },
    });
    
    // 发送邮件
    const sent = await sendPasswordReset(email, newPassword);
    
    if (!sent) {
      // 开发环境下返回新密码
      if (process.env.NODE_ENV === 'development') {
        console.log(`[DEV] New password for ${email}: ${newPassword}`);
        return Response.json({
          success: true,
          message: '新密码已发送到您的邮箱',
          dev_password: newPassword,
        });
      }
      
      return Response.json(
        { success: false, error: '邮件发送失败，请稍后再试' },
        { status: 500 }
      );
    }
    
    return Response.json({
      success: true,
      message: '新密码已发送到您的邮箱，请查收后登录',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

