export const colors = {
  cream: '#FBF6EE',
  ink: '#2A1E22',
  terracotta: '#C05B36',
  terracottaDark: '#9C4526',
  plum: '#46293C',
  plumDeep: '#331C2C',
  brass: '#B98A4A',
  sage: '#7E9B87',
  sageSoft: '#E7EFE8',
  sand: '#F1E3D0',
  white: '#FFFDF9',
  muted: '#7C6A70',
  line: '#E9DAC8',
};

export const radius = { card: 24, pill: 999, small: 14 };
export const spacing = { xs: 6, sm: 10, md: 16, lg: 24, xl: 36 };

import { Platform } from 'react-native';
export const fonts = Platform.OS === 'web' ? {
  serif: 'Fraunces, Georgia, serif',
  serifRegular: 'Fraunces, Georgia, serif',
  sans: 'Inter, system-ui, sans-serif',
  sansMedium: 'Inter, system-ui, sans-serif',
  sansSemiBold: 'Inter, system-ui, sans-serif',
  sansBold: 'Inter, system-ui, sans-serif',
} : {
  serif: 'Fraunces_600SemiBold',
  serifRegular: 'Fraunces_400Regular',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemiBold: 'Inter_600SemiBold',
  sansBold: 'Inter_700Bold',
};

export const shadow = {
  shadowColor: '#46293C',
  shadowOpacity: 0.08,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 8 },
  elevation: 3,
} as const;
