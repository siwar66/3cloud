import { useEffect, useCallback } from 'react';

export interface KeyboardShortcut {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  metaKey?: boolean;
  action: () => void;
  description: string;
}

export function useKeyboardShortcuts(shortcuts: KeyboardShortcut[], enabled: boolean = true) {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return;

    // Ignorer les raccourcis si l'utilisateur tape dans un input/textarea
    const target = event.target as HTMLElement;
    if (
      target.tagName === 'INPUT' || 
      target.tagName === 'TEXTAREA' || 
      target.isContentEditable
    ) {
      // Permettre seulement Escape dans les champs de saisie
      if (event.key !== 'Escape') return;
    }

    const matchingShortcut = shortcuts.find(shortcut => {
      return (
        shortcut.key.toLowerCase() === event.key.toLowerCase() &&
        !!shortcut.ctrlKey === event.ctrlKey &&
        !!shortcut.altKey === event.altKey &&
        !!shortcut.shiftKey === event.shiftKey &&
        !!shortcut.metaKey === event.metaKey
      );
    });

    if (matchingShortcut) {
      event.preventDefault();
      matchingShortcut.action();
    }
  }, [shortcuts, enabled]);

  useEffect(() => {
    if (enabled) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [handleKeyDown, enabled]);
}

export const defaultShortcuts = {
  NEW_TASK: {
    key: 'n',
    description: 'Nouvelle tâche'
  },
  SEARCH: {
    key: '/',
    description: 'Rechercher'
  },
  ESCAPE: {
    key: 'Escape',
    description: 'Fermer modal/annuler'
  },
  SAVE: {
    key: 's',
    ctrlKey: true,
    description: 'Sauvegarder'
  },
  DELETE: {
    key: 'Delete',
    description: 'Supprimer'
  },
  MARK_DONE: {
    key: 'Enter',
    ctrlKey: true,
    description: 'Marquer comme terminé'
  }
} as const;

export function formatShortcut(shortcut: Partial<KeyboardShortcut>): string {
  const parts = [];
  
  if (shortcut.ctrlKey || shortcut.metaKey) {
    parts.push(navigator.platform.includes('Mac') ? '⌘' : 'Ctrl');
  }
  if (shortcut.altKey) {
    parts.push(navigator.platform.includes('Mac') ? '⌥' : 'Alt');
  }
  if (shortcut.shiftKey) {
    parts.push('⇧');
  }
  
  if (shortcut.key) {
    const keyDisplay = shortcut.key === ' ' ? 'Space' : shortcut.key.toUpperCase();
    parts.push(keyDisplay);
  }
  
  return parts.join(' + ');
}