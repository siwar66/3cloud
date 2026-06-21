import { Task, TaskFilters, TaskSort, Priority, Status } from '@/types';
import { isAfter, isBefore, isToday, isThisWeek, isThisMonth, isPast } from 'date-fns';

export function filterTasks(tasks: Task[], filters: TaskFilters): Task[] {
  return tasks.filter(task => {
    // Recherche textuelle
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch = 
        task.title.toLowerCase().includes(searchLower) ||
        (task.description?.toLowerCase().includes(searchLower)) ||
        task.tags.some(tag => tag.toLowerCase().includes(searchLower));
      
      if (!matchesSearch) return false;
    }

    // Filtre par statut
    if (filters.status.length > 0 && !filters.status.includes(task.status)) {
      return false;
    }

    // Filtre par priorité
    if (filters.priority.length > 0 && !filters.priority.includes(task.priority)) {
      return false;
    }

    // Filtre par tags
    if (filters.tags.length > 0) {
      const hasMatchingTag = filters.tags.some(filterTag => 
        task.tags.includes(filterTag)
      );
      if (!hasMatchingTag) return false;
    }

    // Filtre par date d'échéance
    if (filters.dueDateFilter !== 'none' && task.dueDate) {
      const dueDate = new Date(task.dueDate);
      
      switch (filters.dueDateFilter) {
        case 'overdue':
          if (!isPast(dueDate) || isToday(dueDate)) return false;
          break;
        case 'today':
          if (!isToday(dueDate)) return false;
          break;
        case 'week':
          if (!isThisWeek(dueDate)) return false;
          break;
        case 'month':
          if (!isThisMonth(dueDate)) return false;
          break;
      }
    }

    return true;
  });
}

export function sortTasks(tasks: Task[], sort: TaskSort): Task[] {
  return [...tasks].sort((a, b) => {
    let comparison = 0;

    switch (sort.field) {
      case 'title':
        comparison = a.title.localeCompare(b.title);
        break;
      case 'createdAt':
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        break;
      case 'updatedAt':
        comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
        break;
      case 'dueDate':
        if (!a.dueDate && !b.dueDate) comparison = 0;
        else if (!a.dueDate) comparison = 1;
        else if (!b.dueDate) comparison = -1;
        else comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        break;
      case 'priority':
        const priorityOrder: Record<Priority, number> = {
          urgent: 0,
          high: 1,
          medium: 2,
          low: 3
        };
        comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
        break;
    }

    return sort.direction === 'desc' ? -comparison : comparison;
  });
}

export function getTasksByStatus(tasks: Task[]): Record<Status, Task[]> {
  return {
    todo: tasks.filter(task => task.status === 'todo'),
    in_progress: tasks.filter(task => task.status === 'in_progress'),
    done: tasks.filter(task => task.status === 'done'),
    archived: tasks.filter(task => task.status === 'archived')
  };
}

export function getOverdueTasks(tasks: Task[]): Task[] {
  const now = new Date();
  return tasks.filter(task => 
    task.dueDate && 
    task.status !== 'done' && 
    task.status !== 'archived' &&
    isPast(new Date(task.dueDate)) && 
    !isToday(new Date(task.dueDate))
  );
}

export function getTodayTasks(tasks: Task[]): Task[] {
  return tasks.filter(task => 
    task.dueDate && 
    task.status !== 'archived' &&
    isToday(new Date(task.dueDate))
  );
}

export function getUpcomingTasks(tasks: Task[], days: number = 7): Task[] {
  const now = new Date();
  const futureDate = new Date();
  futureDate.setDate(now.getDate() + days);

  return tasks.filter(task => 
    task.dueDate && 
    task.status !== 'done' && 
    task.status !== 'archived' &&
    isAfter(new Date(task.dueDate), now) &&
    isBefore(new Date(task.dueDate), futureDate)
  );
}

export function getCompletedTasksCount(tasks: Task[]): number {
  return tasks.filter(task => task.status === 'done').length;
}

export function getTaskPriorityColor(priority: Priority): string {
  switch (priority) {
    case 'urgent':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
    case 'high':
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
    case 'low':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
  }
}

export function getTaskStatusColor(status: Status): string {
  switch (status) {
    case 'todo':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
    case 'in_progress':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
    case 'done':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    case 'archived':
      return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
  }
}