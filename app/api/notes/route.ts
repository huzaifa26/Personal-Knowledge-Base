import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { generateEmbedding } from '@/lib/embeddings';
import { generateTags } from '@/lib/rag';
import { Note, CreateNoteInput } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search');
    const tag = searchParams.get('tag');

    let notes: Note[];

    if (search) {
      notes = await query<Note>(`
        SELECT id, title, content, tags, created_at, updated_at
        FROM notes
        WHERE title ILIKE $1 OR content ILIKE $1
        ORDER BY updated_at DESC
      `, [`%${search}%`]);
    } else if (tag) {
      notes = await query<Note>(`
        SELECT id, title, content, tags, created_at, updated_at
        FROM notes
        WHERE $1 = ANY(tags)
        ORDER BY updated_at DESC
      `, [tag]);
    } else {
      notes = await query<Note>(`
        SELECT id, title, content, tags, created_at, updated_at
        FROM notes
        ORDER BY updated_at DESC
      `);
    }

    return NextResponse.json({ notes, totalResults: notes.length });
  } catch (error) {
    console.error('Error fetching notes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notes' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateNoteInput = await request.json();
    const { title, content, tags } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const autoGenerateTags = searchParams.get('autoGenerateTags') === 'true';
    let finalTags = tags || [];

    if (autoGenerateTags && finalTags.length === 0) {
      finalTags = await generateTags(title, content);
    }

    const embedding = await generateEmbedding(content);
    const embeddingString = `[${embedding.join(',')}]`;

    const result = await query<Note>(`
      INSERT INTO notes (title, content, embedding, tags, updated_at)
      VALUES ($1, $2, $3::vector, $4, CURRENT_TIMESTAMP)
      RETURNING id, title, content, tags, created_at, updated_at
    `, [title, content, embeddingString, finalTags]);

    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error('Error creating note:', error);
    return NextResponse.json(
      { error: 'Failed to create note' },
      { status: 500 }
    );
  }
}
