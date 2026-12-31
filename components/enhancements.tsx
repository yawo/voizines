import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Body, Card } from './ui';
import { colors, radius, spacing } from '../constants/theme';

export function ProgressBar({ value, total }: { value: number; total: number }) {
  const pct = Math.min(100, Math.round((value / total) * 100));
  return (
    <View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%` }]} />
      </View>
      <Body muted>
        {value} mamans sur {total}
      </Body>
    </View>
  );
}

export function ToggleRow({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>
        <Body muted>{description}</Body>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.line, true: colors.sage }}
        thumbColor={colors.white}
      />
    </View>
  );
}

export function Shortcut({
  title,
  subtitle,
  onPress,
}: {
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ flex: 1 }}>
      <Card>
        <Text style={styles.shortcutTitle}>{title}</Text>
        <Body muted>{subtitle}</Body>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.sand,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  fill: { height: '100%', backgroundColor: colors.terracotta },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  label: { fontSize: 16, fontWeight: '700', color: colors.ink },
  shortcutTitle: { fontSize: 17, fontWeight: '800', color: colors.plum },
});
