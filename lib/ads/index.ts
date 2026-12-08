import { Platform } from 'react-native';

export const ADS_SUPPORTED = Platform.OS === 'ios' || Platform.OS === 'android';

export const USE_TEST_ADS = process.env.EXPO_PUBLIC_USE_TEST_ADS === 'true';

export const AD_UNITS = {
  banner: USE_TEST_ADS ? 'test-banner' : 'ca-app-pub-2463212937075161/1456159262',
  interstitial: USE_TEST_ADS ? 'test-interstitial' : 'ca-app-pub-2463212937075161/2371609511',
};

type AdModule = typeof import('react-native-google-mobile-ads');

let mod: AdModule | null = null;
let loadAttempted = false;

export function getAdsModule(): AdModule | null {
  if (!ADS_SUPPORTED) return null;
  if (loadAttempted) return mod;
  loadAttempted = true;
  try {
    const m = require('react-native-google-mobile-ads') as AdModule;
    // Verify the native module actually loaded by checking a known export
    if (m && typeof m.default === 'function') {
      mod = m;
    }
  } catch {
    mod = null;
  }
  return mod;
}

let initialized = false;
export async function initAds(): Promise<void> {
  if (initialized) return;
  let m: AdModule | null = null;
  try {
    m = getAdsModule();
  } catch {
    return;
  }
  if (!m) return;
  try {
    await m.default().initialize();
    initialized = true;
  } catch (err) {
    console.warn('[Ads] initialize failed', err);
  }
}
