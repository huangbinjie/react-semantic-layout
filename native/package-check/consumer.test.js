const React = require('react');
const { StyleSheet, View } = require('react-native');
const { fireEvent, render } = require('@testing-library/react-native');

const { Container, Positioned, Stack, Wrap } = require('react-semantic-layout/native');

test('loads the packed JavaScript with the default React Native Jest preset', () => {
  expect(require.resolve('react-semantic-layout/native')).toMatch(/dist\/native\/index\.js$/);

  const rendered = render(React.createElement(Wrap, {
    direction: 'column',
    spacing: 8,
    runSpacing: 12,
    testID: 'tags',
  }, React.createElement(View)));

  expect(StyleSheet.flatten(rendered.getByTestId('tags').props.style)).toMatchObject({
    flexDirection: 'column',
    flexWrap: 'wrap',
    rowGap: 8,
    columnGap: 12,
  });
});

test('overlaps ordinary Stack children and sizes to the largest measured layer', () => {
  const rendered = render(React.createElement(Stack, { testID: 'stack' },
    React.createElement(View, { key: 'tall', testID: 'tall', style: { width: 50, height: 100 } }),
    React.createElement(View, { key: 'wide', testID: 'wide', style: { width: 100, height: 50 } }),
    React.createElement(Positioned, { key: 'pin', testID: 'pin', right: 0 },
      React.createElement(View)
    )
  ));

  const [tallLayer, wideLayer] = rendered.UNSAFE_root.findAll(node =>
    node.type === 'View' && node.props.pointerEvents === 'box-none'
  );
  fireEvent(tallLayer, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 50, height: 100 } } });
  fireEvent(wideLayer, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 100, height: 50 } } });

  expect(StyleSheet.flatten(tallLayer.props.style)).toMatchObject({ marginBottom: -100 });
  expect(StyleSheet.flatten(wideLayer.props.style)).toMatchObject({ marginBottom: -50 });
  const spacer = rendered.UNSAFE_root.findAll(node => node.type === 'View' && node.props.pointerEvents === 'none');
  expect(spacer).toHaveLength(1);
  expect(StyleSheet.flatten(spacer[0].props.style)).toMatchObject({ height: 100 });
  const pin = rendered.getByTestId('pin');
  let parent = pin.parent;
  while (parent && parent.type !== 'View') parent = parent.parent;
  expect(parent).toBe(rendered.getByTestId('stack'));
  expect(StyleSheet.flatten(pin.props.style)).toMatchObject({ position: 'absolute', right: 0 });
});

test('uses Container alignment for the container in its parent layout', () => {
  const rendered = render(React.createElement(Container, {
    alignment: 'center',
    width: 100,
    height: 100,
    testID: 'container',
  }, React.createElement(View)));

  const style = StyleSheet.flatten(rendered.getByTestId('container').props.style);
  expect(style.alignSelf).toBe('center');
  expect(style.alignItems).not.toBe('center');
  expect(style.justifyContent).not.toBe('center');
});

test('exposes only the explicit Web and Native package entries', () => {
  const web = require('react-semantic-layout/web');
  expect(typeof web.Wrap).toBe('function');
  expect(() => require.resolve('react-semantic-layout')).toThrow();
  expect(() => require.resolve('react-semantic-layout/dist/components/Row/index.js')).toThrow();
});
