import type { TodoItem } from '../api/types';

interface ItemRowProps {
  item: TodoItem;
  isBusy: boolean;
  onToggle: (item: TodoItem) => void;
  onEdit: (item: TodoItem) => void;
  onDelete: (item: TodoItem) => void;
}

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-neutral-400';

const iconButton = `inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-neutral-300 text-neutral-600 transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800 ${focusRing}`;

function EditIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

export function ItemRow({
  item,
  isBusy,
  onToggle,
  onEdit,
  onDelete,
}: ItemRowProps) {
  const badge = item.isCompleted
    ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
    : 'bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300';

  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:gap-3">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <input
          type="checkbox"
          checked={item.isCompleted}
          disabled={isBusy}
          onChange={() => onToggle(item)}
          aria-label={`Toggle ${item.name}`}
          className={`mt-1 size-4 shrink-0 accent-neutral-900 disabled:cursor-not-allowed dark:accent-neutral-100 ${focusRing}`}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`min-w-0 break-words ${
                item.isCompleted
                  ? 'text-neutral-500 line-through dark:text-neutral-400'
                  : ''
              }`}
            >
              {item.name}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${badge}`}
            >
              {item.isCompleted ? 'Done' : 'Pending'}
            </span>
          </div>
          {item.description !== '' && (
            <p
              className="line-clamp-2 break-words text-sm text-neutral-500 dark:text-neutral-400"
              title={item.description}
            >
              {item.description}
            </p>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1 self-end sm:self-start">
        <button
          type="button"
          aria-label={`Edit ${item.name}`}
          onClick={() => onEdit(item)}
          disabled={isBusy}
          className={iconButton}
        >
          <EditIcon />
        </button>
        <button
          type="button"
          aria-label={`Delete ${item.name}`}
          onClick={() => onDelete(item)}
          disabled={isBusy}
          className={iconButton}
        >
          <DeleteIcon />
        </button>
      </div>
    </li>
  );
}
