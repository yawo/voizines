import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, fonts, radius, shadow, spacing } from '../constants/theme';

export function Screen({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function H1({ children }: { children: React.ReactNode }) {
  return <Text style={styles.h1}>{children}</Text>;
}

export function H2({ children }: { children: React.ReactNode }) {
  return <Text style={styles.h2}>{children}</Text>;
}

export function Body({
  children,
  muted,
}: {
  children: React.ReactNode;
  muted?: boolean;
}) {
  return <Text style={[styles.body, muted && styles.muted]}>{children}</Text>;
}

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function PrimaryButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      <Text style={styles.secondaryText}>{label}</Text>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Badge({ label }: { label: string }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
}

const avatarColors = [colors.terracotta, colors.plum, colors.sage, '#B7794C', '#7C5C7A'];

export function Avatar({ name, index = 0 }: { name: string; index?: number }) {
  return (
    <View
      style={[
        styles.avatar,
        { backgroundColor: avatarColors[index % avatarColors.length] },
      ]}
    >
      <Text style={styles.avatarText}>{name.charAt(0)}</Text>
    </View>
  );
}

const tabs = [
  { key: 'cercle', label: 'Cercle', route: '/cercle' },
  { key: 'rituel', label: 'Rituel', route: '/rituel' },
  { key: 'entraide', label: 'Entraide', route: '/entraide' },
  { key: 'atelier', label: 'Ateliers', route: '/atelier' },
] as const;

export function BottomNav({ active }: { active: string }) {
  const router = useRouter();
  return (
    <SafeAreaView edges={['bottom']} style={styles.navWrap}>
      <View style={styles.nav}>
        {tabs.map((tab) => (
          <Pressable
            key={tab.key}
            onPress={() => router.replace(tab.route as never)}
            style={styles.navItem}
            accessibilityRole="button"
          >
            <Text
              style={[
                styles.navText,
                active === tab.key && styles.navTextActive,
              ]}
            >
              {tab.label}
            </Text>
            {active === tab.key && <View style={styles.navDot} />}
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
  h1: {
    fontFamily: fonts.serif,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -0.5,
    color: colors.plum,
  },
  h2: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    color: colors.plum,
  },
  body: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 24, color: colors.ink },
  muted: { color: colors.muted },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.sm,
    ...shadow,
  },
  primary: {
    backgroundColor: colors.plum,
    borderRadius: radius.pill,
    minHeight: 58,
    ...shadow,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  primaryText: { color: colors.white, fontFamily: fonts.sansBold, fontSize: 17, letterSpacing: 0.2 },
  secondary: {
    borderRadius: radius.pill,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  secondaryText: { color: colors.plum, fontFamily: fonts.sansSemiBold, fontSize: 16 },
  pressed: { opacity: 0.85 },
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: colors.plum, borderColor: colors.plum },
  chipText: { fontSize: 15, color: colors.ink },
  chipTextSelected: { color: colors.white, fontWeight: '700' },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.sageSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeText: { fontSize: 13, color: colors.plum, fontWeight: '600' },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.white, fontSize: 19, fontWeight: '700' },
  navWrap: { backgroundColor: colors.white },
  nav: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 10,
    paddingBottom: 6,
  },
  navItem: { flex: 1, alignItems: 'center', gap: 4, minHeight: 44 },
  navText: { fontSize: 14, color: colors.muted },
  navTextActive: { color: colors.terracottaDark, fontWeight: '800' },
  navDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.terracotta,
  },
});
