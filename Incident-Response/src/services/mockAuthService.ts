import { User } from '../types';

const AUTH_STORAGE_KEY = 'recallops_auth_user';

export const DEFAULT_USER: User = {
  id: 'usr-sre-01',
  name: 'Arjun Mehta',
  email: 'demo@recallops.ai',
  organization: 'Stripe Global Cloud Infrastructure',
  role: 'Site Reliability Engineer',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  token: 'mock-jwt-token-99381-recallops-session'
};

export const mockAuthService = {
  getCurrentUser(): User | null {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (err) {
      console.error('Failed to parse auth user from localStorage', err);
    }
    return null;
  },

  login(email: string, _pass: string, remember: boolean = true): Promise<User> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // If demo credentials or any reasonable login
        if (!email.includes('@')) {
          reject(new Error('Please enter a valid email address'));
          return;
        }

        const user: User = {
          id: 'usr-' + Math.random().toString(36).substring(2, 9),
          name: email.toLowerCase() === 'demo@recallops.ai' ? 'Arjun Mehta' : email.split('@')[0].replace('.', ' ').replace(/^./, str => str.toUpperCase()),
          email: email,
          organization: 'Enterprise SRE Operations',
          role: 'Site Reliability Engineer',
          token: 'mock-jwt-token-' + Date.now()
        };

        if (remember) {
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
        } else {
          sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
        }
        resolve(user);
      }, 400);
    });
  },

  register(userData: {
    fullName: string;
    email: string;
    organization: string;
    role: string;
  }): Promise<User> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newUser: User = {
          id: 'usr-' + Math.random().toString(36).substring(2, 9),
          name: userData.fullName,
          email: userData.email,
          organization: userData.organization,
          role: userData.role,
          token: 'mock-jwt-token-' + Date.now()
        };
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newUser));
        resolve(newUser);
      }, 400);
    });
  },

  logout(): void {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
  },

  updateProfile(updates: Partial<User>): User {
    const current = this.getCurrentUser() || DEFAULT_USER;
    const updated = { ...current, ...updates };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  }
};
