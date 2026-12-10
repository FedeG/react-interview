import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createList as createListRequest,
  deleteList as deleteListRequest,
  listLists,
  updateList as updateListRequest,
} from '../api/client';
import type { TodoList } from '../api/types';

export type TodoListsStatus = 'loading' | 'error' | 'ready';

export interface UseTodoListsResult {
  lists: TodoList[];
  selectedListId: number | null;
  selectedList: TodoList | null;
  status: TodoListsStatus;
  error: string | null;
  refresh: () => Promise<void>;
  createList: (name: string) => Promise<void>;
  renameList: (id: number, name: string) => Promise<void>;
  removeList: (id: number) => Promise<void>;
  selectList: (id: number) => void;
}

function sortById(lists: TodoList[]): TodoList[] {
  return [...lists].sort((a, b) => a.id - b.id);
}

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Failed to load lists';
}

export function useTodoLists(): UseTodoListsResult {
  const [lists, setLists] = useState<TodoList[]>([]);
  const [selectedListId, setSelectedListId] = useState<number | null>(null);
  const [status, setStatus] = useState<TodoListsStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  // Incremented whenever a mutation applies its result so in-flight refreshes
  // cannot overwrite newer data.
  const mutationSeqRef = useRef(0);

  const refresh = useCallback(async (): Promise<void> => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const refreshSeq = mutationSeqRef.current;

    setStatus('loading');
    setError(null);

    try {
      const data = await listLists(controller.signal);
      if (controller.signal.aborted) return;
      if (mutationSeqRef.current !== refreshSeq) {
        setStatus('ready');
        return;
      }
      setLists(sortById(Array.isArray(data) ? data : []));
      setStatus('ready');
    } catch (err) {
      if (controller.signal.aborted) return;
      if (mutationSeqRef.current !== refreshSeq) {
        setStatus('ready');
        return;
      }
      setError(toMessage(err));
      setStatus('error');
    }
  }, []);

  const createList = useCallback(async (name: string): Promise<void> => {
    const created = await createListRequest(name);
    mutationSeqRef.current += 1;
    setLists((previous) => sortById([...previous, created]));
    setSelectedListId(created.id);
  }, []);

  const renameList = useCallback(
    async (id: number, name: string): Promise<void> => {
      const updated = await updateListRequest(id, name);
      mutationSeqRef.current += 1;
      setLists((previous) =>
        sortById(
          previous.map((list) => (list.id === updated.id ? updated : list)),
        ),
      );
    },
    [],
  );

  const removeList = useCallback(async (id: number): Promise<void> => {
    await deleteListRequest(id);
    mutationSeqRef.current += 1;
    setLists((previous) => previous.filter((list) => list.id !== id));
  }, []);

  const selectList = useCallback((id: number): void => {
    setSelectedListId(id);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  useEffect(() => {
    setSelectedListId((previous) => {
      if (previous !== null && lists.some((list) => list.id === previous)) {
        return previous;
      }
      return lists.length > 0 ? lists[0].id : null;
    });
  }, [lists]);

  const selectedList = useMemo(
    () => lists.find((list) => list.id === selectedListId) ?? null,
    [lists, selectedListId],
  );

  return {
    lists,
    selectedListId,
    selectedList,
    status,
    error,
    refresh,
    createList,
    renameList,
    removeList,
    selectList,
  };
}
