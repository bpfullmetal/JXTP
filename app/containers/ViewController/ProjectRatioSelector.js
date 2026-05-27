/**
 * Aspect ratio toggle — shape icons with ratio labels (1:1, 3:4, 4:3).
 */

import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

import { PROJECT_RATIO_OPTIONS } from './previewLayout';
import { styles } from './styles';

function RatioShape({ ratioId, selected }) {
  let width = 26;
  let height = 26;

  if (ratioId === 'portrait') {
    width = 20;
    height = 26;
  } else if (ratioId === 'landscape') {
    width = 26;
    height = 20;
  }

  return (
    <View
      style={[
        styles.projectRatioGraphic,
        { width, height },
        selected ? styles.projectRatioGraphicSelected : styles.projectRatioGraphicIdle,
      ]}
    />
  );
}

export function ProjectRatioSelector({ selectedRatioId, onSelectRatio }) {
  return (
    <View style={styles.projectRatioSelector}>
      {PROJECT_RATIO_OPTIONS.map((option) => {
        const isSelected = option.id === selectedRatioId;

        return (
          <TouchableOpacity
            key={option.id}
            style={styles.projectRatioOption}
            onPress={() => onSelectRatio(option.id)}
            activeOpacity={0.7}
            accessibilityLabel={option.label}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}>
            <View style={styles.projectRatioShapeRow}>
              <RatioShape ratioId={option.id} selected={isSelected} />
            </View>
            <Text style={[styles.projectRatioLabel, isSelected && styles.projectRatioLabelSelected]}>
              {option.ratioLabel}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default ProjectRatioSelector;
