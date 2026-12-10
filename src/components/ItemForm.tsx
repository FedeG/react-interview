import { useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { CreateItemInput, TodoItem } from '../api/types';

interface ItemFormProps {
  onAddItem: (input: CreateItemInput) => Promise<TodoItem>;
}

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-neutral-400';

const inputClasses = `w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:placeholder:text-neutral-500 ${focusRing}`;

const buttonClasses = `rounded-md bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300 ${focusRing}`;

export function ItemForm({ onAddItem }: ItemFormProps) {
  const nameId = useId();
  const descriptionId = useId();
  const nameRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmedName = name.trim();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (trimmedName === '' || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);
    try {
      await onAddItem({
        name: trimmedName,
        description: description.trim(),
      });
      setName('');
      setDescription('');
      nameRef.current?.focus();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add item');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-md border border-neutral-200 p-3 dark:border-neutral-800"
    >
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div className="space-y-1">
          <label
            htmlFor={nameId}
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Name
          </label>
          <input
            ref={nameRef}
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
            rows={2}
            value={description}
            disabled={isSubmitting}
            placeholder="Optional description"
            onChange={(event) => setDescription(event.target.value)}
            className={`${inputClasses} resize-y`}
          />
        </div>
      </div>

      {error !== null && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={trimmedName === '' || isSubmitting}
        className={buttonClasses}
      >
        {isSubmitting ? 'Adding…' : 'Add item'}
      </button>
    </form>
  );
}
