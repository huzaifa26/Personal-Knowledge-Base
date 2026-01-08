# Free Local Setup Guide

Run this project **completely free** using local AI models with Ollama.

## Why This Works

Instead of paying for APIs:
- ❌ OpenAI embeddings ($1-2/month)
- ❌ Claude chat ($5-20/month)

Use local models:
- ✅ Ollama embeddings (FREE)
- ✅ Ollama chat (FREE)
- ✅ No internet required
- ✅ Complete privacy

## Setup Instructions

### 1. Install Ollama

**Linux:**
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

**macOS:**
```bash
brew install ollama
```

**Windows:**
Download from https://ollama.com/download

### 2. Pull Required Models

```bash
# For embeddings (similar to OpenAI text-embedding-3-small)
ollama pull nomic-embed-text

# For chat/Q&A (similar to GPT-3.5/Claude)
ollama pull llama3.2:3b

# Optional: Better quality (but slower)
# ollama pull llama3.1:8b
```

### 3. Update Environment Variables

Edit `.env.local`:
```bash
# Use "local" to indicate local models
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/knowledge_base
OPENAI_API_KEY=local
ANTHROPIC_API_KEY=local
```

### 4. The code will automatically detect and use Ollama

No other changes needed!

## Model Choices

### For Embeddings:
- `nomic-embed-text` (recommended) - 768 dimensions, fast
- `mxbai-embed-large` - Better quality, slower

### For Chat:
- `llama3.2:3b` (recommended) - Fast, good quality, ~2GB
- `llama3.1:8b` - Better quality, ~4.7GB
- `mistral` - Alternative, good for coding questions
- `qwen2.5:7b` - Great for detailed answers

## Performance

| Task | Cloud API | Local (llama3.2:3b) |
|------|-----------|---------------------|
| Embedding | ~200ms | ~100ms ✅ |
| Answer question | ~2s | ~5-10s |
| Cost per query | $0.01 | $0.00 ✅ |

**Local is FREE but 2-5x slower**. For learning, this is perfect!

## Switching Back to APIs Later

When you're ready to deploy or want faster responses:

1. Get API keys
2. Update `.env.local` with real keys
3. No code changes needed - it auto-detects!

## System Requirements

- **RAM**: 8GB minimum (16GB recommended)
- **Storage**: 5-10GB for models
- **GPU**: Optional (makes it faster, not required)

## Troubleshooting

### "Ollama not found"
Make sure Ollama is running:
```bash
ollama serve
```

### Slow responses
Use a smaller model:
```bash
ollama pull llama3.2:1b
```

### Out of memory
Close other applications or use smaller model

## Cost Comparison

### Cloud APIs (Current):
- Embeddings: ~$1/month
- Chat: ~$5-20/month
- **Total: $6-21/month**

### Local with Ollama:
- Embeddings: $0
- Chat: $0
- **Total: $0** ✅

**Savings: 100%**
