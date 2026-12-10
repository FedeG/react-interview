import type {
  CompleteAllResponse,
  CreateItemInput,
  ReplaceItemInput,
  TodoItem,
  TodoList,
} from './types';
import { ApiError } from './types';

const BASE_URL = (
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000'
).replace(/\/+$/, '');

function parseBody(text: string): unknown {
  if (text.length === 0) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function extractMessage(body: unknown, fallback: string): string {
  if (body !== null && typeof body === 'object' && 'message' in body) {
    const message = (body as { message: unknown }).message;
    if (typeof message === 'string') return message;
    if (
      Array.isArray(message) &&
      message.length > 0 &&
      message.every((entry) => typeof entry === 'string')
    ) {
      return message.join(', ');
    }
  }
  return fallback;
}

export async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...init, headers });
  const body = parseBody(await res.text());

  if (!res.ok) {
    throw new ApiError(res.status, extractMessage(body, res.statusText));
  }

  return body as T;
}

export function listLists(signal?: AbortSignal): Promise<TodoList[]> {
  return request<TodoList[]>('/api/todolists', { signal });
}

export function createList(name: string): Promise<TodoList> {
  return request<TodoList>('/api/todolists', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
}

export function updateList(id: number, name: string): Promise<TodoList> {
  return request<TodoList>(`/api/todolists/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ name }),
  });
}

export async function deleteList(id: number): Promise<void> {
  await request<null>(`/api/todolists/${id}`, { method: 'DELETE' });
}

export function listItems(
  listId: number,
  signal?: AbortSignal,
): Promise<TodoItem[]> {
  return request<TodoItem[]>(`/api/todolists/${listId}/items`, { signal });
}

export function createItem(
  listId: number,
  input: CreateItemInput,
): Promise<TodoItem> {
  return request<TodoItem>(`/api/todolists/${listId}/items`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateItem(
  listId: number,
  itemId: number,
  input: ReplaceItemInput,
): Promise<TodoItem> {
  return request<TodoItem>(`/api/todolists/${listId}/items/${itemId}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export async function deleteItem(
  listId: number,
  itemId: number,
): Promise<void> {
  await request<null>(`/api/todolists/${listId}/items/${itemId}`, {
    method: 'DELETE',
  });
}

export function completeAll(listId: number): Promise<CompleteAllResponse> {
  return request<CompleteAllResponse>(
    `/api/todolists/${listId}/items/complete-all`,
    { method: 'POST' },
  );
}
