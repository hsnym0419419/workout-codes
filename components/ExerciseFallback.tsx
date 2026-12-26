import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';

interface ExerciseFallbackProps {
  height?: number;
  label?: string;
}

export function ExerciseFallback({ height = 170, label }: ExerciseFallbackProps) {
  const { colors } = useColorScheme();
  return (
    <View style={[styles.container, { height, backgroundColor: colors.primaryDim }]}>
      <Text style={[styles.label, { color: colors.text }]} numberOfLines={2}>
        {label ?? ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  label: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    textAlign: 'center',
  },
});
