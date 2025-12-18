import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions): Promise<boolean> {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'WordMaster <noreply@wordmaster.com>',
      to,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
}

export async function sendVerificationCode(email: string, code: string): Promise<boolean> {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">WordMaster 邮箱验证</h2>
      <p>您好，</p>
      <p>您的验证码是：</p>
      <div style="background: #f5f5f5; padding: 20px; text-align: center; margin: 20px 0;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 4px; color: #333;">${code}</span>
      </div>
      <p>验证码有效期为 5 分钟，请尽快使用。</p>
      <p style="color: #999; font-size: 12px;">此邮件由系统自动发送，请勿回复。</p>
    </div>
  `;
  
  return sendEmail({
    to: email,
    subject: 'WordMaster 邮箱验证码',
    html,
  });
}

export async function sendPasswordReset(email: string, newPassword: string): Promise<boolean> {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">WordMaster 密码重置</h2>
      <p>您好，</p>
      <p>您的新密码是：</p>
      <div style="background: #f5f5f5; padding: 20px; text-align: center; margin: 20px 0;">
        <span style="font-size: 24px; font-weight: bold; color: #333;">${newPassword}</span>
      </div>
      <p>请使用此密码登录后，立即前往"个人设置"修改密码。</p>
      <p style="color: #999; font-size: 12px;">此邮件由系统自动发送，请勿回复。</p>
    </div>
  `;
  
  return sendEmail({
    to: email,
    subject: 'WordMaster 密码重置',
    html,
  });
}

