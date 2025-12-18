import { sendVerificationCode } from '@/lib/email';
import prisma from '@/lib/prisma';
import { generateVerificationCode } from '@/lib/utils';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();
    
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json(
        { success: false, error: '请输入有效的邮箱地址' },
        { status: 400 }
      );
    }
    
    // 检查是否在1分钟内已发送过验证码
    const recentCode = await prisma.verificationCode.findFirst({
      where: {
        email,
        createdAt: {
          gte: new Date(Date.now() - 60 * 1000),
        },
      },
    });
    
    if (recentCode) {
      return Response.json(
        { success: false, error: '请求过于频繁，请稍后再试' },
        { status: 429 }
      );
    }
    
    // 生成验证码
    const code = generateVerificationCode();
    
    // 保存到数据库
    await prisma.verificationCode.create({
      data: {
        email,
        code,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5分钟有效
      },
    });
    
    // 发送邮件
    const sent = await sendVerificationCode(email, code);
    
    if (!sent) {
      // 开发环境下，即使邮件发送失败也返回成功（便于测试）
      if (process.env.NODE_ENV === 'development') {
        console.log(`[DEV] Verification code for ${email}: ${code}`);
        return Response.json({
          success: true,
          message: '验证码已发送',
          dev_code: code, // 仅开发环境返回
        });
      }
      
      return Response.json(
        { success: false, error: '邮件发送失败，请稍后再试' },
        { status: 500 }
      );
    }
    
    return Response.json({
      success: true,
      message: '验证码已发送到您的邮箱',
    });
  } catch (error) {
    console.error('Send code error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

