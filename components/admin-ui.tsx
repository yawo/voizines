import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Body, Chip } from './ui';
import { colors, radius, spacing } from '../constants/theme';

const adminTabs = [
  { key: 'admin', label: 'Vue d’ensemble', route: '/admin' },
  { key: 'attente', label: 'Liste d’attente', route: '/admin-attente' },
  { key: 'cercles', label: 'Cercles', route: '/admin-cercles' },
  { key: 'metriques', label: 'Métriques', route: '/admin-metriques' },
] as const;

export function AdminNav({ active }: { active: string }) {
  const router = useRouter();
  return (
    <View style={styles.nav}>
      {adminTabs.map((tab) => (
        <Chip
          key={tab.key}
          label={tab.label}
          selected={active === tab.key}
          onPress={() => router.replace(tab.route as never)}
        />
      ))}
    </View>
  );
}

export function MetricRow({
  label,
  valueLabel,
  pct,
  targetLabel,
  pass,
}: {
  label: string;
  valueLabel: string;
  pct: number;
  targetLabel: string;
  pass: boolean;
}) {
  return (
    <View style={styles.metric}>
      <View style={styles.metricHeader}>
        <Text style={styles.metricLabel}>{label}</Text>
        <Text style={[styles.metricValue, pass ? styles.pass : styles.fail]}>
          {valueLabel}
        </Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${Math.min(100, Math.max(0, pct))}%` },
            pass ? styles.fillPass : styles.fillFail,
          ]}
        />
      </View>
      <Body muted>{targetLabel}</Body>
    </View>
  );
}

export function Stepper({
  label,
  value,
  onChange,
  min = 0,
  max = 99,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <View style={styles.stepper}>
      <View style={{ flex: 1 }}>
        <Body>{label}</Body>
      </View>
      <Pressable
        onPress={() => onChange(Math.max(min, value - 1))}
        style={styles.stepButton}
        accessibilityRole="button"
      >
        <Text style={styles.stepText}>-</Text>
      </Pressable>
      <Text style={styles.stepValue}>{value}</Text>
      <Pressable
        onPress={() => onChange(Math.min(max, value + 1))}
        style={styles.stepButton}
        accessibilityRole="button"
      >
        <Text style={styles.stepText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  metric: { gap: 6, paddingVertical: spacing.sm },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  metricLabel: { fontSize: 16, fontWeight: '700', color: colors.ink, flex: 1 },
  metricValue: { fontSize: 18, fontWeight: '800' },
  pass: { color: '#3E7C4F' },
  fail: { color: colors.terracottaDark },
  track: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.sand,
    overflow: 'hidden',
  },
  fill: { height: '100%' },
  fillPass: { backgroundColor: colors.sage },
  fillFail: { backgroundColor: colors.terracotta },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 6,
  },
  stepButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontSize: 22, color: colors.plum, fontWeight: '700' },
  stepValue: { minWidth: 28, textAlign: 'center', fontSize: 17, fontWeight: '800' },
});
