import { useEffect, useState } from 'react';
import { ApiError } from '../api/types';
import type {
  CompleteAllResponse,
  CreateItemInput,
  ReplaceItemInput,
  TodoItem,
  TodoList,
} from '../api/types';
import type { RefreshOptions, TodoItemsStatus } from '../hooks/useTodoItems';
import { ConfirmDialog } from './ConfirmDialog';
import { EditItemDialog } from './EditItemDialog';
import { EditListDialog } from './EditListDialog';
import { ItemForm } from './ItemForm';
import { ItemRow } from './ItemRow';
import { Spinner } from './Spinner';

interface TodoListPanelProps {
  list: TodoList;
  items: TodoItem[];
  status: TodoItemsStatus;
  error: string | null;
  isRefreshing: boolean;
  onRefresh: (options?: RefreshOptions) => Promise<void>;
  onCompleteAll: () => Promise<CompleteAllResponse>;
  onAddItem: (input: CreateItemInput) => Promise<TodoItem>;
  onUpdateItem: (itemId: number, input: ReplaceItemInput) => Promise<void>;
  onToggleItem: (item: TodoItem) => Promise<void>;
  onDeleteItem: (itemId: number) => Promise<void>;
  onRenameList: (id: number, name: string) => Promise<void>;
  onDeleteList: (id: number) => Promise<void>;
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
  onAddItem,
  onUpdateItem,
  onToggleItem,
  onDeleteItem,
  onRenameList,
  onDeleteList,
}: TodoListPanelProps) {
  const [isCompleting, setIsCompleting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [completeError, setCompleteError] = useState<string | null>(null);
  const [busyItemId, setBusyItemId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [itemToDelete, setItemToDelete] = useState<TodoItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditListOpen, setIsEditListOpen] = useState(false);
  const [isDeleteListOpen, setIsDeleteListOpen] = useState(false);
  const [isDeletingList, setIsDeletingList] = useState(false);
  const [itemToEdit, setItemToEdit] = useState<TodoItem | null>(null);

  const pending = items.filter((item) => !item.isCompleted).length;
  const total = items.length;

  useEffect(() => {
    setNotice(null);
    setCompleteError(null);
    setActionError(null);
  }, [list.id]);

  const handleAddItem = async (input: CreateItemInput): Promise<TodoItem> => {
    setActionError(null);
    setNotice(null);
    const created = await onAddItem(input);
    return created;
  };

  const handleCompleteAll = async () => {
    if (isCompleting || pending === 0) return;

    setIsCompleting(true);
    setActionError(null);
    setNotice(null);
    setCompleteError(null);
    try {
      await onCompleteAll();
      setNotice('Completion queued. Press Refresh to see the result.');
    } catch (err) {
      setCompleteError(
        err instanceof ApiError && err.status === 409
          ? 'Nothing to complete: there are no pending items or a completion job is already running.'
          : err instanceof Error
            ? err.message
            : 'Failed to complete items',
      );
    } finally {
      setIsCompleting(false);
    }
  };

  const handleToggle = async (item: TodoItem) => {
    if (busyItemId !== null) return;

    setActionError(null);
    setBusyItemId(item.id);
    try {
      await onToggleItem(item);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to update item',
      );
    } finally {
      setBusyItemId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (itemToDelete === null) return;

    const target = itemToDelete;
    setIsDeleting(true);
    setActionError(null);
    setBusyItemId(target.id);
    try {
      await onDeleteItem(target.id);
      setItemToDelete(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to delete item',
      );
      setItemToDelete(null);
    } finally {
      setIsDeleting(false);
      setBusyItemId(null);
    }
  };

  const handleRenameList = async (name: string): Promise<void> => {
    setActionError(null);
    await onRenameList(list.id, name);
    setIsEditListOpen(false);
  };

  const handleConfirmDeleteList = async () => {
    setIsDeletingList(true);
    setActionError(null);
    try {
      await onDeleteList(list.id);
      setIsDeleteListOpen(false);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to delete list',
      );
      setIsDeleteListOpen(false);
    } finally {
      setIsDeletingList(false);
    }
  };

  const handleEditItem = async (input: ReplaceItemInput): Promise<void> => {
    if (itemToEdit === null) return;

    const target = itemToEdit;
    setActionError(null);
    setBusyItemId(target.id);
    try {
      await onUpdateItem(target.id, input);
      setItemToEdit(null);
    } finally {
      setBusyItemId(null);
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
            onClick={() => {
              setActionError(null);
              setIsEditListOpen(true);
            }}
            className={secondaryButton}
          >
            Edit List
          </button>
          <button
            type="button"
            onClick={() => {
              setActionError(null);
              setIsDeleteListOpen(true);
            }}
            className={secondaryButton}
          >
            Delete List
          </button>
        </div>
      </header>

      <ItemForm onAddItem={handleAddItem} />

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
      {actionError !== null && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {actionError}
        </p>
      )}

      {status === 'error' && items.length > 0 && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-red-200 bg-red-50 px-2 py-1.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          <span className="min-w-0 break-words">
            {error ?? 'Failed to refresh items'}
          </span>
          <button
            type="button"
            disabled={isRefreshing}
            onClick={() => void onRefresh({ background: true })}
            className={`shrink-0 rounded-md border border-red-300 px-2 py-0.5 font-medium text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-900/40 ${focusRing}`}
          >
            Retry
          </button>
        </div>
      )}

      <div className="min-h-40 border-t border-neutral-200 pt-4 dark:border-neutral-800">
        {status === 'loading' ? (
          <Spinner label="Loading items…" />
        ) : status === 'error' && items.length === 0 ? (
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
          <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {items.map((item) => (
              <ItemRow
                key={item.id}
                item={item}
                isBusy={busyItemId !== null}
                onToggle={(target) => void handleToggle(target)}
                onEdit={setItemToEdit}
                onDelete={setItemToDelete}
              />
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={itemToDelete !== null}
        title="Delete item?"
        message={
          itemToDelete !== null
            ? `"${itemToDelete.name}" will be permanently deleted.`
            : ''
        }
        confirmLabel={isDeleting ? 'Deleting…' : 'Delete'}
        cancelLabel="Cancel"
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => {
          if (!isDeleting) setItemToDelete(null);
        }}
        isConfirming={isDeleting}
      />

      <EditListDialog
        open={isEditListOpen}
        list={list}
        onSubmit={handleRenameList}
        onClose={() => setIsEditListOpen(false)}
      />

      <EditItemDialog
        open={itemToEdit !== null}
        item={itemToEdit}
        onSubmit={handleEditItem}
        onClose={() => setItemToEdit(null)}
      />

      <ConfirmDialog
        open={isDeleteListOpen}
        title="Delete list?"
        message={`"${list.name}" and all of its items will be permanently deleted.`}
        confirmLabel={isDeletingList ? 'Deleting…' : 'Delete'}
        cancelLabel="Cancel"
        onConfirm={() => void handleConfirmDeleteList()}
        onCancel={() => {
          if (!isDeletingList) setIsDeleteListOpen(false);
        }}
        isConfirming={isDeletingList}
      />
    </section>
  );
}
