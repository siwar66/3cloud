"use client";

import { useState, useEffect } from "react";
import { useTasksStore } from "@/hooks/useTasksStore";
import { useKeyboardShortcuts, defaultShortcuts } from "@/lib/keyboard";
import { useSettingsStore } from "@/hooks/useSettingsStore";
import { TaskCard } from "@/components/tasks/TaskCard";
import { TaskFormDialog } from "@/components/tasks/TaskFormDialog";
import { BulkActionsBar } from "@/components/tasks/BulkActionsBar";
import { FilterSheet } from "@/components/tasks/FilterSheet";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { 
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  CheckSquare2,
  Grid3X3,
  List,
  ArrowUpDown
} from "lucide-react";
import { Task, Status, Priority, TaskSort } from "@/types";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Composant SortableTaskCard pour le drag & drop
function SortableTaskCard({ task, ...props }: { task: Task } & any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <TaskCard
        {...props}
        task={task}
        isDragging={isDragging}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
}

export default function TasksPage() {
  const {
    filteredTasks,
    selectedTaskIds,
    filters,
    sort,
    isLoading,
    createTask,
    updateTask,
    deleteTask,
    bulkUpdateTasks,
    bulkDeleteTasks,
    setFilters,
    setSort,
    clearFilters,
    selectAll,
    clearSelection,
    toggleTaskSelection,
    refreshFilteredTasks
  } = useTasksStore();

  const { keyboardShortcuts } = useSettingsStore();

  const [showTaskDialog, setShowTaskDialog] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [searchValue, setSearchValue] = useState(filters.search);

  // Drag & drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Raccourcis clavier
  useKeyboardShortcuts([
    {
      ...defaultShortcuts.NEW_TASK,
      action: () => setShowTaskDialog(true),
      description: 'Nouvelle tâche'
    },
    {
      ...defaultShortcuts.SEARCH,
      action: () => {
        const searchInput = document.querySelector('input[placeholder*="Rechercher"]') as HTMLInputElement;
        searchInput?.focus();
      },
      description: 'Focus sur la recherche'
    },
    {
      ...defaultShortcuts.ESCAPE,
      action: () => {
        setShowTaskDialog(false);
        setEditingTask(undefined);
        clearSelection();
      },
      description: 'Fermer/Annuler'
    }
  ], keyboardShortcuts);

  // Sync search with filters
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setFilters({ search: searchValue });
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchValue, setFilters]);

  const handleCreateTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      await createTask(taskData);
      toast.success("Tâche créée avec succès");
    } catch (error) {
      toast.error("Erreur lors de la création de la tâche");
    }
  };

  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      await updateTask(taskId, updates);
      toast.success("Tâche mise à jour");
    } catch (error) {
      toast.error("Erreur lors de la mise à jour");
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    setTaskToDelete(taskId);
    setShowDeleteDialog(true);
  };

  const confirmDeleteTask = async () => {
    if (taskToDelete) {
      try {
        await deleteTask(taskToDelete);
        toast.success("Tâche supprimée");
      } catch (error) {
        toast.error("Erreur lors de la suppression");
      }
    }
    setShowDeleteDialog(false);
    setTaskToDelete(null);
  };

  const handleStatusChange = async (taskId: string, status: Status) => {
    await handleUpdateTask(taskId, { status });
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setShowTaskDialog(true);
  };

  const handleSaveTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingTask) {
      await handleUpdateTask(editingTask.id, taskData);
    } else {
      await handleCreateTask(taskData);
    }
    setEditingTask(undefined);
  };

  const handleBulkStatusChange = async (status: Status) => {
    try {
      await bulkUpdateTasks(selectedTaskIds, { status });
      toast.success(`${selectedTaskIds.length} tâche(s) mise(s) à jour`);
      clearSelection();
    } catch (error) {
      toast.error("Erreur lors de la mise à jour");
    }
  };

  const handleBulkPriorityChange = async (priority: Priority) => {
    try {
      await bulkUpdateTasks(selectedTaskIds, { priority });
      toast.success(`${selectedTaskIds.length} tâche(s) mise(s) à jour`);
      clearSelection();
    } catch (error) {
      toast.error("Erreur lors de la mise à jour");
    }
  };

  const handleBulkDelete = () => {
    setShowBulkDeleteDialog(true);
  };

  const confirmBulkDelete = async () => {
    try {
      await bulkDeleteTasks(selectedTaskIds);
      toast.success(`${selectedTaskIds.length} tâche(s) supprimée(s)`);
      clearSelection();
    } catch (error) {
      toast.error("Erreur lors de la suppression");
    }
    setShowBulkDeleteDialog(false);
  };

  const handleBulkArchive = async () => {
    await handleBulkStatusChange('archived');
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      const oldIndex = filteredTasks.findIndex(task => task.id === active.id);
      const newIndex = filteredTasks.findIndex(task => task.id === over.id);
      
      // Pour la démo, on réorganise juste visuellement
      // Dans une vraie app, vous pourriez sauvegarder l'ordre
      const newOrder = arrayMove(filteredTasks, oldIndex, newIndex);
      // Ici vous pourriez sauvegarder le nouvel ordre
    }
  };

  const activeFiltersCount = 
    filters.status.length + 
    filters.priority.length + 
    filters.tags.length + 
    (filters.dueDateFilter !== 'none' ? 1 : 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mes tâches</h1>
          <p className="text-muted-foreground">
            Gérez et organisez toutes vos tâches
          </p>
        </div>
        
        <Button onClick={() => setShowTaskDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nouvelle tâche
        </Button>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher des tâches..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <FilterSheet>
            <Button variant="outline" className="relative">
              <Filter className="h-4 w-4 mr-2" />
              Filtres
              {activeFiltersCount > 0 && (
                <Badge 
                  variant="secondary" 
                  className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
                >
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
          </FilterSheet>

          <Select value={`${sort.field}-${sort.direction}`} onValueChange={(value) => {
            const [field, direction] = value.split('-') as [TaskSort['field'], TaskSort['direction']];
            setSort({ field, direction });
          }}>
            <SelectTrigger className="w-40">
              <ArrowUpDown className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="updatedAt-desc">Plus récent</SelectItem>
              <SelectItem value="updatedAt-asc">Plus ancien</SelectItem>
              <SelectItem value="title-asc">Titre A-Z</SelectItem>
              <SelectItem value="title-desc">Titre Z-A</SelectItem>
              <SelectItem value="priority-asc">Priorité ↑</SelectItem>
              <SelectItem value="priority-desc">Priorité ↓</SelectItem>
              <SelectItem value="dueDate-asc">Échéance ↑</SelectItem>
              <SelectItem value="dueDate-desc">Échéance ↓</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex">
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
              className="rounded-r-none"
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
              className="rounded-l-none"
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Active filters */}
      {activeFiltersCount > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm text-muted-foreground">Filtres actifs:</span>
          {filters.status.map(status => (
            <Badge key={status} variant="secondary">
              Status: {status}
            </Badge>
          ))}
          {filters.priority.map(priority => (
            <Badge key={priority} variant="secondary">
              Priorité: {priority}
            </Badge>
          ))}
          {filters.tags.map(tag => (
            <Badge key={tag} variant="secondary">
              Tag: {tag}
            </Badge>
          ))}
          {filters.dueDateFilter !== 'none' && (
            <Badge variant="secondary">
              Échéance: {filters.dueDateFilter}
            </Badge>
          )}
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Effacer tout
          </Button>
        </div>
      )}

      {/* Tasks count and bulk actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            {filteredTasks.length} tâche{filteredTasks.length > 1 ? 's' : ''}
          </span>
          
          {filteredTasks.length > 0 && (
            <div className="flex items-center gap-2">
              <Checkbox
                checked={selectedTaskIds.length === filteredTasks.length}
                onCheckedChange={(checked) => {
                  if (checked) {
                    selectAll();
                  } else {
                    clearSelection();
                  }
                }}
              />
              <span className="text-sm text-muted-foreground">
                Tout sélectionner
              </span>
            </div>
          )}
        </div>
      </div>

      <Separator />

      {/* Tasks List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />
          ))}
        </div>
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare2}
          title="Aucune tâche trouvée"
          description={
            activeFiltersCount > 0
              ? "Aucune tâche ne correspond à vos critères de filtrage."
              : "Commencez par créer votre première tâche."
          }
          action={
            activeFiltersCount > 0
              ? { label: "Effacer les filtres", onClick: clearFilters }
              : { label: "Créer une tâche", onClick: () => setShowTaskDialog(true) }
          }
        />
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={filteredTasks.map(task => task.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className={
              viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                : "space-y-4"
            }>
              <AnimatePresence>
                {filteredTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <SortableTaskCard
                      task={task}
                      isSelected={selectedTaskIds.includes(task.id)}
                      onSelect={toggleTaskSelection}
                      onEdit={handleEditTask}
                      onDelete={handleDeleteTask}
                      onStatusChange={handleStatusChange}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* Bulk Actions Bar */}
      <BulkActionsBar
        selectedCount={selectedTaskIds.length}
        onClearSelection={clearSelection}
        onBulkStatusChange={handleBulkStatusChange}
        onBulkPriorityChange={handleBulkPriorityChange}
        onBulkDelete={handleBulkDelete}
        onBulkArchive={handleBulkArchive}
      />

      {/* Task Dialog */}
      <TaskFormDialog
        open={showTaskDialog}
        onOpenChange={(open) => {
          setShowTaskDialog(open);
          if (!open) setEditingTask(undefined);
        }}
        task={editingTask}
        onSave={handleSaveTask}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer la tâche</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer cette tâche ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteTask} className="bg-destructive text-destructive-foreground">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Delete Confirmation Dialog */}
      <AlertDialog open={showBulkDeleteDialog} onOpenChange={setShowBulkDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer les tâches</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer {selectedTaskIds.length} tâche(s) ? Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmBulkDelete} className="bg-destructive text-destructive-foreground">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}