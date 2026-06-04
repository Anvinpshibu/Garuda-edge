import { useState } from 'react';
import { Send } from 'lucide-react';
import { formatTriggeredAt } from '@/features/alerts/constants';

export default function OperatorNotesPanel({ notes = [], onAddNote, busy }) {
  const [text, setText] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim() || !onAddNote) return;
    await onAddNote(text.trim());
    setText('');
  };

  return (
    <div className="space-y-3">
      <form onSubmit={submit} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add operator note…"
          className="flex-1 px-3 py-2 text-sm rounded-lg border border-[var(--shell-border)] bg-[var(--shell-bg)]"
        />
        <button
          type="submit"
          disabled={busy || !text.trim()}
          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg bg-[#FF8A00] text-white cursor-pointer disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" /> Add
        </button>
      </form>

      <ul className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
        {notes.map((note) => (
          <li key={note.id} className="text-xs border border-[var(--shell-border)] rounded-lg p-2.5 bg-[var(--shell-bg)]">
            <p className="text-[var(--shell-text)]">{note.text}</p>
            <p className="text-[10px] text-[var(--shell-text-muted)] mt-1">
              {note.author_name} · {formatTriggeredAt(note.at)}
            </p>
          </li>
        ))}
        {notes.length === 0 && (
          <li className="text-xs text-[var(--shell-text-muted)] italic">No operator notes yet.</li>
        )}
      </ul>
    </div>
  );
}
