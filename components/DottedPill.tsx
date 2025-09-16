import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';

interface DottedPillProps {
  width: number;
  height: number;
  dotSize?: number;
  dotSpacing?: number;
  color?: string;
  style?: ViewStyle;
}

export function DottedPill({ 
  width, 
  height, 
  dotSize = 2, 
  dotSpacing = 4, 
  color = '#2D2D2D',
  style 
}: DottedPillProps) {
  const dots = [];
  const dotsPerRow = Math.floor(width / (dotSize + dotSpacing));
  const dotsPerColumn = Math.floor(height / (dotSize + dotSpacing));
  
  for (let row = 0; row < dotsPerColumn; row++) {
    for (let col = 0; col < dotsPerRow; col++) {
      const x = col * (dotSize + dotSpacing) + dotSpacing / 2;
      const y = row * (dotSize + dotSpacing) + dotSpacing / 2;
      
      dots.push(
        <View
          key={`${row}-${col}`}
          style={[
            styles.dot,
            {
              width: dotSize,
              height: dotSize,
              backgroundColor: color,
              left: x,
              top: y,
            },
          ]}
        />
      );
    }
  }

  return (
    <View style={[styles.container, { width, height }, style]}>
      {dots}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 50,
    position: 'relative',
    overflow: 'hidden',
  },
  dot: {
    position: 'absolute',
    borderRadius: 1,
  },
});