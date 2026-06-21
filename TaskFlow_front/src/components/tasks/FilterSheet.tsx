"use client";

import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Filter, X } from "lucide-react";
import { TaskFilters, Priority, Status } from "@/types";
import { useTasksStore } from "@/hooks/useTasksStore";

interface FilterSheetProps {
  children?: React.ReactNode;
}

export function FilterSheet({ children }: FilterSheetProps) {
  const { filters, setFilters, clearFilters, tasks } = useTasksStore();
  const [open, setOpen] = useState(false);

  // Obtenir tous les tags uniques des tâches
  const allTags = Array.from(new Set(tasks.flatMap(task => task.tags))).sort();

  const handleStatusChange = (status: Status, checked: boolean) => {
    const newStatus = checked 
      ? [...filters.status, status]
      : filters.status.filter(s => s !== status);
    setFilters({ status: newStatus });
  };

  const handlePriorityChange = (priority: Priority, checked: boolean) => {
    const newPriority = checked 
      ? [...filters.priority, priority]
      : filters.priority.filter(p => p !== priority);
    setFilters({ priority: newPriority });
  };

  const handleTagChange = (tag: string, checked: boolean) => {
    const newTags = checked 
      ? [...filters.tags, tag]
      : filters.tags.filter(t => t !== tag);
    setFilters({ tags: newTags });
  };

  const handleDueDateFilterChange = (dueDateFilter: TaskFilters['dueDateFilter']) => {
    setFilters({ dueDateFilter });
  };

  const getActiveFiltersCount = () => {
    return filters.status.length + 
           filters.priority.length + 
           filters.tags.length + 
           (filters.dueDateFilter !== 'none' ? 1 : 0);
  };

  const activeFiltersCount = getActiveFiltersCount();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {children || (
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
        )}
      </SheetTrigger>
      
      <SheetContent side="right" className="w-80">
        <SheetHeader>
          <SheetTitle>Filtres</SheetTitle>
          <SheetDescription>
            Filtrez vos tâches selon vos critères
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Clear all filters */}
          {activeFiltersCount > 0 && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">
                {activeFiltersCount} filtre{activeFiltersCount > 1 ? 's' : ''} actif{activeFiltersCount > 1 ? 's' : ''}
              </span>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={clearFilters}
                className="h-8 text-xs"
              >
                <X className="h-3 w-3 mr-1" />
                Effacer tout
              </Button>
            </div>
          )}

          {/* Status filters */}
          <div className="space-y-3">
            <h4 className="font-medium">Statut</h4>
            <div className="space-y-2">
              {[
                { value: 'todo' as Status, label: 'À faire' },
                { value: 'in_progress' as Status, label: 'En cours' },
                { value: 'done' as Status, label: 'Terminé' },
                { value: 'archived' as Status, label: 'Archivé' }
              ].map(({ value, label }) => (
                <div key={value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`status-${value}`}
                    checked={filters.status.includes(value)}
                    onCheckedChange={(checked) => handleStatusChange(value, !!checked)}
                  />
                  <label 
                    htmlFor={`status-${value}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Priority filters */}
          <div className="space-y-3">
            <h4 className="font-medium">Priorité</h4>
            <div className="space-y-2">
              {[
                { value: 'urgent' as Priority, label: 'Urgente' },
                { value: 'high' as Priority, label: 'Haute' },
                { value: 'medium' as Priority, label: 'Moyenne' },
                { value: 'low' as Priority, label: 'Faible' }
              ].map(({ value, label }) => (
                <div key={value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`priority-${value}`}
                    checked={filters.priority.includes(value)}
                    onCheckedChange={(checked) => handlePriorityChange(value, !!checked)}
                  />
                  <label 
                    htmlFor={`priority-${value}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Due date filters */}
          <div className="space-y-3">
            <h4 className="font-medium">Échéance</h4>
            <div className="space-y-2">
              {[
                { value: 'overdue', label: 'En retard' },
                { value: 'today', label: "Aujourd'hui" },
                { value: 'week', label: 'Cette semaine' },
                { value: 'month', label: 'Ce mois' },
                { value: 'none', label: 'Toutes' }
              ].map(({ value, label }) => (
                <div key={value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`due-${value}`}
                    checked={filters.dueDateFilter === value}
                    onCheckedChange={(checked) => 
                      checked && handleDueDateFilterChange(value as TaskFilters['dueDateFilter'])
                    }
                  />
                  <label 
                    htmlFor={`due-${value}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Tags filters */}
          {allTags.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <h4 className="font-medium">Tags</h4>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {allTags.map((tag) => (
                    <div key={tag} className="flex items-center space-x-2">
                      <Checkbox
                        id={`tag-${tag}`}
                        checked={filters.tags.includes(tag)}
                        onCheckedChange={(checked) => handleTagChange(tag, !!checked)}
                      />
                      <label 
                        htmlFor={`tag-${tag}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {tag}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}