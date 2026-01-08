# Free Setup - Quick Start (5 Minutes)

Run this project **completely FREE** with no API costs!

## Step 1: Install Ollama

**Linux/macOS:**
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

**Windows:**
Download from https://ollama.com/download

## Step 2: Pull AI Models

```bash
# For embeddings (~270MB)
ollama pull nomic-embed-text

# For chat/Q&A (~2GB) - fast, good quality
ollama pull llama3.2:3b
```

## Step 3: Start Docker Database

```bash
docker-compose up -d
```

## Step 4: Setup Environment

```bash
# Copy example env file
cp .env.example .env.local

# .env.local is already configured with:
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/knowledge_base
# OPENAI_API_KEY=local
# ANTHROPIC_API_KEY=local
```

No changes needed! ✅

## Step 5: Initialize Database

```bash
npm install
npm run db:init
```

## Step 6: Start App

```bash
npm run dev
```

Visit **http://localhost:3000** 🎉

## That's It!

You now have:
- ✅ PostgreSQL database running in Docker
- ✅ Local AI models (no API costs)
- ✅ Full RAG functionality
- ✅ Semantic search
- ✅ Q&A chat interface

**Total cost: $0/month**

## Optional: Better Quality Model

For better answers (but slower):
```bash
ollama pull llama3.1:8b
```

Then add to `.env.local`:
```bash
OLLAMA_CHAT_MODEL=llama3.1:8b
```

## Troubleshooting

### "Ollama not found" error
Start Ollama service:
```bash
ollama serve
```

### Slow responses
This is normal for local models. Response time:
- Embeddings: ~100ms ⚡
- Chat answers: ~5-10 seconds 🐌

### Want to switch to cloud APIs later?
Just update `.env.local` with real API keys:
```bash
OPENAI_API_KEY=sk-your-openai-key
ANTHROPIC_API_KEY=sk-ant-your-anthropic-key
```

No code changes needed!
