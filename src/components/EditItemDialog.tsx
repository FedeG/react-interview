import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import type { ReplaceItemInput, TodoItem } from '../api/types';
import { Modal } from './Modal';

interface EditItemDialogProps {
  open: boolean;
  item: TodoItem | null;
  onSubmit: (input: ReplaceItemInput) => Promise<void>;
  onClose: () => void;
}

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-neutral-400';

const inputClasses = `w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:placeholder:text-neutral-500 ${focusRing}`;

const saveButton = `rounded-md bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300 ${focusRing}`;

const cancelButton = `rounded-md border border-neutral-300 px-3 py-1.5 text-sm text-neutral-700 transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800 ${focusRing}`;

export function EditItemDialog({
  open,
  item,
  onSubmit,
  onClose,
}: EditItemDialogProps) {
  const nameId = useId();
  const descriptionId = useId();
  const completedId = useId();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(item?.name ?? '');
    setDescription(item?.description ?? '');
    setIsCompleted(item?.isCompleted ?? false);
    setError(null);
  }, [open, item]);

  const trimmedName = name.trim();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (trimmedName === '' || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        name: trimmedName,
        description: description.trim(),
        isCompleted,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update item');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title="Edit item"
      onClose={onClose}
      isBusy={isSubmitting}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label
            htmlFor={nameId}
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Name
          </label>
          <input
            id={nameId}
            value={name}
            disabled={isSubmitting}
            placeholder="Item name"
            onChange={(event) => setName(event.target.value)}
            className={inputClasses}
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor={descriptionId}
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Description{' '}
            <span className="font-normal text-neutral-500 dark:text-neutral-400">
              (optional)
            </span>
          </label>
          <textarea
            id={descriptionId}
            rows={3}
            value={description}
            disabled={isSubmitting}
            placeholder="Optional description"
            onChange={(event) => setDescription(event.target.value)}
            className={`${inputClasses} resize-y`}
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            id={completedId}
            type="checkbox"
            checked={isCompleted}
            disabled={isSubmitting}
            onChange={(event) => setIsCompleted(event.target.checked)}
            className={`size-4 accent-neutral-900 disabled:cursor-not-allowed dark:accent-neutral-100 ${focusRing}`}
          />
          <label
            htmlFor={completedId}
            className="text-sm text-neutral-700 dark:text-neutral-300"
          >
            Completed
          </label>
        </div>

        {error !== null && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className={cancelButton}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={trimmedName === '' || isSubmitting}
            className={saveButton}
          >
            {isSubmitting ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
