"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  X, 
  MoreHorizontal, 
  CheckSquare, 
  Clock, 
  Archive,
  Trash2,
  Tag
} from "lucide-react";
import { Status, Priority } from "@/types";
import { motion, AnimatePresence } from "framer-motion";

interface BulkActionsBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onBulkStatusChange: (status: Status) => void;
  onBulkPriorityChange: (priority: Priority) => void;
  onBulkDelete: () => void;
  onBulkArchive: () => void;
}

export function BulkActionsBar({
  selectedCount,
  onClearSelection,
  onBulkStatusChange,
  onBulkPriorityChange,
  onBulkDelete,
  onBulkArchive
}: BulkActionsBarProps) {
  if (selectedCount === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50"
      >
        <div className="bg-background border rounded-lg shadow-lg p-4 flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="flex items-center gap-1">
              <CheckSquare className="h-3 w-3" />
              {selectedCount} sélectionnée{selectedCount > 1 ? 's' : ''}
            </Badge>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearSelection}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            {/* Changement de statut */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <CheckSquare className="h-4 w-4 mr-2" />
                  Statut
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => onBulkStatusChange('todo')}>
                  À faire
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onBulkStatusChange('in_progress')}>
                  En cours
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onBulkStatusChange('done')}>
                  Terminé
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onBulkStatusChange('archived')}>
                  Archivé
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Changement de priorité */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Tag className="h-4 w-4 mr-2" />
                  Priorité
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => onBulkPriorityChange('low')}>
                  Faible
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onBulkPriorityChange('medium')}>
                  Moyenne
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onBulkPriorityChange('high')}>
                  Haute
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onBulkPriorityChange('urgent')}>
                  Urgente
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Actions supplémentaires */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={onBulkArchive}>
                  <Archive className="h-4 w-4 mr-2" />
                  Archiver
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={onBulkDelete}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Supprimer
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}