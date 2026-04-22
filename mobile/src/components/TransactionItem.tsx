import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fonts, borderRadius } from '../theme';

interface TransactionItemProps {
  icon: string;
  merchant: string;
  category: string;
  time: string;
  amount: number;
  color: string;
}

export function TransactionItem({ icon, merchant, category, time, amount, color }: TransactionItemProps) {
  const isPositive = amount > 0;
  return (
    <View style={styles.container}>
      <View style={[styles.iconBox, { backgroundColor: color + '22' }]}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.merchant}>{merchant}</Text>
        <Text style={styles.meta}>{category} · {time}</Text>
      </View>
      <Text style={[styles.amount, { color: isPositive ? colors.teal : colors.textPrimary }]}>
        {isPositive ? '+' : '-'}₹{Math.abs(amount).toLocaleString('en-IN')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 7,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 20,
  },
  info: {
    flex: 1,
  },
  merchant: {
    color: colors.textPrimary,
    fontSize: 14,
    fontFamily: fonts.bodyMedium,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: fonts.body,
    marginTop: 2,
  },
  amount: {
    fontFamily: fonts.heading,
    fontSize: 15,
  },
});
