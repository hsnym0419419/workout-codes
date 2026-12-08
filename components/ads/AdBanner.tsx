import React, { useState } from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { ADS_SUPPORTED, getAdsModule, AD_UNITS, USE_TEST_ADS } from '@/lib/ads';

interface AdBannerProps {
  style?: StyleProp<ViewStyle>;
}

export const AD_BANNER_HEIGHT = 60;

export function AdBanner({ style }: AdBannerProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const m = ADS_SUPPORTED ? getAdsModule() : null;

  if (!m || failed) return null;

  const { BannerAd, BannerAdSize, TestIds } = m;
  const unitId = USE_TEST_ADS ? TestIds.BANNER : AD_UNITS.banner;

  return (
    <View style={[styles.wrap, !loaded && styles.hidden, style]}>
      <BannerAd
        unitId={unitId}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        onAdLoaded={() => setLoaded(true)}
        onAdFailedToLoad={(error: { code?: string; message?: string }) => {
          console.warn('[Ads] Banner failed to load', error?.code, error?.message);
          setFailed(true);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    height: AD_BANNER_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  hidden: {
    height: 0,
  },
});
