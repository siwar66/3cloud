import { create } from 'zustand';
import { Settings } from '@/types';
import { settingsApiService } from '@/lib/settingsApi';

interface SettingsStore extends Settings {
  isLoading: boolean;
  error: string | null;
  loadSettings: () => Promise<void>;
  updateSettings: (settings: Partial<Settings>) => Promise<void>;
  resetSettings: () => Promise<void>;
}

const defaultSettings: Settings = {
  theme: 'system',
  density: 'comfortable',
  keyboardShortcuts: true,
  notifications: true
};

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  ...defaultSettings,
  isLoading: false,
  error: null,

  loadSettings: async () => {
    set({ isLoading: true, error: null });
    try {
      const settings = await settingsApiService.getSettings();
      set({ ...settings, isLoading: false });
    } catch (error) {
      // Si pas de paramètres trouvés, utiliser les paramètres par défaut
      console.log('Aucun paramètre trouvé, utilisation des paramètres par défaut');
      set({ ...defaultSettings, isLoading: false });
    }
  },

  updateSettings: async (newSettings: Partial<Settings>) => {
    set({ isLoading: true, error: null });
    try {
      const currentState = get();
      const updatedSettings = { ...currentState, ...newSettings };
      
      await settingsApiService.updateSettings(newSettings);
      
      set({ 
        ...updatedSettings, 
        isLoading: false 
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la mise à jour des paramètres';
      set({ 
        error: errorMessage, 
        isLoading: false 
      });
      throw error;
    }
  },

  resetSettings: async () => {
    set({ isLoading: true, error: null });
    try {
      await settingsApiService.resetSettings();
      set({ 
        ...defaultSettings, 
        isLoading: false 
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la réinitialisation des paramètres';
      set({ 
        error: errorMessage, 
        isLoading: false 
      });
      throw error;
    }
  }
}));