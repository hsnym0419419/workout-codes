import { useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import { Language, UserPreference } from '@/types/user';

const STORAGE_KEY = 'user_preferences';

const SUPPORTED_LANGUAGES: Language[] = ['en', 'ja', 'fr', 'es', 'zh'];

function detectDeviceLanguage(): Language {
  const locales = Localization.getLocales();
  for (const locale of locales) {
    const code = locale.languageCode as Language | undefined;
    if (code && SUPPORTED_LANGUAGES.includes(code)) return code;
  }
  return 'en';
}

const DEFAULT: UserPreference = {
  goal: 'weight_loss',
  level: 'beginner',
  soundEnabled: true,
  vibrationEnabled: true,
  language: '' as unknown as Language,
  theme: 'system',
  hasSeenOnboarding: false,
  notificationsEnabled: false,
  hasAskedNotifications: false,
};

let cache: UserPreference | null = null;
let diskLoaded = false;
const listeners = new Set<(prefs: UserPreference) => void>();

function withDeviceLanguage(prefs: UserPreference): UserPreference {
  if (prefs.language) return prefs;
  return { ...prefs, language: detectDeviceLanguage() };
}

function notify(prefs: UserPreference) {
  cache = prefs;
  listeners.forEach((fn) => fn(prefs));
}

async function load(): Promise<UserPreference> {
  if (cache !== null && diskLoaded) return cache;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = withDeviceLanguage({ ...DEFAULT, ...JSON.parse(raw) });
      cache = parsed;
      diskLoaded = true;
      return parsed;
    }
  } catch {}
  cache = withDeviceLanguage(DEFAULT);
  diskLoaded = true;
  return cache;
}

async function persist(prefs: UserPreference) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {}
}

export function usePreferences() {
  const [preferences, setPreferences] = useState<UserPreference>(cache ?? DEFAULT);
  const [loaded, setLoaded] = useState(diskLoaded);

  useEffect(() => {
    listeners.add(setPreferences);
    if (!diskLoaded) {
      load().then((prefs) => {
        notify(prefs);
        setLoaded(true);
      });
    } else if (!loaded) {
      setLoaded(true);
    }
    return () => {
      listeners.delete(setPreferences);
    };
  }, []);

  const update = useCallback(async (partial: Partial<UserPreference>) => {
    const current = cache ?? DEFAULT;
    const updated = { ...current, ...partial };
    notify(updated);
    await persist(updated);
  }, []);

  return { preferences, update, loaded };
}
