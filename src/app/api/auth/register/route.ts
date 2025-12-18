import { signToken } from '@/lib/jwt';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email, code, password } = await request.json();
    
    // 验证输入
    if (!email || !code || !password) {
      return Response.json(
        { success: false, error: '请填写所有必填字段' },
        { status: 400 }
      );
    }
    
    // 验证邮箱格式
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json(
        { success: false, error: '请输入有效的邮箱地址' },
        { status: 400 }
      );
    }
    
    // 验证密码强度
    if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      return Response.json(
        { success: false, error: '密码至少8位，需包含字母和数字' },
        { status: 400 }
      );
    }
    
    // 检查邮箱是否已注册
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });
    
    if (existingUser) {
      return Response.json(
        { success: false, error: '该邮箱已注册' },
        { status: 400 }
      );
    }
    
    // 验证验证码
    const verificationCode = await prisma.verificationCode.findFirst({
      where: {
        email,
        code,
        used: false,
        expiresAt: {
          gte: new Date(),
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    
    if (!verificationCode) {
      return Response.json(
        { success: false, error: '验证码无效或已过期' },
        { status: 400 }
      );
    }
    
    // 标记验证码为已使用
    await prisma.verificationCode.update({
      where: { id: verificationCode.id },
      data: { used: true },
    });
    
    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // 生成头像 URL（使用 DiceBear API）
    const seed = `${email}-${Date.now()}`;
    const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
    
    // 创建用户和默认单词本
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        avatarUrl,
        wordbooks: {
          create: {
            name: '我的单词',
            isDefault: true,
          },
        },
      },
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
    
    // 生成 JWT
    const token = signToken({ userId: user.id, email: user.email });
    
    return Response.json({
      success: true,
      data: {
        user,
        token,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

