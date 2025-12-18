import { getAuthUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return Response.json(
        { success: false, error: '请先登录' },
        { status: 401 }
      );
    }
    
    const { oldPassword, newPassword } = await request.json();
    
    if (!oldPassword || !newPassword) {
      return Response.json(
        { success: false, error: '请填写所有字段' },
        { status: 400 }
      );
    }
    
    // 验证新密码强度
    if (newPassword.length < 8 || !/[a-zA-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      return Response.json(
        { success: false, error: '新密码至少8位，需包含字母和数字' },
        { status: 400 }
      );
    }
    
    // 获取完整用户信息（包含密码）
    const fullUser = await prisma.user.findUnique({
      where: { id: user.id },
    });
    
    if (!fullUser) {
      return Response.json(
        { success: false, error: '用户不存在' },
        { status: 404 }
      );
    }
    
    // 验证原密码
    const isPasswordValid = await bcrypt.compare(oldPassword, fullUser.password);
    
    if (!isPasswordValid) {
      return Response.json(
        { success: false, error: '原密码错误' },
        { status: 400 }
      );
    }
    
    // 更新密码
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        mustChangePassword: false,
      },
    });
    
    return Response.json({
      success: true,
      message: '密码修改成功',
    });
  } catch (error) {
    console.error('Change password error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

