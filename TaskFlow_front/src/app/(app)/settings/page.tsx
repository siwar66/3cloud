"use client";

import { useState } from "react";
import { useAuthStore } from "@/hooks/useAuthStore";
import { useSettingsStore } from "@/hooks/useSettingsStore";
import { useTasksStore } from "@/hooks/useTasksStore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Palette, 
  Keyboard, 
  Bell, 
  Database,
  Download,
  Upload,
  Trash2,
  Monitor,
  Sun,
  Moon
} from "lucide-react";
import { formatShortcut, defaultShortcuts } from "@/lib/keyboard";
import { toast } from "sonner";
import { useTheme } from "next-themes";

export default function SettingsPage() {
  const { user, updateProfile, changePassword, isLoading: authLoading } = useAuthStore();
  const { 
    theme, 
    density, 
    keyboardShortcuts, 
    notifications,
    updateSettings,
    resetSettings 
  } = useSettingsStore();
  const { tasks } = useTasksStore();
  const { setTheme } = useTheme();

  const [userForm, setUserForm] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });
  const [profileLoading, setProfileLoading] = useState(false);
  
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Synchroniser le formulaire avec les données utilisateur
  useState(() => {
    if (user) {
      setUserForm({
        name: user.name || '',
        email: user.email || ''
      });
    }
  });

  const handleUserFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    
    try {
      const updates: Partial<any> = {};
      
      // Vérifier les changements
      if (userForm.name !== user?.name) {
        updates.name = userForm.name;
      }
      if (userForm.email !== user?.email) {
        updates.email = userForm.email;
      }
      
      if (Object.keys(updates).length === 0) {
        toast.info("Aucune modification à sauvegarder");
        return;
      }
      
      await updateProfile(updates);
      toast.success("Profil mis à jour avec succès");
    } catch (error) {
      toast.error("Erreur lors de la mise à jour du profil");
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordLoading(true);
    
    try {
      // Validation
      if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        toast.error("Les nouveaux mots de passe ne correspondent pas");
        return;
      }
      
      if (passwordForm.newPassword.length < 6) {
        toast.error("Le nouveau mot de passe doit contenir au moins 6 caractères");
        return;
      }
      
      await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      toast.success("Mot de passe changé avec succès");
      
      // Réinitialiser le formulaire
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      toast.error("Erreur lors du changement de mot de passe");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme);
    updateSettings({ theme: newTheme as any });
    toast.success(`Thème changé vers ${newTheme}`);
  };

  const handleDensityChange = (newDensity: string) => {
    updateSettings({ density: newDensity as any });
    toast.success(`Densité changée vers ${newDensity}`);
  };

  const handleKeyboardShortcutsChange = (enabled: boolean) => {
    updateSettings({ keyboardShortcuts: enabled });
    toast.success(`Raccourcis clavier ${enabled ? 'activés' : 'désactivés'}`);
  };

  const handleNotificationsChange = (enabled: boolean) => {
    updateSettings({ notifications: enabled });
    toast.success(`Notifications ${enabled ? 'activées' : 'désactivées'}`);
  };

  const exportTasks = () => {
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tasks-export-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Tâches exportées avec succès");
  };

  const importTasks = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedTasks = JSON.parse(e.target?.result as string);
        // Ici vous pourriez implémenter l'import des tâches
        toast.info("Fonctionnalité d'import en cours de développement");
      } catch (error) {
        toast.error("Erreur lors de l'import du fichier");
      }
    };
    reader.readAsText(file);
  };

  const clearAllData = async () => {
    try {
      // Supprimer toutes les tâches via l'API
      const taskIds = tasks.map(task => task.id);
      if (taskIds.length > 0) {
        await useTasksStore.getState().bulkDeleteTasks(taskIds);
      }
      toast.success("Toutes les données ont été supprimées");
      // Recharger la page pour réinitialiser l'état
      window.location.reload();
    } catch (error) {
      toast.error("Erreur lors de la suppression des données");
    }
  };

  const handleResetSettings = () => {
    resetSettings();
    setTheme('system');
    toast.success("Paramètres réinitialisés");
  };

  const themeOptions = [
    { value: 'light', label: 'Clair', icon: Sun },
    { value: 'dark', label: 'Sombre', icon: Moon },
    { value: 'system', label: 'Système', icon: Monitor }
  ];

  const shortcuts = [
    { label: "Nouvelle tâche", shortcut: defaultShortcuts.NEW_TASK },
    { label: "Rechercher", shortcut: defaultShortcuts.SEARCH },
    { label: "Fermer/Annuler", shortcut: defaultShortcuts.ESCAPE },
    { label: "Sauvegarder", shortcut: defaultShortcuts.SAVE },
    { label: "Supprimer", shortcut: defaultShortcuts.DELETE },
    { label: "Marquer terminé", shortcut: defaultShortcuts.MARK_DONE }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Paramètres</h1>
        <p className="text-muted-foreground">
          Gérez vos préférences et paramètres de l'application
        </p>
      </div>

      <div className="grid gap-6">
        {/* Profile Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Profil utilisateur
            </CardTitle>
            <CardDescription>
              Gérez vos informations personnelles
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUserFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom complet</Label>
                  <Input
                    id="name"
                    value={userForm.name}
                    onChange={(e) => setUserForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Votre nom complet"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={userForm.email}
                    onChange={(e) => setUserForm(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="votre@email.com"
                  />
                </div>
              </div>
              <Button type="submit" disabled={profileLoading || authLoading}>
                {profileLoading ? "Sauvegarde..." : "Sauvegarder les modifications"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Password Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Sécurité
            </CardTitle>
            <CardDescription>
              Modifiez votre mot de passe
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Mot de passe actuel</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                    placeholder="Votre mot de passe actuel"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">Nouveau mot de passe</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                    placeholder="Nouveau mot de passe (min. 6 caractères)"
                    required
                    minLength={6}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    placeholder="Confirmez le nouveau mot de passe"
                    required
                    minLength={6}
                  />
                </div>
              </div>
              <Button type="submit" disabled={passwordLoading || authLoading}>
                {passwordLoading ? "Changement..." : "Changer le mot de passe"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Appearance Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Apparence
            </CardTitle>
            <CardDescription>
              Personnalisez l'apparence de l'application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label>Thème</Label>
              <div className="grid grid-cols-3 gap-3">
                {themeOptions.map(({ value, label, icon: Icon }) => (
                  <Button
                    key={value}
                    variant={theme === value ? "default" : "outline"}
                    onClick={() => handleThemeChange(value)}
                    className="flex items-center gap-2 h-12"
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Button>
                ))}
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <Label>Densité d'affichage</Label>
              <Select value={density} onValueChange={handleDensityChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="comfortable">Confortable</SelectItem>
                  <SelectItem value="compact">Compact</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Ajuste l'espacement et la taille des éléments de l'interface
              </p>
            </div>
          </CardContent>
        </Card>

   

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
            </CardTitle>
            <CardDescription>
              Gérez vos préférences de notifications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <Label>Notifications desktop</Label>
                <p className="text-xs text-muted-foreground">
                  Recevez des notifications pour les tâches importantes
                </p>
              </div>
              <Switch
                checked={notifications}
                onCheckedChange={handleNotificationsChange}
              />
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Gestion des données
            </CardTitle>
            <CardDescription>
              Importez, exportez ou supprimez vos données
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <Button onClick={exportTasks} variant="outline" className="flex-1">
                <Download className="h-4 w-4 mr-2" />
                Exporter les tâches
              </Button>
              
              <div className="flex-1">
                <input
                  type="file"
                  accept=".json"
                  onChange={importTasks}
                  className="hidden"
                  id="import-file"
                />
                <Button asChild variant="outline" className="w-full">
                  <label htmlFor="import-file" className="cursor-pointer flex items-center justify-center">
                    <Upload className="h-4 w-4 mr-2" />
                    Importer des tâches
                  </label>
                </Button>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-destructive">Zone de danger</Label>
                  <p className="text-xs text-muted-foreground">
                    Actions irréversibles de suppression de données
                  </p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="flex-1">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Supprimer toutes les tâches
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Supprimer toutes les tâches</AlertDialogTitle>
                      <AlertDialogDescription>
                        Cette action va supprimer définitivement toutes vos tâches. 
                        Cette action est irréversible.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Annuler</AlertDialogCancel>
                      <AlertDialogAction onClick={clearAllData} className="bg-destructive text-destructive-foreground">
                        Supprimer tout
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="flex-1">
                      Réinitialiser les paramètres
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Réinitialiser les paramètres</AlertDialogTitle>
                      <AlertDialogDescription>
                        Cette action va restaurer tous les paramètres par défaut.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Annuler</AlertDialogCancel>
                      <AlertDialogAction onClick={handleResetSettings}>
                        Réinitialiser
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </CardContent>
        </Card>


      </div>
    </div>
  );
}