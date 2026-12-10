import { useCallback, useEffect, useRef, useState } from 'react';
import { completeAll as completeAllRequest, listItems } from '../api/client';
import type { CompleteAllResponse, TodoItem } from '../api/types';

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
}

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Failed to load items';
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
        setItems(data);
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
  };
}
