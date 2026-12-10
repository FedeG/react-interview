import { useCallback, useEffect, useRef, useState } from 'react';
import {
  completeAll as completeAllRequest,
  createItem as createItemRequest,
  deleteItem as deleteItemRequest,
  listItems,
  updateItem as updateItemRequest,
} from '../api/client';
import type {
  CompleteAllResponse,
  CreateItemInput,
  ReplaceItemInput,
  TodoItem,
} from '../api/types';

export type TodoItemsStatus = 'loading' | 'error' | 'ready';

export interface RefreshOptions {
  background?: boolean;
}

export interface UseTodoItemsResult {
  items: TodoItem[];
  status: TodoItemsStatus;
  error: string | null;
  isRefreshing: boolean;
  refresh: (options?: RefreshOptions) => Promise<void>;
  completeAll: () => Promise<CompleteAllResponse>;
  addItem: (input: CreateItemInput) => Promise<TodoItem>;
  updateItem: (itemId: number, input: ReplaceItemInput) => Promise<void>;
  toggleItem: (item: TodoItem) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
}

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Failed to load items';
}

function sortById(items: TodoItem[]): TodoItem[] {
  return [...items].sort((a, b) => a.id - b.id);
}

export function useTodoItems(listId: number | null): UseTodoItemsResult {
  const [items, setItems] = useState<TodoItem[]>([]);
  const [status, setStatus] = useState<TodoItemsStatus>(
    listId === null ? 'ready' : 'loading',
  );
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const activeListIdRef = useRef(listId);
  const abortRef = useRef<AbortController | null>(null);
  // Incremented whenever a mutation applies its result so in-flight refreshes
  // cannot overwrite newer data.
  const mutationSeqRef = useRef(0);

  // Reset derived state during render: when the list changes, the previous
  // list's items must never be exposed, not even for a single frame.
  const [ownerListId, setOwnerListId] = useState(listId);
  if (ownerListId !== listId) {
    setOwnerListId(listId);
    activeListIdRef.current = listId;
    setItems([]);
    setStatus(listId === null ? 'ready' : 'loading');
    setError(null);
    setIsRefreshing(false);
  }

  const refresh = useCallback(
    async (options: RefreshOptions = {}): Promise<void> => {
      const targetId = listId;

      if (targetId === null) {
        abortRef.current?.abort();
        setItems([]);
        setStatus('ready');
        setError(null);
        setIsRefreshing(false);
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const refreshSeq = mutationSeqRef.current;

      if (options.background === true) {
        setIsRefreshing(true);
      } else {
        setIsRefreshing(false);
        setItems([]);
        setStatus('loading');
        setError(null);
      }

      try {
        const data = await listItems(targetId, controller.signal);
        if (
          controller.signal.aborted ||
          activeListIdRef.current !== targetId
        ) {
          return;
        }
        if (mutationSeqRef.current !== refreshSeq) {
          setIsRefreshing(false);
          return;
        }
        setItems(sortById(Array.isArray(data) ? data : []));
        setStatus('ready');
        setError(null);
        setIsRefreshing(false);
      } catch (err) {
        if (
          controller.signal.aborted ||
          activeListIdRef.current !== targetId
        ) {
          return;
        }
        if (mutationSeqRef.current !== refreshSeq) {
          setIsRefreshing(false);
          return;
        }
        setError(toMessage(err));
        setStatus('error');
        setIsRefreshing(false);
      }
    },
    [listId],
  );

  const completeAll = useCallback((): Promise<CompleteAllResponse> => {
    if (listId === null) {
      return Promise.reject(new Error('No list selected'));
    }
    return completeAllRequest(listId);
  }, [listId]);

  const addItem = useCallback(
    async (input: CreateItemInput): Promise<TodoItem> => {
      if (listId === null) throw new Error('No list selected');

      const created = await createItemRequest(listId, input);
      if (activeListIdRef.current !== listId) return created;

      mutationSeqRef.current += 1;
      setItems((prev) =>
        sortById([...prev.filter((entry) => entry.id !== created.id), created]),
      );
      setStatus('ready');
      setError(null);
      return created;
    },
    [listId],
  );

  const updateItem = useCallback(
    async (itemId: number, input: ReplaceItemInput): Promise<void> => {
      if (listId === null) throw new Error('No list selected');

      const updated = await updateItemRequest(listId, itemId, input);
      if (activeListIdRef.current !== listId) return;

      mutationSeqRef.current += 1;
      setItems((prev) => {
        const exists = prev.some((entry) => entry.id === updated.id);
        const next = exists
          ? prev.map((entry) => (entry.id === updated.id ? updated : entry))
          : [...prev, updated];
        return sortById(next);
      });
      setStatus('ready');
      setError(null);
    },
    [listId],
  );

  const toggleItem = useCallback(
    async (item: TodoItem): Promise<void> => {
      await updateItem(item.id, {
        name: item.name,
        description: item.description,
        isCompleted: !item.isCompleted,
      });
    },
    [updateItem],
  );

  const removeItem = useCallback(
    async (itemId: number): Promise<void> => {
      if (listId === null) throw new Error('No list selected');

      await deleteItemRequest(listId, itemId);
      if (activeListIdRef.current !== listId) return;

      mutationSeqRef.current += 1;
      setItems((prev) => prev.filter((entry) => entry.id !== itemId));
      setStatus('ready');
      setError(null);
    },
    [listId],
  );

  useEffect(() => {
    activeListIdRef.current = listId;
    void refresh();
  }, [listId, refresh]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  return {
    items,
    status,
    error,
    isRefreshing,
    refresh,
    completeAll,
    addItem,
    updateItem,
    toggleItem,
    removeItem,
  };
}
