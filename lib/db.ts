import { Pool } from '@neondatabase/serverless';

// Initialize PostgreSQL connection pool
// Using Neon serverless driver for edge runtime compatibility
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

/**
 * Execute a SQL query
 */
export async function query<T = unknown>(
  text: string,
  params?: (string | number | string[])[]
): Promise<T[]> {
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result.rows as T[];
  } finally {
    client.release();
  }
}

/**
 * Initialize database tables and pgvector extension
 */
export async function initializeDatabase() {
  try {
    // Enable pgvector extension
    await query('CREATE EXTENSION IF NOT EXISTS vector');

    // Determine vector dimension based on AI provider
    // OpenAI text-embedding-3-small: 1536 dimensions
    // Ollama nomic-embed-text: 768 dimensions
    const useLocal = process.env.OPENAI_API_KEY === 'local';
    const vectorDimension = useLocal ? 768 : 1536;

    console.log(`Initializing database with ${vectorDimension}-dimension vectors (${useLocal ? 'Ollama' : 'OpenAI'})`);

    // Create notes table with vector embedding column
    await query(`
      CREATE TABLE IF NOT EXISTS notes (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        embedding vector(${vectorDimension}),
        tags TEXT[] DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create index for vector similarity search
    await query(`
      CREATE INDEX IF NOT EXISTS notes_embedding_idx
      ON notes USING ivfflat (embedding vector_cosine_ops)
      WITH (lists = 100)
    `);

    // Create index for full-text search on title and content
    await query(`
      CREATE INDEX IF NOT EXISTS notes_search_idx
      ON notes USING gin(to_tsvector('english', title || ' ' || content))
    `);

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}

/**
 * Close the database connection pool
 */
export async function closeDatabase() {
  await pool.end();
}

export default pool;
