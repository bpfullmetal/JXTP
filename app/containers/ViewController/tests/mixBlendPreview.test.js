import {
  layerOpacity,
  layersOpacitySignature,
  layersOpacitySignatureUpTo,
} from '../MixBlendImagePreview';

describe('mix blend preview helpers', () => {
  const stack = [
    { uri: 'a', transparency: 1 },
    { uri: 'b', transparency: 0.5 },
    { uri: 'c', transparency: 0.75 },
  ];

  it('clamps and defaults layer opacity', () => {
    expect(layerOpacity({ transparency: 0.5 })).toBe(0.5);
    expect(layerOpacity({ transparency: 1.5 })).toBe(1);
    expect(layerOpacity({ transparency: -0.2 })).toBe(0);
    expect(layerOpacity({})).toBe(1);
    expect(layerOpacity({ transparency: NaN })).toBe(1);
  });

  it('builds prefix opacity signatures so only affected steps remount', () => {
    expect(layersOpacitySignatureUpTo(stack, 0)).toBe('0:1.000');
    expect(layersOpacitySignatureUpTo(stack, 1)).toBe('0:1.000|1:0.500');
    expect(layersOpacitySignature(stack)).toBe('0:1.000|1:0.500|2:0.750');
  });
});
