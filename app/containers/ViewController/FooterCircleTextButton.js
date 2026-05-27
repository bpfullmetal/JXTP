/**
 * Circular footer action button with text label.
 */

import React from 'react';
import { Text, TouchableOpacity } from 'react-native';

import { styles } from './styles';

export function FooterCircleTextButton({ label, borderColor, onPress, disabled = false }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.footerCircleButton,
        { borderColor: disabled ? '#BDBDBD' : borderColor },
        disabled ? styles.footerCircleButtonDisabled : null,
      ]}
      activeOpacity={disabled ? 1 : 0.7}>
      <Text style={[styles.footerCircleButtonText, disabled ? styles.footerCircleButtonTextDisabled : null]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export default FooterCircleTextButton;
