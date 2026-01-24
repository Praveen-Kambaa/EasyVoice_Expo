import { StatusBar } from 'expo-status-bar';
import { Dimensions, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

// Samsung One UI 8.0 Design System
export const OneUI8Theme = {
  // Colors
  colors: {
    // Primary
    primary: '#1428A0',
    primaryLight: '#4A5FC1',
    primaryDark: '#0D1F7A',
    
    // Surface
    surface: '#FFFFFF',
    surfaceVariant: '#F5F5F5',
    background: '#000000',
    
    // Text
    text: '#000000',
    textSecondary: '#666666',
    textTertiary: '#999999',
    textOnPrimary: '#FFFFFF',
    
    // Accent
    accent: '#0066CC',
    accentLight: '#3380DD',
    accentDark: '#0052A3',
    
    // Status
    success: '#00C853',
    warning: '#FFB300',
    error: '#FF5252',
    info: '#29B6F6',
    
    // One UI Specific
    oneUIBlue: '#2088E5',
    oneUIGray: '#E8E8ED',
    oneUIDark: '#1C1C1E',
  },
  
  // Typography
  typography: {
    // Large titles (Viewing Area)
    largeTitle: {
      fontSize: 34,
      fontWeight: '700',
      lineHeight: 41,
      letterSpacing: -0.5,
    },
    
    title1: {
      fontSize: 28,
      fontWeight: '700',
      lineHeight: 34,
      letterSpacing: -0.3,
    },
    
    title2: {
      fontSize: 22,
      fontWeight: '600',
      lineHeight: 28,
      letterSpacing: -0.2,
    },
    
    title3: {
      fontSize: 20,
      fontWeight: '600',
      lineHeight: 25,
    },
    
    // Body text
    body1: {
      fontSize: 17,
      fontWeight: '400',
      lineHeight: 22,
    },
    
    body2: {
      fontSize: 15,
      fontWeight: '400',
      lineHeight: 20,
    },
    
    // Caption (Interaction Area)
    caption1: {
      fontSize: 13,
      fontWeight: '400',
      lineHeight: 18,
    },
    
    caption2: {
      fontSize: 11,
      fontWeight: '400',
      lineHeight: 16,
    },
  },
  
  // Spacing
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
    xxxl: 64,
  },
  
  // Border Radius (One UI 8.0 - 26pt+ for focus blocks)
  borderRadius: {
    small: 8,
    medium: 16,
    large: 26, // One UI 8.0 standard
    xlarge: 32,
    xxlarge: 40,
  },
  
  // Shadows (One UI 8.0 subtle shadows)
  shadows: {
    small: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 4,
    },
    large: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 8,
    },
  },
  
  // Breakpoints for responsive design
  breakpoints: {
    small: width < 375,  // iPhone SE
    medium: width < 414, // Standard phones
    large: width < 768,  // Large phones/Foldables
    tablet: width >= 768, // Tablets
  },
};

// One UI 8.0 Layout Components
export const OneUI8Container = ({ children, style }) => {
  return (
    <SafeAreaView style={[styles.container, style]}>
      <StatusBar 
        style="light" 
        backgroundColor="#000000" 
        translucent={false}
      />
      {children}
    </SafeAreaView>
  );
};

export const OneUI8ViewingArea = ({ children, style }) => {
  return (
    <View style={[styles.viewingArea, style]}>
      {children}
    </View>
  );
};

export const OneUI8InteractionArea = ({ children, style }) => {
  return (
    <View style={[styles.interactionArea, style]}>
      {children}
    </View>
  );
};

// Focus Block Component (One UI 8.0 cards with 26pt+ rounded corners)
export const OneUI8FocusBlock = ({ 
  children, 
  style, 
  variant = 'default',
  onPress,
  disabled = false 
}) => {
  const TouchableComponent = onPress ? TouchableOpacity : View;
  
  return (
    <TouchableComponent
      style={[
        styles.focusBlock,
        styles[`focusBlock_${variant}`],
        disabled && styles.focusBlock_disabled,
        style
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      {children}
    </TouchableComponent>
  );
};

// Now Bar Component (floating notification/status element)
export const OneUI8NowBar = ({ 
  visible, 
  children, 
  position = 'bottom',
  style 
}) => {
  if (!visible) return null;
  
  return (
    <View style={[
      styles.nowBar,
      styles[`nowBar_${position}`],
      style
    ]}>
      {children}
    </View>
  );
};

// Responsive Layout Helper
export const useOneUI8Responsive = () => {
  const { breakpoints } = OneUI8Theme;
  
  return {
    isSmall: breakpoints.small,
    isMedium: breakpoints.medium,
    isLarge: breakpoints.large,
    isTablet: breakpoints.tablet,
    
    // Adaptive values
    adaptivePadding: breakpoints.tablet ? OneUI8Theme.spacing.xxl : OneUI8Theme.spacing.lg,
    adaptiveRadius: breakpoints.tablet ? OneUI8Theme.borderRadius.xlarge : OneUI8Theme.borderRadius.large,
    adaptiveFontSize: breakpoints.tablet ? OneUI8Theme.typography.title1.fontSize : OneUI8Theme.typography.title2.fontSize,
  };
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: OneUI8Theme.colors.background,
  },
  
  // One UI 8.0 Layout Structure
  viewingArea: {
    flex: 1,
    minHeight: height * 0.3, // Top 30-40% for large titles
    maxHeight: height * 0.4,
    paddingHorizontal: OneUI8Theme.spacing.lg,
    paddingTop: OneUI8Theme.spacing.xl,
    justifyContent: 'flex-start',
  },
  
  interactionArea: {
    flex: 1,
    minHeight: height * 0.6, // Bottom 60% for clickable elements
    paddingHorizontal: OneUI8Theme.spacing.lg,
    paddingBottom: OneUI8Theme.spacing.xl,
    justifyContent: 'flex-end',
  },
  
  // Focus Block Styles
  focusBlock: {
    backgroundColor: OneUI8Theme.colors.surface,
    borderRadius: OneUI8Theme.borderRadius.large, // 26pt+ rounded corners
    padding: OneUI8Theme.spacing.lg,
    marginBottom: OneUI8Theme.spacing.md,
    ...OneUI8Theme.shadows.medium,
  },
  
  focusBlock_default: {
    backgroundColor: OneUI8Theme.colors.surface,
  },
  
  focusBlock_primary: {
    backgroundColor: OneUI8Theme.colors.primary,
  },
  
  focusBlock_variant: {
    backgroundColor: OneUI8Theme.colors.surfaceVariant,
  },
  
  focusBlock_disabled: {
    opacity: 0.5,
  },
  
  // Now Bar Styles
  nowBar: {
    position: 'absolute',
    left: OneUI8Theme.spacing.lg,
    right: OneUI8Theme.spacing.lg,
    backgroundColor: OneUI8Theme.colors.oneUIBlue,
    borderRadius: OneUI8Theme.borderRadius.large,
    paddingVertical: OneUI8Theme.spacing.md,
    paddingHorizontal: OneUI8Theme.spacing.lg,
    ...OneUI8Theme.shadows.large,
  },
  
  nowBar_bottom: {
    bottom: OneUI8Theme.spacing.xl,
  },
  
  nowBar_top: {
    top: OneUI8Theme.spacing.xxl,
  },
});

export default OneUI8Theme;
