import { query } from './db';
import { generateEmbedding } from './embeddings';
import { chat, type Message } from './claude';

export interface Note {
  id: number;
  title: string;
  content: string;
  tags: string[];
  created_at: string;
  updated_at: string;
  similarity?: number;
}

/**
 * Search for similar notes using vector similarity
 */
export async function searchSimilarNotes(
  searchQuery: string,
  limit: number = 5,
  similarityThreshold: number = 0.7
): Promise<Note[]> {
  // Generate embedding for the search query
  const queryEmbedding = await generateEmbedding(searchQuery);

  // Convert embedding array to PostgreSQL vector format
  const embeddingString = `[${queryEmbedding.join(',')}]`;

  // Search for similar notes using cosine distance
  const results = await query<Note & { similarity: number }>(`
    SELECT
      id,
      title,
      content,
      tags,
      created_at,
      updated_at,
      1 - (embedding <=> $1::vector) as similarity
    FROM notes
    WHERE embedding IS NOT NULL
      AND 1 - (embedding <=> $1::vector) > $2
    ORDER BY embedding <=> $1::vector
    LIMIT $3
  `, [embeddingString, similarityThreshold, limit]);

  return results;
}

/**
 * Answer a question using RAG (Retrieval Augmented Generation)
 */
export async function answerQuestion(
  question: string,
  conversationHistory: Message[] = []
): Promise<{ answer: string; sources: Note[] }> {
  // Retrieve relevant notes
  const relevantNotes = await searchSimilarNotes(question, 5, 0.5);

  if (relevantNotes.length === 0) {
    return {
      answer: "I couldn't find any relevant information in your knowledge base to answer this question.",
      sources: [],
    };
  }

  // Build context from retrieved notes
  const context = relevantNotes
    .map(
      (note, index) =>
        `[${index + 1}] Title: ${note.title}\nContent: ${note.content}\nTags: ${note.tags.join(', ')}`
    )
    .join('\n\n');

  // Create system prompt with context
  const systemPrompt = `You are a helpful assistant that answers questions based on the user's personal knowledge base.

Here are the relevant notes from their knowledge base:

${context}

Instructions:
- Answer the question using ONLY the information provided in the notes above
- If the notes don't contain enough information to answer the question, say so
- Cite which note(s) you're referencing by number (e.g., "According to note [1]...")
- Be concise but thorough
- If you're making connections between multiple notes, explain your reasoning`;

  // Add the current question to conversation history
  const messages: Message[] = [
    ...conversationHistory,
    { role: 'user', content: question },
  ];

  // Get response from Claude
  const answer = await chat(messages, systemPrompt);

  return {
    answer,
    sources: relevantNotes,
  };
}

/**
 * Generate tags for a note based on its content
 */
export async function generateTags(title: string, content: string): Promise<string[]> {
  const systemPrompt = `You are a helpful assistant that generates relevant tags for notes.
Generate 3-5 concise, relevant tags (single words or short phrases) for the given note.
Return ONLY the tags as a comma-separated list, nothing else.`;

  const response = await chat(
    [
      {
        role: 'user',
        content: `Title: ${title}\n\nContent: ${content}`,
      },
    ],
    systemPrompt
  );

  // Parse tags from response
  const tags = response
    .split(',')
    .map((tag) => tag.trim().toLowerCase())
    .filter((tag) => tag.length > 0);

  return tags;
}
