import { NextRequest, NextResponse } from 'next/server';
import { answerQuestion } from '@/lib/rag';
import { type Message } from '@/lib/claude';
import { ChatMessage, ChatResponse } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body: { question: string; history?: ChatMessage[] } = await request.json();
    const { question, history = [] } = body;

    if (!question || question.trim().length === 0) {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      );
    }

    const conversationHistory: Message[] = history.map(msg => ({
      role: msg.role,
      content: msg.content,
    }));

    const result = await answerQuestion(question, conversationHistory);

    const response: ChatResponse = {
      answer: result.answer,
      sources: result.sources,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error answering question:', error);
    return NextResponse.json(
      { error: 'Failed to answer question' },
      { status: 500 }
    );
  }
}
