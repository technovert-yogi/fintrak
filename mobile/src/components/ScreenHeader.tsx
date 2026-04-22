import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, fonts } from '../theme';

interface ScreenHeaderProps {
  title: string;
  right?: React.ReactNode;
  style?: ViewStyle;
}

export function ScreenHeader({ title, right, style }: ScreenHeaderProps) {
  return (
    <View style={[styles.header, style]}>
      <Text style={styles.title}>{title}</Text>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  title: {
    fontFamily: fonts.headingExtra,
    fontSize: 22,
    color: colors.textPrimary,
  },
});
