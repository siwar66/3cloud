import { create } from 'zustand';
import { Task, TaskFilters, TaskSort, Priority, Status } from '@/types';
import { taskApiService } from '@/lib/taskApi';
import { filterTasks, sortTasks } from '@/lib/filters';

interface TasksState {
  // State
  tasks: Task[];
  filteredTasks: Task[];
  isLoading: boolean;
  error: string | null;
  
  // Filters & Sort
  filters: TaskFilters;
  sort: TaskSort;
  
  // Selection
  selectedTaskIds: string[];
  
  // Actions
  loadTasks: () => Promise<void>;
  createTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  bulkUpdateTasks: (taskIds: string[], updates: Partial<Task>) => Promise<void>;
  bulkDeleteTasks: (taskIds: string[]) => Promise<void>;
  
  // Subtasks
  addSubtask: (taskId: string, title: string) => Promise<void>;
  updateSubtask: (taskId: string, subtaskId: string, updates: { title?: string; done?: boolean }) => Promise<void>;
  deleteSubtask: (taskId: string, subtaskId: string) => Promise<void>;
  
  // Filters & Sort
  setFilters: (filters: Partial<TaskFilters>) => void;
  setSort: (sort: TaskSort) => void;
  clearFilters: () => void;
  
  // Selection
  selectTask: (taskId: string) => void;
  selectTasks: (taskIds: string[]) => void;
  toggleTaskSelection: (taskId: string) => void;
  clearSelection: () => void;
  selectAll: () => void;
  
  // Utils
  refreshFilteredTasks: () => void;
  getTaskById: (taskId: string) => Task | undefined;
  duplicateTask: (taskId: string) => Promise<void>;
  getStats: () => Promise<any>;
}

const defaultFilters: TaskFilters = {
  search: '',
  status: [],
  priority: [],
  tags: [],
  dueDateFilter: 'none'
};

const defaultSort: TaskSort = {
  field: 'updatedAt',
  direction: 'desc'
};

