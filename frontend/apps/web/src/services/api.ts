import {
  UserProfile,
  AccessibilityPreferences,
  PrivacySettings,
  PageAnalysisResult,
  TaskPlan,
  TaskSessionLog,
  AnalyzedElement
} from '@relay/shared-types';

const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:8000/api/v1';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('relay_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

export const api = {
  auth: {
    register: async (email: string, password: string, fullName?: string) => {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, full_name: fullName })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Registration failed' }));
        throw new Error(err.detail || 'Registration failed');
      }
      const data = await res.json();
      localStorage.setItem('relay_token', data.access_token);
      return data;
    },
    login: async (email: string, password: string) => {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Login failed' }));
        throw new Error(err.detail || 'Login failed');
      }
      const data = await res.json();
      localStorage.setItem('relay_token', data.access_token);
      return data;
    },
    getGoogleOAuthUrl: async (redirectUri?: string): Promise<{ url: string; redirect_uri: string }> => {
      const query = redirectUri ? `?redirect_uri=${encodeURIComponent(redirectUri)}` : '';
      const res = await fetch(`${API_BASE}/auth/google/url${query}`);
      if (!res.ok) throw new Error('Failed to generate Google Sign-In URL');
      return res.json();
    },
    exchangeGoogleCode: async (code: string, redirectUri?: string) => {
      const res = await fetch(`${API_BASE}/auth/google/callback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, redirect_uri: redirectUri })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Authentication failed' }));
        throw new Error(err.detail || 'Authentication failed');
      }
      const data = await res.json();
      localStorage.setItem('relay_token', data.access_token);
      return data;
    },
    googleLogin: async (credential?: string, email?: string, name?: string) => {
      const res = await fetch(`${API_BASE}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential, email, name })
      });
      if (!res.ok) throw new Error('Authentication failed');
      const data = await res.json();
      localStorage.setItem('relay_token', data.access_token);
      return data;
    },
    getMe: async () => {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error('Failed to fetch user');
      return res.json();
    },
    logout: async () => {
      try {
        await fetch(`${API_BASE}/auth/logout`, {
          method: 'POST',
          headers: getAuthHeaders()
        });
      } catch (e) {}
      localStorage.removeItem('relay_token');
    }
  },

  profile: {
    get: async (): Promise<UserProfile> => {
      const res = await fetch(`${API_BASE}/profile`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error('Failed to load profile');
      return res.json();
    },
    update: async (profile: Partial<UserProfile>): Promise<UserProfile> => {
      const res = await fetch(`${API_BASE}/profile`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(profile)
      });
      if (!res.ok) throw new Error('Failed to update profile');
      return res.json();
    },
    clear: async () => {
      const res = await fetch(`${API_BASE}/profile`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error('Failed to clear profile');
      return res.json();
    }
  },

  accessibility: {
    get: async (): Promise<AccessibilityPreferences> => {
      const res = await fetch(`${API_BASE}/accessibility`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error('Failed to load accessibility settings');
      return res.json();
    },
    update: async (prefs: Partial<AccessibilityPreferences>): Promise<AccessibilityPreferences> => {
      const res = await fetch(`${API_BASE}/accessibility`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(prefs)
      });
      if (!res.ok) throw new Error('Failed to update accessibility settings');
      return res.json();
    }
  },

  privacy: {
    get: async (): Promise<PrivacySettings> => {
      const res = await fetch(`${API_BASE}/privacy`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error('Failed to load privacy settings');
      return res.json();
    },
    update: async (settings: Partial<PrivacySettings>): Promise<PrivacySettings> => {
      const res = await fetch(`${API_BASE}/privacy`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(settings)
      });
      if (!res.ok) throw new Error('Failed to update privacy settings');
      return res.json();
    },
    deleteAllData: async () => {
      const res = await fetch(`${API_BASE}/privacy/data`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error('Failed to wipe user data');
      localStorage.removeItem('relay_token');
      return res.json();
    }
  },

  analysis: {
    analyzePage: async (payload: { url: string; pageTitle: string; headings: any[]; elements: AnalyzedElement[] }): Promise<PageAnalysisResult> => {
      const res = await fetch(`${API_BASE}/analysis/page`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Page analysis failed');
      return res.json();
    }
  },

  ai: {
    understandIntent: async (transcript: string, language: string = 'en-IN', pageContext?: any) => {
      const res = await fetch(`${API_BASE}/ai/understand-intent`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ transcript, language, pageContext })
      });
      if (!res.ok) throw new Error('Intent analysis failed');
      return res.json();
    },
    createTaskPlan: async (goal: string, url: string, elements: AnalyzedElement[], profileData?: any, language: string = 'en-IN') => {
      const res = await fetch(`${API_BASE}/ai/create-task`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ goal, url, elements, profileData, language })
      });
      if (!res.ok) throw new Error('Task plan creation failed');
      return res.json();
    },
    explain: async (content: string, language: string = 'en-IN') => {
      const res = await fetch(`${API_BASE}/ai/explain`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ content, language })
      });
      if (!res.ok) throw new Error('Explain request failed');
      return res.json();
    },
    chat: async (message: string, sessionId?: string, pageContext?: any) => {
      const res = await fetch(`${API_BASE}/ai/chat`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ message, session_id: sessionId, page_context: pageContext })
      });
      if (!res.ok) throw new Error('Chat request failed');
      return res.json();
    }
  },

  tasks: {
    list: async (): Promise<TaskSessionLog[]> => {
      const res = await fetch(`${API_BASE}/tasks`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) return [];
      return res.json();
    },
    create: async (payload: Partial<TaskSessionLog>): Promise<TaskSessionLog> => {
      const res = await fetch(`${API_BASE}/tasks`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to create task session log');
      return res.json();
    }
  }
};
