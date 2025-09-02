import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../../../utils/constants/colors';
import { sizes } from '../../../utils/constants/sizes';

const Input = ({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  error,
  disabled = false,
  multiline = false,
  numberOfLines = 1,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  autoCorrect = true,
  style,
  inputStyle,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => setIsFocused(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const getInputStyle = () => {
    const baseStyle = [styles.input];
    
    if (isFocused) {
      baseStyle.push(styles.focused);
    }
    
    if (error) {
      baseStyle.push(styles.error);
    }
    
    if (disabled) {
      baseStyle.push(styles.disabled);
    }
    
    return baseStyle;
  };

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <View style={styles.inputContainer}>
        <TextInput
          style={[getInputStyle(), inputStyle]}
          placeholder={placeholder}
          placeholderTextColor={colors.gray[400]}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry && !showPassword}
          onFocus={handleFocus}
          onBlur={handleBlur}
          editable={!disabled}
          multiline={multiline}
          numberOfLines={numberOfLines}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          {...props}
        />
        
        {secureTextEntry && (
          <TouchableOpacity
            style={styles.eyeButton}
            onPress={togglePasswordVisibility}
          >
            <Text style={styles.eyeText}>
              {showPassword ? '👁️' : '👁️‍🗨️'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: sizes.md,
  },
  
  label: {
    fontSize: sizes.fontSize.sm,
    fontWeight: '500',
    color: colors.text.primary,
    marginBottom: sizes.xs,
  },
  
  inputContainer: {
    position: 'relative',
  },
  
  input: {
    height: sizes.input.height,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: sizes.input.borderRadius,
    paddingHorizontal: sizes.input.paddingHorizontal,
    fontSize: sizes.fontSize.md,
    color: colors.text.primary,
    backgroundColor: colors.form.input, // White input background
  },
  
  focused: {
    borderColor: colors.form.focus, // Orange focus border
    borderWidth: 2,
  },
  
  error: {
    borderColor: colors.form.error, // Red error border
    borderWidth: 2,
  },
  
  disabled: {
    backgroundColor: colors.gray[100],
    color: colors.text.disabled,
  },
  
  eyeButton: {
    position: 'absolute',
    right: sizes.sm,
    top: '50%',
    transform: [{ translateY: -10 }],
    padding: sizes.xs,
  },
  
  eyeText: {
    fontSize: sizes.fontSize.lg,
  },
  
  errorText: {
    fontSize: sizes.fontSize.xs,
    color: colors.error,
    marginTop: sizes.xs,
  },
});

export default Input; 