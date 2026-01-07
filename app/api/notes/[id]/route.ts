import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { generateEmbedding } from '@/lib/embeddings';
import { generateTags } from '@/lib/rag';
import { Note, UpdateNoteInput } from '@/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idString } = await params;
    const id = parseInt(idString);

    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid note ID' },
        { status: 400 }
      );
    }

    const notes = await query<Note>(`
      SELECT id, title, content, tags, created_at, updated_at
      FROM notes
      WHERE id = $1
    `, [id]);

    if (notes.length === 0) {
      return NextResponse.json(
        { error: 'Note not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(notes[0]);
  } catch (error) {
    console.error('Error fetching note:', error);
    return NextResponse.json(
      { error: 'Failed to fetch note' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idString } = await params;
    const id = parseInt(idString);

    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid note ID' },
        { status: 400 }
      );
    }

    const body: UpdateNoteInput = await request.json();
    const { title, content, tags } = body;

    const existingNotes = await query<Note>(`
      SELECT id FROM notes WHERE id = $1
    `, [id]);

    if (existingNotes.length === 0) {
      return NextResponse.json(
        { error: 'Note not found' },
        { status: 404 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const autoGenerateTags = searchParams.get('autoGenerateTags') === 'true';

    const updates: string[] = [];
    const values: (string | number | string[])[] = [];
    let paramCount = 1;

    if (title !== undefined) {
      updates.push(`title = $${paramCount++}`);
      values.push(title);
    }

    if (content !== undefined) {
      updates.push(`content = $${paramCount++}`);
      values.push(content);

      const embedding = await generateEmbedding(content);
      const embeddingString = `[${embedding.join(',')}]`;
      updates.push(`embedding = $${paramCount++}::vector`);
      values.push(embeddingString);
    }

    if (tags !== undefined) {
      updates.push(`tags = $${paramCount++}`);
      values.push(tags);
    } else if (autoGenerateTags && title !== undefined && content !== undefined) {
      const generatedTags = await generateTags(title, content);
      updates.push(`tags = $${paramCount++}`);
      values.push(generatedTags);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { error: 'No fields to update' },
        { status: 400 }
      );
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const result = await query<Note>(`
      UPDATE notes
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING id, title, content, tags, created_at, updated_at
    `, values);

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error('Error updating note:', error);
    return NextResponse.json(
      { error: 'Failed to update note' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idString } = await params;
    const id = parseInt(idString);

    if (isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid note ID' },
        { status: 400 }
      );
    }

    const result = await query<Note>(`
      DELETE FROM notes
      WHERE id = $1
      RETURNING id
    `, [id]);

    if (result.length === 0) {
      return NextResponse.json(
        { error: 'Note not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, id: result[0].id });
  } catch (error) {
    console.error('Error deleting note:', error);
    return NextResponse.json(
      { error: 'Failed to delete note' },
      { status: 500 }
    );
  }
}
