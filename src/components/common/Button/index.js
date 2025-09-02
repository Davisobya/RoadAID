import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { colors } from '../../../utils/constants/colors';
import { sizes } from '../../../utils/constants/sizes';

const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
  textStyle,
  ...props
}) => {
  const getButtonStyle = () => {
    const baseStyle = [styles.button, styles[size]];
    
    if (disabled) {
      baseStyle.push(styles.disabled);
    } else {
      baseStyle.push(styles[variant]);
    }
    
    return baseStyle;
  };

  const getTextStyle = () => {
    const baseTextStyle = [styles.text, styles[`${size}Text`]];
    
    if (disabled) {
      baseTextStyle.push(styles.disabledText);
    } else {
      baseTextStyle.push(styles[`${variant}Text`]);
    }
    
    return baseTextStyle;
  };

  return (
    <TouchableOpacity
      style={[getButtonStyle(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...props}
    >
      {loading ? (
        <ActivityIndicator 
          color={variant === 'outline' ? colors.button.outline : colors.white} 
          size="small" 
        />
      ) : (
        <Text style={[getTextStyle(), textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: sizes.button.borderRadius,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  
  // Size variants
  small: {
    height: 36,
    paddingHorizontal: 12,
  },
  medium: {
    height: sizes.button.height,
    paddingHorizontal: sizes.button.paddingHorizontal,
  },
  large: {
    height: 56,
    paddingHorizontal: 24,
  },
  
  // Color variants
  primary: {
    backgroundColor: colors.button.primary, // Orange primary buttons
  },
  secondary: {
    backgroundColor: colors.button.secondary, // Green secondary buttons
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.button.outline, // Orange outline
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  
  // Disabled state
  disabled: {
    backgroundColor: colors.button.disabled, // Gray disabled
    borderColor: colors.button.disabled,
  },
  
  // Text styles
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
  
  smallText: {
    fontSize: sizes.fontSize.sm,
  },
  mediumText: {
    fontSize: sizes.fontSize.md,
  },
  largeText: {
    fontSize: sizes.fontSize.lg,
  },
  
  // Text color variants
  primaryText: {
    color: colors.white, // White text on orange
  },
  secondaryText: {
    color: colors.white, // White text on green
  },
  outlineText: {
    color: colors.button.outline, // Orange text on transparent
  },
  ghostText: {
    color: colors.button.primary, // Orange text on transparent
  },
  disabledText: {
    color: colors.gray[500], // Gray text on disabled
  },
});

export default Button; 