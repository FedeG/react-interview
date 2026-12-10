export interface TodoList {
  id: number;
  name: string;
}

export interface TodoItem {
  id: number;
  name: string;
  description: string;
  isCompleted: boolean;
  listId: number;
}

export interface CreateItemInput {
  name: string;
  description: string;
}

export interface ReplaceItemInput {
  name: string;
  description: string;
  isCompleted: boolean;
}

export interface CompleteAllResponse {
  jobId: string;
  todoListId: number;
  status: 'queued';
}

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}
