import OpenAI from 'openai';

const USE_LOCAL = process.env.OPENAI_API_KEY === 'local';
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

const openai = new OpenAI({
  apiKey: USE_LOCAL ? 'ollama' : process.env.OPENAI_API_KEY,
  baseURL: USE_LOCAL ? `${OLLAMA_BASE_URL}/v1` : undefined,
});

/**
 * Generate embedding vector for text
 * Uses OpenAI text-embedding-3-small (1536 dims) or Ollama nomic-embed-text (768 dims)
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const response = await openai.embeddings.create({
      model: USE_LOCAL ? 'nomic-embed-text' : 'text-embedding-3-small',
      input: text,
      encoding_format: 'float',
    });

    return response.data[0].embedding;
  } catch (error) {
    console.error('Error generating embedding:', error);
    if (USE_LOCAL) {
      throw new Error('Failed to generate embedding. Make sure Ollama is running: ollama serve');
    }
    throw new Error('Failed to generate embedding');
  }
}

/**
 * Generate embeddings for multiple texts in batch
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  try {
    const response = await openai.embeddings.create({
      model: USE_LOCAL ? 'nomic-embed-text' : 'text-embedding-3-small',
      input: texts,
      encoding_format: 'float',
    });

    return response.data.map((item) => item.embedding);
  } catch (error) {
    console.error('Error generating embeddings:', error);
    if (USE_LOCAL) {
      throw new Error('Failed to generate embeddings. Make sure Ollama is running: ollama serve');
    }
    throw new Error('Failed to generate embeddings');
  }
}

/**
 * Calculate cosine similarity between two vectors
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error('Vectors must have the same length');
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}
