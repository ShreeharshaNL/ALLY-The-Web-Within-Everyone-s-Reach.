/**
 * Relay Extension Storage Manager
 * Safely persists accessibility settings, user profile cache, and API configurations.
 * Supports chrome.storage.sync for cross-device prefs & chrome.storage.local for offline caching.
 */

import { AccessibilityPreferences, UserProfile, PrivacySettings } from '@relay/shared-types';

const DEFAULT_PREFERENCES: AccessibilityPreferences = {
  highContrast: false,
  largeText: false,
  voiceSpeed: 1.0,
  voicePitch: 1.0,
  preferredSpeechLang: 'en-IN',
  autoReadPageOnLoad: false,
  showFocusRing: true,
  focusRingColor: '#f59e0b',
  audioFeedbackEnabled: true,
  keyboardShortcutsEnabled: true,
};

export class StorageManager {
  private static isChromeSyncAvailable(): boolean {
    return typeof chrome !== 'undefined' && !!chrome.storage && !!chrome.storage.sync;
  }

  private static isChromeLocalAvailable(): boolean {
    return typeof chrome !== 'undefined' && !!chrome.storage && !!chrome.storage.local;
  }

  public static async getPreferences(): Promise<AccessibilityPreferences> {
    if (this.isChromeSyncAvailable()) {
      return new Promise((resolve) => {
        chrome.storage.sync.get(['relay_preferences'], (res) => {
          if (res.relay_preferences) {
            resolve(res.relay_preferences);
          } else {
            // Fallback to local cache
            chrome.storage.local.get(['relay_preferences'], (localRes) => {
              resolve(localRes.relay_preferences || DEFAULT_PREFERENCES);
            });
          }
        });
      });
    }
    const raw = localStorage.getItem('relay_preferences');
    return raw ? JSON.parse(raw) : DEFAULT_PREFERENCES;
  }

  public static async savePreferences(prefs: Partial<AccessibilityPreferences>): Promise<void> {
    const current = await this.getPreferences();
    const updated = { ...current, ...prefs };

    if (this.isChromeSyncAvailable()) {
      chrome.storage.sync.set({ relay_preferences: updated });
    }
    if (this.isChromeLocalAvailable()) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ relay_preferences: updated }, () => resolve());
      });
    }
    localStorage.setItem('relay_preferences', JSON.stringify(updated));
  }

  public static async getProfile(): Promise<UserProfile | null> {
    if (this.isChromeLocalAvailable()) {
      return new Promise((resolve) => {
        chrome.storage.local.get(['relay_profile'], (res) => {
          resolve(res.relay_profile || null);
        });
      });
    }
    const raw = localStorage.getItem('relay_profile');
    return raw ? JSON.parse(raw) : null;
  }

  public static async saveProfile(profile: UserProfile): Promise<void> {
    if (this.isChromeLocalAvailable()) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ relay_profile: profile }, () => resolve());
      });
    }
    localStorage.setItem('relay_profile', JSON.stringify(profile));
  }

  public static async clearProfile(): Promise<void> {
    if (this.isChromeLocalAvailable()) {
      return new Promise((resolve) => {
        chrome.storage.local.remove(['relay_profile'], () => resolve());
      });
    }
    localStorage.removeItem('relay_profile');
  }

  public static async getApiUrl(): Promise<string> {
    if (this.isChromeLocalAvailable()) {
      return new Promise((resolve) => {
        chrome.storage.local.get(['relay_api_url'], (res) => {
          resolve(res.relay_api_url || 'http://localhost:8000/api/v1');
        });
      });
    }
    return localStorage.getItem('relay_api_url') || 'http://localhost:8000/api/v1';
  }

  public static async saveApiUrl(url: string): Promise<void> {
    if (this.isChromeLocalAvailable()) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ relay_api_url: url }, () => resolve());
      });
    }
    localStorage.setItem('relay_api_url', url);
  }
}
