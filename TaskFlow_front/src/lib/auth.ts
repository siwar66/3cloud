import { User } from '@/types';
import { apiClient, ApiResponse } from './api';

// Types pour les réponses d'authentification
interface AuthResponse {
  user: User;
  token: string;
  expiresIn: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface SignupRequest {
  email: string;
  password: string;
  name: string;
}

// Utilitaires pour les cookies
const setCookie = (name: string, value: string, days: number = 7) => {
  if (typeof window === 'undefined') return;
  const expires = new Date();
  expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
};

const getCookie = (name: string): string | null => {
  if (typeof window === 'undefined') return null;
  const nameEQ = name + "=";
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
  }
  return null;
};

const removeCookie = (name: string) => {
  if (typeof window === 'undefined') return;
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:01 GMT;path=/`;
};

export class ApiAuthService {
  private static instance: ApiAuthService;
  private currentUser: User | null = null;
  private token: string | null = null;

  private constructor() {
    this.loadStoredAuth();
  }

  static getInstance(): ApiAuthService {
    if (!ApiAuthService.instance) {
      ApiAuthService.instance = new ApiAuthService();
    }
    return ApiAuthService.instance;
  }

  private loadStoredAuth() {
    if (typeof window === 'undefined') return;
    
    try {
      // Charger le token
      this.token = localStorage.getItem('auth_token') || getCookie('auth_token');
      
      // Charger l'utilisateur
      const userData = localStorage.getItem('auth_user') || getCookie('auth_user');
      if (userData) {
        this.currentUser = JSON.parse(userData);
      }
      
      // Mettre à jour le client API avec le token
      if (this.token) {
        apiClient.setToken(this.token);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données d\'authentification:', error);
      this.clearAuth();
    }
  }

  private storeAuth(user: User, token: string) {
    this.currentUser = user;
    this.token = token;
    
    if (typeof window !== 'undefined') {
      // Stocker dans localStorage
      localStorage.setItem('auth_user', JSON.stringify(user));
      localStorage.setItem('auth_token', token);
      
      // Stocker dans les cookies pour le SSR
      setCookie('auth_user', JSON.stringify(user), 7);
      setCookie('auth_token', token, 7);
    }
    
    // Mettre à jour le client API
    apiClient.setToken(token);
  }

  private clearAuth() {
    this.currentUser = null;
    this.token = null;
    
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_user');
      localStorage.removeItem('auth_token');
      removeCookie('auth_user');
      removeCookie('auth_token');
    }
    
    apiClient.setToken(null);
    
    // Redirection vers la page de connexion
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/login';
    }
  }

  async login(email: string, password: string): Promise<User> {
    try {
      const response: ApiResponse<AuthResponse> = await apiClient.post('/auth/login', {
        email,
        password
      });

      if (!response.success) {
        throw new Error('Erreur de connexion');
      }

      const { user, token } = response.data;
      this.storeAuth(user, token);
      
      return user;
    } catch (error) {
      console.error('Erreur de connexion:', error);
      throw error instanceof Error ? error : new Error('Erreur de connexion');
    }
  }

  async signup(email: string, password: string, name: string): Promise<User> {
    try {
      const response: ApiResponse<AuthResponse> = await apiClient.post('/auth/signup', {
        email,
        password,
        name
      });

      if (!response.success) {
        throw new Error('Erreur lors de l\'inscription');
      }

      const { user, token } = response.data;
      this.storeAuth(user, token);
      
      return user;
    } catch (error) {
      console.error('Erreur d\'inscription:', error);
      throw error instanceof Error ? error : new Error('Erreur lors de l\'inscription');
    }
  }

  async logout(): Promise<void> {
    try {
      // Appeler l'API pour invalider le token côté serveur
      await apiClient.post('/auth/logout');
      
      this.clearAuth();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
      // Même en cas d'erreur, on nettoie l'auth locale
      this.clearAuth();
    }
  }

  async refreshToken(): Promise<void> {
    try {
      if (!this.token) {
        throw new Error('Aucun token à rafraîchir');
      }

      const response: ApiResponse<AuthResponse> = await apiClient.post('/auth/refresh');
      
      if (!response.success) {
        throw new Error('Impossible de rafraîchir le token');
      }

      const { user, token } = response.data;
      this.storeAuth(user, token);
    } catch (error) {
      console.error('Erreur lors du rafraîchissement du token:', error);
      this.clearAuth();
      throw error;
    }
  }

  async getProfile(): Promise<User> {
    try {
      const response: ApiResponse<User> = await apiClient.get('/auth/profile');
      
      if (!response.success) {
        throw new Error('Impossible de récupérer le profil');
      }

      this.currentUser = response.data;
      
      // Mettre à jour le localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_user', JSON.stringify(response.data));
        setCookie('auth_user', JSON.stringify(response.data), 7);
      }
      
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération du profil:', error);
      throw error;
    }
  }

  async updateProfile(updates: Partial<User>): Promise<User> {
    try {
      const response: ApiResponse<User> = await apiClient.put('/auth/profile', updates);
      
      if (!response.success) {
        throw new Error('Impossible de mettre à jour le profil');
      }

      this.currentUser = response.data;
      
      // Mettre à jour le localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_user', JSON.stringify(response.data));
        setCookie('auth_user', JSON.stringify(response.data), 7);
      }
      
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour du profil:', error);
      throw error;
    }
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      const response: ApiResponse<null> = await apiClient.post('/auth/change-password', {
        currentPassword,
        newPassword
      });
      
      if (!response.success) {
        throw new Error('Impossible de changer le mot de passe');
      }
    } catch (error) {
      console.error('Erreur lors du changement de mot de passe:', error);
      throw error;
    }
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  getToken(): string | null {
    return this.token;
  }

  isAuthenticated(): boolean {
    return this.currentUser !== null && this.token !== null;
  }

  // Vérifier si le token est expiré (basique)
  isTokenExpired(): boolean {
    if (!this.token) return true;
    
    try {
      // Décoder le JWT pour vérifier l'expiration
      const payload = JSON.parse(atob(this.token.split('.')[1]));
      const now = Date.now() / 1000;
      return payload.exp < now;
    } catch {
      return true;
    }
  }
}

export const authService = ApiAuthService.getInstance();