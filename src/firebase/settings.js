// Which Firebase project to use. Kept free of Firebase code, so pages can show before that code arrives.
const FIREBASE_STORAGE_CONFIG_KEY = 'heagan_firebase_custom_config_v1';

// Read config from either .env variables or localStorage backup
export function getStoredFirebaseConfig() {
  try {
    const local = localStorage.getItem(FIREBASE_STORAGE_CONFIG_KEY);
    if (local) {
      const parsed = JSON.parse(local);
      if (parsed && parsed.apiKey && parsed.projectId) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Could not parse local Firebase config:', e);
  }

  // Fallback to Vite environment variables or configured keys
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'heagan-porto.firebaseapp.com',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'heagan-porto',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'heagan-porto.firebasestorage.app',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '773589883280',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:773589883280:web:bed9fe8c8590f483ab3b15'
  };
}

export function saveStoredFirebaseConfig(config) {
  try {
    localStorage.setItem(FIREBASE_STORAGE_CONFIG_KEY, JSON.stringify(config));
    window.location.reload();
  } catch (e) {
    console.error('Failed to save Firebase config to storage:', e);
  }
}

export function clearStoredFirebaseConfig() {
  try {
    localStorage.removeItem(FIREBASE_STORAGE_CONFIG_KEY);
    window.location.reload();
  } catch (e) {
    console.error('Failed to clear Firebase config from storage:', e);
  }
}

export const currentConfig = getStoredFirebaseConfig();
export const isFirebaseConfigured = Boolean(
  currentConfig.apiKey && 
  currentConfig.projectId &&
  !currentConfig.apiKey.includes('YOUR_')
);
