"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { 
  Home, 
  CheckSquare, 
  Settings, 
  LogOut,
  Calendar,
  Tag
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/hooks/useAuthStore";
import { useTasksStore } from "@/hooks/useTasksStore";
import { Badge } from "@/components/ui/badge";
import { getOverdueTasks, getTodayTasks } from "@/lib/filters";

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const { logout } = useAuthStore();
  const { tasks } = useTasksStore();

  // Calculs pour les badges
  const overdueTasks = getOverdueTasks(tasks);
  const todayTasks = getTodayTasks(tasks);
  const totalTasks = tasks.filter(task => task.status !== 'archived').length;

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  };

  const menuItems = [
    {
      title: "Tableau de bord",
      href: "/dashboard",
      icon: Home,
      badge: overdueTasks.length > 0 ? overdueTasks.length : undefined,
      badgeVariant: "destructive" as const
    },
    {
      title: "Tâches",
      href: "/tasks",
      icon: CheckSquare,
      badge: totalTasks > 0 ? totalTasks : undefined,
      badgeVariant: "secondary" as const
    },
    {
      title: "Aujourd'hui",
      href: "/tasks?filter=today",
      icon: Calendar,
      badge: todayTasks.length > 0 ? todayTasks.length : undefined,
      badgeVariant: "default" as const
    },
    {
      title: "Paramètres",
      href: "/settings",
      icon: Settings
    }
  ];

  return (
    <div className={cn("pb-12 w-64", className)}>
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <div className="flex items-center mb-8">
            <CheckSquare className="h-8 w-8 mr-3 text-primary" />
            <h1 className="text-2xl font-bold">TaskFlow</h1>
          </div>
          
          <div className="space-y-1">
            {menuItems.map((item) => {
              const isActive = pathname === item.href || 
                             (item.href.includes('?') && pathname === item.href.split('?')[0]);
              
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className="w-full justify-start"
                  >
                    <item.icon className="mr-2 h-4 w-4" />
                    {item.title}
                    {item.badge && (
                      <Badge 
                        variant={item.badgeVariant} 
                        className="ml-auto"
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>
        
        <div className="px-3">
          <div className="space-y-1">
            <Button
              variant="ghost"
              className="w-full justify-start text-muted-foreground"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Se déconnecter
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}