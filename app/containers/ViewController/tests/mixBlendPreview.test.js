import {
  buildBlendProps,
  layersOpacitySignature,
  layersOpacitySignatureUpTo,
} from '../MixBlendImagePreview';

describe('mix blend preview helpers', () => {
  const stack = [
    { uri: 'a', transparency: 1 },
    { uri: 'b', transparency: 0.5 },
    { uri: 'c', transparency: 0.75 },
  ];

  const previewProps = {
    resizeCanvasTo: 'dstImage',
    disableIntermediateCaches: true,
  };

  const exportProps = {
    ...previewProps,
    disableCache: true,
  };

  it('uses lighter cache busting for live preview', () => {
    expect(buildBlendProps(false)).toEqual(previewProps);
  });

  it('uses full cache busting on export', () => {
    expect(buildBlendProps(true)).toEqual(exportProps);
  });

  it('builds prefix opacity signatures so only affected steps remount', () => {
    expect(layersOpacitySignatureUpTo(stack, 0)).toBe('0:1.000');
    expect(layersOpacitySignatureUpTo(stack, 1)).toBe('0:1.000|1:0.500');
    expect(layersOpacitySignature(stack)).toBe('0:1.000|1:0.500|2:0.750');
  });
});
