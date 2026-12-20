import { useState } from 'react';
import { X } from 'lucide-react';

interface NewInvestigationModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (title: string, description: string) => void;
}

export function NewInvestigationModal({
  open,
  onClose,
  onCreate,
}: NewInvestigationModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onCreate(
      trimmed,
      description.trim() || 'Investigating scattered notes, timelines, and undocumented decisions.'
    );
    setTitle('');
    setDescription('');
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Create new investigation"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-white/12 bg-[#12121b] p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-white">New Investigation</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#8c8ca4] hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-1 text-xs text-[#9191aa]">
          Create a separate workspace to store uploaded documents, timelines, and findings.
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="inv-title" className="block text-xs font-medium text-[#c5c5d8]">
              Investigation title
            </label>
            <input
              id="inv-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Q3 Migration Incident Review"
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#0b0b12] px-3 py-2 text-sm text-white placeholder-[#66667c] focus:border-violet-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="inv-desc" className="block text-xs font-medium text-[#c5c5d8]">
              Short description
            </label>
            <textarea
              id="inv-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What question or history are you trying to reconstruct?"
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#0b0b12] px-3 py-2 text-sm text-white placeholder-[#66667c] focus:border-violet-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-[#c5c5d8] hover:bg-white/[0.05]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white hover:bg-violet-500"
          >
            Create Investigation
          </button>
        </div>
      </form>
    </div>
  );
}
