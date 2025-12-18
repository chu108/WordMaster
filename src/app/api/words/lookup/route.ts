import { getAuthUser } from '@/lib/auth';
import { lookupWord } from '@/lib/dictionary';
import prisma from '@/lib/prisma';
import { NextRequest } from 'next/server';

// 查询单词（调用 Free Dictionary API）
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const word = searchParams.get('word');
    
    if (!word) {
      return Response.json(
        { success: false, error: '请输入单词' },
        { status: 400 }
      );
    }
    
    // 查询单词
    const wordDetails = await lookupWord(word);
    
    if (!wordDetails) {
      return Response.json(
        { success: false, error: '未找到该单词' },
        { status: 404 }
      );
    }
    
    return Response.json({
      success: true,
      data: wordDetails,
    });
  } catch (error) {
    console.error('Lookup word error:', error);
    return Response.json(
      { success: false, error: '查询失败，请稍后再试' },
      { status: 500 }
    );
  }
}

// 查询并保存单词
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    
    if (!user) {
      return Response.json(
        { success: false, error: '请先登录' },
        { status: 401 }
      );
    }
    
    const { word, wordbookId } = await request.json();
    
    if (!word) {
      return Response.json(
        { success: false, error: '请输入单词' },
        { status: 400 }
      );
    }
    
    const normalizedWord = word.toLowerCase().trim();
    
    // 如果没有指定单词本，使用默认单词本
    let targetWordbookId = wordbookId;
    
    if (!targetWordbookId) {
      const defaultWordbook = await prisma.wordbook.findFirst({
        where: {
          userId: user.id,
          isDefault: true,
        },
      });
      
      if (!defaultWordbook) {
        return Response.json(
          { success: false, error: '请先创建单词本' },
          { status: 400 }
        );
      }
      
      targetWordbookId = defaultWordbook.id;
    }
    
    // 检查单词是否已存在
    const existingWord = await prisma.word.findFirst({
      where: {
        userId: user.id,
        word: normalizedWord,
        wordbookId: targetWordbookId,
      },
    });
    
    if (existingWord) {
      // 如果已存在但未查询过，更新详情
      if (!existingWord.isQueried) {
        const wordDetails = await lookupWord(normalizedWord);
        
        if (wordDetails) {
          const updatedWord = await prisma.word.update({
            where: { id: existingWord.id },
            data: {
              phonetic: wordDetails.phonetic,
              phoneticUs: wordDetails.phoneticUs,
              phoneticUk: wordDetails.phoneticUk,
              audioUs: wordDetails.audioUs,
              audioUk: wordDetails.audioUk,
              definitions: wordDetails.definitions,
              examples: wordDetails.examples,
              isQueried: true,
            },
          });
          
          return Response.json({
            success: true,
            data: { word: updatedWord, isNew: false },
          });
        }
      }
      
      return Response.json({
        success: true,
        data: { word: existingWord, isNew: false, message: '单词已存在' },
      });
    }
    
    // 查询单词详情
    const wordDetails = await lookupWord(normalizedWord);
    
    if (!wordDetails) {
      return Response.json(
        { success: false, error: '未找到该单词' },
        { status: 404 }
      );
    }
    
    // 创建单词
    const newWord = await prisma.word.create({
      data: {
        word: normalizedWord,
        userId: user.id,
        wordbookId: targetWordbookId,
        phonetic: wordDetails.phonetic,
        phoneticUs: wordDetails.phoneticUs,
        phoneticUk: wordDetails.phoneticUk,
        audioUs: wordDetails.audioUs,
        audioUk: wordDetails.audioUk,
        definitions: wordDetails.definitions,
        examples: wordDetails.examples,
        isQueried: true,
      },
    });
    
    return Response.json({
      success: true,
      data: { word: newWord, isNew: true },
    });
  } catch (error) {
    console.error('Lookup and save word error:', error);
    return Response.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}

