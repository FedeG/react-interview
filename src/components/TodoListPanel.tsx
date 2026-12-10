import { useState } from 'react';
import type { CompleteAllResponse, TodoItem, TodoList } from '../api/types';
import type { RefreshOptions, TodoItemsStatus } from '../hooks/useTodoItems';
import { Spinner } from './Spinner';

interface TodoListPanelProps {
  list: TodoList;
  items: TodoItem[];
  status: TodoItemsStatus;
  error: string | null;
  isRefreshing: boolean;
  onRefresh: (options?: RefreshOptions) => Promise<void>;
  onCompleteAll: () => Promise<CompleteAllResponse>;
}

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-neutral-400';

const secondaryButton = `rounded-md border border-neutral-300 px-3 py-1.5 text-sm text-neutral-700 transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800 ${focusRing}`;

const primaryButton = `rounded-md bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300 ${focusRing}`;

function RefreshIcon({ spinning }: { spinning: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`size-4 ${spinning ? 'animate-spin' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" />
    </svg>
  );
}

export function TodoListPanel({
  list,
  items,
  status,
  error,
  isRefreshing,
  onRefresh,
  onCompleteAll,
}: TodoListPanelProps) {
  const [isCompleting, setIsCompleting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [completeError, setCompleteError] = useState<string | null>(null);

  const pending = items.filter((item) => !item.isCompleted).length;
  const total = items.length;

  const handleCompleteAll = async () => {
    if (isCompleting || pending === 0) return;

    setIsCompleting(true);
    setNotice(null);
    setCompleteError(null);
    try {
      await onCompleteAll();
      setNotice('Completion queued. Press Refresh to see the result.');
    } catch (err) {
      setCompleteError(
        err instanceof Error ? err.message : 'Failed to complete items',
      );
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <section className="space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold" title={list.name}>
            {list.name}
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {pending} / {total} pending
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-label="Refresh items"
            title="Refresh items"
            disabled={isRefreshing}
            onClick={() => void onRefresh({ background: true })}
            className={`${secondaryButton} inline-flex items-center gap-1.5`}
          >
            <RefreshIcon spinning={isRefreshing} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            disabled={pending === 0 || isCompleting}
            onClick={() => void handleCompleteAll()}
            className={primaryButton}
          >
            Complete All
          </button>
          <button
            type="button"
            disabled
            title="Coming in the next step"
            className={secondaryButton}
          >
            Edit List
          </button>
          <button
            type="button"
            disabled
            title="Coming in the next step"
            className={secondaryButton}
          >
            Delete List
          </button>
        </div>
      </header>

      {notice !== null && (
        <p
          role="status"
          className="text-sm text-neutral-600 dark:text-neutral-300"
        >
          {notice}
        </p>
      )}
      {completeError !== null && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {completeError}
        </p>
      )}

      <div className="min-h-40 border-t border-neutral-200 pt-4 dark:border-neutral-800">
        {status === 'loading' ? (
          <Spinner label="Loading items…" />
        ) : status === 'error' ? (
          <div role="alert" className="space-y-2">
            <p className="text-sm text-red-600 dark:text-red-400">
              {error ?? 'Failed to load items'}
            </p>
            <button
              type="button"
              disabled={isRefreshing}
              onClick={() => void onRefresh({ background: true })}
              className={secondaryButton}
            >
              Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            No items yet
          </p>
        ) : (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Items will be listed here.
          </p>
        )}
      </div>
    </section>
  );
}
