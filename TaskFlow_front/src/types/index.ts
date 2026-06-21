export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type Status = 'todo' | 'in_progress' | 'done' | 'archived';

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: Status;
  priority: Priority;
  dueDate?: string; // ISO
  tags: string[];
  subtasks: Subtask[];
  createdAt: string; // ISO
  updatedAt: string; // ISO
  recurring?: {
    rule: 'daily' | 'weekly' | 'monthly';
    interval?: number;
  };
}

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface TaskFilters {
  search: string;
  status: Status[];
  priority: Priority[];
  tags: string[];
  dueDateFilter: 'overdue' | 'today' | 'week' | 'month' | 'none';
}

export interface TaskSort {
  field: 'title' | 'createdAt' | 'updatedAt' | 'dueDate' | 'priority';
  direction: 'asc' | 'desc';
}

export interface Settings {
  theme: 'light' | 'dark' | 'system';
  density: 'comfortable' | 'compact';
  keyboardShortcuts: boolean;
  notifications: boolean;
}