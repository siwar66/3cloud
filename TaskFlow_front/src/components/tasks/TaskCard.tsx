"use client";

import { Task, Priority, Status } from "@/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  MoreHorizontal, 
  Calendar, 
  MessageSquare,
  CheckSquare2,
  Clock,
  AlertCircle,
  GripVertical
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format, isToday, isPast, isThisWeek } from "date-fns";
import { fr } from "date-fns/locale";
import { getTaskPriorityColor, getTaskStatusColor } from "@/lib/filters";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface TaskCardProps {
  task: Task;
  isSelected: boolean;
  onSelect: (taskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, status: Status) => void;
  isDragging?: boolean;
  dragHandleProps?: any;
}

export function TaskCard({
  task,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
  onStatusChange,
  isDragging = false,
  dragHandleProps
}: TaskCardProps) {
  const completedSubtasks = task.subtasks.filter(st => st.done).length;
  const totalSubtasks = task.subtasks.length;
  
  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && !isToday(new Date(task.dueDate));
  const isDueToday = task.dueDate && isToday(new Date(task.dueDate));
  const isDueThisWeek = task.dueDate && isThisWeek(new Date(task.dueDate));

  const handleStatusChange = (newStatus: Status) => {
    onStatusChange(task.id, newStatus);
  };

  const handleCheckboxChange = (checked: boolean) => {
    const newStatus = checked ? 'done' : 'todo';
    onStatusChange(task.id, newStatus);
  };

  const getDueDateInfo = () => {
    if (!task.dueDate) return null;
    
    const dueDate = new Date(task.dueDate);
    const formatted = format(dueDate, "d MMM", { locale: fr });
    
    if (isOverdue) {
      return { text: `En retard (${formatted})`, variant: "destructive" as const, icon: AlertCircle };
    }
    if (isDueToday) {
      return { text: "Aujourd'hui", variant: "default" as const, icon: Clock };
    }
    if (isDueThisWeek) {
      return { text: formatted, variant: "secondary" as const, icon: Calendar };
    }
    
    return { text: formatted, variant: "outline" as const, icon: Calendar };
  };

  const dueDateInfo = getDueDateInfo();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ y: -1 }}
      transition={{ duration: 0.2 }}
    >
      <Card className={cn(
        "cursor-pointer transition-all duration-200",
        isSelected && "ring-2 ring-primary",
        isDragging && "opacity-50 rotate-2",
        task.status === 'done' && "opacity-75"
      )}>
        <CardHeader className="pb-3">
          <div className="flex items-start gap-3">
            <Checkbox
              checked={task.status === 'done'}
              onCheckedChange={handleCheckboxChange}
              className="mt-0.5"
            />
            
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h3 className={cn(
                  "font-medium leading-tight",
                  task.status === 'done' && "line-through text-muted-foreground"
                )}>
                  {task.title}
                </h3>
                
                <div className="flex items-center gap-1">
                  {dragHandleProps && (
                    <div {...dragHandleProps} className="cursor-grab active:cursor-grabbing">
                      <GripVertical className="h-4 w-4 text-muted-foreground" />
                    </div>
                  )}
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onEdit(task)}>
                        Modifier
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleStatusChange('todo')}>
                        Marquer comme à faire
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStatusChange('in_progress')}>
                        Marquer comme en cours
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStatusChange('done')}>
                        Marquer comme terminé
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStatusChange('archived')}>
                        Archiver
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => onDelete(task.id)}
                        className="text-destructive"
                      >
                        Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              
              {task.description && (
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                  {task.description}
                </p>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge className={getTaskStatusColor(task.status)}>
                {task.status === 'todo' && 'À faire'}
                {task.status === 'in_progress' && 'En cours'}
                {task.status === 'done' && 'Terminé'}
                {task.status === 'archived' && 'Archivé'}
              </Badge>
              
              <Badge className={getTaskPriorityColor(task.priority)}>
                {task.priority === 'low' && 'Faible'}
                {task.priority === 'medium' && 'Moyenne'}
                {task.priority === 'high' && 'Haute'}
                {task.priority === 'urgent' && 'Urgente'}
              </Badge>
              
              {dueDateInfo && (
                <Badge variant={dueDateInfo.variant} className="flex items-center gap-1">
                  <dueDateInfo.icon className="h-3 w-3" />
                  {dueDateInfo.text}
                </Badge>
              )}
            </div>
            
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {totalSubtasks > 0 && (
                <div className="flex items-center gap-1">
                  <CheckSquare2 className="h-3 w-3" />
                  {completedSubtasks}/{totalSubtasks}
                </div>
              )}
              
              {task.description && (
                <MessageSquare className="h-3 w-3" />
              )}
            </div>
          </div>
          
          {task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {task.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}