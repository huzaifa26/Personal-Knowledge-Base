'use client';

import { Note } from '@/types';

interface NoteCardProps {
  note: Note;
  onDelete?: (id: number) => void;
  showSimilarity?: boolean;
}

export default function NoteCard({ note, onDelete, showSimilarity = false }: NoteCardProps) {
  const handleDelete = async () => {
    if (!onDelete) return;

    if (confirm('Are you sure you want to delete this note?')) {
      onDelete(note.id);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow bg-white">
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-xl font-semibold text-gray-900">{note.title}</h3>
        {onDelete && (
          <button
            onClick={handleDelete}
            className="text-red-600 hover:text-red-800 text-sm font-medium"
          >
            Delete
          </button>
        )}
      </div>

      <p className="text-gray-700 mb-4 whitespace-pre-wrap">{note.content}</p>

      {note.tags && note.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {note.tags.map((tag, index) => (
            <span
              key={index}
              className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex justify-between items-center text-sm text-gray-500">
        <span>Updated: {formatDate(note.updated_at)}</span>
        {showSimilarity && note.similarity !== undefined && (
          <span className="text-green-600 font-medium">
            {(note.similarity * 100).toFixed(1)}% match
          </span>
        )}
      </div>
    </div>
  );
}