export const useTasksStore = create<TasksState>((set, get) => ({
  // Initial state
  tasks: [],
  filteredTasks: [],
  isLoading: false,
  error: null,
  filters: defaultFilters,
  sort: defaultSort,
  selectedTaskIds: [],

  // Load tasks from API
  loadTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const { filters, sort } = get();
      const response = await taskApiService.getTasks(filters, sort);
      const tasks = response.tasks;
      
      set({ 
        tasks, 
        isLoading: false 
      });
      
      // Refresh filtered tasks
      get().refreshFilteredTasks();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors du chargement des tâches';
      set({ 
        error: errorMessage, 
        isLoading: false,
        tasks: []
      });
    }
  },

  // Create new task
  createTask: async (taskData) => {
    set({ isLoading: true, error: null });
    try {
      const newTask = await taskApiService.createTask({
        title: taskData.title,
        description: taskData.description,
        status: taskData.status || 'todo',
        priority: taskData.priority || 'medium',
        dueDate: taskData.dueDate,
        tags: taskData.tags || [],
        subtasks: taskData.subtasks || []
      });

      const { tasks } = get();
      set({ 
        tasks: [newTask, ...tasks], 
        isLoading: false 
      });
      
      get().refreshFilteredTasks();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la création de la tâche';
      set({ 
        error: errorMessage, 
        isLoading: false 
      });
      throw error;
    }
  },

  // Update task
  updateTask: async (taskId, updates) => {
    set({ isLoading: true, error: null });
    try {
      const updatedTask = await taskApiService.updateTask(taskId, updates);
      
      const { tasks } = get();
      const updatedTasks = tasks.map(task => 
        task.id === taskId ? updatedTask : task
      );
      
      set({ 
        tasks: updatedTasks, 
        isLoading: false 
      });
      
      get().refreshFilteredTasks();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la mise à jour de la tâche';
      set({ 
        error: errorMessage, 
        isLoading: false 
      });
      throw error;
    }
  },

  // Delete task
  deleteTask: async (taskId) => {
    set({ isLoading: true, error: null });
    try {
      await taskApiService.deleteTask(taskId);
      
      const { tasks, selectedTaskIds } = get();
      const updatedTasks = tasks.filter(task => task.id !== taskId);
      const updatedSelection = selectedTaskIds.filter(id => id !== taskId);
      
      set({ 
        tasks: updatedTasks,
        selectedTaskIds: updatedSelection,
        isLoading: false 
      });
      
      get().refreshFilteredTasks();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la suppression de la tâche';
      set({ 
        error: errorMessage, 
        isLoading: false 
      });
      throw error;
    }
  },

  // Bulk update tasks
  bulkUpdateTasks: async (taskIds, updates) => {
    set({ isLoading: true, error: null });
    try {
      await taskApiService.bulkUpdateTasks(taskIds, updates);
      
      // Reload tasks to get updated data
      await get().loadTasks();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la mise à jour en lot';
      set({ 
        error: errorMessage, 
        isLoading: false 
      });
      throw error;
    }
  },

  // Bulk delete tasks
  bulkDeleteTasks: async (taskIds) => {
    set({ isLoading: true, error: null });
    try {
      await taskApiService.bulkDeleteTasks(taskIds);
      
      const { tasks } = get();
      const updatedTasks = tasks.filter(task => !taskIds.includes(task.id));
      
      set({ 
        tasks: updatedTasks,
        selectedTaskIds: [],
        isLoading: false 
      });
      
      get().refreshFilteredTasks();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la suppression en lot';
      set({ 
        error: errorMessage, 
        isLoading: false 
      });
      throw error;
    }
  },

  // Add subtask
  addSubtask: async (taskId, title) => {
    try {
      const updatedTask = await taskApiService.addSubtask(taskId, title);
      
      const { tasks } = get();
      const updatedTasks = tasks.map(task => 
        task.id === taskId ? updatedTask : task
      );
      
      set({ tasks: updatedTasks });
      get().refreshFilteredTasks();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de l\'ajout de la sous-tâche';
      set({ error: errorMessage });
      throw error;
    }
  },

  // Update subtask
  updateSubtask: async (taskId, subtaskId, updates) => {
    try {
      const updatedTask = await taskApiService.updateSubtask(taskId, subtaskId, updates);
      
      const { tasks } = get();
      const updatedTasks = tasks.map(task => 
        task.id === taskId ? updatedTask : task
      );
      
      set({ tasks: updatedTasks });
      get().refreshFilteredTasks();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la mise à jour de la sous-tâche';
      set({ error: errorMessage });
      throw error;
    }
  },

  // Delete subtask
  deleteSubtask: async (taskId, subtaskId) => {
    try {
      const updatedTask = await taskApiService.deleteSubtask(taskId, subtaskId);
      
      const { tasks } = get();
      const updatedTasks = tasks.map(task => 
        task.id === taskId ? updatedTask : task
      );
      
      set({ tasks: updatedTasks });
      get().refreshFilteredTasks();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la suppression de la sous-tâche';
      set({ error: errorMessage });
      throw error;
    }
  },

  // Duplicate task
  duplicateTask: async (taskId) => {
    set({ isLoading: true, error: null });
    try {
      const duplicatedTask = await taskApiService.duplicateTask(taskId);
      
      const { tasks } = get();
      set({ 
        tasks: [duplicatedTask, ...tasks], 
        isLoading: false 
      });
      
      get().refreshFilteredTasks();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la duplication de la tâche';
      set({ 
        error: errorMessage, 
        isLoading: false 
      });
      throw error;
    }
  },

  // Get stats
  getStats: async () => {
    try {
      return await taskApiService.getTaskStats();
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error);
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
  },

  // Set filters
  setFilters: (newFilters) => {
    const { filters } = get();
    const updatedFilters = { ...filters, ...newFilters };
    set({ filters: updatedFilters });
    get().refreshFilteredTasks();
    // Reload tasks with new filters
    get().loadTasks();
  },

  // Set sort
  setSort: (sort) => {
    set({ sort });
    get().refreshFilteredTasks();
    // Reload tasks with new sort
    get().loadTasks();
  },

  // Clear filters
  clearFilters: () => {
    set({ filters: defaultFilters });
    get().refreshFilteredTasks();
    get().loadTasks();
  },

  // Selection methods
  selectTask: (taskId) => {
    const { selectedTaskIds } = get();
    if (!selectedTaskIds.includes(taskId)) {
      set({ selectedTaskIds: [...selectedTaskIds, taskId] });
    }
  },

  selectTasks: (taskIds) => {
    set({ selectedTaskIds: taskIds });
  },

  toggleTaskSelection: (taskId) => {
    const { selectedTaskIds } = get();
    if (selectedTaskIds.includes(taskId)) {
      set({ selectedTaskIds: selectedTaskIds.filter(id => id !== taskId) });
    } else {
      set({ selectedTaskIds: [...selectedTaskIds, taskId] });
    }
  },

  clearSelection: () => {
    set({ selectedTaskIds: [] });
  },

  selectAll: () => {
    const { filteredTasks } = get();
    const allTaskIds = filteredTasks.map(task => task.id);
    set({ selectedTaskIds: allTaskIds });
  },

  // Refresh filtered tasks
  refreshFilteredTasks: () => {
    const { tasks, filters, sort } = get();
    let filtered = filterTasks(tasks, filters);
    filtered = sortTasks(filtered, sort);
    set({ filteredTasks: filtered });
  },

  // Get task by ID
  getTaskById: (taskId) => {
    const { tasks } = get();
    return tasks.find(task => task.id === taskId);
  }
}));