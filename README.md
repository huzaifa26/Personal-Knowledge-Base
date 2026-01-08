# Personal Knowledge Base

An AI-powered personal knowledge base built with Next.js, PostgreSQL, and AI. Save your notes, articles, and thoughts, then use AI to search, explore connections, and answer questions about your knowledge.

**💰 Run 100% FREE locally** with Docker + Ollama (no API costs!) or use cloud APIs for production.

## Quick Start

### Free Setup (Recommended for Learning)
```bash
# Install Ollama
curl -fsSL https://ollama.com/install.sh | sh

# Pull models
ollama pull nomic-embed-text  # embeddings
ollama pull llama3.2:3b       # chat

# Start database
docker-compose up -d

# Setup and run
cp .env.example .env.local
npm install && npm run db:init && npm run dev
```

**See [FREE-SETUP-QUICKSTART.md](FREE-SETUP-QUICKSTART.md) for details**

## Features

- **Smart Storage**: Save notes with automatic embedding generation for semantic search
- **AI-Powered Search**: Find relevant notes using natural language queries
- **Ask Questions**: Chat with your knowledge base using Claude AI
- **Auto-Tagging**: Automatically generate relevant tags for your notes
- **Vector Similarity**: Find related notes even if they don't share keywords

## Tech Stack

- **Frontend**: Next.js 14+ (App Router), React, Tailwind CSS
- **Database**: PostgreSQL with pgvector extension (Docker or Neon/Supabase)
- **Vector Search**: pgvector for similarity search
- **Embeddings**: OpenAI text-embedding-3-small OR Ollama nomic-embed-text (local)
- **LLM**: Claude Sonnet 4 (Anthropic) OR Ollama Llama 3.2 (local)
- **Deployment**: Vercel (frontend) + your choice of database

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ installed
- A PostgreSQL database with pgvector extension (use Neon or Supabase)
- OpenAI API key
- Anthropic API key

### 2. Database Setup

**Option A: Neon (Recommended)**

1. Go to [Neon](https://neon.tech) and create a free account
2. Create a new project
3. Enable the pgvector extension:
   - Go to your project dashboard
   - Navigate to "SQL Editor"
   - Run: `CREATE EXTENSION vector;`
4. Copy your connection string

**Option B: Supabase**

1. Go to [Supabase](https://supabase.com) and create a project
2. Go to Database → Extensions
3. Enable "vector" extension
4. Copy your connection string from Settings → Database

### 3. API Keys

**OpenAI API Key:**
1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Create a new API key
3. Copy it (you won't see it again)

**Anthropic API Key:**
1. Go to [Anthropic Console](https://console.anthropic.com/)
2. Create a new API key
3. Copy it

### 4. Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Edit .env.local and add your keys:
# - DATABASE_URL (from Neon or Supabase)
# - OPENAI_API_KEY
# - ANTHROPIC_API_KEY
```

### 5. Initialize Database

```bash
npm run db:init
```

This will create the necessary tables and indexes.

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
personal-knowledge-base/
├── app/                      # Next.js app directory
│   ├── api/                 # API routes
│   │   ├── notes/          # CRUD operations for notes
│   │   ├── chat/           # Chat/Q&A endpoint
│   │   └── embeddings/     # Embedding generation
│   ├── notes/              # Notes pages
│   └── page.tsx            # Home page
├── components/              # React components
├── lib/                     # Utility libraries
│   ├── db.ts               # Database client & queries
│   ├── embeddings.ts       # OpenAI embeddings
│   ├── claude.ts           # Claude API client
│   ├── rag.ts              # RAG logic
│   └── utils.ts            # Helper functions
├── types/                   # TypeScript type definitions
└── scripts/                # Utility scripts
    └── init-db.ts          # Database initialization
```

## How It Works

### 1. Adding Notes

When you save a note:
1. Content is stored in PostgreSQL
2. OpenAI generates a 1536-dimension embedding vector
3. Vector is stored in pgvector for similarity search
4. Claude optionally generates relevant tags

### 2. Semantic Search

When you search:
1. Your query is converted to an embedding
2. PostgreSQL finds similar notes using cosine distance
3. Results ranked by similarity score

### 3. RAG (Ask Questions)

When you ask a question:
1. Relevant notes are retrieved via vector search
2. Notes are provided as context to Claude
3. Claude answers using only your knowledge base
4. Sources are cited for transparency

## Database Schema

```sql
CREATE TABLE notes (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  embedding vector(1536),          -- pgvector column
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Vector similarity index (IVFFlat)
CREATE INDEX notes_embedding_idx
  ON notes USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

-- Full-text search index
CREATE INDEX notes_search_idx
  ON notes USING gin(to_tsvector('english', title || ' ' || content));
```

## Environment Variables

| Variable | Description | Where to get it |
|----------|-------------|-----------------|
| `DATABASE_URL` | PostgreSQL connection string with pgvector | Neon or Supabase |
| `OPENAI_API_KEY` | OpenAI API key for embeddings | https://platform.openai.com/api-keys |
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude | https://console.anthropic.com/ |

## Costs

**Free Tier:**
- Neon/Supabase: Free (500MB-1GB)
- Vercel: Free hosting

**Pay-per-use:**
- OpenAI Embeddings: ~$0.02 per 1M tokens (very cheap)
- Claude API: ~$3 per 1M input tokens, ~$15 per 1M output tokens

**Estimated monthly cost for personal use: $5-20**

## Next Steps

After basic setup, you can add:
- [ ] User authentication (NextAuth.js)
- [ ] Rich text editor (Tiptap)
- [ ] File uploads (PDF, images)
- [ ] Export functionality
- [ ] Bulk import
- [ ] Note linking/backlinks
- [ ] Collaborative features

## License

MIT

## Contributing

This is a learning project. Feel free to fork and customize!
