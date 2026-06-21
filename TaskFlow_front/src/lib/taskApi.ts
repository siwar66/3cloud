import { Task, TaskFilters, TaskSort } from '@/types';
import { apiClient, ApiResponse } from './api';

// Types pour les requêtes de tâches
interface CreateTaskRequest {
  title: string;
  description?: string;
  status?: 'todo' | 'in_progress' | 'done' | 'archived';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string;
  tags?: string[];
  subtasks?: { title: string; done: boolean }[];
}

interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: 'todo' | 'in_progress' | 'done' | 'archived';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string;
  tags?: string[];
  subtasks?: { id: string; title: string; done: boolean }[];
}

interface TasksResponse {
  tasks: Task[];
  total: number;
  pages: number;
}

interface TaskStats {
  total: number;
  todo: number;
  in_progress: number;
  done: number;
  archived: number;
  low: number;
  medium: number;
  high: number;
  urgent: number;
  overdue: number;
}

export class TaskApiService {
  private static instance: TaskApiService;

  static getInstance(): TaskApiService {
    if (!TaskApiService.instance) {
      TaskApiService.instance = new TaskApiService();
    }
    return TaskApiService.instance;
  }

  // Récupérer toutes les tâches avec filtres et pagination
  async getTasks(filters?: Partial<TaskFilters>, sort?: TaskSort, page = 1, limit = 50): Promise<TasksResponse> {
    try {
      const params = new URLSearchParams();
      
      // Pagination
      params.append('page', page.toString());
      params.append('limit', limit.toString());
      
      // Tri
      if (sort) {
        params.append('sortBy', sort.field);
        params.append('sortOrder', sort.direction);
      }
      
      // Filtres
      if (filters) {
        if (filters.status && filters.status.length > 0) {
          params.append('status', filters.status.join(','));
        }
        if (filters.priority && filters.priority.length > 0) {
          params.append('priority', filters.priority.join(','));
        }
        if (filters.tags && filters.tags.length > 0) {
          params.append('tags', filters.tags.join(','));
        }
        if (filters.search) {
          params.append('search', filters.search);
        }
        if (filters.dueDateFilter && filters.dueDateFilter !== 'none') {
          params.append('dueDateFilter', filters.dueDateFilter);
        }
      }

      const queryString = params.toString();
      const endpoint = queryString ? `/tasks?${queryString}` : '/tasks';
      
      const response: ApiResponse<Task[]> = await apiClient.get(endpoint);
      
      if (!response.success) {
        throw new Error('Erreur lors de la récupération des tâches');
      }

      // Adapter la réponse du backend à la structure attendue
      return {
        tasks: response.data,
        total: response.pagination?.total || response.data.length,
        pages: response.pagination?.pages || 1
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des tâches:', error);
      throw error instanceof Error ? error : new Error('Erreur lors de la récupération des tâches');
    }
  }

  // Récupérer une tâche par ID
  async getTaskById(taskId: string): Promise<Task> {
    try {
      const response: ApiResponse<Task> = await apiClient.get(`/tasks/${taskId}`);
      
      if (!response.success) {
        throw new Error('Tâche non trouvée');
      }

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération de la tâche:', error);
      throw error instanceof Error ? error : new Error('Erreur lors de la récupération de la tâche');
    }
  }

  // Créer une nouvelle tâche
  async createTask(taskData: CreateTaskRequest): Promise<Task> {
    try {
      const response: ApiResponse<Task> = await apiClient.post('/tasks', taskData);
      
      if (!response.success) {
        throw new Error('Erreur lors de la création de la tâche');
      }

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de la tâche:', error);
      throw error instanceof Error ? error : new Error('Erreur lors de la création de la tâche');
    }
  }

  // Mettre à jour une tâche
  async updateTask(taskId: string, updates: UpdateTaskRequest): Promise<Task> {
    try {
      const response: ApiResponse<Task> = await apiClient.put(`/tasks/${taskId}`, updates);
      
      if (!response.success) {
        throw new Error('Erreur lors de la mise à jour de la tâche');
      }

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la tâche:', error);
      throw error instanceof Error ? error : new Error('Erreur lors de la mise à jour de la tâche');
    }
  }

  // Supprimer une tâche
  async deleteTask(taskId: string): Promise<void> {
    try {
      const response: ApiResponse<{ message: string }> = await apiClient.delete(`/tasks/${taskId}`);
      
      if (!response.success) {
        throw new Error('Erreur lors de la suppression de la tâche');
      }
    } catch (error) {
      console.error('Erreur lors de la suppression de la tâche:', error);
      throw error instanceof Error ? error : new Error('Erreur lors de la suppression de la tâche');
    }
  }

  // Mise à jour en lot
  async bulkUpdateTasks(taskIds: string[], updates: Partial<UpdateTaskRequest>): Promise<void> {
    try {
      const response: ApiResponse<{ updated: number }> = await apiClient.put('/tasks/bulk', {
        taskIds,
        updates
      });
      
      if (!response.success) {
        throw new Error('Erreur lors de la mise à jour en lot');
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour en lot:', error);
      throw error instanceof Error ? error : new Error('Erreur lors de la mise à jour en lot');
    }
  }

  // Suppression en lot
  async bulkDeleteTasks(taskIds: string[]): Promise<void> {
    try {
      const response: ApiResponse<{ deleted: number }> = await apiClient.request('/tasks/bulk', {
        method: 'DELETE',
        body: JSON.stringify({ taskIds })
      });
      
      if (!response.success) {
        throw new Error('Erreur lors de la suppression en lot');
      }
    } catch (error) {
      console.error('Erreur lors de la suppression en lot:', error);
      throw error instanceof Error ? error : new Error('Erreur lors de la suppression en lot');
    }
  }

  // Statistiques des tâches
  async getTaskStats(): Promise<TaskStats> {
    try {
      const response: ApiResponse<TaskStats> = await apiClient.get('/tasks/stats');
      
      if (!response.success) {
        throw new Error('Erreur lors de la récupération des statistiques');
      }

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error);
      // Retourner des statistiques par défaut en cas d'erreur
      return {
        total: 0,
        todo: 0,
        in_progress: 0,
        done: 0,
        archived: 0,
        low: 0,
        medium: 0,
        high: 0,
        urgent: 0,
        overdue: 0
      };
    }
  }

  // Dupliquer une tâche
  async duplicateTask(taskId: string): Promise<Task> {
    try {
      const response: ApiResponse<Task> = await apiClient.post(`/tasks/${taskId}/duplicate`);
      
      if (!response.success) {
        throw new Error('Erreur lors de la duplication de la tâche');
      }

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la duplication de la tâche:', error);
      throw error instanceof Error ? error : new Error('Erreur lors de la duplication de la tâche');
    }
  }

  // Gestion des sous-tâches
  async addSubtask(taskId: string, title: string): Promise<Task> {
    try {
      const response: ApiResponse<Task> = await apiClient.post(`/tasks/${taskId}/subtasks`, {
        title
      });
      
      if (!response.success) {
        throw new Error('Erreur lors de l\'ajout de la sous-tâche');
      }

      return response.data;
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la sous-tâche:', error);
      throw error instanceof Error ? error : new Error('Erreur lors de l\'ajout de la sous-tâche');
    }
  }

  async updateSubtask(taskId: string, subtaskId: string, updates: { title?: string; done?: boolean }): Promise<Task> {
    try {
      const response: ApiResponse<Task> = await apiClient.put(`/tasks/${taskId}/subtasks/${subtaskId}`, updates);
      
      if (!response.success) {
        throw new Error('Erreur lors de la mise à jour de la sous-tâche');
      }

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la sous-tâche:', error);
      throw error instanceof Error ? error : new Error('Erreur lors de la mise à jour de la sous-tâche');
    }
  }

  async deleteSubtask(taskId: string, subtaskId: string): Promise<Task> {
    try {
      const response: ApiResponse<Task> = await apiClient.delete(`/tasks/${taskId}/subtasks/${subtaskId}`);
      
      if (!response.success) {
        throw new Error('Erreur lors de la suppression de la sous-tâche');
      }

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la suppression de la sous-tâche:', error);
      throw error instanceof Error ? error : new Error('Erreur lors de la suppression de la sous-tâche');
    }
  }
}

export const taskApiService = TaskApiService.getInstance();