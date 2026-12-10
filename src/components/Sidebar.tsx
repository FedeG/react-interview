import { useState } from 'react';
import type { FormEvent } from 'react';
import type { TodoList } from '../api/types';
import type { TodoListsStatus } from '../hooks/useTodoLists';
import { Spinner } from './Spinner';

interface SidebarProps {
  lists: TodoList[];
  selectedListId: number | null;
  status: TodoListsStatus;
  error: string | null;
  onSelectList: (id: number) => void;
  onCreateList: (name: string) => Promise<void>;
  onRefresh: () => void;
}

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-neutral-400';

const inputClasses =
  'w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:placeholder:text-neutral-500';

export function Sidebar({
  lists,
  selectedListId,
  status,
  error,
  onSelectList,
  onCreateList,
  onRefresh,
}: SidebarProps) {
  const [query, setQuery] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredLists =
    normalizedQuery === ''
      ? lists
      : lists.filter((list) =>
          list.name.trim().toLowerCase().includes(normalizedQuery),
        );

  const hasLists = lists.length > 0;
  const isLoading = status === 'loading' && !hasLists;
  const hasLoadError = status === 'error' && !hasLists;
  const hasStaleError = status === 'error' && hasLists;

  const closeCreateForm = () => {
    setIsCreating(false);
    setName('');
    setCreateError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed === '' || isSubmitting) return;

    setIsSubmitting(true);
    setCreateError(null);
    try {
      await onCreateList(trimmed);
      setIsCreating(false);
      setName('');
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : 'Failed to create list',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-full flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
        My Lists
      </h2>

      <div>
        <label htmlFor="list-search" className="sr-only">
          Search lists
        </label>
        <input
          id="list-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search lists…"
          className={inputClasses}
        />
      </div>

      {hasStaleError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-red-200 bg-red-50 px-2 py-1.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          <span className="min-w-0 break-words">
            {error ?? 'Failed to refresh lists'}
          </span>
          <button
            type="button"
            onClick={onRefresh}
            className={`shrink-0 rounded-md border border-red-300 px-2 py-0.5 font-medium text-red-700 transition-colors hover:bg-red-100 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-900/40 ${focusRing}`}
          >
            Retry
          </button>
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto">
        {isLoading ? (
          <Spinner label="Loading lists…" />
        ) : hasLoadError ? (
          <div role="alert" className="space-y-2">
            <p className="text-sm text-red-600 dark:text-red-400">
              {error ?? 'Failed to load lists'}
            </p>
            <button
              type="button"
              onClick={onRefresh}
              className={`rounded-md border border-neutral-300 px-3 py-1.5 text-sm text-neutral-700 transition-colors hover:bg-neutral-200 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800 ${focusRing}`}
            >
              Retry
            </button>
          </div>
        ) : !hasLists ? (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            No lists yet
          </p>
        ) : filteredLists.length === 0 ? (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            No matches
          </p>
        ) : (
          <ul className="space-y-1">
            {filteredLists.map((list) => {
              const isActive = list.id === selectedListId;
              return (
                <li key={list.id}>
                  <button
                    type="button"
                    title={list.name}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onSelectList(list.id)}
                    className={`w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors ${focusRing} ${
                      isActive
                        ? 'bg-neutral-200 font-medium text-neutral-900 dark:bg-neutral-800 dark:text-neutral-50'
                        : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900'
                    }`}
                  >
                    <span className="block truncate">{list.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div>
        {isCreating ? (
          <form onSubmit={handleSubmit} className="space-y-2">
            <label htmlFor="new-list-name" className="sr-only">
              New list name
            </label>
            <input
              id="new-list-name"
              autoFocus
              value={name}
              disabled={isSubmitting}
              placeholder="List name"
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  event.preventDefault();
                  closeCreateForm();
                }
              }}
              className={inputClasses}
            />
            {createError !== null && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                {createError}
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={name.trim() === '' || isSubmitting}
                className={`rounded-md bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300 ${focusRing}`}
              >
                {isSubmitting ? 'Creating…' : 'Create'}
              </button>
              <button
                type="button"
                onClick={closeCreateForm}
                className={`rounded-md border border-neutral-300 px-3 py-1.5 text-sm text-neutral-700 transition-colors hover:bg-neutral-200 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800 ${focusRing}`}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => {
              setIsCreating(true);
              setName('');
              setCreateError(null);
            }}
            className={`w-full rounded-md border border-dashed border-neutral-300 px-3 py-1.5 text-sm text-neutral-600 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-900 ${focusRing}`}
          >
            + Create new list
          </button>
        )}
      </div>
    </div>
  );
}
