"use client";

import { useEffect } from "react";
import { useTasksStore } from "@/hooks/useTasksStore";
import { useAuthStore } from "@/hooks/useAuthStore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar,
  CheckSquare2,
  Clock,
  AlertTriangle,
  Plus,
  ArrowRight,
  TrendingUp
} from "lucide-react";
import Link from "next/link";
import { TaskCard } from "@/components/tasks/TaskCard";
import { TaskFormDialog } from "@/components/tasks/TaskFormDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { 
  getOverdueTasks, 
  getTodayTasks, 
  getUpcomingTasks,
  getCompletedTasksCount 
} from "@/lib/filters";
import { useState } from "react";
import { Task, Status } from "@/types";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { 
    tasks, 
    createTask, 
    updateTask, 
    deleteTask,
    isLoading 
  } = useTasksStore();
  
  const [showTaskDialog, setShowTaskDialog] = useState(false);
  
  // Statistiques
  const overdueTasks = getOverdueTasks(tasks);
  const todayTasks = getTodayTasks(tasks);
  const upcomingTasks = getUpcomingTasks(tasks, 7);
  const completedCount = getCompletedTasksCount(tasks);
  const totalTasks = tasks.filter(task => task.status !== 'archived').length;
  
  // Tâches récentes pour affichage
  const recentTasks = tasks
    .filter(task => task.status !== 'archived')
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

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
    try {
      await deleteTask(taskId);
      toast.success("Tâche supprimée");
    } catch (error) {
      toast.error("Erreur lors de la suppression");
    }
  };

  const handleStatusChange = async (taskId: string, status: Status) => {
    await handleUpdateTask(taskId, { status });
  };

  const stats = [
    {
      title: "Tâches en retard",
      value: overdueTasks.length,
      icon: AlertTriangle,
      color: "text-red-600",
      bgColor: "bg-red-50 dark:bg-red-950",
      description: "Nécessitent une attention immédiate"
    },
    {
      title: "Aujourd'hui",
      value: todayTasks.length,
      icon: Calendar,
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-950",
      description: "Tâches prévues pour aujourd'hui"
    },
    {
      title: "À venir (7j)",
      value: upcomingTasks.length,
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50 dark:bg-yellow-950",
      description: "Planifiées pour cette semaine"
    },
    {
      title: "Terminées",
      value: completedCount,
      icon: CheckSquare2,
      color: "text-green-600",
      bgColor: "bg-green-50 dark:bg-green-950",
      description: `${totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0}% de progression`
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Bonjour, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-muted-foreground">
            Voici un aperçu de vos tâches du jour
          </p>
        </div>
        
        <Button onClick={() => setShowTaskDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nouvelle tâche
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Tâches prioritaires */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              Attention requise
            </CardTitle>
            <CardDescription>
              Tâches en retard et urgentes
            </CardDescription>
          </CardHeader>
          <CardContent>
            {overdueTasks.length === 0 ? (
              <EmptyState
                icon={CheckSquare2}
                title="Aucune tâche en retard"
                description="Excellent travail ! Toutes vos tâches sont à jour."
              />
            ) : (
              <div className="space-y-3">
                {overdueTasks.slice(0, 3).map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    isSelected={false}
                    onSelect={() => {}}
                    onEdit={() => {}}
                    onDelete={handleDeleteTask}
                    onStatusChange={handleStatusChange}
                  />
                ))}
                {overdueTasks.length > 3 && (
                  <Link href="/tasks?filter=overdue">
                    <Button variant="outline" className="w-full">
                      Voir toutes les tâches en retard ({overdueTasks.length})
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tâches du jour */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-500" />
              Aujourd'hui
            </CardTitle>
            <CardDescription>
              Tâches prévues pour aujourd'hui
            </CardDescription>
          </CardHeader>
          <CardContent>
            {todayTasks.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="Aucune tâche aujourd'hui"
                description="Profitez de votre journée libre ou ajoutez de nouvelles tâches."
                action={{
                  label: "Ajouter une tâche",
                  onClick: () => setShowTaskDialog(true)
                }}
              />
            ) : (
              <div className="space-y-3">
                {todayTasks.slice(0, 3).map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    isSelected={false}
                    onSelect={() => {}}
                    onEdit={() => {}}
                    onDelete={handleDeleteTask}
                    onStatusChange={handleStatusChange}
                  />
                ))}
                {todayTasks.length > 3 && (
                  <Link href="/tasks?filter=today">
                    <Button variant="outline" className="w-full">
                      Voir toutes les tâches du jour ({todayTasks.length})
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Activité récente */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-500" />
            Activité récente
          </CardTitle>
          <CardDescription>
            Vos dernières tâches mises à jour
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recentTasks.length === 0 ? (
            <EmptyState
              icon={CheckSquare2}
              title="Aucune activité récente"
              description="Commencez par créer votre première tâche."
              action={{
                label: "Créer une tâche",
                onClick: () => setShowTaskDialog(true)
              }}
            />
          ) : (
            <div className="space-y-3">
              {recentTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  isSelected={false}
                  onSelect={() => {}}
                  onEdit={() => {}}
                  onDelete={handleDeleteTask}
                  onStatusChange={handleStatusChange}
                />
              ))}
              
              <Link href="/tasks">
                <Button variant="outline" className="w-full">
                  Voir toutes les tâches
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Task Dialog */}
      <TaskFormDialog
        open={showTaskDialog}
        onOpenChange={setShowTaskDialog}
        onSave={handleCreateTask}
      />
    </div>
  );
}