export const theme = {
  colors: {
    // New Professional "Cyber Blue" Palette
    primary: '#6366F1', // Indigo 500
    primaryDark: '#4338CA', // Indigo 700
    primaryLight: '#E0E7FF', // Indigo 100
    accent: '#06B6D4', // Cyan 500
    
    success: '#10B981', // Emerald 500
    danger: '#F43F5E', // Rose 500
    warning: '#F59E0B', // Amber 500
    
    background: '#F8FAFC', // Slate 50
    card: '#FFFFFF',
    text: '#0F172A', // Slate 900
    textSecondary: '#64748B', // Slate 500
    textMuted: '#94A3B8', // Slate 400
    
    border: '#F1F5F9', // Slate 100
    divider: '#E2E8F0', // Slate 200
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    xs: 6,
    sm: 10,
    md: 14,
    lg: 20,
    xl: 28,
    full: 9999,
  },
  shadows: {
    soft: {
      shadowColor: '#6366F1',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.08,
      shadowRadius: 20,
      elevation: 5,
    },
    medium: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 15 },
      shadowOpacity: 0.12,
      shadowRadius: 30,
      elevation: 10,
    },
  }
};
