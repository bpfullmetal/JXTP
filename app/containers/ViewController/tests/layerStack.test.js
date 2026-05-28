import {
  applyLayerUriAtIndex,
  buildDisplayLayerStack,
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

  it('applyLayerUriAtIndex bakes zoom into a layer and keeps originUri + rotate', () => {
    const rotated = { ...layer1, rotate: 90 };
    const stack = [layer0, rotated];
    const updated = applyLayerUriAtIndex(stack, 1, 'file:///b-zoomed.jpg');

    expect(updated[1].uri).toBe('file:///b-zoomed.jpg');
    expect(updated[1].originUri).toBe(layer1.uri);
    expect(updated[1].rotate).toBe(90);
    expect(updated[0]).toBe(layer0);
  });

  it('buildDisplayLayerStack lists committed photos plus pending capture', () => {
    const compositeOrigin = { uri: 'file:///merged.jpg', transparency: 0.5, rotate: 0 };
    const pending = { uri: 'file:///c.jpg', transparency: 0.5, rotate: 0 };
    const committed = [layer0, layer1];

    const stack = buildDisplayLayerStack(committed, pending, {
      includePendingNew: true,
      getLayerDataArray: () => [compositeOrigin, pending],
      normalizeLayerStack: (layers) => layers,
    });

    expect(stack).toHaveLength(3);
    expect(stack.map((layer) => layer.uri)).toEqual([layer0.uri, layer1.uri, pending.uri]);
  });
});
