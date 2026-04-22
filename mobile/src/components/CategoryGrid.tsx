import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, fonts, borderRadius } from '../theme';
import type { Category } from '../types';

interface CategoryGridProps {
  categories: Category[];
  selected: string | null;
  onSelect: (id: string) => void;
}

export function CategoryGrid({ categories, selected, onSelect }: CategoryGridProps) {
  return (
    <View style={styles.grid}>
      {categories.map((cat) => {
        const isSelected = selected === cat.id;
        return (
          <TouchableOpacity
            key={cat.id}
            activeOpacity={0.7}
            onPress={() => onSelect(cat.id)}
            style={[
              styles.item,
              {
                borderColor: isSelected ? cat.color : colors.border,
                backgroundColor: isSelected ? cat.color + '22' : colors.card,
              },
            ]}
          >
            <Text style={styles.icon}>{cat.icon}</Text>
            <Text style={[styles.name, { color: isSelected ? cat.color : colors.textSecondary }]}>
              {cat.name.split(' ')[0]}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  item: {
    width: '31%',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    alignItems: 'center',
    gap: 6,
  },
  icon: {
    fontSize: 22,
  },
  name: {
    fontSize: 11,
    fontFamily: fonts.bodyMedium,
    textAlign: 'center',
  },
});
