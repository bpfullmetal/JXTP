import {
  buildLayerStack,
  getNewLayerIndex,
  getOriginLayerIndex,
} from '../constants';

describe('layer stack helpers', () => {
  const layer0 = { uri: 'file:///a.jpg', transparency: 1, rotate: 0 };
  const layer1 = { uri: 'file:///b.jpg', transparency: 0.5, rotate: 0 };
  const layer2 = { uri: 'file:///c.jpg', transparency: 0.5, rotate: 0 };

  it('builds a 3-layer stack from mixed + origin + new', () => {
    const stack = buildLayerStack([layer0], layer1, layer2);
    expect(stack).toHaveLength(3);
    expect(stack.map((layer) => layer.uri)).toEqual([layer0.uri, layer1.uri, layer2.uri]);
  });

  it('resolves origin and new indices for a 3-layer stack', () => {
    const mixed = [layer0];
    expect(getOriginLayerIndex(mixed, layer1)).toBe(1);
    expect(getNewLayerIndex(mixed, layer1, layer2)).toBe(2);
  });

  it('dedupes layers by uri', () => {
    const stack = buildLayerStack([layer0], layer0, layer2);
    expect(stack).toHaveLength(2);
  });
});
