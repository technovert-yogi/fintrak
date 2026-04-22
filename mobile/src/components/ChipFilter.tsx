import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors, fonts, borderRadius } from '../theme';

interface ChipFilterProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

export function ChipFilter({ label, active, onPress }: ChipFilterProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.chip, active && styles.active]}
    >
      <Text style={[styles.label, active && styles.activeLabel]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: borderRadius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  active: {
    backgroundColor: colors.tealDim,
    borderColor: colors.teal,
  },
  label: {
    fontSize: 13,
    fontFamily: fonts.bodyMedium,
    color: colors.textSecondary,
  },
  activeLabel: {
    color: colors.teal,
  },
});
