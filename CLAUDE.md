# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

An AI-powered personal knowledge base built with Next.js, PostgreSQL (with pgvector), and Claude. Users save notes that are converted to embeddings for semantic search, then ask questions about their knowledge base using RAG (Retrieval Augmented Generation).

## Key Commands

```bash
# Development
npm run dev              # Start Next.js dev server (http://localhost:3000)
npm run build            # Production build
npm run start            # Start production server

# Database
npm run db:init          # Initialize database (creates tables, indexes, enables pgvector)

# Code Quality
npm run lint             # Run ESLint
npm run type-check       # TypeScript type checking without compilation
```

## Architecture & Data Flow

### Core System Architecture

This app uses a three-layer architecture for RAG:

1. **Storage Layer** (`lib/db.ts`): PostgreSQL with pgvector extension stores both note content and 1536-dimensional embeddings
2. **AI Layer** (`lib/embeddings.ts`, `lib/claude.ts`): OpenAI generates embeddings, Claude generates responses
3. **RAG Layer** (`lib/rag.ts`): Orchestrates retrieval and generation

### How RAG Works Here

**When saving a note:**
1. Note content stored in PostgreSQL via `lib/db.ts` query function
2. OpenAI's `text-embedding-3-small` generates 1536-dim vector via `lib/embeddings.ts`
3. Vector stored in `embedding` column (pgvector type)
4. Optionally, Claude generates tags via `lib/rag.ts` generateTags()

**When searching/asking questions:**
1. User query → embedding via `generateEmbedding()`
2. Vector similarity search using cosine distance (`<=>` operator in pgvector)
3. Top results retrieved via `searchSimilarNotes()` in `lib/rag.ts`
4. Results passed as context to Claude via `answerQuestion()`
5. Claude cites sources by number (e.g., "[1]")

### Database Schema Critical Details

```sql
-- The notes table uses pgvector's vector(1536) type
embedding vector(1536)

-- Similarity search uses cosine distance operator: <=>
-- The query calculates similarity as: 1 - (embedding <=> query_vector)
-- Lower distance = higher similarity

-- IVFFlat index for approximate nearest neighbor search
CREATE INDEX notes_embedding_idx
ON notes USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);
```

**Important:** The embedding string must be formatted as `[${array.join(',')}]` when passed to PostgreSQL (see `lib/rag.ts:27`).

### API Routes Structure (Not Yet Implemented)

API routes will be implemented in `app/api/`:
- `app/api/notes/route.ts` - CRUD operations for notes
- `app/api/chat/route.ts` - RAG Q&A endpoint
- `app/api/embeddings/route.ts` - Generate embeddings

Each route should use the utilities in `lib/` rather than reimplementing logic.

### Client Configuration

Uses `@neondatabase/serverless` driver (not standard `pg`) for edge runtime compatibility and Neon/Supabase integration. Connection pooling handled automatically via the exported `pool` in `lib/db.ts`.

## Environment Setup

Three API keys required in `.env.local`:
- `DATABASE_URL` - PostgreSQL connection string (must have pgvector extension enabled)
- `OPENAI_API_KEY` - For text-embedding-3-small (not for chat)
- `ANTHROPIC_API_KEY` - For Claude Sonnet 4 (not for embeddings)

The database must have pgvector extension enabled before running `npm run db:init`. On Neon, run `CREATE EXTENSION vector;` in SQL Editor. On Supabase, enable in Database → Extensions.

## Important Implementation Notes

### Vector Search Configuration

- Default similarity threshold is 0.7 in `searchSimilarNotes()`, can be lowered to 0.5 for broader results
- Retrieves top 5 notes by default (configurable via limit parameter)
- IVFFlat index uses 100 lists (suitable for ~10k notes; increase for larger datasets)

### Error Handling in RAG Pipeline

If no relevant notes found (empty results), `answerQuestion()` returns a specific message rather than calling Claude. This prevents hallucination and saves API costs.

### Embedding Vector Format

Critical: When inserting embeddings into PostgreSQL, the array must be converted to string format with brackets: `[1.23,4.56,...]`. The `$1::vector` cast handles type conversion (see `lib/rag.ts`).

### Database Initialization

`scripts/init-db.ts` is idempotent (uses `IF NOT EXISTS`). Safe to run multiple times. Must be run before using the app, as it creates the `notes` table and enables pgvector.

## Tech Stack Context

- **Next.js 16.1.1** with App Router (not Pages Router)
- **React 19.2.3** with Server Components
- **TypeScript 5** strict mode
- **Tailwind CSS 4** for styling
- **Anthropic SDK 0.71.2** for Claude API
- **OpenAI SDK 6.15.0** for embeddings only
- **@neondatabase/serverless 1.0.2** for PostgreSQL client (edge-compatible)

## Current Project State

The project has a complete backend infrastructure but **no UI or API routes yet implemented**:

**Completed:**
- ✅ Database utilities and schema
- ✅ OpenAI embedding generation
- ✅ Claude API integration
- ✅ RAG orchestration logic
- ✅ TypeScript types

**Not yet implemented:**
- ❌ API routes in `app/api/`
- ❌ React components in `components/`
- ❌ Pages in `app/notes/` and `app/page.tsx` (still default Next.js template)
- ❌ UI for creating, viewing, searching notes
- ❌ Chat interface for Q&A

When implementing these, import from `lib/` modules rather than duplicating logic.
