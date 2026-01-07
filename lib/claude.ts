import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * Send a message to Claude and get a response
 */
export async function chat(
  messages: Message[],
  systemPrompt?: string
): Promise<string> {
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
