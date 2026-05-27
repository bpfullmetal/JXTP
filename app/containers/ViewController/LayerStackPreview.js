/**
 * Stacked layer preview (bottom → top) for rotate / preview steps.
 */

import React, { useMemo } from 'react';
import { Image, View } from 'react-native';

import { useCanvasLayout } from './CanvasLayoutContext';
import { styles } from './styles';

export function LayerStackPreview({ layers = [] }) {
  const { width: canvasWidth, height: canvasHeight } = useCanvasLayout();
  const visibleLayers = layers.filter((layer) => layer?.uri && !layer.hidden);

  const frameStyle = useMemo(
    () => ({
      width: canvasWidth,
      height: canvasHeight,
    }),
    [canvasWidth, canvasHeight],
  );

  const imageStyle = useMemo(
    () => ({
      width: canvasWidth,
      height: canvasHeight,
    }),
    [canvasWidth, canvasHeight],
  );

  if (!visibleLayers.length) {
    return <View />;
  }

  return (
    <View style={[styles.imagePreviewCotainer, frameStyle]}>
      {visibleLayers.map((layer, index) => (
        <Image
          key={layer.id || `${layer.uri}-${index}`}
          source={{ isStatic: true, uri: layer.uri }}
          resizeMode="cover"
          style={{
            ...imageStyle,
            position: index === 0 ? 'relative' : 'absolute',
            top: index === 0 ? undefined : 0,
            left: index === 0 ? undefined : 0,
            opacity: layer.transparency ?? 1,
            transform: [{ rotate: `${layer.rotate || 0}deg` }],
          }}
        />
      ))}
    </View>
  );
}

export default LayerStackPreview;
