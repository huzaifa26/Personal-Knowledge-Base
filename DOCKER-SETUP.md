# Docker Setup Guide

This guide will help you set up PostgreSQL with pgvector locally using Docker.

## Prerequisites

- Docker and Docker Compose installed on your machine
- Get them from: https://docs.docker.com/get-docker/

## Quick Start

### 1. Start PostgreSQL with Docker Compose

```bash
docker-compose up -d
```

This will:
- Pull the `pgvector/pgvector:pg16` image (includes PostgreSQL 16 with pgvector)
- Create a container named `knowledge-base-db`
- Expose PostgreSQL on port `5432`
- Create a persistent volume for your data

### 2. Verify Database is Running

```bash
docker-compose ps
```

You should see the `knowledge-base-db` container running.

### 3. Update Environment Variables

Copy `.env.example` to `.env.local` (if you haven't already):

```bash
cp .env.example .env.local
```

The default DATABASE_URL for Docker is already set:
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/knowledge_base
```

Add your API keys:
- `OPENAI_API_KEY` - Get from https://platform.openai.com/api-keys
- `ANTHROPIC_API_KEY` - Get from https://console.anthropic.com/

### 4. Initialize the Database

```bash
npm run db:init
```

This creates the tables, indexes, and enables the pgvector extension.

### 5. Start Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## Database Configuration

**Default credentials:**
- Host: `localhost`
- Port: `5432`
- Database: `knowledge_base`
- User: `postgres`
- Password: `postgres`

**To change credentials**, edit `docker-compose.yml`:
```yaml
environment:
  POSTGRES_USER: your_username
  POSTGRES_PASSWORD: your_password
  POSTGRES_DB: your_database_name
```

Then update `DATABASE_URL` in `.env.local` accordingly.

## Docker Commands

### View Logs
```bash
docker-compose logs -f
```

### Stop Database
```bash
docker-compose down
```

### Stop and Remove Data (⚠️ Deletes all data)
```bash
docker-compose down -v
```

### Restart Database
```bash
docker-compose restart
```

### Access PostgreSQL CLI
```bash
docker exec -it knowledge-base-db psql -U postgres -d knowledge_base
```

Useful SQL commands:
```sql
-- List all tables
\dt

-- Describe notes table
\d notes

-- Check if pgvector is installed
\dx vector

-- View all notes
SELECT id, title, created_at FROM notes;

-- Exit
\q
```

## Data Persistence

Your database data is stored in a Docker volume named `pgdata`. This persists even when you stop the container. To completely remove the data, use:

```bash
docker-compose down -v
```

## Troubleshooting

### Port 5432 already in use
If you have PostgreSQL already running locally:

**Option 1:** Stop local PostgreSQL
```bash
sudo systemctl stop postgresql
```

**Option 2:** Change Docker port in `docker-compose.yml`
```yaml
ports:
  - "5433:5432"  # Maps host port 5433 to container port 5432
```

Then update DATABASE_URL:
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/knowledge_base
```

### Container won't start
Check logs:
```bash
docker-compose logs
```

### Reset everything
```bash
docker-compose down -v
docker-compose up -d
npm run db:init
```

## Switching Between Docker and Cloud Database

To switch from Docker to Neon/Supabase (or vice versa), simply update the `DATABASE_URL` in `.env.local`:

**Docker:**
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/knowledge_base
```

**Neon:**
```
DATABASE_URL=postgresql://user:pass@ep-xxx.region.aws.neon.tech/dbname?sslmode=require
```

**Supabase:**
```
DATABASE_URL=postgresql://postgres:pass@db.xxx.supabase.co:5432/postgres
```

## Benefits of Docker Setup

✅ **No cloud dependency** - Work offline
✅ **Free** - No API costs for database
✅ **Fast** - No network latency
✅ **Easy reset** - `docker-compose down -v && docker-compose up -d`
✅ **Consistent** - Same setup across all developers
✅ **Safe testing** - Test destructive operations locally
