import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';

const USE_LOCAL = process.env.ANTHROPIC_API_KEY === 'local';
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

const anthropic = new Anthropic({
  apiKey: USE_LOCAL ? 'ollama' : process.env.ANTHROPIC_API_KEY,
});

const ollamaClient = new OpenAI({
  apiKey: 'ollama',
  baseURL: `${OLLAMA_BASE_URL}/v1`,
});

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * Send a message to Claude (or local Ollama model) and get a response
 */
export async function chat(
  messages: Message[],
  systemPrompt?: string
): Promise<string> {
  if (USE_LOCAL) {
    return chatWithOllama(messages, systemPrompt);
  }

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: systemPrompt,
      messages: messages,
    });

    const contentBlock = response.content[0];
    if (contentBlock.type === 'text') {
      return contentBlock.text;
    }

    throw new Error('Unexpected response type from Claude');
  } catch (error) {
    console.error('Error calling Claude API:', error);
    throw new Error('Failed to get response from Claude');
  }
}

/**
 * Chat using local Ollama model
 */
async function chatWithOllama(
  messages: Message[],
  systemPrompt?: string
): Promise<string> {
  try {
    const ollamaModel = process.env.OLLAMA_CHAT_MODEL || 'llama3.2:3b';

    const formattedMessages = systemPrompt
      ? [{ role: 'system' as const, content: systemPrompt }, ...messages]
      : messages;

    const response = await ollamaClient.chat.completions.create({
      model: ollamaModel,
      messages: formattedMessages,
      temperature: 0.7,
    });

    return response.choices[0]?.message?.content || '';
  } catch (error) {
    console.error('Error calling Ollama:', error);
    throw new Error('Failed to get response from Ollama. Make sure Ollama is running: ollama serve');
  }
}

/**
 * Generate a response using Claude with streaming
 */
export async function* chatStream(
  messages: Message[],
  systemPrompt?: string
): AsyncGenerator<string, void, unknown> {
  try {
    const stream = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: systemPrompt,
      messages: messages,
      stream: true,
    });

    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta.type === 'text_delta'
      ) {
        yield event.delta.text;
      }
    }
  } catch (error) {
    console.error('Error streaming from Claude API:', error);
    throw new Error('Failed to stream response from Claude');
  }
}
