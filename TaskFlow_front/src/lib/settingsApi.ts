import { Settings } from '@/types';
import { apiClient, ApiResponse } from './api';

// Types étendus pour les paramètres depuis l'API backend
export interface UserSettings extends Settings {
  language: string;
  dateFormat: string;
  timeFormat: '24h' | '12h';
  defaultPriority: 'low' | 'medium' | 'high' | 'urgent';
  taskViewMode: 'list' | 'kanban' | 'calendar';
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  autoArchiveCompleted: boolean;
  autoArchiveDays: number;
  weekStartsOn: number;
  workingDays: number[];
  workingHoursStart: string;
  workingHoursEnd: string;
  reminderDefaults: {
    enabled: boolean;
    minutesBefore: number;
  };
  taskFilters: {
    showCompleted: boolean;
    showArchived: boolean;
    defaultSort: string;
    defaultSortOrder: 'asc' | 'desc';
  };
}

export class SettingsApiService {
  private static instance: SettingsApiService;

  static getInstance(): SettingsApiService {
    if (!SettingsApiService.instance) {
      SettingsApiService.instance = new SettingsApiService();
    }
    return SettingsApiService.instance;
  }

  // Récupérer les paramètres utilisateur
  async getSettings(): Promise<UserSettings> {
    try {
      const response: ApiResponse<UserSettings> = await apiClient.get('/settings');
      
      if (!response.success) {
        throw new Error('Erreur lors de la récupération des paramètres');
      }

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des paramètres:', error);
      // Retourner des paramètres par défaut en cas d'erreur
      return this.getDefaultSettings();
    }
  }

  // Mettre à jour les paramètres utilisateur
  async updateSettings(updates: Partial<UserSettings>): Promise<UserSettings> {
    try {
      const response: ApiResponse<UserSettings> = await apiClient.put('/settings', updates);
      
      if (!response.success) {
        throw new Error('Erreur lors de la mise à jour des paramètres');
      }

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour des paramètres:', error);
      throw error instanceof Error ? error : new Error('Erreur lors de la mise à jour des paramètres');
    }
  }

  // Réinitialiser les paramètres aux valeurs par défaut
  async resetSettings(): Promise<UserSettings> {
    try {
      const response: ApiResponse<UserSettings> = await apiClient.delete('/settings');
      
      if (!response.success) {
        throw new Error('Erreur lors de la réinitialisation des paramètres');
      }

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la réinitialisation des paramètres:', error);
      throw error instanceof Error ? error : new Error('Erreur lors de la réinitialisation des paramètres');
    }
  }

  // Paramètres par défaut locaux (fallback)
  private getDefaultSettings(): UserSettings {
    return {
      // Paramètres de base (compatible avec l'interface Settings existante)
      theme: 'system',
      density: 'comfortable',
      keyboardShortcuts: true,
      notifications: true,
      
      // Paramètres étendus du backend
      language: 'fr',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24h',
      defaultPriority: 'medium',
      taskViewMode: 'list',
      notificationsEnabled: true,
      soundEnabled: true,
      autoArchiveCompleted: false,
      autoArchiveDays: 30,
      weekStartsOn: 1, // Lundi
      workingDays: [1, 2, 3, 4, 5], // Lundi à Vendredi
      workingHoursStart: '09:00',
      workingHoursEnd: '17:00',
      reminderDefaults: {
        enabled: true,
        minutesBefore: 15
      },
      taskFilters: {
        showCompleted: true,
        showArchived: false,
        defaultSort: 'dueDate',
        defaultSortOrder: 'asc'
      }
    };
  }

  // Convertir les paramètres backend vers le format frontend
  convertToLocalSettings(apiSettings: UserSettings): Settings {
    return {
      theme: apiSettings.theme,
      density: apiSettings.density,
      keyboardShortcuts: apiSettings.keyboardShortcuts,
      notifications: apiSettings.notificationsEnabled
    };
  }

  // Convertir les paramètres frontend vers le format backend
  convertToApiSettings(localSettings: Settings, currentApiSettings: UserSettings): Partial<UserSettings> {
    return {
      ...currentApiSettings,
      // Écraser avec les nouveaux paramètres locaux
      theme: localSettings.theme,
      density: localSettings.density,
      keyboardShortcuts: localSettings.keyboardShortcuts,
      notificationsEnabled: localSettings.notifications
    };
  }
}

export const settingsApiService = SettingsApiService.getInstance();