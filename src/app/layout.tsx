import type { Metadata } from 'next';
import { JetBrains_Mono, Outfit } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'WordMaster - 在线单词学习平台',
  description: '帮助你记录、学习和复习英语单词的在线平台',
  keywords: ['英语学习', '单词', '词汇', '背单词'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${outfit.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased text-white bg-slate-950">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
